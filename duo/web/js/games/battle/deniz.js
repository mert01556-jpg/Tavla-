// Gece denizi: tek düzlem, tek shader. Dalga, ay parıltısı, fener ışığı, patlama ışığı, ızgara, radar taraması ve kare işaretleri burada çizilir.
import { THREE, loadTexture } from '../../shared/gfx3d.js';

/** Bütün malzemelerin paylaştığı ışık: ay, şimşek, patlama, fener, sis */
export const ISIK = () => ({ ay: { value: new THREE.Vector3(-.45, .62, -.65).normalize() }, simsek: { value: 0 }, pat: { value: new THREE.Vector4(0, 0, 0, 0) }, patR: { value: new THREE.Color('#ffae5c') }, fen: { value: new THREE.Vector4(0, 0, 1, 0) }, sisR: { value: new THREE.Color('#23265c') } });

export async function denizKur(stage, isik, { N, merkez, renk }) {
  const su = await loadTexture('assets/games/battle/su.webp', { srgb: false, repeat: 1 }); su.anisotropy = 4; su.generateMipmaps = true; su.minFilter = THREE.LinearMipmapLinearFilter;
  const veri = [0, 1].map(() => { const t = new THREE.DataTexture(new Uint8Array(N * N * 4), N, N); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; });
  const U = { ...isik, t: stage.uniforms.time, su: { value: su }, h0: { value: veri[0] }, h1: { value: veri[1] }, N: { value: N }, m0: { value: merkez[0] }, m1: { value: merkez[1] }, r0: { value: new THREE.Color(renk[0]) }, r1: { value: new THREE.Color(renk[1]) }, an: { value: new THREE.Color('#ffd27a') }, izgara: { value: new THREE.Vector2(1, 1) }, tara: { value: 1 }, fir: { value: 0 }, dal: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -9, 0)) }, son: { value: new THREE.Vector4(0, 0, 0, -9) } };
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `precision highp float; varying vec3 w; uniform sampler2D su,h0,h1; uniform float t,N,simsek,tara,fir; uniform vec2 m0,m1,izgara; uniform vec3 ay,r0,r1,patR,sisR,an; uniform vec4 pat,fen,son; uniform vec4 dal[4];
      float ln(float d,float a,float k){ return 1.-smoothstep(a,a+k,abs(d)); }
      void main(){
        vec2 p=w.xz; vec3 V=cameraPosition-w; float uz=length(V); V/=uz;
        vec2 b0=p-m0,b1=p-m1; bool ben=abs(b1.y)<abs(b0.y); vec2 b=ben?b1:b0; vec3 rk=ben?r1:r0; float gz=ben?izgara.y:izgara.x;
        vec2 u1=p*.047+vec2(.011,.006)*t, u2=mat2(.8,-.6,.6,.8)*p*.115+vec2(-.013,.017)*t, u3=p*.31+vec2(.03,-.022)*t;
        vec3 a=texture2D(su,u1).rgb, c=texture2D(su,u2).rgb, d=texture2D(su,u3).rgb; float yk=1./(1.+uz*.018);
        vec2 s=(a.xy-.5)*.95+(c.xy-.5)*.8+(d.xy-.5)*.55*yk; s*=1.+fir*.35;
        // çarpma dalgaları
        for(int i=0;i<4;i++){ vec4 q=dal[i]; float yas=t-q.z; if(yas>0.&&yas<2.6){ vec2 e=p-q.xy; float r=length(e)+.001; float f=yas*2.6; float g=exp(-pow((r-f)*1.9,2.))*q.w*(1.-yas/2.6); s+=e/r*g*sin((r-f)*7.)*1.1; } }
        float h=a.b*.5+c.b*.32+d.b*.18;
        vec3 n=normalize(vec3(-s.x,1.05,-s.y)); float nv=max(dot(n,V),0.); float fr=.03+.97*pow(1.-nv,5.); vec3 R=reflect(-V,n); R.y=abs(R.y);
        vec3 gok=mix(vec3(.13,.09,.30),vec3(.018,.04,.15),smoothstep(0.,.75,R.y)); gok+=vec3(.32,.34,.62)*simsek*.8;
        float ad=max(dot(R,ay),0.); vec3 ayr=vec3(.75,.86,1.);
        vec3 k=mix(vec3(.0035,.016,.058),vec3(.014,.085,.17),smoothstep(.25,.95,h)); k+=vec3(.02,.13,.17)*pow(smoothstep(.45,1.,h),2.)*.8;
        k=mix(k,gok,clamp(fr*1.1,0.,1.)); k+=ayr*(pow(ad,60.)*.24+pow(ad,420.)*1.45)+vec3(.12,.2,.42)*pow(ad,9.)*.16;
        float kop=smoothstep(.66-fir*.1,.98-fir*.1,h+(d.b-.5)*.35); k+=vec3(.35,.5,.68)*kop*(.16+simsek*.4);
        k*=1.+simsek*1.5; k+=vec3(.05,.06,.13)*simsek;
        // patlama ışığı
        if(pat.w>.001){ vec3 e=pat.xyz-w; float r2=dot(e,e); vec3 l=e/sqrt(r2+.01); float sp=pow(max(dot(R,l),0.),22.); k+=patR*pat.w*(max(dot(n,l),0.)*.45+sp*2.2)/(1.+r2*.22); }
        // fener huzmesi
        if(fen.w>.001){ vec2 e=p-fen.xy; float r=length(e)+.01; float an2=dot(e/r,vec2(cos(fen.z),sin(fen.z))); float bm=smoothstep(.965,1.,an2)*exp(-r*.045)*smoothstep(.3,2.,r); k+=vec3(1.,.72,.38)*bm*fen.w*(.05+.5*pow(max(0.,h),3.)); }
        // --- tahta ---
        vec2 l=b+N*.5; float px=max(fwidth(l.x),fwidth(l.y))*1.05; float ic=step(0.,l.x)*step(0.,l.y)*step(l.x,N)*step(l.y,N); vec2 dk=max(-l,l-N); float dis=max(dk.x,dk.y);
        if(gz>.001&&dis<1.4){
          vec3 g=vec3(0.); float ka=0.; vec3 kr=rk*rk*1.1;
          if(ic>.5){
            vec2 hc=floor(l),q=fract(l)-.5; vec2 tu=(hc+.5)/N; vec4 v=ben?texture2D(h1,tu):texture2D(h0,tu); float st=floor(v.r*255.+.5), nis=v.g, r=length(q); vec2 aq=abs(q);
            k=mix(k,k*.62+kr*.032,gz); float dama=mod(hc.x+hc.y,2.); g+=kr*.016*dama;
            float w2=.012+px*.45; float iz=max(ln(aq.x-.5,w2,px),ln(aq.y-.5,w2,px)); g+=kr*iz*.42;
            if(!ben&&tara>.01){ vec2 e=l-N*.5; float an3=atan(e.y,e.x)/6.2832; float sw=fract(an3-t*.13); float r3=length(e)/N; g+=kr*(pow(sw,5.)*.15+pow(sw,26.)*.12+pow(sw,150.)*.42*smoothstep(1.,.994,sw))*tara*smoothstep(.75,.6,r3)*(.6+.8*h); g+=kr*ln(r3-fract(t*.13)*.0-.25,.0015,px/N)*.12*tara+kr*ln(r3-.48,.0015,px/N)*.10*tara; }
            if(st>.5){
              if(st<1.5){ float y=t-son.w; float yn=(son.z>.5&&distance(hc,son.xy)<.5&&y<1.2)?1.-y/1.2:0.; g+=vec3(.55,.75,1.)*(ln(r-.25,.012,px)*.42+(1.-smoothstep(.10,.10+px,r))*.95)*(1.+yn*2.); }
              else if(st<2.5){ float pu=.75+.25*sin(t*6.+hc.x*2.+hc.y); g+=vec3(1.,.16,.045)*(.32*pu+ln(max(aq.x,aq.y)-.43,.022,px)*1.5)+vec3(1.,.45,.1)*exp(-r*r*14.)*.7*pu; k*=.6; }
              else if(st<3.5){ float ht=ln(fract((q.x+q.y)*3.+.0)-.5,.12,px*3.); k*=.38; g+=vec3(.62,.05,.05)*(.10+ht*.22+ln(max(aq.x,aq.y)-.47,.018,px)*.8); }
              else if(st<4.5){ g+=vec3(.3,.5,.8)*(1.-smoothstep(.055,.055+px,r))*.75; k*=.86; }
              else if(st<5.5){ float f=fract(t*.9); g+=vec3(1.,.72,.22)*(ln(r-f*.46,.03,px)*(1.-f)*1.3+(1.-smoothstep(.12,.12+px,r))*1.3+.10); }
              else { float ar=ln(fract((q.x-q.y)*2.)-.5,.05,px*2.); g+=vec3(.12,.42,.46)*(.10+ar*(st<6.5?.13:.26)); }
            }
            float ha=v.b*255.; if(ha>.5){ vec3 hr=ha<1.5?vec3(.15,1.,.5):ha<2.5?vec3(1.,.1,.08):an; g+=hr*(.13+ln(max(aq.x,aq.y)-.46,.022,px)*.7); }
            if(nis>.02){ float cr=ln(max(aq.x,aq.y)-.42,.03,px)*step(.2,min(aq.x,aq.y)); g+=mix(an,vec3(1.),.25)*nis*(.16+.06*sin(t*5.)+cr*1.5); }
          }
          float kn=ln(dis,.03,px)*step(-.05,dis); float cz=exp(-max(dis,0.)*5.)*step(0.,dis); g+=kr*(kn*1.7+cz*.16);
          k+=g*gz*(1.+simsek*.3);
        }
        float s2=1.-exp(-pow(max(0.,uz-26.)*.019,1.5)); k=mix(k,sisR*(.32+simsek*.9)+vec3(.0,.006,.02),s2);
        gl_FragColor=vec4(k,1.); }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), m); o.position.set(0, 0, (merkez[0].y + merkez[1].y) / 2); o.frustumCulled = false; o.renderOrder = -10; stage.scene.add(o); let di = 0;
  return { mesh: o, U,
    /** Kare durumları. s: 0 düşman denizi, 1 bizim deniz. nisan: Map/obj kare→0..1; hayal: kare→1 yeşil 2 kırmızı 3 altın */
    yaz(s, K, nisan, hayal) { const d = veri[s].image.data; for (let i = 0; i < N * N; i++) { d[i * 4] = K ? K[i] : 0; d[i * 4 + 1] = nisan?.[i] ? 255 * nisan[i] : 0; d[i * 4 + 2] = hayal?.[i] || 0; d[i * 4 + 3] = 255; } veri[s].needsUpdate = true; },
    dalga(x, z, g = 1) { U.dal.value[di = (di + 1) % 4].set(x, z, U.t.value, g); },
    vurgu(x, y) { U.son.value.set(x, y, 1, U.t.value); } };
}
