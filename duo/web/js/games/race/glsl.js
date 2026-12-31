// Gölgelendiriciler: ıslak yol, bina cepheleri, su, korkuluk, tünel, genel nesne. Işıklar yola gerçek yansıma ışınıyla düşer (ayna geçişi yok).
import * as THREE from 'three';
import { WALL } from './track.js';
const WALL_ = WALL.toFixed(2);
export const NOISE = `float h1(float n){ return fract(sin(n*127.1)*43758.5453); } float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y); }`;
export const FOG = `uniform vec3 fogC,fogG; uniform float fogD; vec3 fogd(vec3 c,float d,float y){ float f=1.-exp(-pow(d*fogD,1.6)); vec3 k=mix(fogG,fogC,clamp(y*.5+.5,0.,1.)); return mix(c,k,f); }`;
const V0 = `varying float vD,vY;`;
/** Ortak uniform havuzu (sis, zaman, araç konumları, pist dokusu) tüm malzemelerde aynı nesne */
export function uniforms(stage) { const v3 = () => ({ value: new THREE.Vector3() }), v4 = () => ({ value: new THREE.Vector4() }), c = x => ({ value: new THREE.Color(x) });
  return { t: stage.uniforms.time, fogC: c('#1a1f4a'), fogG: c('#0b1028'), fogD: { value: .0022 }, amb: c('#4a5690'), key: c('#8f9ad8'), lampC: c('#ffc27a'), flash: { value: 0 }, A: v4(), B: v4(), Ag: c('#38c8ff'), Bg: c('#ff5fb0'), Ab: v4(), Bb: v4(), pano: { value: null }, nz: { value: null }, sp: v4(), mir: v4(), camS: { value: 0 }, neonA: c('#38d8ff'), neonB: c('#ff4fae'), rain: { value: 0 }, wet: { value: .8 }, hc: v3(), moon: c('#8fa0e8'), trk: { value: null }, gtx: { value: null }, tp: v4() }; }

/** Yol omurgası ekran kartında durur: şeritlerin geometrisi hiç değişmez, ilerleme tek bir uniform'dur (tp.x: ilk satır, tp.y: s kökü).
 *  position: (yanal kayma, yükseklik payı, v) · rk: (satır, bölüm, kestirme payı) */
const TRK = `uniform highp sampler2D trk; uniform highp vec4 tp; attribute vec3 rk; varying vec3 q; varying vec4 z; vec4 f0,f1,f2; float S;
    void satir(float r){ int i=int(tp.x+r+.5); ivec2 u=ivec2(i%1024,(i/1024)*3); f0=texelFetch(trk,u,0); f1=texelFetch(trk,u+ivec2(0,1),0); f2=texelFetch(trk,u+ivec2(0,2),0); S=(float(i)-80.)*4.-tp.y; z=vec4(f1.zw,f2.x,0.); }
    vec4 yer(float x,float y){ return vec4(f0.x+cos(f0.w)*x,y,f0.z+sin(f0.w)*x,1.); }
    void son(vec4 w){ vec3 v=cameraPosition-w.xyz; vD=length(v); vY=-v.y/vD; gl_Position=projectionMatrix*viewMatrix*w; }`;

export function roadMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, vertexShader: `${V0} ${TRK} varying vec3 lv; varying vec2 hh; varying float kem;
    void main(){ satir(rk.x); kem=f2.z<-.5?1.:0.; float alt=rk.z, xc=f2.y, x=position.x+alt*xc; hh=vec2(sin(f0.w),cos(f0.w)); q=vec3(S,x,alt*xc); if(alt>.5&&xc==0.) z.w=1.; vec4 w=yer(x,z.w>.5?-80.:f0.y+position.y); vec3 v=cameraPosition-w.xyz; lv=vec3(v.x*hh.y+v.z*hh.x, v.y, v.x*hh.x-v.z*hh.y); son(w); }`,
  fragmentShader: `varying vec3 q; varying vec4 z; varying vec3 lv; varying vec2 hh; ${V0} uniform float t,flash,rain,wet; uniform vec3 lampC,neonA,neonB,amb,Ag,Bg; uniform vec4 A,B,Ab,Bb,sp; uniform sampler2D pano,nz; ${NOISE} ${FOG}
    float g1(float x){ return exp(-x*x); }
    // aracın yola düşürdüğü ışık: alt ışık, far demeti, stop ve egzoz yansıması
    vec3 car(vec4 C,vec4 X,vec3 col,float s,float x,vec3 R,float brk){ float ds=s-C.x, dx=x-C.y; if(ds<-30.||ds>40.||abs(dx)>7.) return vec3(0.); vec3 o; float up=1./(1.+C.z*2.);
      vec2 e=vec2(dx/1.5,ds/2.9); o=col*exp(-dot(e,e)*1.1)*(.36+X.x*.6)*up; vec2 eb=vec2(dx/1.05,(ds+3.2)/1.0); o+=vec3(1.,.07,.05)*exp(-dot(eb,eb))*(.055+X.y*.32)*up;
      if(ds>1.6){ float w=.55+(ds-1.6)*.085; float hl=(g1((dx-.55)/w)+g1((dx+.55)/w))*smoothstep(1.6,5.,ds)*exp(-(ds-2.)*.085); o+=vec3(.70,.84,1.)*hl*.20*up; return o; }
      float r=(.78+C.z)/max(R.y,.02), x2=dx+R.x*r, s2=ds+R.z*r+2.3, sw=1.5+r*.16; float tl=(g1((abs(x2)-.70)/(.17+r*.010))+.42*g1(max(abs(x2)-.62,0.)/.22))*g1(s2/sw); o+=vec3(1.,.085,.075)*tl*brk*(.40+X.y*1.7);
      o+=mix(col,vec3(1.),.3)*g1(x2/.42)*g1((s2+.6)/(sw+1.4))*X.x*.75; return o; }
    void main(){ float s=q.x,x=q.y; bool al=abs(q.z)>.5; float lx=x-q.z; if(al&&(abs(x)<7.5||z.w>.02)) discard; vec2 uv=vec2(x,s); vec3 n1=texture2D(nz,uv*vec2(.31,.17)).rgb, n2=texture2D(nz,uv*vec2(.055,.027)+.3).rgb, n3=texture2D(nz,uv*vec2(1.7,1.1)).rgb;
      float dry=1.-z.x, near=exp(-vD*.05), pud=smoothstep(.45,.62,n2.b+n1.b*.16-.05)*wet*(1.-z.x*.6), grain=n3.r*.6+n2.g*.4;
      vec3 base=mix(vec3(.017,.019,.034),vec3(.040,.045,.070),grain)*(1.-pud*.4); float iz=abs(abs(mod(x+6.6,3.3)-1.65)-.75); base*=1.-.2*g1(iz/.32);
      // yansıma ışını (yol uzayında): pürüz ışığı çoğunlukla bakış yönünde uzatır, yanda az dağıtır
      vec3 V=normalize(lv); float rough=mix(1.,.38,pud); vec2 nn=vec2(n1.r*1.1+n3.g*.22-.66,n1.g*1.1+n3.r*.30-.70)*rough; if(rain*dry>.01){ vec2 c=uv*2.3, id=floor(c), dd=fract(c)-.5; float ph=fract(t*1.4+h2(id)*7.), rr=length(dd); nn+=dd/(rr+1e-3)*sin((rr-ph*.45)*46.)*exp(-abs(rr-ph*.45)*26.)*(1.-ph)*2.*rain*near; }
      vec3 R=normalize(vec3(-V.x+nn.x*.030,max(V.y+nn.y*.10*(.35+V.y),.012),-V.z)); float fr=.05+.95*pow(1.-clamp(V.y,0.,1.),4.); float refl=min(fr*mix(.85,1.45,pud),1.)*mix(.6,1.,wet), iy=1./R.y;
      vec3 W=vec3(R.x*hh.y+R.z*hh.x,R.y,R.x*hh.x-R.z*hh.y); vec3 li=texture2D(pano,vec2(atan(W.x,-W.z)*.159155,clamp(.315+R.y*.72,0.,.98)),2.8).rgb*2.2*dry, dif=vec3(0.);
      // korkuluğun neon çizgisi: yan duvara çarpan ışın, uzadıkça yumuşar
      { float sd=R.x<0.?-1.:1.; float r=(7.95*sd-x)/(abs(R.x)<.004?.004*sd:R.x), h=R.y*r, w=.09+r*.012; vec3 nc=sd<0.?neonA:neonB; if(!al) li+=nc*g1((h-.98)/w)*(1.5/(1.+r*.016)); dif+=(neonA*g1((x+7.7)/1.7)+neonB*g1((x-7.7)/1.7))*.12;
      // şehir ve çarşı: cephelerdeki tabelalar aynı ışınla
        if(z.z>.01){ float r2=(15.5*sd-x)/(abs(R.x)<.02?.02*sd:R.x), hh2=R.y*r2, sr=s+R.z*r2, id=floor(sr/13.), u=fract(sr/13.); float hs=h1(id+sd*31.); vec3 kc=hs<.4?neonA:hs<.75?neonB:hs<.88?vec3(1.,.72,.3):vec3(.55,.4,1.); float on=step(.25,h1(id*1.7+sd*5.)); li+=kc*on*smoothstep(12.,3.,hh2)*smoothstep(0.,.25,u)*smoothstep(1.,.7,u)*1.3*z.z; dif+=kc*on*.045*z.z*smoothstep(2.,8.,abs(x)); } }
      // sokak lambaları: 48 m aralık, iki yanda; ışık yolda uzun bir sütun olur
      if(z.y>.01){ float r=9.1*iy, xr=x+R.x*r, ds=mod(s+R.z*r+24.,48.)-24., w=.30+r*.0095; float lk=g1((abs(xr)-6.3)/w); li+=mix(lampC,vec3(1.,.93,.80),lk*.5)*lk*g1(ds/(8.+r*.10))*(3.4*.42/w+.5)*z.y; float d0=mod(s+24.,48.)-24.; vec2 e=vec2((abs(x)-6.)/5.4,d0/13.); dif+=lampC*exp(-dot(e,e))*.095*z.y; }
      // tünel: iki kesintisiz ışık şeridi. halkalar tünelde 36, açık yolda 240 metrede bir (neon kemerler)
      if(z.x>.01){ float r=6.6*iy, xr=x+R.x*r, sr=s+R.z*r; li+=vec3(1.,.86,.66)*g1((abs(xr)-2.6)/(.34+r*.02))*(.55+.45*smoothstep(.0,.3,abs(fract(sr/6.)-.5)*2.-.25))*2.1*z.x; dif+=vec3(1.,.85,.62)*.055*z.x; }
      { float P=z.x>.5?36.:240., g=z.x>.5?1.:rk_a; if(g>.01){ float r=(z.x>.5?6.6:8.2)*iy, sr=s+R.z*r+P*.5, rg=abs(mod(sr,P)-P*.5), sf=abs(mod(s+P*.5,P)-P*.5); vec3 nc=mix(neonA,neonB,step(.5,fract(sr/(P*2.)))); float d=mix(1.,g1(max(abs(x+R.x*r)-6.5,0.)/2.),dry); li+=nc*g1(rg/(1.2+r*.09))*1.7*g*d; dif+=nc*g1(sf/2.4)*.17*g; } }
      // çizgiler ve kedi gözleri
      float aa=fwidth(x)*1.1+.012, wear=.66+.34*smoothstep(.25,.6,n1.g+n3.b*.3), sd12=mod(s,12.), l; vec3 col=base*(amb*1.5+.12), mark=vec3(.62,.72,.88);
      if(al) l=smoothstep(.10+aa,.10,abs(abs(lx)-2.8)); else { float lxm=abs(mod(x+4.95,3.3)-1.65), in3=step(abs(x),4.5); l=smoothstep(.075+aa,.075,lxm)*in3*smoothstep(.0,.25,sd12)*smoothstep(5.2,4.9,sd12); l=max(l,smoothstep(.10+aa,.10,abs(abs(x)-6.95))); vec2 k=vec2(lxm,(sd12-8.6)*.42); float kw=.026+vD*.0026; float kg=exp(-dot(k,k)/(kw*kw))*in3; vec2 k2=vec2(abs(x)-7.25,(sd12-8.6)*.42); float kr=exp(-dot(k2,k2)/(kw*kw)); col+=(vec3(1.,.95,.82)*kg+(x<0.?neonA:neonB)*kr*1.3)*exp(-vD*.012)*1.5*smoothstep(3.,14.,vD); }
      if(al){ vec3 sc=vec3(1.,.70,.28); float ar=fract((s-abs(lx)*1.2)/8.-t*1.1); float av=smoothstep(.0,.08,ar)*smoothstep(.40,.32,ar)*smoothstep(1.9,1.5,abs(lx)); col+=sc*av*.75+sc*.02; mark=sc*1.3; }
      col+=dif*mix(.6,1.,grain); l*=wear; col=mix(col,mark,l*.72)+mark*l*(.10+.9*near)*.22;
      // temas gölgesi, sonra ışıklar
      vec2 e1=vec2(max(abs(x-A.y)-.86,0.)/.22,max(abs(s-A.x+.05)-2.22,0.)/.30), e2=vec2(max(abs(x-B.y)-.86,0.)/.22,max(abs(s-B.x+.05)-2.22,0.)/.30); float sh=(1.-.95*exp(-dot(e1,e1))/(1.+A.z*3.))*(1.-.95*exp(-dot(e2,e2))/(1.+B.z*3.));
      col*=sh; col+=li*mix(1.,sh,.75)*refl*(1.-l*.35); float brk=.72+n1.b*.4; col+=car(A,Ab,Ag,s,x,R,brk)+car(B,Bb,Bg,s,x,R,brk); col+=vec3(.5,.6,.9)*flash*(.10+refl*.5);
      gl_FragColor=vec4(fogd(col,vD,vY),1.); }`.replace('rk_a', 'z.w>.5?0.:kem').replace('uniform sampler2D pano,nz;', 'uniform sampler2D pano,nz; varying float kem;') }); }

/** Genel nesne: köşe rengi + ışıma + örnek rengi; gece ışığı, far ışığı */
export function propMaterial(U, { side = THREE.FrontSide, extra = '', vextra = '', transparent = false, additive = false, rim = 0, own = {} } = {}) { return new THREE.ShaderMaterial({ uniforms: { ...U, ...own }, side, transparent, depthWrite: !transparent, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, vertexShader: `
    attribute vec3 acol; attribute vec2 ad; varying vec3 c,n,vv; varying float e; ${V0} uniform float t; ${vextra.includes('//H') ? vextra.split('//H')[0] : ''}
    void main(){ vec3 p=position,nn=normal; vec3 ic=vec3(1.);
      #ifdef USE_INSTANCING_COLOR
      ic=instanceColor;
      #endif
      ${vextra.includes('//H') ? vextra.split('//H')[1] : vextra}
      mat4 m=modelMatrix;
      #ifdef USE_INSTANCING
      m=m*instanceMatrix;
      #endif
      vec4 w=m*vec4(p,1.); n=normalize(mat3(m)*nn); c=acol*mix(vec3(1.),ic,ad.y); e=ad.x; vv=cameraPosition-w.xyz; vD=length(vv); vY=normalize(-vv).y; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 c,n,vv; varying float e; ${V0} uniform vec3 amb,key,lampC; uniform float t,flash; ${FOG}
    void main(){ vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.), V=normalize(vv); float a=1.; vec3 L=amb*(.55+.45*N.y)*1.5+key*max(dot(N,normalize(vec3(-.45,.55,.7))),0.)*1.1; L+=vec3(.75,.85,1.)*max(dot(N,V),0.)*exp(-vD*.045)*.55; L+=lampC*max(N.y,0.)*.22; float f=pow(1.-max(dot(N,V),0.),3.); vec3 k=c*L+c*e+(amb*.8+key*.5)*f*.55*(1.-min(e,1.)); k+=c*flash*.8; ${rim ? `k+=c*f*${rim.toFixed(2)};` : ''} ${extra} gl_FragColor=vec4(fogd(k,vD*(e>1.?.6:1.),vY),a); }` }); }

/** Bina cephesi: pencere ızgarası, neon kenarlar, dükkân katı. örnek özniteliği iv: (tohum, neon rengi 0..1, neon gücü, tip) */
export function towerMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, vertexShader: `
    attribute vec4 iv; varying vec3 p,n,vv; flat varying vec3 dm; flat varying vec4 v; ${V0}
    void main(){ v=iv; dm=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); p=position; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); n=normal; vv=cameraPosition-w.xyz; vD=length(vv); vY=normalize(-vv).y; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 p,n,vv; flat varying vec3 dm; flat varying vec4 v; ${V0} uniform vec3 neonA,neonB,amb,key; uniform float t,flash; ${NOISE} ${FOG}
    void main(){ vec3 a=abs(n); vec3 m=p*dm; float top=step(.7,n.y); bool sx_=a.x>a.z; vec2 u=sx_?vec2(m.z,m.y):vec2(m.x,m.y); float hw=sx_?dm.z:dm.x, sd=v.x*91.+(sx_?17.:3.);
      // üç cephe: konut (küçük sıcak pencereler), ofis (kat boyu şeritler), cam kule (ince ızgara, az ışık)
      float ty=v.w>.5?1.:step(.5,fract(v.x*5.3))*2.; vec2 cell=ty<.5?vec2(1.75,3.):ty<1.5?vec2(2.6,3.5):vec2(1.35,3.7); vec2 g=u/cell; vec2 id=floor(g),f=fract(g); vec2 fw=fwidth(g); float px=max(fw.x,fw.y); vec2 aa=fw*.8+.015;
      float hs=h2(id+sd), fl=h1(id.y+v.x*13.), rm=h2(vec2(floor(id.x/3.),id.y)+sd*1.3); float lit=ty<.5?step(.70,hs):ty<1.5?max(step(.72,fl)*step(.18,rm),step(.80,rm))*step(.10,hs):step(.90,rm)*step(.12,hs)+step(.93,fl)*step(.25,rm); lit=min(lit,1.);
      vec4 b=ty<.5?vec4(.24,.76,.26,.74):ty<1.5?vec4(.04,.96,.30,.84):vec4(.06,.94,.08,.92); float wx=smoothstep(b.x-aa.x,b.x+aa.x,f.x)*smoothstep(b.y+aa.x,b.y-aa.x,f.x), wy=smoothstep(b.z-aa.y,b.z+aa.y,f.y)*smoothstep(b.w+aa.y,b.w-aa.y,f.y), win=wx*wy;
      float h3=fract(hs*17.3); vec3 wc=ty<1.5&&ty>.5?mix(vec3(.62,.82,1.),vec3(1.,.78,.50),step(.45,h1(id.y*3.1+v.x))):h3<.80?mix(vec3(1.,.56,.24),vec3(1.,.74,.44),h3):h3<.955?vec3(.60,.78,1.):h3<.98?neonB:neonA; float br=.16+.95*pow(fract(hs*53.7),2.2); float room=.55+.45*smoothstep(b.z,b.w,f.y); // tavandan inen oda ışığı
      vec3 V=normalize(vv); float fr=pow(1.-abs(dot(V,n)),3.); float hy=clamp(m.y/60.,0.,1.); vec3 body=mix(vec3(.018,.024,.050),vec3(.040,.043,.078),h1(v.x*7.)); vec3 c=body*(amb*2.0+key*max(dot(n,normalize(vec3(-.5,.3,.7))),0.)*1.5+.2);
      vec3 sk=mix(fogC*1.15,vec3(.030,.040,.10),clamp(.25+n.y+hy*.75,0.,1.)); float gls=ty>1.5?1.:.55; float pil=ty<.5?smoothstep(.46,.5,abs(f.x-.5)):0.; c+=body*pil*.9; // düşey payeler
      vec3 glass=vec3(.007,.011,.026)+sk*(.12+.75*fr)*gls; float fade=smoothstep(.30,.95,px); vec3 wn=mix(glass,wc*br*room*1.25+glass*.4,lit); float av=ty<.5?.30:ty<1.5?.36:.17; vec3 wm=mix(glass,vec3(.62,.44,.27)*.32,av); float cov=(b.y-b.x)*(b.w-b.z); c=mix(c,mix(wn,wm,fade),mix(win,cov,fade)*(1.-top));
      float ln=smoothstep(.10,.04,f.y)*step(1.5,ty)*(1.-fade); c+=sk*ln*.10; c*=mix(.62,1.,smoothstep(0.,16.,m.y))*(1.-top)+top*.45;
      // neon: köşe çizgisi, tepe çemberi, ince gövde hattı; çizginin yanında cepheye vuran yumuşak parıltı
      vec3 nc=v.y<.4?neonA:v.y<.8?neonB:v.y<.9?vec3(1.,.72,.32):vec3(.6,.42,1.); float w=max(.11,vD*.0013); float e0=hw*.5-abs(u.x), ed=1.-smoothstep(w,w*1.8,e0-.03); float ry=abs(dm.y-m.y-.30), rim=1.-smoothstep(w,w*1.9,ry), ry2=abs(dm.y*.985-m.y-2.1); rim=max(rim,(1.-smoothstep(w,w*1.9,ry2))*step(.6,v.z)); float vs=step(.84,fract(v.x*7.7))*(1.-smoothstep(w*.8,w*1.6,abs(u.x))); float hasE=step(.45,v.z)*step(.35,fract(v.x*3.9)); float gw=hasE*exp(-e0*.85)+exp(-ry*.55)*.8+vs*0.; c+=nc*(max(ed*hasE,max(rim,vs))*2.3+gw*.10)*(1.-top)*v.z; c+=nc*top*.05*v.z;
      float shop=smoothstep(4.4,3.9,m.y)*(1.-top)*step(.2,v.z); float sx=floor(u.x/6.+v.x*9.), sf=fract(u.x/6.+v.x*9.); vec3 sc=h1(sx+v.x)<.6?vec3(1.,.72,.42):h1(sx+3.)<.5?neonA:neonB; float son=step(.35,h1(sx*3.1+v.x)); c=mix(c,vec3(.02,.022,.04),shop*.8); c+=sc*shop*son*(.18+.55*smoothstep(3.3,.8,m.y)*smoothstep(.06,.12,sf)*smoothstep(.94,.88,sf)*(.6+.4*step(.05,abs(fract(sf*3.)-.5)))); c+=sc*shop*son*smoothstep(.22,.1,abs(m.y-3.6))*1.1*smoothstep(.1,.14,sf)*smoothstep(.9,.86,sf);
      c+=flash*.25*body*8.; gl_FragColor=vec4(fogd(c,vD,vY),1.); }` }); }

export function waterMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, vertexShader: `varying vec3 wv; varying vec2 u; ${V0} uniform vec3 hc; void main(){ vec4 w=modelMatrix*vec4(position,1.); wv=cameraPosition-w.xyz; u=w.xz+hc.xz; vD=length(wv); vY=normalize(-wv).y; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 wv; varying vec2 u; ${V0} uniform float t,flash; uniform sampler2D pano,nz; uniform vec3 moon; ${FOG}
    void main(){ vec3 V=normalize(wv); vec4 a=texture2D(nz,u*.021+vec2(t*.012,t*.007)), b=texture2D(nz,u*.083-vec2(t*.02,-t*.013)); vec2 n=(a.rg+b.gb-1.)*mix(.30,.10,smoothstep(40.,300.,vD)); vec3 R=normalize(vec3(-V.x+n.x*.5,max(V.y+n.y*.4,.01),-V.z+n.y*.5)); float az=atan(R.x,-R.z)/6.28318; vec3 s=texture2D(pano,vec2(az,clamp(.315+R.y*.8,0.,.98)),2.2).rgb*1.8; float ff=1.-max(V.y,0.); float fr=.05+.95*ff*ff*ff*sqrt(ff); vec3 c=vec3(.007,.016,.042)+s*fr*1.5; float md=max(dot(R,normalize(vec3(-.42,.30,-.86))),0.); float m2=md*md; m2*=m2; m2*=m2; float m16=m2*m2; float m64=m16*m16; m64*=m64; c+=moon*(m64*m64*2.6+m16*.10); c+=vec3(.4,.5,.8)*flash*.12; gl_FragColor=vec4(fogd(c,vD*.8,vY),1.); }` }); }

/** Beton duvar + çelik korkuluk; ana yol ve kestirme tek ağda. position.x: duvardan dışa kayma, rk.y: ±bölüm (1 beton, 2 korkuluk, 3 dış etek; + sağ), rk.z: kestirme */
export function railMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `${V0} ${TRK} void main(){ satir(rk.x); float sd=sign(rk.y), xc=f2.y, ax=abs(xc), x; if(rk.z<.5){ x=sd*(${WALL_}+position.x); z.w=xc*sd>0.&&ax+3.>7.6&&ax-3.<8.9?1.:0.; } else { float i=xc+sd*3.75; x=i+sd*position.x; z.w=xc==0.||abs(i)<8.8||i*xc<0.?1.:0.; }
      q=vec3(S,position.z,rk.y); son(yer(x,xc==0.&&rk.z>.5?-80.:f0.y+position.y)); }`,
  fragmentShader: `varying vec3 q; varying vec4 z; ${V0} uniform vec3 amb,lampC,neonA,neonB; uniform float t,flash; uniform vec4 A,B; uniform vec3 Ag,Bg; uniform sampler2D nz; ${FOG}
    void main(){ if(z.w>.02) discard; float s=q.x,v=q.y; float side=step(0.,q.z), k=abs(q.z)-1.; vec3 nc=side>.5?neonB:neonA; float n=texture2D(nz,vec2(s*.11,v*.5)).g; float ld=mod(s+24.,48.)-24.; float lp=exp(-ld*ld/150.)*z.y; vec3 c;
      if(k<.5){ c=vec3(.13,.145,.20)*(.75+.4*n)*(amb*1.3+.16+lampC*(lp*.75)+vec3(1.,.85,.6)*z.x*.4)*mix(.45,1.1,v); c*=1.-.35*smoothstep(.03,.0,abs(fract(s/4.)-.5)); float aw=max(.05,vD*.0012); float ln=1.-smoothstep(aw,aw*1.7,abs(v-.86)); c+=nc*ln*1.9+vec3(.35)*ln; c+=nc*exp(-abs(v-.86)*5.)*.16;
        float rs=abs(mod(s,12.)-6.), rw=.10+vD*.002; c+=mix(vec3(1.,.55,.16),nc,.25)*exp(-(rs*rs/(rw*rw*2.)+(v-.45)*(v-.45)*90.))*exp(-vD*.010)*2.4; // yan reflektörler
        for(int i=0;i<2;i++){ vec4 C=i==0?A:B; float d=s-C.x, e=C.y-(side*2.-1.)*8.; if(abs(d)<14.) c+=(i==0?Ag:Bg)*exp(-d*d/14.-e*e/11.)*.42; } }
      else if(k<1.5){ if(z.x>.5) discard; float bar=max(smoothstep(.055,.035,abs(v-.40)),smoothstep(.075,.05,abs(v-.86))); float post=smoothstep(.10,.06,abs(fract(s/4.)*4.-2.)); float al=max(bar,post); if(al<.4) discard; c=vec3(.30,.34,.44)*(amb*1.5+.12+lampC*lp*1.5+vec3(1.,.85,.6)*z.x*.4)*(.6+.6*v); c+=lampC*lp*bar*.18+nc*post*(1.-v)*.12; }
      else { c=vec3(.07,.08,.125)*(amb*1.6+.12)*(.8+.4*n)*(.6+.4*v); }
      c+=flash*.05; gl_FragColor=vec4(fogd(c,vD,vY),1.); }` }); }

/** position: (yanal, yükseklik, çevrede v) */
export function tunnelMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `${V0} ${TRK} void main(){ satir(rk.x); float in_=step(.5,f2.z); q=vec3(S,position.z,in_); son(yer(position.x,in_>.5?f0.y+position.y:-80.)); }`,
  fragmentShader: `varying vec3 q; ${V0} uniform vec3 neonA,neonB; uniform float t; uniform vec4 A,B; uniform vec3 Ag,Bg; uniform sampler2D nz; ${FOG}
    void main(){ if(q.z<.5) discard; float s=q.x,v=q.y; float a=abs(v-.5)*2.; vec3 nt=texture2D(nz,vec2(s*.05,v*2.)).rgb; vec3 c=mix(vec3(.030,.034,.060),vec3(.075,.08,.12),smoothstep(.35,1.,a)); vec2 f=abs(fract(vec2(s/1.6,v*26.))-.5); c*=1.-.35*smoothstep(.44,.5,max(f.x,f.y)); c*=.8+.4*nt.r; float led=smoothstep(.028,.018,abs(a-.24))*step(.12,abs(fract(s/6.)-.5)*2.); vec3 wl=vec3(1.,.84,.62); float dw=(a-.24)*7.; c+=wl*(led*4.5+exp(-dw*dw)*.07+smoothstep(.4,1.,a)*.035);
      float r=abs(mod(s+18.,36.)-18.); vec3 rc=mix(neonA,neonB,step(.5,fract((s+18.)/72.))); float w=max(.16,vD*.0018); c+=rc*(smoothstep(w*1.6,w,r)*3.4+exp(-r*r*.12)*.15); vec3 nc=v<.5?neonA:neonB; float dn=(a-.80)*14.; c+=nc*(smoothstep(.012,.006,abs(a-.80))*2.+exp(-dn*dn)*.06);
      float gl=smoothstep(.55,1.,a)*.4; for(int i=0;i<2;i++){ vec4 C=i==0?A:B; float d=s-C.x, e=C.y-(v-.5)*17.; if(abs(d)<16.) c+=(i==0?Ag:Bg)*exp(-d*d/18.-e*e/25.)*gl; }
      gl_FragColor=vec4(fogd(c,vD*.8,vY),1.); }` }); }

/** position.x: sütun; yükseklik ve gerçek yanal konum gtx dokusundan (8 metrede bir satır) */
export function groundMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `${V0} ${TRK} uniform highp sampler2D gtx; varying vec3 wp; void main(){ satir(rk.x); int i=int(tp.x+rk.x+.5)/2; vec2 g=texelFetch(gtx,ivec2(int(position.x+.5)+(i/1024)*16,i%1024),0).xy; q=vec3(S,g.x,0.); vec4 w=yer(g.x,g.y); wp=w.xyz; son(w); }`,
  fragmentShader: `varying vec3 q,wp; varying vec4 z; ${V0} uniform vec3 amb,key,lampC,neonA,neonB; uniform float flash,t; uniform sampler2D nz,pano; ${NOISE} ${FOG}
    void main(){ vec3 n=normalize(cross(dFdx(wp),dFdy(wp))); if(n.y<0.) n=-n; float a=texture2D(nz,q.xy*.045).r, b=texture2D(nz,q.xy*.19).g; float city=z.z; vec3 rock=mix(vec3(.030,.040,.062),vec3(.075,.085,.12),a*b*1.6+n.y*.15); vec3 pave=mix(vec3(.045,.05,.08),vec3(.07,.075,.11),b); vec2 pf=abs(fract(q.xy/vec2(2.4,2.4))-.5); pave*=1.-.3*smoothstep(.46,.5,max(pf.x,pf.y)); vec3 c=mix(rock,pave,city); float ld=mod(q.x+24.,48.)-24.; float lp=exp(-(ld*ld/170.+pow((abs(q.y)-9.)/8.,2.)))*z.y; c*=amb*(1.2+.9*n.y)+key*max(dot(n,normalize(vec3(-.45,.55,.7))),0.)*1.6+lampC*lp*2.4+.05; float hs=h1(floor(q.x/13.)+sign(q.y)*31.); vec3 nc=hs<.4?neonA:hs<.75?neonB:vec3(1.,.72,.3); c+=nc*city*.07*smoothstep(22.,13.,abs(q.y))*(.6+b); c+=flash*vec3(.10,.12,.2); gl_FragColor=vec4(fogd(c,vD,vY),1.); }` }); }

/** Asma halat + askılar (şerit, v: 0 tabliye → 1 halat; rs.z yükseklik m) */
export function cableMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: `${V0} ${TRK} void main(){ satir(rk.x); float h=f2.w; q=vec3(S,position.z,h); son(yer(position.x,f0.y+.6+position.z*h)); }`,
  fragmentShader: `varying vec3 q; ${V0} uniform vec3 neonA,neonB; uniform float t; ${FOG} void main(){ if(q.z<.3) discard; float y=q.y*q.z; float w=max(.16,vD*.0016); float cb=smoothstep(w*1.6,w,q.z-y); float hw=max(.035,vD*.0011); float hg=smoothstep(hw*1.8,hw,abs(fract(q.x/8.)*8.-4.))*min(1.,.05/hw+.25); vec3 lc=mix(neonA,neonB,.5+.5*sin(q.x*.022+t*.5)); float dot_=smoothstep(.35,.1,abs(fract(q.x/4.)-.5)); vec3 c=vec3(.16,.19,.28)*(cb+hg)+lc*cb*(.55+dot_*2.6)+lc*hg*.5*smoothstep(.2,1.,q.y); float a=max(cb,hg*.7); if(a<.02) discard; gl_FragColor=vec4(fogd(c,vD,vY),a); }` }); }

/** Parıltı noktaları (lamba, far, egzoz): örnek özniteliği gp (xyz, boy), gc (renk) */
export function glowMaterial(U, map) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: map }, fogD: U.fogD }, vertexShader: 'attribute vec4 gp; attribute vec3 gc; varying vec2 u; varying vec3 c; uniform float fogD; void main(){ u=position.xy*.5+.5; vec4 w=viewMatrix*vec4(gp.xyz,1.); float d=-w.z; w.xy+=position.xy*gp.w*(1.+d*.006); w.z+=.3; c=gc*exp(-d*fogD*.6)*smoothstep(1.,5.,d); gl_Position=gp.w>0.?projectionMatrix*w:vec4(2.,2.,2.,1.); }', fragmentShader: 'varying vec2 u; varying vec3 c; uniform sampler2D map; void main(){ float a=texture2D(map,u).a; gl_FragColor=vec4(c*a*a,a); }' }); }

/** Yol kenarındaki ışıklı ekran: noktalı LED ızgarasında dönen küçük filmler. iv: (tohum, renk, _, _) */
export function ekranMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, vertexShader: `attribute vec4 iv; varying vec2 u; flat varying vec4 v; ${V0} void main(){ u=uv; v=iv; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vec3 d=cameraPosition-w.xyz; vD=length(d); vY=-d.y/vD; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec2 u; flat varying vec4 v; ${V0} uniform float t; uniform vec3 neonA,neonB; ${FOG}
    float kalp(vec2 p){ p.y+=.12; p.x=abs(p.x); float q=p.x*p.x+p.y*p.y-.42; return q*q*q-p.x*p.x*p.y*p.y*p.y*1.5; }
    void main(){ vec2 g=vec2(64.,36.), q=u*g; float px=fwidth(q.x); vec2 k=(floor(q)+.5)/g; k=mix(k,u,smoothstep(.8,1.8,px)); vec2 p=(k-.5)*vec2(1.78,1.)*2.; float T=t*.6+v.x*20., m=fract(T*.16+v.x), sel=fract(v.x*7.3); vec3 a=v.y<.5?neonA:neonB,b=v.y<.5?neonB:neonA,c;
      if(sel<.34){ float z=1.+.12*sin(T*5.); float h=smoothstep(.03,-.05,kalp(p/z*.95)); float r=length(p); c=mix(b*.10,a*.35,.5+.5*sin(r*7.-T*4.))+vec3(1.,.22,.42)*h*1.5+vec3(1.)*h*smoothstep(.5,.0,length(p-vec2(-.35,.3)))*.5; }
      else if(sel<.67){ float x=floor((k.x)*16.); float h=.18+.62*abs(sin(T*3.+x*1.3)*sin(T*1.7+x*.7)); float on=step(k.y,h)*step(.15,fract(k.x*16.)); c=mix(a,b,k.y)*on*1.25+a*.07; c+=vec3(1.)*on*smoothstep(.05,.0,abs(k.y-h))*.6; }
      else { float s=k.y-.42-.12*sin(k.x*6.+T); vec3 gk=mix(vec3(1.,.42,.25),vec3(.35,.12,.55),smoothstep(-.1,.5,s)); float gu=smoothstep(.34,.32,length(p-vec2(.2,.05))); c=gk*.75+vec3(1.,.8,.4)*gu*.8; float w=step(k.y,.36+.03*sin(k.x*22.+T*3.)); c=mix(c,mix(a,b,k.x)*(.35+.4*step(.6,sin(k.x*30.-T*5.+k.y*40.))),w); }
      vec2 f=fract(q)-.5; float dot_=mix(smoothstep(.62,.25,length(f)),.62,smoothstep(.35,.9,px)); gl_FragColor=vec4(fogd(c*dot_*1.5+c*.12,vD*.75,vY),1.); }` }); }
