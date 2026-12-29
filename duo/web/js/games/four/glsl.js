// Dörtle'nin cam, taş ve buz gölgelendiricileri. Çıktı doğrusal ışık; 1'in üstü ışıldar (gfx3d bloom).
// Ortam yansıması dosyasız: iki yumuşak pencere (camgöbeği sol, pembe sağ), tepede beyaz şerit. Tahta eğildikçe camda gezer.
export const ORTAM = `
uniform vec3 uSu, uAl; // ortamın üst ve alt rengi
float kut(vec2 p, vec2 b, float s){ vec2 d=abs(p)-b; return 1.-smoothstep(0.,s,length(max(d,0.))+min(max(d.x,d.y),0.)); }
vec3 ortam(vec3 r){ vec3 c=mix(uAl,uSu,smoothstep(-.5,.7,r.y)); vec2 q=r.xy/(.35+abs(r.z));
  c+=vec3(.95,1.05,1.2)*kut(q-vec2(-.35,1.05),vec2(.62,.10),.12)*2.6; c+=vec3(.25,.85,1.15)*kut(q-vec2(-1.25,.15),vec2(.10,.62),.22)*1.7; c+=vec3(1.15,.38,.74)*kut(q-vec2(1.25,.10),vec2(.10,.62),.22)*1.6; c+=vec3(1.1,.75,.35)*kut(q-vec2(.1,-1.2),vec2(.8,.06),.2)*.6; return c; }
`;
/** Ön cam: 42 delikli kalın levha. uL: 7x6 taş ışığı dokusu (taşların rengi cama sızar) */
export const CAM_V = `varying vec3 vP, vN, vW; void main(){ vP=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const CAM_F = ORTAM + `varying vec3 vP, vN, vW; uniform sampler2D uL; uniform vec3 uC0, uC1, uK, uSira; uniform vec4 uSol; uniform float uT, uEg, uB, uKaz; 
void main(){ vec3 N=normalize(vN), V=normalize(cameraPosition-vW); float nv=clamp(dot(N,V),0.,1.), fr=pow(1.-nv,3.);
  vec2 g=vec2(vP.x+3.5,vP.y-uB), h=fract(g)-.5; float ic=step(0.,g.x)*step(g.x,7.)*step(0.,g.y)*step(g.y,6.); float d=length(h)-.425; float yuz=smoothstep(.75,.98,abs(N.z));
  vec3 L=texture2D(uL,g/vec2(7.,6.)).rgb; vec2 e=vec2(.32/7.,.32/6.); vec3 Lb=(texture2D(uL,g/vec2(7.,6.)+vec2(e.x,0.)).rgb+texture2D(uL,g/vec2(7.,6.)-vec2(e.x,0.)).rgb+texture2D(uL,g/vec2(7.,6.)+vec2(0.,e.y)).rgb+texture2D(uL,g/vec2(7.,6.)-vec2(0.,e.y)).rgb)*.25;
  float y=clamp(g.y/6.,0.,1.); vec3 c=mix(uC0,uC1,y*.75+.25*sin(vP.x*.5+.6)*.5);
  c+=uC1*exp(-max(d,0.)*13.)*.42*ic;                         // delik ağzında birikmiş ışık
  c+=(L*.55+Lb*.65)*(.30+.9*exp(-max(d,0.)*9.))*ic;            // komşu taşların rengi cama sızar
  float bant=vP.x*.62+vP.y*.38-uEg*7.; float par=smoothstep(.0,.35,sin(bant*1.05-1.2)-.55)*.55+smoothstep(.0,.2,sin(bant*1.05-2.1)-.83)*.5; c+=vec3(.62,.78,1.)*par*.20*yuz; // eğince yüzen cam parıltısı
  vec3 R=reflect(-V,N); c+=ortam(R)*(.05+.95*fr)*mix(1.35,.8,yuz);
  float kn=1.-yuz; c+=uK*kn*(.16+.55*smoothstep(-.1,.9,N.y)+.25*smoothstep(.2,1.,-N.x)); // pahlı kenarlar ışık tutar
  c+=uSira*exp(-abs(d-.012)*46.)*.55*uSol.w*ic*(1.-smoothstep(.35,1.1,abs(g.x-uSol.x)));    // seçili sütunun ağızları yanar
  c*=1.-.45*uKaz; float ag=exp(-max(d,0.)*24.)*ic, sol=max(0.,dot(normalize(h+1e-4),normalize(vec2(-.6,.8)))); c+=uK*ag*(.10+.95*pow(sol,3.))*yuz;   // ağızların sol üstü ışığı yakalar
  float a=mix(.95,.50+.10*y,yuz)+fr*.3+par*.10*yuz; a=mix(a,.97,exp(-max(d,0.)*15.)*.62*ic); gl_FragColor=vec4(c,clamp(a,0.,1.)); }`;
/** Taşların arkasındaki tek levha: delik içi derinliği (iç duvar, gölge) */
export const ARKA_V = `varying vec3 vP, vW, vE; uniform vec3 uGoz; void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vE=uGoz-position; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const ARKA_F = `varying vec3 vP, vW, vE; uniform sampler2D uL; uniform vec3 uC0, uC1, uSira; uniform vec4 uSol, uHed; uniform float uB, uT, uSat;
void main(){ vec2 g=vec2(vP.x+3.5,vP.y-uB); vec2 s=vE.xy/vE.z*.42; vec2 h=fract(g)-.5; vec2 h2=h+s*.5; float r=length(h2); vec2 q=floor(g);
  vec3 c=uC0*.35; float ici=1.-smoothstep(.40,.47,length(h)); float duvar=mix(1.,smoothstep(.30,.47,r),ici); c+=uC1*duvar*(.10+.22*mix(.5,smoothstep(-.3,.45,-h2.y),ici)); vec3 L=texture2D(uL,g/vec2(7.,6.)).rgb; c+=L*.30; float a=mix(.58,.90,duvar);
  float sc=1.-smoothstep(.45,.6,abs(g.x-uSol.x)); float isik=sc*uSol.w*(.10+.16*smoothstep(uSol.y,6.4,g.y))*step(uSol.y-.02,g.y); c+=uSira*isik; // sütun ışığı
  float sb=(1.-smoothstep(.40,.56,abs(g.y-.5-uSat)))*step(-.5,uSat); c+=uSira*sb*(.20+.12*sin(uT*4.+g.x*1.4)); // itilecek satır
  float hed=step(abs(q.x-uHed.x),.1)*step(abs(q.y-uHed.y),.1)*uHed.w; float hr=length(h); c+=uSira*hed*(exp(-abs(hr-.35)*26.)*(.8+.35*sin(uT*5.))+.14*smoothstep(.38,.1,hr)); a=max(a,hed*exp(-abs(hr-.35)*20.));
  gl_FragColor=vec4(c,a); }`;
/** Taş: içi ışıyan cam. aS: (kabartma no, A→B renk, parlama, karartma)  aT: (altın, buz, beyaz patlama, saydamlık) */
export const TAS_V = `attribute vec4 aS, aT; varying vec4 vS, vT; varying vec3 vP, vN, vW, vTx, vTy; void main(){ vS=aS; vT=aT; vP=position; mat3 m=mat3(modelMatrix)*mat3(instanceMatrix); vN=normalize(m*normal); vTx=normalize(m*vec3(1.,0.,0.)); vTy=normalize(m*vec3(0.,1.,0.)); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const TAS_F = ORTAM + `varying vec4 vS, vT; varying vec3 vP, vN, vW, vTx, vTy; uniform sampler2D uAt; uniform float uT; uniform vec3 uA0,uA1,uA2,uB0,uB1,uB2;
float kab(vec2 p){ vec2 q=clamp(p*.93+.5,0.,1.); float n=floor(vS.x+.5); return texture2D(uAt,(vec2(mod(n,4.),1.-floor(n/4.))+q)/vec2(4.,2.)).r; }
void main(){ if(vT.w<.02) discard; vec3 N=normalize(vN), V=normalize(cameraPosition-vW); vec2 p=vP.xy; float r=length(p); float on=smoothstep(.3,.8,abs(normalize(vN).z)); vec2 pp=vec2(p.x*sign(vP.z+1e-4),p.y);
  float k=0.; if(r<.36){ k=kab(pp); float e=.016; vec2 gr=vec2(kab(pp+vec2(e,0.))-kab(pp-vec2(e,0.)),kab(pp+vec2(0.,e))-kab(pp-vec2(0.,e))); N=normalize(N-(vTx*gr.x*sign(vP.z+1e-4)+vTy*gr.y)*.95); }
  float nv=clamp(dot(N,V),0.,1.), fr=pow(1.-nv,3.); vec3 c0=mix(uA0,uB0,vS.y), c1=mix(uA1,uB1,vS.y), c2=mix(uA2,uB2,vS.y);
  float nab=.5+.5*sin(uT*3.2+vW.x); c0=mix(c0,vec3(.50,.17,.01),vT.x); c1=mix(c1,vec3(.98,.50,.07),vT.x); c2=mix(c2,vec3(1.55,1.22,.62),vT.x);
  float ic=1.-smoothstep(.05,.44,length(p-vec2(-.03,-.12))); vec3 c=mix(c0,c1,.30+.62*ic+.25*N.y);            // alttan aydınlanan cam gövde
  float hal=smoothstep(.335,.36,r)*(1.-smoothstep(.375,.41,r)); c*=1.-hal*.30; c+=c1*.55*smoothstep(.40,.455,r);   // oyuk ve bilezik
  float kk=smoothstep(.35,.65,k); c=mix(c,c2,kk*(.86+.14*nab*vT.x)); c+=c1*k*(1.-k)*.9;                              // kabartma
  vec3 Lg=normalize(vec3(-.35,.8,.55)); float sp=pow(max(dot(N,normalize(Lg+V)),0.),60.); c+=vec3(1.)*sp*1.1; c+=ortam(reflect(-V,N))*(.045+.85*fr);
  c+=c1*vS.z*(.65+.9*fr+.5*ic)+vec3(1.)*vT.z*1.8; vec3 bz=vec3(.62,.86,1.05); c=mix(c,bz*(dot(c,vec3(.4))*.7+.30),vT.y*.62);
  float g=dot(c,vec3(.25,.55,.2)); c=mix(c,vec3(g)*vec3(.5,.55,.8),vS.w*.62)*(1.-vS.w*.62); gl_FragColor=vec4(c,vT.w); }`;
/** Donmuş sütun: aşağıdan yukarı büyüyen kırağı. uD[7]: sütun başına 0..1 */
export const BUZ_V = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
export const BUZ_F = `varying vec3 vP; uniform float uD[7], uB, uT; 
vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
vec3 vor(vec2 x){ vec2 n=floor(x),f=fract(x),mr=vec2(0.); float a=8.,b=8.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)),o=h2(n+g),r=g+o-f; float d=dot(r,r); if(d<a){ b=a;a=d;mr=r; } else if(d<b) b=d; } return vec3(sqrt(a),sqrt(b)-sqrt(a),mr.x); }
void main(){ vec2 g=vec2(vP.x+3.5,vP.y-uB); float c=floor(g.x),q=0.; for(int i=0;i<7;i++) if(abs(float(i)-c)<.5) q=uD[i]; if(q<.01||g.x<0.||g.x>7.) discard; float x=fract(g.x)-.5; vec3 v=vor(g*vec2(2.6,2.1)), w=vor(g*vec2(7.5,6.)+3.); 
  float sinir=q*7.6-.6+.5*sin(g.x*9.)+w.x*.6; float m=smoothstep(0.,.5,sinir-g.y); float ken=smoothstep(.30,.52,abs(x)+.10*v.x); float cat=1.-smoothstep(.0,.09,v.y), cat2=1.-smoothstep(.0,.14,w.y);
  vec3 col=mix(vec3(.30,.62,.92),vec3(.80,.95,1.05),ken*.8+cat*.5)+vec3(.5,.8,1.)*cat*.6+vec3(.9,1.,1.1)*pow(max(0.,sin(v.z*9.+g.y*2.+uT*.7)),24.)*.55; float on=smoothstep(.55,0.,abs(sinir-g.y))*step(q,.97); col+=vec3(.8,1.3,1.6)*on;
  float a=m*(.34+.52*ken+.42*cat+.14*cat2); gl_FragColor=vec4(col,clamp(a,0.,.94)); }`;
/** Yıldırım/ışık şeridi: genişlik boyunca yumuşak, ortası beyaz */
export const SIM_F = `varying vec2 vUv; uniform vec3 uC; uniform float uO; void main(){ float x=abs(vUv.y*2.-1.); float a=exp(-x*x*5.)*.6+smoothstep(.34,.0,x)*1.6; vec3 c=mix(uC,vec3(1.8),smoothstep(.45,.0,x)); gl_FragColor=vec4(c*a*uO,a*uO); }`;
