// 3B masa: pişmiş (Cycles) masa dokusu + gerçekten yuvarlanan toplar, üç lambanın yansıması, yumuşak gölgeler, ıstaka, nişan ışıkları.
import { createStage, THREE, createParticles, loadTexture } from '../../shared/gfx3d.js';
import { clamp, damp, lerp, ease } from '../../core/util.js';
import { W, L, R, EN, BOY, CEPLER } from './masa.js';
import { N } from './fizik.js';
import { ISTAKALAR, istakaDoku } from './istaka.js';

export const TOP_RENK = ['#f6f1e4', '#f4b51c', '#1d4fd0', '#dd2430', '#6a2fb0', '#f4711c', '#118a4c', '#94192c', '#17171d'];
export const topRenk = n => TOP_RENK[n > 8 ? n - 8 : n];
export const CUHA = { yesil: '#1d7d59', lacivert: '#234a98', bordo: '#8a2742' };
const GX = 2.4, GY = 4.2, LAMBA = [[0, -.62], [0, 0], [0, .62]], LH = .78, FOV = 20;
const CIZ = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';

function rakamlar() { // 4×4 sayı atlası (yalnız mürekkep)
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (let n = 1; n < 16; n++) { const x = (n % 4) * 256 + 128, y = (n >> 2) * 256 + 128; g.font = `800 ${n > 9 ? 176 : 204}px "Baloo 2",sans-serif`; const m = g.measureText(n); g.fillText(n, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); if (n === 6 || n === 9) g.fillRect(x - 46, y + 92, 92, 15); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.flipY = false; return t;
}
const seritMat = (renk, o = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
  uniforms: { c: { value: new THREE.Color(renk) }, a: { value: 1 }, s0: { value: o.bas ?? 1 }, s1: { value: o.son ?? 1 }, boy: { value: 1 }, en: { value: 1 }, kes: { value: o.kes || 0 }, t: { value: 0 } }, vertexShader: CIZ,
  fragmentShader: 'varying vec2 vUv; uniform vec3 c; uniform float a,s0,s1,boy,en,kes,t; void main(){ float y=abs(vUv.y-.5)*2.; float k=1.-smoothstep(.45,1.,y); k*=mix(s0,s1,vUv.x); float u=vUv.x*boy; k*=smoothstep(0.,.006,u)*smoothstep(0.,.006,boy-u); if(kes>0.) k*=smoothstep(.0,.12,abs(fract((u-t)/kes)-.5)*2.-.28); gl_FragColor=vec4(c,a*k); }' });
const halkaMat = renk => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { c: { value: new THREE.Color(renk) }, a: { value: 1 }, r: { value: .8 }, w: { value: .06 }, dolu: { value: 0 }, capraz: { value: 0 } }, vertexShader: CIZ,
  fragmentShader: 'varying vec2 vUv; uniform vec3 c; uniform float a,r,w,dolu,capraz; void main(){ vec2 p=(vUv-.5)*2.; float d=length(p), f=fwidth(d)*1.2; float k=1.-smoothstep(w,w+f,abs(d-r)); k=max(k,exp(-pow((d-r)/.16,2.))*.28); k=max(k,dolu*(1.-smoothstep(r,r+f,d))); vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071; float x=min(abs(q.x),abs(q.y)); k=max(k,capraz*(1.-smoothstep(w*1.1,w*1.1+f,x))*step(max(abs(q.x),abs(q.y)),r*.62)); gl_FragColor=vec4(c,a*k); }' });

export async function kurSahne(ctx, { cuha = 'yesil' } = {}) {
  const st = createStage(ctx, { fov: FOV, bloom: .42, threshold: .92, shadows: false, vignette: .16, near: .5, far: 40, maxDpr: 2, contrast: .1, saturation: 1.08 }), { scene, camera } = st, yok = [];
  const kap = { isik: { value: 1 }, isikR: { value: new THREE.Color(1, 1, 1) }, zaman: { value: 0 }, bounce: { value: new THREE.Color(CUHA[cuha] || CUHA.yesil).multiplyScalar(.5) } };
  // ---- masa: iki katman (üstte cep delikli resim, altta karanlık çanak) ----
  const doku = await loadTexture(`assets/games/pool/masa-${cuha in CUHA ? cuha : 'yesil'}.webp`); doku.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(GX, GY), mMasa = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { t: { value: doku }, ...kap, cep: { value: CEPLER.map(c => new THREE.Vector3(c.x, c.y, c.r + .0006)) } },
    vertexShader: 'varying vec2 vUv, vP; void main(){ vUv=uv; vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vUv, vP; uniform sampler2D t; uniform float isik; uniform vec3 isikR; uniform vec3 cep[6];
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ for(int i=0;i<6;i++) if(distance(vP,cep[i].xy)<cep[i].z) discard; vec3 c=texture2D(t,vUv).rgb; vec2 q=vP; float ic=step(abs(q.x),${(W + .046).toFixed(3)})*step(abs(q.y),${(L + .046).toFixed(3)});
        c*=1.+ic*(h(floor(q*1500.))-.5)*.10; gl_FragColor=vec4(c*isik*isikR,1.); }` });
  const masa = new THREE.Mesh(geo, mMasa); masa.position.z = 0; masa.renderOrder = 0; scene.add(masa);
  const mC = new THREE.ShaderMaterial({ toneMapped: false, uniforms: kap, vertexShader: CIZ, fragmentShader: 'varying vec2 vUv; uniform float isik; void main(){ float d=length(vUv-.5)*2.; vec3 c=mix(vec3(.0025,.002,.004),vec3(.030,.022,.024),smoothstep(.45,1.,d)); gl_FragColor=vec4(c*isik,1.); }' });
  for (const c of CEPLER) { const m = new THREE.Mesh(new THREE.CircleGeometry(c.r * 1.25, 40), mC); m.position.set(c.x, c.y, -.1); scene.add(m); }
  // ---- toplar ----
  const g = new THREE.SphereGeometry(R, 40, 26), aR = new Float32Array(N * 4), aP = new Float32Array(N * 3); for (let n = 0; n < N; n++) { const c = new THREE.Color(topRenk(n)); aR.set([c.r, c.g, c.b, n], n * 4); } g.setAttribute('aR', new THREE.InstancedBufferAttribute(aR, 4)); const pA = new THREE.InstancedBufferAttribute(aP, 3); g.setAttribute('aP', pA);
  const atlas = rakamlar(), mT = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { ...kap, at: { value: atlas } },
    vertexShader: 'attribute vec4 aR; attribute vec3 aP; varying vec3 vN, vL, vW; varying vec4 vR; varying float vZ; void main(){ vL=normalize(position); vN=normalize(mat3(instanceMatrix)*vL); vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; vZ=aP.z; vR=aR; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vN, vL, vW; varying vec4 vR; varying float vZ; uniform sampler2D at; uniform float isik; uniform vec3 isikR, bounce;
      void main(){ vec3 n=normalize(vN), l=normalize(vL), V=normalize(cameraPosition-vW); float no=floor(vR.w+.5); vec3 fil=vec3(.90,.865,.78), c=vR.rgb;
        if(no>8.5){ float b=abs(l.y), f=fwidth(b)*.75; c=mix(vR.rgb,fil,smoothstep(.53-f,.53+f,b)); }
        if(no>.5){ vec2 q=vec2(l.z*sign(l.x),l.y); float d=length(q), f=fwidth(d)*.8, k=1.-smoothstep(.47-f,.47+f,d); vec2 u=(q/.47*.5*vec2(-1.,-1.)+.5); vec2 cell=vec2(mod(no,4.),floor(no/4.)); float ink=texture2D(at,(cell+clamp(u,.02,.98))/4.).a; c=mix(c,mix(fil,vec3(.03,.028,.05),ink),k); }
        else { float d=1.; d=min(d,length(l-vec3(1.,0.,0.))); d=min(d,length(l+vec3(1.,0.,0.))); d=min(d,length(l-vec3(0.,1.,0.))); d=min(d,length(l+vec3(0.,1.,0.))); d=min(d,length(l-vec3(0.,0.,1.))); d=min(d,length(l+vec3(0.,0.,1.))); float f=fwidth(d); c=mix(vec3(.80,.10,.14),c,smoothstep(.17-f,.17+f,d)); }
        vec3 dif=vec3(.13,.15,.24)*(.6+.4*n.z)+bounce*max(0.,.55-n.z*.55)*.9, sp=vec3(0.), r=reflect(-V,n);
        for(int i=0;i<3;i++){ vec3 P=vec3(0.,(float(i)-1.)*.62,${LH}); vec3 Ld=P-vW; float d2=dot(Ld,Ld); Ld*=inversesqrt(d2); dif+=vec3(1.,.90,.74)*max(0.,dot(n,Ld))*.40/(.35+d2);
          float t=(${LH}-vW.z)/max(r.z,.05); vec2 h=vW.xy+r.xy*t-P.xy; float e=length(h); if(r.z>.05) sp+=vec3(1.,.95,.86)*((1.-smoothstep(.10,.17,e))*1.9+.10*exp(-e*e*5.)); }
        float fr=pow(1.-max(0.,dot(n,V)),4.); sp*=.62+.38*fr; vec3 kenar=mix(vec3(.10,.42,.62),vec3(.62,.16,.36),smoothstep(-.6,.6,n.x-n.y*.6)); vec3 o=c*dif*1.08+sp+kenar*fr*.42;
        o*=mix(1.,.55,smoothstep(.72,1.,1.-dot(n,V))); o*=smoothstep(-.085,.012,vZ); gl_FragColor=vec4(o*isik*isikR,1.); }` });
  const top = new THREE.InstancedMesh(g, mT, N); top.frustumCulled = false; top.renderOrder = 6; scene.add(top);
  // gölge: üç lambadan üç yumuşak leke + temas karası
  const gG = new THREE.PlaneGeometry(1, 1); gG.setAttribute('aP', pA); const mG = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: kap, vertexShader: `attribute vec3 aP; varying vec2 vQ, vB; varying float vZ; void main(){ vB=aP.xy; vZ=aP.z; vQ=aP.xy+position.xy*${(R * 7).toFixed(4)}; gl_Position=projectionMatrix*viewMatrix*vec4(vQ,.0008,1.); }`,
    fragmentShader: `varying vec2 vQ, vB; varying float vZ; void main(){ if(abs(vQ.x)>${W.toFixed(3)}||abs(vQ.y)>${L.toFixed(3)}||vZ<.02) discard; float k=0.; for(int i=0;i<3;i++){ vec2 P=vec2(0.,(float(i)-1.)*.62), o=(vB-P); float m=length(o); vec2 s=vB+o*${(R / (LH - R) * 1.15).toFixed(4)}; float d=distance(vQ,s)/${R.toFixed(4)}; k+=(1.-smoothstep(.45,1.55+m*.5,d))*.36/(.55+m*m*1.3); } float c=distance(vQ,vB)/${R.toFixed(4)}; k+=(1.-smoothstep(.2,1.35,c))*.42; gl_FragColor=vec4(0.,.006,.012,min(k,.86)); }` });
  const golge = new THREE.InstancedMesh(gG, mG, N); golge.frustumCulled = false; golge.renderOrder = 2; scene.add(golge);
  // ---- topun çevresindeki hedef halkaları ----
  const hal = Array.from({ length: N }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), halkaMat('#ffd27a')); m.position.z = .003; m.renderOrder = 3; m.visible = false; scene.add(m); return m; });
  // ---- cep ışıkları ----
  const cepI = CEPLER.map(c => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), halkaMat('#ffd27a')); m.position.set(c.x, c.y, .05); m.scale.setScalar(c.r * 2.9); m.material.uniforms.r.value = .74; m.material.uniforms.w.value = .05; m.renderOrder = 12; m.visible = false; scene.add(m); return m; });
  // ---- nişan ----
  const duz = new THREE.PlaneGeometry(1, 1).translate(.5, 0, 0), serit = (renk, en, o) => { const m = new THREE.Mesh(duz, seritMat(renk, o)); m.position.z = .004; m.renderOrder = 8; m.visible = false; m.en = en; scene.add(m); return m; };
  const koy = (m, x, y, a, b, u) => { const dx = a - x, dy = b - y, d = Math.sqrt(dx * dx + dy * dy); m.visible = d > .004 && u > .01; if (!m.visible) return; m.position.x = x; m.position.y = y; m.rotation.z = Math.atan2(dy, dx); m.scale.set(d, m.en, 1); m.material.uniforms.boy.value = d; m.material.uniforms.a.value = u; };
  const n1 = serit('#ffffff', .0075, { bas: .95, son: .75 }), n1b = serit('#ffffff', .006, { bas: .5, son: 0 }), n2 = serit('#ffe08a', .0095, { bas: 1, son: .15 }), n3 = serit('#ffffff', .006, { bas: .6, son: 0 }), hayal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), halkaMat('#ffffff')); hayal.scale.setScalar(R * 2 / .84); hayal.material.uniforms.r.value = .80; hayal.material.uniforms.w.value = .035; hayal.material.uniforms.dolu.value = .10; hayal.position.z = .005; hayal.renderOrder = 8; hayal.visible = false; scene.add(hayal);
  const el = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), halkaMat('#7fe0a6')); el.scale.setScalar(R * 5.4); el.position.z = .0045; el.renderOrder = 3; el.visible = false; scene.add(el);
  // ---- ıstaka ----
  const BOYU = 1.42, gI = new THREE.CylinderGeometry(.0148, .0062, BOYU, 20, 24, true).translate(0, BOYU / 2, 0).rotateZ(Math.PI / 2); // tepe başlangıçta, −x yönünde uzanır
  const istM = { }, mI = new THREE.ShaderMaterial({ toneMapped: false, transparent: true, uniforms: { ...kap, t: { value: null }, a: { value: 1 }, par: { value: 0 } }, vertexShader: 'varying vec2 vUv; varying vec3 vN; void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vUv; varying vec3 vN; uniform sampler2D t; uniform float isik,a,zaman,par; void main(){ vec4 c=texture2D(t,vec2(vUv.y,vUv.x)); vec3 n=normalize(vN); float d=max(0.,n.z); float s=pow(max(0.,dot(n,normalize(vec3(-.25,.35,.9)))),40.)+.35*pow(max(0.,dot(n,normalize(vec3(.5,-.3,.8)))),16.); vec3 o=c.rgb*(.28+.86*d)+vec3(1.,.95,.85)*s*.55+c.rgb*(1.-c.a)*(1.8+.8*sin(zaman*3.-vUv.y*30.)); gl_FragColor=vec4(o*mix(1.,isik,.8),a); }' });
  const ist = new THREE.Mesh(gI, mI); ist.renderOrder = 14; ist.visible = false; ist.frustumCulled = false; scene.add(ist);
  const istG = new THREE.Mesh(duz, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { a: { value: .5 } }, vertexShader: CIZ, fragmentShader: 'varying vec2 vUv; uniform float a; void main(){ float y=abs(vUv.y-.5)*2.; float k=1.-smoothstep(mix(.12,.0,vUv.x),mix(.35,1.,vUv.x),y); gl_FragColor=vec4(0.,.004,.01,a*k*mix(1.,.55,vUv.x)*smoothstep(0.,.01,vUv.x)); }' })); istG.renderOrder = 5; istG.position.z = .002; istG.visible = false; scene.add(istG);
  const P = createParticles(st);

  // ---- durum ----
  const M4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), bir = new THREE.Vector3(1, 1, 1), sifir = new THREE.Vector3(1e-6, 1e-6, 1e-6), q2 = new THREE.Quaternion(), eu = new THREE.Euler();
  const t = Array.from({ length: N }, () => ({ var: false, x: 9, y: 9, z: R, q: new THREE.Quaternion(), dus: null, gor: 1 })); let kirli = true;
  const yer = { s: 200, x: 160, y: 380 }, kam = { x: 0, y: 0, z: 1, e: 0, hx: 0, hy: 0, hz: 1, he: 0, k: 3 }; let D0 = 9;
  /** Masayı ekrandaki dikdörtgene oturt: {x,y,w,h} css px */
  function yerles(r) { yer.s = Math.min(r.w / (EN * 2), r.h / (BOY * 2)); yer.x = r.x + r.w / 2; yer.y = r.y + r.h / 2; kamera(0, true); }
  function kamera(dt, ani) {
    const H = st.height || 844, Wd = st.width || 390; if (ani) { kam.x = kam.hx; kam.y = kam.hy; kam.z = kam.hz; kam.e = kam.he; } else { kam.x = damp(kam.x, kam.hx, kam.k, dt); kam.y = damp(kam.y, kam.hy, kam.k, dt); kam.z = damp(kam.z, kam.hz, kam.k, dt); kam.e = damp(kam.e, kam.he, kam.k, dt); }
    const s = yer.s * kam.z; D0 = H / s / (2 * Math.tan(FOV * Math.PI / 360)); const k = clamp((kam.z - 1) / .35), ox = lerp(-(yer.x - Wd / 2) / yer.s, kam.x, k), oy = lerp((yer.y - H / 2) / yer.s, kam.y, k);
    camera.up.set(0, 1, 0); camera.position.set(ox, oy - Math.sin(kam.e) * D0, Math.cos(kam.e) * D0); camera.lookAt(ox, oy, 0); camera.updateMatrixWorld();
  }
  st.onResize(() => kamera(0, true));
  const rasgeleQ = r => { eu.set((r() - .5) * 1.1, -Math.PI / 2 + (r() - .5) * 1.1, (r() - .5) * 1.4, 'ZYX'); return new THREE.Quaternion().setFromEuler(eu); };
  function yaz() { for (let n = 0; n < N; n++) { const b = t[n]; if (b.var) { v.set(b.x, b.y, b.z); M4.compose(v, b.q, bir); } else { v.set(0, 0, -5); M4.compose(v, q.identity(), sifir); } top.setMatrixAt(n, M4); aP[n * 3] = b.var ? b.x : 9; aP[n * 3 + 1] = b.var ? b.y : 9; aP[n * 3 + 2] = b.var ? b.z : -1; } top.instanceMatrix.needsUpdate = true; pA.needsUpdate = true; kirli = false; }

  const S = {
    stage: st, P, kap, yer, kam, toplar: t,
    yerles, istakaTak(id) { const d = istM[id] ||= istakaDoku(id); mI.uniforms.t.value = d; },
    /** Topları koy (animasyonsuz). l: [{x,y}|null]; ilk: yönleri de yeniden dağıt (rng) */
    diz(l, r) { for (let n = 0; n < N; n++) { const p = l[n], b = t[n]; b.dus = b.kay = null; b.var = !!p; b.z = R; if (p) { b.x = p.x; b.y = p.y; } if (r) b.q.copy(rasgeleQ(r)); } kirli = true; },
    tek(n, x, y, z = R) { const b = t[n]; b.var = true; b.dus = null; b.x = x; b.y = y; b.z = z; kirli = true; },
    /** Topları sn içinde yeni yerlerine kaydır (yeniden diziliş) */
    toparla(l, sn = .6) { for (let n = 0; n < N; n++) { const p = l[n], b = t[n]; if (!p) continue; if (!b.var) { b.var = true; b.x = p.x; b.y = p.y; b.z = R; } b.dus = null; b.kay = { t: 0, sn, x0: b.x, y0: b.y, x: p.x, y: p.y }; } kirli = true; },
    /** Kayıtlı vuruşun f. karesi (kesirli) */
    kare(F, f, son, taban) { const a = Math.min(son, Math.floor(f)), c = Math.min(son, a + 1), k = f - a; for (let n = 0; n < N; n++) { const b = t[n]; if (!b.var || b.dus) continue; const i = (a * N + n) * 6, j = (c * N + n) * 6, x0 = F[i], x1 = F[j]; if (x0 > 5) continue; if (x1 > 5) { b.x = x0; b.y = F[i + 1]; } else { b.x = x0 + (x1 - x0) * k; b.y = F[i + 1] + (F[j + 1] - F[i + 1]) * k; } q.set(F[i + 2], F[i + 3], F[i + 4], F[i + 5]); q2.set(F[j + 2], F[j + 3], F[j + 4], F[j + 5]); b.q.copy(q.slerp(q2, k)).multiply(taban[n]); } kirli = true; },
    yonler: () => t.map(b => b.q.clone()),
    dusur(p) { const b = t[p.n], c = CEPLER[p.cep]; if (!b.var) return; b.dus = { t: 0, x: p.x, y: p.y, vx: clamp(p.vx, -2, 2), vy: clamp(p.vy, -2, 2), c }; b.x = p.x; b.y = p.y; },
    dusuyor: () => t.some(b => b.dus),
    /** Hedef halkaları: Set/dizi, renk */
    halka(l, renk = '#ffd27a', guc = 1) { for (let n = 0; n < N; n++) { const on = l.includes(n); hal[n].hedef = on ? guc : 0; if (on) hal[n].material.uniforms.c.value.set(renk).multiplyScalar(1.15); } },
    cepler(l, renk = '#ffd27a', sec = null) { cepI.forEach((m, i) => { m.hedef = l.includes(i) ? 1 : 0; m.sec = i === sec; if (m.hedef) m.material.uniforms.c.value.set(renk).multiplyScalar(m.sec ? 1.8 : 1.1); }); },
    /** Nişan çizgileri. o: {x,y,gx,gy,(hedef) hx,hy,hu,(beyaz) bx,by,bu,(sekme) sx,sy, kotu, a} | null */
    nisan(o) { if (!o || o.a < .01) { n1.visible = n1b.visible = n2.visible = n3.visible = hayal.visible = false; return; } const c = o.a; koy(n1, o.x, o.y, o.gx, o.gy, .9 * c); if (n1.visible && o.sx != null) koy(n1b, o.gx, o.gy, o.sx, o.sy, .7 * c); else n1b.visible = false;
      if (o.hx != null) koy(n2, o.tx, o.ty, o.tx + o.hx * o.hu, o.ty + o.hy * o.hu, c); else n2.visible = false; if (o.bx != null) koy(n3, o.gx, o.gy, o.gx + o.bx * o.bu, o.gy + o.by * o.bu, .8 * c); else n3.visible = false;
      hayal.visible = true; hayal.position.x = o.gx; hayal.position.y = o.gy; const u = hayal.material.uniforms; u.a.value = c; u.capraz.value = o.kotu ? 1 : 0; u.c.value.set(o.kotu ? '#ff6b6b' : '#ffffff'); n2.material.uniforms.c.value.set(o.kotu ? '#ff8f8f' : '#ffe08a').multiplyScalar(1.2); },
    el(x, y, ok, a = 1) { el.visible = a > .01; if (!el.visible) return; el.position.x = x; el.position.y = y; const u = el.material.uniforms; u.c.value.set(ok ? '#8df0b8' : '#ff6b6b').multiplyScalar(1.3); u.a.value = a * .9; u.r.value = .62 + Math.sin(st.time * 4) * .05; u.w.value = .035; },
    /** Istaka: beyazın merkezi, yön, geri çekiş (m), görünürlük, falso kayması */
    istaka(x, y, c, s, geri, a, fa = 0, fb = 0) { ist.visible = istG.visible = a > .01; if (!ist.visible) return; const d = R + .004 + geri, yx = s * fa * R, yy = -c * fa * R; ist.position.set(x - c * d + yx, y - s * d + yy, R + fb * R * .7 + geri * .06); ist.rotation.set(0, 0, 0); q.setFromAxisAngle(v.set(0, 0, 1), Math.atan2(s, c)); q2.setFromAxisAngle(v.set(0, 1, 0), .058 + Math.max(0, -fb) * .05); ist.quaternion.copy(q).multiply(q2); mI.uniforms.a.value = a;
      istG.position.x = x - c * (d + .004) + yx + .008; istG.position.y = y - s * (d + .004) + yy - .012; istG.rotation.z = Math.atan2(-s, -c); istG.scale.set(BOYU, .085, 1); istG.material.uniforms.a.value = .5 * a; },
    bak(x, y, z = 1, e = 0, k = 3) { kam.hx = x; kam.hy = y; kam.hz = z; kam.he = e; kam.k = k; }, geriBak(k = 3) { kam.hz = 1; kam.he = 0; kam.k = k; }, kamAni() { kamera(0, true); },
    /** css px → masa noktası */
    masaya(cx, cy, out = {}) { const r = st.ray(cx, cy).ray, k = -r.origin.z / r.direction.z; out.x = r.origin.x + r.direction.x * k; out.y = r.origin.y + r.direction.y * k; return out; },
    ekrana(x, y, z = R) { return st.toScreen(v.set(x, y, z), {}); },
    patla(x, y, renk, n = 26, guc = 1) { P.emit({ pos: v.set(x, y, .08), count: n, colors: [renk, '#ffd27a', '#ffffff'], speed: [.15 * guc, .75 * guc], size: [.012, .034], life: [.35, .9], gravity: -.35, drag: 2.2 }); },
    toz(x, y, n = 8) { P.emit({ pos: v.set(x, y, .05), count: n, colors: ['#bfe3ff', '#ffffff'], speed: [.05, .3], size: [.008, .02], life: [.25, .6], gravity: 0, drag: 3 }); },
    guncelle(dt) {
      kap.zaman.value = st.time; for (let n = 0; n < N; n++) { const b = t[n], d = b.dus, y = b.kay; if (y) { y.t = Math.min(1, y.t + dt / y.sn); const k = ease.inOut(y.t); b.x = lerp(y.x0, y.x, k); b.y = lerp(y.y0, y.y, k); if (y.t >= 1) b.kay = null; kirli = true; } if (d) { d.t += dt; const k = 1 - Math.exp(-dt * 9); d.vx *= 1 - k * .6; d.vy *= 1 - k * .6; const ax = d.c.x - d.x, ay = d.c.y - d.y; d.x += d.vx * dt + ax * k; d.y += d.vy * dt + ay * k; const ez = Math.hypot(d.x - d.c.x, d.y - d.c.y), en = d.c.r - R - .001; if (ez > en) { d.x = d.c.x + (d.x - d.c.x) * en / ez; d.y = d.c.y + (d.y - d.c.y) * en / ez; d.vx *= -.3; d.vy *= -.3; } b.x = d.x; b.y = d.y; b.z = R - 3.2 * d.t * d.t; q.setFromAxisAngle(v.set(-d.vy, d.vx, 0).normalize(), dt * 14); if (v.lengthSq() > .5) b.q.premultiply(q); if (b.z < -.1) { b.var = false; b.dus = null; } kirli = true; } }
      for (let n = 0; n < N; n++) { const m = hal[n], u = m.material.uniforms, b = t[n]; m.a = damp(m.a || 0, m.hedef && b.var && !b.dus ? 1 : 0, 9, dt); m.visible = m.a > .02; if (m.visible) { m.position.x = b.x; m.position.y = b.y; const w = .5 + .5 * Math.sin(st.time * 3.4 + n); m.scale.setScalar(R * (3.0 + w * .22)); u.r.value = .80; u.w.value = .035; u.a.value = m.a * (.45 + .4 * w) * (m.hedef || 1); } }
      cepI.forEach((m, i) => { const u = m.material.uniforms; m.a = damp(m.a || 0, m.hedef || 0, 8, dt); m.visible = m.a > .02; if (m.visible) { u.a.value = m.a * (m.sec ? 1 : .55 + .35 * Math.sin(st.time * 4 + i)); u.dolu.value = m.sec ? .16 : 0; } });
      if (kirli) yaz(); kamera(dt); st.render(dt);
    },
    cuhaTak: async id => { if (!(id in CUHA)) return; mMasa.uniforms.t.value = await loadTexture(`assets/games/pool/masa-${id}.webp`); kap.bounce.value.set(CUHA[id]).multiplyScalar(.5); },
    destroy() { atlas.dispose(); for (const k in istM) istM[k].dispose(); st.dispose(); },
  };
  S.istakaTak('akca'); return S;
}
