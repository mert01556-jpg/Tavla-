// Gölgelendiriciler: ıslak yol, bina cepheleri, su, korkuluk, tünel, genel nesne. Işıklar yola gerçek yansıma ışınıyla düşer (ayna geçişi yok).
import * as THREE from 'three';
export const NOISE = `float h1(float n){ return fract(sin(n*127.1)*43758.5453); } float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y); }`;
export const FOG = `uniform vec3 fogC,fogG; uniform float fogD; vec3 fogd(vec3 c,float d,float y){ float f=1.-exp(-pow(d*fogD,1.6)); vec3 k=mix(fogG,fogC,clamp(y*.5+.5,0.,1.)); return mix(c,k,f); }`;
const V0 = `varying float vD,vY;`;
/** Ortak uniform havuzu (sis, zaman, araç konumları) tüm malzemelerde aynı nesne */
export function uniforms(stage) { const v3 = () => ({ value: new THREE.Vector3() }), v4 = () => ({ value: new THREE.Vector4() }), c = x => ({ value: new THREE.Color(x) });
  return { t: stage.uniforms.time, fogC: c('#1a1f4a'), fogG: c('#0b1028'), fogD: { value: .0022 }, amb: c('#4a5690'), key: c('#8f9ad8'), lampC: c('#ffc27a'), flash: { value: 0 }, A: v4(), B: v4(), Ag: c('#38c8ff'), Bg: c('#ff5fb0'), Ab: v4(), Bb: v4(), pano: { value: null }, nz: { value: null }, sp: v4(), mir: v4(), camS: { value: 0 }, neonA: c('#38d8ff'), neonB: c('#ff4fae'), rain: { value: 0 }, wet: { value: .8 }, hc: v3(), moon: c('#8fa0e8') }; }

export function roadMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, vertexShader: `
    attribute vec3 rs; attribute vec4 zn; attribute vec2 hd; varying vec3 q; varying vec4 z; varying vec3 lv,wv; varying vec2 hh; ${V0}
    void main(){ q=rs; z=zn; hh=hd; vec4 w=modelMatrix*vec4(position,1.); vec3 v=cameraPosition-w.xyz; wv=v; lv=vec3(v.x*hd.y+v.z*hd.x, v.y, v.x*hd.x-v.z*hd.y); vD=length(v); vY=normalize(-v).y; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 q; varying vec4 z; varying vec3 lv,wv; varying vec2 hh; ${V0} uniform float t,flash,rain,wet; uniform vec3 lampC,neonA,neonB,amb,Ag,Bg; uniform vec4 A,B,Ab,Bb,sp,mir; uniform sampler2D pano,nz; ${NOISE} ${FOG}
    float g1(float x){ return exp(-x*x); }
    vec3 car(vec4 C,vec4 X,vec3 col,float s,float x,vec3 R,float dry){ float ds=s-C.x, dx=x-C.y; if(ds<-46.||ds>46.) return vec3(0.); vec3 o=vec3(0.); float up=1./(1.+C.z*2.);
      vec2 e=vec2(dx/1.55,ds/2.9); float gl=exp(-dot(e,e)*1.1); o+=col*gl*(.40+X.x*.55)*up; // alt ışık
      if(ds>1.8){ float w=.9+(ds-2.)*.135; float hl=g1((abs(dx)-.35)/w)*smoothstep(1.8,6.,ds)*exp(-(ds-2.)/13.); o+=vec3(.70,.84,1.)*hl*.25*dry; }
      float k=.72+C.z, r=k/max(R.y,.02); float x2=dx+R.x*r, s2=ds+R.z*r+2.25; float br_=texture2D(nz,vec2(x*.9,s*.16)).r*.6+texture2D(nz,vec2(x*.33,s*.07)+.4).b*.7; float tl=(g1((abs(x2)-.68)/.2)+.22*g1(max(abs(x2)-.6,0.)/.2))*g1(s2/1.05)*smoothstep(.38,.85,br_); o+=vec3(1.,.09,.075)*tl*(.62+X.y*1.5); // stop yansıması
      float fl=g1(max(abs(x2)-.3,0.)/.3)*g1((s2+.6)/2.6)*X.x; o+=mix(col,vec3(1.),.25)*fl*.6; return o; }
    void main(){ float s=q.x,x=q.y; float al=step(.5,abs(q.z)), lx=x-q.z; if(al>.5&&(abs(x)<7.5||z.w>.5)) discard; vec2 uv=vec2(x,s); vec4 n1=texture2D(nz,uv*.21), n2=texture2D(nz,uv*vec2(.055,.031)+.3), n3=texture2D(nz,uv*1.3);
      float grain=n3.r*.6+n1.g*.4, pud=smoothstep(.46,.66,n2.b+n2.r*.25-.06)*wet, near=exp(-vD*.045);
      vec3 base=mix(vec3(.020,.023,.040),vec3(.044,.049,.075),grain)*(1.-pud*.35); float track=g1((mod(x+6.6,3.3)-1.65-.75)/.34)+g1((mod(x+6.6,3.3)-1.65+.75)/.34); base*=1.-.18*track;
      // yansıma ışını (yol uzayında)
      vec3 V=normalize(lv); float rough=mix(.17,.045,pud)*(1.-.68*z.x); vec2 nn=(vec2(n1.r,n1.b)-.5)*rough+(vec2(n3.g,n3.r)-.5)*rough*(.35+rain*.9); if(rain*(1.-z.x)>.01){ vec2 c=uv*2.3; vec2 id=floor(c); float ph=fract(t*1.4+h2(id)*7.); vec2 dd=fract(c)-.5-(vec2(h2(id+3.),h2(id+9.))-.5)*.5; float rr=length(dd); nn+=normalize(dd+1e-4)*sin((rr-ph*.45)*46.)*exp(-abs(rr-ph*.45)*26.)*(1.-ph)*.22*rain*(1.-z.x)*near; }
      vec3 R=normalize(vec3(-V.x+nn.x,max(V.y+nn.y*.5,.012),-V.z)); float fr=.045+.955*pow(1.-clamp(V.y,0.,1.),4.2); float refl=clamp(fr*mix(.75,1.35,pud),0.,1.)*mix(.55,1.,wet);
      vec3 W=vec3(R.x*hh.y+R.z*hh.x,R.y,R.x*hh.x-R.z*hh.y); float az=atan(W.x,-W.z)/6.28318; vec3 sk=texture2D(pano,vec2(az,clamp(.31+R.y*.95,0.,.98)),2.2).rgb; sk+=texture2D(pano,vec2(az,clamp(.34+R.y*.5,0.,.98)),4.2).rgb*.7; sk*=1.-z.x;
      vec3 li=vec3(0.),dif=vec3(0.);
      // sokak lambaları: 48 m aralık, iki yanda
      if(z.y>.01){ float r=9.1/R.y; float xr=x+R.x*r, sr=s+R.z*r; float ds=mod(sr+24.,48.)-24.; float a=g1((abs(xr)-6.3)/(.42+.02*vD))*g1(ds/12.); li+=lampC*a*3.2*z.y; float d0=mod(s+24.,48.)-24.; dif+=lampC*exp(-(pow((abs(x)-6.)/5.4,2.)+pow(d0/13.,2.)))*.085*z.y; }
      // tünel: tavanda iki kesintisiz ışık şeridi + halkalar
      if(z.x>.01){ float r=6.6/R.y; float xr=x+R.x*r,sr=s+R.z*r; li+=vec3(1.,.86,.66)*g1((abs(xr)-2.6)/(.42+vD*.012))*(.55+.45*smoothstep(.0,.3,abs(fract(sr/6.)-.5)*2.-.25))*2.*z.x; float rg=abs(mod(sr+18.,36.)-18.); vec3 rc=mix(neonA,neonB,step(.5,fract((sr+18.)/72.))); li+=rc*g1(rg/(1.6+vD*.07))*1.5*z.x; dif+=vec3(1.,.85,.62)*.055*z.x; float rf=abs(mod(s+18.,36.)-18.); dif+=mix(neonA,neonB,step(.5,fract((s+18.)/72.)))*g1(rf/2.2)*.16*z.x; }
      // şehir tabelaları: yan duvara çarpan ışın
      if(z.z>.01){ float sd=sign(R.x+1e-4); float r=(15.5-sd*x)/max(abs(R.x),.02); float hh2=R.y*r, sr=s+R.z*r; float id=floor(sr/13.); float hs=h1(id+sd*31.); vec3 nc=hs<.4?neonA:hs<.75?neonB:hs<.88?vec3(1.,.72,.3):vec3(.55,.4,1.); float on=step(.25,h1(id*1.7+sd*5.)); li+=nc*on*smoothstep(11.,3.5,hh2)*smoothstep(0.,.2,fract(sr/13.))*smoothstep(1.,.75,fract(sr/13.))*1.25*z.z; dif+=nc*on*.05*z.z*smoothstep(2.,8.,sd*x*sign(x)*sign(R.x)); }
      li+=sk*1.35;
      // yol çizgileri
      float aa=fwidth(x)*1.2+.012, wear=.62+.38*smoothstep(.25,.6,n1.g+n3.b*.3); float dash=smoothstep(.0,.25,fract(s/12.)*12.)*smoothstep(5.2,4.9,fract(s/12.)*12.); float l=0.; for(int i=-1;i<2;i++) l=max(l,smoothstep(.085+aa,.085,abs(x-float(i)*3.3))); l*=dash; l=max(l,smoothstep(.10+aa,.10,abs(abs(x)-6.95))); if(al>.5) l=smoothstep(.10+aa,.10,abs(abs(lx)-2.8)); vec3 col=base*(amb*1.5+.12);
      vec3 mark=vec3(.62,.72,.88); float inSp=0.; if(sp.w>.5){ inSp=smoothstep(sp.x,sp.x+30.,s)*smoothstep(sp.y+4.,sp.y-4.,s); vec3 sc=(x*sp.z>0.)?neonA:neonB; float ar=fract((s-abs(abs(x)-3.3)*1.1)/9.-t*.55); float av=smoothstep(.0,.08,ar)*smoothstep(.42,.34,ar)*smoothstep(2.1,1.7,abs(abs(x)-3.3)); col=mix(col,col*.6+sc*.07,inSp); col+=sc*av*inSp*.55; mark=mix(mark,sc*1.2,inSp); }
      if(al>.5){ vec3 sc=vec3(1.,.70,.28); float ar=fract((s-abs(lx)*1.2)/8.-t*1.1); float av=smoothstep(.0,.08,ar)*smoothstep(.40,.32,ar)*smoothstep(1.9,1.5,abs(lx)); col+=sc*av*.75+sc*.02; mark=sc*1.3; }
      col+=dif*mix(.6,1.,grain); col=mix(col,mark,l*wear*.72); col+=mark*l*wear*(.10+.9*near)*.22;
      if(mir.w>.5){ float m=smoothstep(mir.x-20.,mir.x+30.,s)*smoothstep(mir.y+10.,mir.y-30.,s); vec2 gq=abs(fract(vec2(x/1.65,s/3.3))-.5); float gl=smoothstep(.47,.5,max(gq.x,gq.y)); col+=vec3(.42,.25,1.)*(gl*.38+.035)*m*(.75+.25*sin(t*3.+s*.12)); }
      vec3 cA=car(A,Ab,Ag,s,x,R,1.), cB=car(B,Bb,Bg,s,x,R,1.);
      // temas gölgeleri
      float sh=1.; for(int i=0;i<2;i++){ vec4 C=i==0?A:B; vec2 e=vec2(max(abs(x-C.y)-.72,0.)/.34,max(abs(s-C.x)-1.85,0.)/.5); sh*=1.-.86*exp(-dot(e,e))/(1.+C.z*3.); }
      col*=sh; li*=mix(1.,sh,.7); col+=li*refl*(1.-l*.4); col+=cA+cB; col+=vec3(.5,.6,.9)*flash*(.10+refl*.5);
      gl_FragColor=vec4(fogd(col,vD,vY),1.); }` }); }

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
    void main(){ vec3 V=normalize(wv); vec4 a=texture2D(nz,u*.021+vec2(t*.012,t*.007)), b=texture2D(nz,u*.083-vec2(t*.02,-t*.013)); vec2 n=(a.rg+b.gb-1.)*mix(.30,.10,smoothstep(40.,300.,vD)); vec3 R=normalize(vec3(-V.x+n.x*.5,max(V.y+n.y*.4,.01),-V.z+n.y*.5)); float az=atan(R.x,-R.z)/6.28318; vec3 s=texture2D(pano,vec2(az,clamp(.305+R.y*1.0,0.,.98)),1.2).rgb+texture2D(pano,vec2(az,clamp(.34+R.y*.6,0.,.98)),3.4).rgb*.8; float fr=.05+.95*pow(1.-max(V.y,0.),3.6); vec3 c=vec3(.007,.016,.042)+s*fr*1.5; float md=max(dot(R,normalize(vec3(-.42,.30,-.86))),0.); c+=moon*(pow(md,160.)*2.6+pow(md,18.)*.10); c+=vec3(.4,.5,.8)*flash*.12; gl_FragColor=vec4(fogd(c,vD*.8,vY),1.); }` }); }

/** Beton duvar + çelik korkuluk. rs: (s, v, bölüm)  bölüm 0 beton, 1 korkuluk, 2 dış etek */
export function railMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `attribute vec3 rs; attribute vec4 zn; varying vec3 q; varying vec4 z; ${V0} void main(){ q=rs; z=zn; vec4 w=modelMatrix*vec4(position,1.); vec3 v=cameraPosition-w.xyz; vD=length(v); vY=normalize(-v).y; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 q; varying vec4 z; ${V0} uniform vec3 amb,lampC,neonA,neonB; uniform float t,flash; uniform vec4 A,B; uniform vec3 Ag,Bg; uniform sampler2D nz; ${FOG}
    void main(){ if(z.w>.02) discard; float s=q.x,v=q.y; float side=step(0.,q.z), k=abs(q.z)-1.; vec3 nc=side>.5?neonB:neonA; float n=texture2D(nz,vec2(s*.11,v*.5)).g; float ld=mod(s+24.,48.)-24.; float lp=exp(-ld*ld/150.)*z.y; vec3 c; if(k<.5){ c=vec3(.15,.165,.22)*(.75+.4*n)*(amb*1.3+.16+lampC*(lp*.75)+vec3(1.,.85,.6)*z.x*.4)*mix(.5,1.1,v); c*=1.-.35*smoothstep(.03,.0,abs(fract(s/4.)-.5)); c+=nc*smoothstep(.09,.05,abs(v-.86))*.95; c+=nc*exp(-pow((v-.86)*3.4,2.))*.05; for(int i=0;i<2;i++){ vec4 C=i==0?A:B; float d=s-C.x; c+=(i==0?Ag:Bg)*exp(-d*d/14.-pow((C.y-(side*2.-1.)*8.)/3.4,2.))*.35; } }
      else if(k<1.5){ if(z.x>.5) discard; float bar=max(smoothstep(.055,.035,abs(v-.40)),smoothstep(.075,.05,abs(v-.86))); float post=smoothstep(.10,.06,abs(fract(s/4.)*4.-2.)); float al=max(bar,post); if(al<.4) discard; c=vec3(.30,.34,.44)*(amb*1.5+.12+lampC*lp*1.5+vec3(1.,.85,.6)*z.x*.4)*(.6+.6*v); c+=lampC*lp*bar*.18; }
      else { c=vec3(.07,.08,.125)*(amb*1.6+.12)*(.8+.4*n)*(.6+.4*v); }
      c+=flash*.05; gl_FragColor=vec4(fogd(c,vD,vY),1.); }` }); }

export function tunnelMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `attribute vec3 rs; varying vec3 q; ${V0} void main(){ q=rs; vec4 w=modelMatrix*vec4(position,1.); vec3 v=cameraPosition-w.xyz; vD=length(v); vY=normalize(-v).y; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 q; ${V0} uniform vec3 neonA,neonB; uniform float t; uniform vec4 A,B; uniform vec3 Ag,Bg; uniform sampler2D nz; ${NOISE} ${FOG}
    void main(){ if(q.z<.5) discard; float s=q.x,v=q.y; float a=abs(v-.5)*2.; vec3 c=mix(vec3(.030,.034,.060),vec3(.075,.08,.12),smoothstep(.35,1.,a)); vec2 tl=vec2(s/1.6,v*26.); vec2 f=abs(fract(tl)-.5); c*=1.-.35*smoothstep(.44,.5,max(f.x,f.y)); c*=.8+.4*texture2D(nz,vec2(s*.05,v*2.)).r; float led=smoothstep(.028,.018,abs(a-.24))*step(.12,abs(fract(s/6.)-.5)*2.); vec3 wl=vec3(1.,.84,.62); c+=wl*led*4.5; c+=wl*exp(-pow((a-.24)*7.,2.))*.07; c+=wl*smoothstep(.4,1.,a)*.035;
      float r=abs(mod(s+18.,36.)-18.); vec3 rc=mix(neonA,neonB,step(.5,fract((s+18.)/72.))); float w=max(.16,vD*.0018); c+=rc*smoothstep(w*1.6,w,r)*3.4; c+=rc*exp(-r*r*.12)*.13; vec3 nc=v<.5?neonA:neonB; c+=nc*smoothstep(.012,.006,abs(a-.80))*2.; c+=nc*exp(-pow((a-.80)*14.,2.))*.05; for(int i=0;i<2;i++){ vec4 C=i==0?A:B; float d=s-C.x; c+=(i==0?Ag:Bg)*exp(-d*d/18.)*smoothstep(.55,1.,a)*exp(-pow((C.y-(v-.5)*17.)/5.,2.))*.35; }
      gl_FragColor=vec4(fogd(c,vD*.8,vY),1.); }` }); }

export function groundMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `attribute vec3 rs; attribute vec4 zn; varying vec3 q,wp; varying vec4 z; ${V0} void main(){ q=rs; z=zn; vec4 w=modelMatrix*vec4(position,1.); wp=w.xyz; vec3 v=cameraPosition-w.xyz; vD=length(v); vY=normalize(-v).y; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 q,wp; varying vec4 z; ${V0} uniform vec3 amb,key,lampC,neonA,neonB; uniform float flash,t; uniform sampler2D nz,pano; ${NOISE} ${FOG}
    void main(){ vec3 n=normalize(cross(dFdx(wp),dFdy(wp))); if(n.y<0.) n=-n; float a=texture2D(nz,q.xy*.045).r, b=texture2D(nz,q.xy*.19).g; float city=z.z; vec3 rock=mix(vec3(.030,.040,.062),vec3(.075,.085,.12),a*b*1.6+n.y*.15); vec3 pave=mix(vec3(.045,.05,.08),vec3(.07,.075,.11),b); vec2 pf=abs(fract(q.xy/vec2(2.4,2.4))-.5); pave*=1.-.3*smoothstep(.46,.5,max(pf.x,pf.y)); vec3 c=mix(rock,pave,city); float ld=mod(q.x+24.,48.)-24.; float lp=exp(-(ld*ld/170.+pow((abs(q.y)-9.)/8.,2.)))*z.y; c*=amb*(1.2+.9*n.y)+key*max(dot(n,normalize(vec3(-.45,.55,.7))),0.)*1.6+lampC*lp*2.4+.05; float hs=h1(floor(q.x/13.)+sign(q.y)*31.); vec3 nc=hs<.4?neonA:hs<.75?neonB:vec3(1.,.72,.3); c+=nc*city*.07*smoothstep(22.,13.,abs(q.y))*(.6+b); c+=flash*vec3(.10,.12,.2); gl_FragColor=vec4(fogd(c,vD,vY),1.); }` }); }

/** Asma halat + askılar (şerit, v: 0 tabliye → 1 halat; rs.z yükseklik m) */
export function cableMaterial(U) { return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: `attribute vec3 rs; varying vec3 q; ${V0} void main(){ q=rs; vec4 w=modelMatrix*vec4(position,1.); vec3 v=cameraPosition-w.xyz; vD=length(v); vY=normalize(-v).y; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 q; ${V0} uniform vec3 neonA,neonB; uniform float t; ${FOG} void main(){ if(q.z<.3) discard; float y=q.y*q.z; float w=max(.16,vD*.0016); float cb=smoothstep(w*1.6,w,q.z-y); float hw=max(.035,vD*.0011); float hg=smoothstep(hw*1.8,hw,abs(fract(q.x/8.)*8.-4.))*min(1.,.05/hw+.25); vec3 lc=mix(neonA,neonB,.5+.5*sin(q.x*.022+t*.5)); float dot_=smoothstep(.35,.1,abs(fract(q.x/4.)-.5)); vec3 c=vec3(.16,.19,.28)*(cb+hg)+lc*cb*(.55+dot_*2.6)+lc*hg*.5*smoothstep(.2,1.,q.y); float a=max(cb,hg*.7); if(a<.02) discard; gl_FragColor=vec4(fogd(c,vD,vY),a); }` }); }
