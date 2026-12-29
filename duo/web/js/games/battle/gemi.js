// Gemi modelleri: filo.bin okuyucusu, ortak gövde shader'ı (takım neonu, pencere, yanık, su köpüğü) ve gemi nesnesi.
import { THREE } from '../../shared/gfx3d.js';
import { TIP } from './kural.js';
let onbellek;
export async function modeller() {
  return onbellek ||= (async () => { const b = await (await fetch(new URL('../../../assets/games/battle/filo.bin', import.meta.url))).arrayBuffer(), n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = {};
    for (const k in H) { const h = H[k], of = 4 + n + h.o; o[k] = { L: h.L, s: h.s, i16: new Int16Array(b.slice(of, of + h.v * 16)), ix: new Uint16Array(b.slice(of + h.v * 16, of + h.v * 16 + h.i * 2)) }; } return o; })().catch(e => { onbellek = null; throw e; });
}
export function geometri(m) { const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(new Uint8Array(m.i16.buffer), 16), i16 = new THREE.InterleavedBuffer(m.i16, 8), i8 = new THREE.InterleavedBuffer(new Int8Array(m.i16.buffer), 16);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(i16, 3, 0, true)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(i8, 3, 8, true)); g.setAttribute('kod', new THREE.InterleavedBufferAttribute(ib, 1, 6, false)); g.setAttribute('renk', new THREE.InterleavedBufferAttribute(ib, 3, 12, true)); g.setIndex(new THREE.BufferAttribute(m.ix, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.75); return g; }

export function malzeme(stage, isik, takim, L = 1, s = 1) {
  return new THREE.ShaderMaterial({ uniforms: { ...isik, t: stage.uniforms.time, tk: { value: new THREE.Color(takim) }, L: { value: L }, s: { value: s }, yan: { value: new Float32Array(5) }, olu: { value: 0 }, ton: { value: new THREE.Vector4(0, 0, 0, 0) }, gor: { value: 1 }, guc: { value: 1 } }, transparent: false,
    vertexShader: 'attribute float kod; attribute vec3 renk; varying vec3 n,w,l,c; varying float k; uniform float s; void main(){ l=position*s; k=kod; c=pow(renk,vec3(2.2)); vec4 p=modelMatrix*vec4(l,1.); w=p.xyz; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `precision highp float; varying vec3 n,w,l,c; varying float k; uniform float t,simsek,L,olu,gor,guc,yan[5]; uniform vec3 ay,tk,patR,sisR; uniform vec4 pat,ton,fen;
      float hs(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ if(gor<.995&&ns(l*9.)>gor) discard; vec3 N=normalize(n),V=normalize(cameraPosition-w); vec3 a=c; float par=20.,sp=.25; vec3 tl=tk*tk;
        if(k<.5){ a=c*mix(vec3(.75),mix(tl,tk,.25),.9)*1.05; sp=.5; par=34.; } else if(k<1.5){ float d=fract(l.z*15.); a*=1.12; a*=.72+.28*smoothstep(.02,.12,d)*smoothstep(1.,.9,d); a*=.86+.28*hs(vec3(floor(l.z*15.),floor(l.x*2.6+hs(vec3(floor(l.z*15.)))*3.),1.)); sp=.12; } else if(k<2.5){ a=c*mix(vec3(1.),tk,.24); sp=.4; } else if(k<3.5) { a*=.8; sp=.34; par=40.; } else if(k>6.5){ a*=.8+.6*ns(l*5.); a=mix(a,vec3(.05,.17,.11),smoothstep(.45,.9,N.y)*ns(l*3.)*.8); a=mix(a,vec3(.02,.03,.06),smoothstep(.35,.0,w.y)); }
        float ya=0.; { float q=(l.x/L+.5)*L; float ix=clamp(q,0.,L-.01); for(int i=0;i<5;i++){ float f=float(i); if(f<L) ya=max(ya,yan[i]*smoothstep(.85,.35,abs(ix-f-.5))); } } float ng=ns(l*11.); ya=clamp(max(ya,olu)*(.55+.75*ng),0.,1.);
        a=mix(a,vec3(.018,.016,.02),ya*mix(.93,.78,olu));
        float df=max(dot(N,ay),0.), hm=.5+.5*N.y; vec3 I=vec3(.72,.80,1.08)*df*1.65+mix(vec3(.10,.09,.22),vec3(.30,.36,.66),hm)*.95+tl*.16*(1.-hm)*(1.-olu); I+=vec3(1.1,1.2,1.7)*simsek*(.35+df);
        vec3 H=normalize(V+ay); vec3 o=a*I+vec3(.7,.82,1.)*pow(max(dot(N,H),0.),par)*sp*(1.-ya); float rm=pow(1.-max(dot(N,V),0.),3.); o+=(tl*.35+vec3(.12,.15,.3))*rm*(1.-ya*.8);
        if(pat.w>.001){ vec3 e=pat.xyz-w; float r2=dot(e,e); o+=a*patR*pat.w*max(dot(N,e/sqrt(r2+.01))*.6+.4,0.)*2.4/(1.+r2*.5); }
        o+=vec3(1.,.28,.05)*smoothstep(.55,.8,ya)*smoothstep(.62,.9,ns(l*16.+vec3(0.,-t*.7,0.)))*(1.-olu*.6)*2.2;
        if(k>3.5&&k<4.5){ vec3 q=mix(tl,tk,.35); o=q*(1.55+.18*sin(t*2.2+l.x*2.))*guc*(1.-max(ya*.95,olu*.94))+vec3(.012); } if(k>4.5&&k<5.5){ o=vec3(1.,.62,.24)*1.45*guc*(1.-max(ya,olu)*.97)+vec3(.01,.01,.014); }
        o=mix(o,ton.rgb,ton.a*(.35+.65*rm)); float uz=length(cameraPosition-w); float s2=1.-exp(-pow(max(0.,uz-26.)*.019,1.5)); o=mix(o,sisR*(.32+simsek*.9)+vec3(.0,.006,.02),s2*(k>3.5&&k<5.5?.45:1.)); gl_FragColor=vec4(o,1.); }` });
}
const KG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
/** Gemi: grup, su izi, sallanma, yanma, batma */
export function gemiYap(stage, isik, mdl, tip, takim) {
  const id = TIP[tip].id, m = mdl[id], boy = TIP[tip].boy, mat = malzeme(stage, isik, takim, boy, m.s), mesh = new THREE.Mesh(geometri(m), mat), grp = new THREE.Group(), ic = new THREE.Group(); ic.add(mesh); grp.add(ic); const gen = { ucak: .36, zirhli: .33, muhrip: .28, denizalti: .2, hucum: .24 }[id];
  const iz = new THREE.Mesh(KG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: stage.uniforms.time, tk: mat.uniforms.tk, b: { value: new THREE.Vector4(boy - .3, gen, boy + 1.2, 2.0) }, o: { value: 1 }, olu: mat.uniforms.olu }, vertexShader: 'varying vec2 v; uniform vec4 b; void main(){ v=vec2(uv.x-.5,uv.y-.5)*b.zw; vec3 p=vec3(position.x*b.z,0.,position.z*b.w); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: `varying vec2 v; uniform float t,o,olu; uniform vec4 b; uniform vec3 tk; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); } float n(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float tp=smoothstep(b.x*.5,b.x*.12,v.x); float wd=b.y*(v.x>0.?mix(.12,1.,tp):1.); vec2 q=vec2(max(abs(v.x)-b.x*.5+.1,0.),v.y); float d=(q.x>0.?length(vec2(q.x,max(abs(v.y)-wd,0.))):abs(v.y)-wd); float k=n(v*7.+vec2(t*.9,t*.3))*.6+n(v*15.-t*.7)*.4;
        float kp=smoothstep(.13,.0,abs(d-.015-.03*sin(t*1.6)))*smoothstep(.34,.7,k); float gl=exp(-max(d,0.)*7.)*.5; float ka=smoothstep(.02,-.06,d)*.55+exp(-max(d,0.)*9.)*.35; gl_FragColor=vec4((vec3(.5,.66,.85)*kp*.55+tk*tk*gl*1.15*(1.-olu))*o,(ka*.6+kp*.2)*o); }` })); iz.position.y = .012; iz.renderOrder = 1; grp.add(iz);
  const fz = Math.random() * 6; let y = 0, bat = 0, batT = 0, film = 0, fT = 0, fS = 3, son = 1, fz2 = 0, bY = 0, bZ = 0; const ys = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const g = { grp, ic, mesh, mat, iz, tip, boy, id, yuk: 0, sal: 0, yer: null, battiMi: false,
    koy([c, d], N, mk) { g.yer = [c, d]; grp.position.set((c % N) - N / 2 + (d ? .5 : boy / 2) + mk.x, 0, (c / N | 0) - N / 2 + (d ? boy / 2 : .5) + mk.y); grp.rotation.y = d ? Math.PI / 2 : 0; return g; },
    /** gövde ekseninde k. bölmenin dünya konumu (vuruş karesi) */ yak(c, N) { const [g0, d] = g.yer; const k = d ? (c / N | 0) - (g0 / N | 0) : c % N - g0 % N; g.mat.uniforms.yan.value[d ? boy - 1 - k : k] = 1; },
    batir(hizli) { g.battiMi = true; bat = hizli ? 1 : .001; batT = hizli ? 1 : 0; }, kipirda(s) { g.sal = s; },
    /** Yakın çekimde batış: bir ucu havaya kalkar, gövde suya kayar. yon: kalkan uç (+1/-1 yerel x). enkaz() ile tahtadaki yanık haline döner */
    filmBat(yon, sure) { g.battiMi = true; film = yon; fT = 0; fS = sure; son = 0; mat.uniforms.yan.value.fill(.5, 0, boy); }, enkaz() { if (!film) return; film = 0; bat = batT = 1; mat.uniforms.yan.value.fill(1, 0, boy); },
    tick(dt, t) { if (bat && batT < 1) batT = Math.min(1, batT + dt / 3.4); const q = batT * batT * (3 - 2 * batT); y += (g.yuk - y) * (1 - Math.exp(-dt * 14)); g.sal *= Math.exp(-dt * 2.2); mat.uniforms.olu.value = q; iz.material.uniforms.o.value = (1 - Math.min(1, y * 2.5)) * (1 - q * .75);
      ic.position.y = Math.sin(t * 1.15 + fz) * .022 * (1 - q) + y - q * .2; ic.rotation.x = Math.sin(t * .9 + fz * 1.7) * .035 * (1 - q) + Math.sin(t * 13) * g.sal * .12 + q * .42 * (fz > 3 ? 1 : -1); ic.rotation.z = Math.sin(t * .75 + fz) * .014 * (1 - q) + Math.sin(t * 11 + 1) * g.sal * .05 + q * .13 * (fz > 3 ? 1 : -1);
      if (film) { fT = Math.min(1, fT + dt / fS); const k = ys(.06, .6, fT); bZ = film * k * (.5 - boy * .025); bY = -ys(.3, 1, fT) * (.32 + boy * .25); fz2 = Math.sin(t * 31) * .012 * (1 - fT); ic.rotation.x += k * .3 * (fz > 3 ? 1 : -1); mat.uniforms.olu.value = ys(.55, 1, fT) * .7; iz.material.uniforms.o.value = 1 - ys(.4, 1, fT); } else if (son < 1) { son = Math.min(1, son + dt * 2.4); const k = 1 - ys(0, 1, son); bZ *= k; bY *= k; fz2 = 0; }
      if (son < 1 || film) { ic.position.y += bY; ic.rotation.z += bZ + fz2; } },
    sil() { grp.removeFromParent(); mesh.geometry.dispose(); mat.dispose(); iz.material.dispose(); } };
  return g;
}
