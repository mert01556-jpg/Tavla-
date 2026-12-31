// 3B masa: fon, elli iki kart, gölge/parıltı, pozlar ve yumuşak hareket. Kural bilmez; “şu kart şuraya” der.
// Başka kart oyunları da kullanır (yedili): `ozel` ile kendi destesini, zeminini ve kart üstü çizimini verir, bkz. createMasa.
import { THREE, createStage, loadTexture } from '../../shared/gfx3d.js';
import { clamp, damp, ease, hash } from '../../core/util.js';

const V = 'assets/games/pisti/', AT = [4096, 1760], CW = 312, CH = 436, PI = Math.PI;
export const ORTULER = ['yesil', 'bordo', 'gece'], SIRTLAR = ['lale', 'cini', 'kilim', 'kalp', 'gece'];
const CAM = [0, 12.2, 6.6], HED = [0, 0, .35], FOV = 38; // Blender'daki kamerayla aynı: tools dışı üretim betiği docs/oyunlar/pisti.md'de
const EGIM = Math.atan2(CAM[2] - HED[2], CAM[1]); // kameraya dönük kartın eğimi
export const MERKEZ = { x: 0, z: -.9 };

const ISIK = `const vec3 L=vec3(0.,8.6,-1.2); uniform vec3 havuz; float pool(vec2 p){ vec2 d=p-havuz.xy; return mix(.8,1.1,exp(-dot(d,d)*.075))*havuz.z; }`;
// Bütün kartlar ve gölgeleri tek örneklemeli ağdır (bir çizim çağrısı): arabellek her karede çizim sırasına göre dolar.
// yer: xyz + ölçek, yon: dördey, ka: [kart no (−1 gölge), z kıvrımı, x kıvrımı, karartı], kb: [parıltı, örtülü mü | gölge payı, yumuşaklık, genişlik], renk: gölge rengi
const KART_V = `attribute vec4 yer,yon,ka,kb,renk; varying vec2 u; varying vec3 n,w; varying vec4 vka,vkb,vr; vec3 dn(vec3 v){ return v+2.*cross(yon.xyz,cross(yon.xyz,v)+yon.w*v); }
void main(){ vka=ka; vkb=kb; vr=renk; vec3 p=position,nn=vec3(0.,1.,0.); if(ka.x<0.){ u=vec2(p.x*2.,p.z/.7); p=vec3(u.x*kb.y,0.,u.y*kb.y); } else { u=vec2(p.x+.5,p.z/1.4+.5); p.y+=ka.y*(p.z*p.z-.2)-ka.z*p.x*p.x; nn=normalize(vec3(2.*ka.z*p.x,1.,-2.*ka.y*p.z)); }
 w=yer.xyz+dn(p*yer.w); n=dn(nn); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const KART_F = o => `uniform sampler2D yuzler,yuzM,sirtlar,sirtM; uniform float sirt,zaman; varying vec2 u; varying vec3 n,w; varying vec4 vka,vkb,vr; ${ISIK} ${o.bas || ''}
float rr(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
void main(){ float d=rr((u-.5)*vec2(1.,1.4),vec2(.5,.7),.062), aa=fwidth(d);
 if(vka.x<0.){ vec2 q=abs(u*vkb.y)-vec2(.5*vkb.w,.7)+.06; float g=min(max(q.x,q.y),0.)+length(max(q,0.))-.06, a=1.-smoothstep(-vkb.z*.75,vkb.z,g); a*=a*vr.a; if(a<.004) discard; gl_FragColor=vec4(vr.rgb,a); return; }
 if(vkb.y>.5 && d<-.17) discard; // üstündeki kart örtüyor: yalnız kenarı boya
 float a=1.-smoothstep(-aa,aa*.2,d); if(a<.01) discard;
 vec2 c=u, hucre; float no=floor(vka.x+.5); hucre.y=floor((no+.5)/13.); hucre.x=no-13.*hucre.y; // yuvarlama: 13/13'ü 0,9999 hesaplayan GPU'da as yanlış göze düşmesin
 bool on=gl_FrontFacing; vec3 N=normalize(n)*(on?1.:-1.); vec3 col; float au;
 if(on){ vec2 t=(hucre+c)*vec2(${CW}.,${CH}.)/vec2(${AT[0]}.,${AT[1]}.); col=texture2D(yuzler,t).rgb; au=texture2D(yuzM,t).r; ${o.yuz || ''} } else { c.x=1.-c.x; vec2 t=vec2((sirt+c.x)/5.,c.y); col=texture2D(sirtlar,t).rgb; au=texture2D(sirtM,t).r; }
 vec3 l=normalize(L-w), v=normalize(cameraPosition-w), h=normalize(l+v); float nl=max(dot(N,l),0.), nh=max(dot(N,h),0.), P=pool(w.xz);
 vec3 is=vec3(1.05,1.,.93)*(.56+.47*nl); col*=is*mix(P,1.,.45); col*=1.-.3*smoothstep(-.022,0.,d);
 col+=vec3(1.,.95,.85)*pow(nh,60.)*.09;
 float bant=sin(dot(N,vec3(9.,2.,7.))*3.+c.x*5.+c.y*4.+zaman*.8); col+=au*vec3(1.,.78,.36)*(pow(nh,18.)*.5+max(0.,bant)*.2+vkb.x*(.5+.5*bant)*.9);
 col=mix(col,col*vec3(.42,.44,.6),vka.w); gl_FragColor=vec4(col,a); }`;
const FON_V = `varying vec2 u; varying vec3 w; void main(){ u=uv; vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`;
const FON_F = `uniform sampler2D t; uniform vec4 dalga,dalga2; uniform vec3 dr; uniform float zaman; varying vec2 u; varying vec3 w; ${ISIK}
vec2 iter(vec4 D,vec2 p,inout float g){ vec2 q=p-D.xy; float r=length(q)+1e-4, x=(r-D.z)/.42; float k=exp(-x*x)*D.w; g+=k; return vec2(q.x,-q.y)/r*k*(x*.5+.35); }
void main(){ vec3 d=w-cameraPosition; vec2 p=(cameraPosition+d*(-cameraPosition.y/min(d.y,-.01))).xz; float g=0.; vec2 o=(iter(dalga,p,g)+iter(dalga2,p,g))*.022; vec3 c=texture2D(t,u+o).rgb; float P=pool(p); c*=P*1.04; c+=dr*g*.5*(.25+c*2.2); gl_FragColor=vec4(c,1.); }`;

/** Poz: x,y,z; eg (kameraya eğim), yaw, rul (0 yüz üstte, π sırt üstte), s (ölçek), bz/bx (kıvrım) */
const ALAN = ['x', 'y', 'z', 'eg', 'yaw', 'rul', 's', 'bz', 'bx'];
export const poz = (x, y, z, o = {}) => ({ x, y, z, eg: 0, yaw: 0, rul: 0, s: 1, bz: 0, bx: 0, ...o });

/** ozel (isteğe bağlı): { yuz, sirt, fon: doku yolları, sirtNo, uniforms, doku: {ad: yol} (ek dokular), glsl: {bas, yuz} (kart yüzüne ek boya: `col`, `c`, `hucre` hazır),
 *  parilti: gölgelendiricideki altın bantlar, salin: ışığın kıpırtısı, uyku: hiçbir şey değişmiyorken çizme } */
export function createMasa(ctx, { sirt = 'lale', ortu = 'yesil', ozel = null } = {}) {
  const stage = createStage(ctx, { fov: FOV, bloom: .5, threshold: 1.02, shadows: false, near: 1, far: 60, vignette: .12, ...ozel?.sahne }), { scene, camera } = stage;
  camera.position.set(...CAM); camera.lookAt(...HED); camera.updateMatrixWorld();
  const U = { zaman: { value: 0 }, havuz: { value: new THREE.Vector3(0, -.6, 1) }, yuzler: { value: null }, yuzM: { value: null }, sirtlar: { value: null }, sirtM: { value: null }, sirt: { value: ozel ? ozel.sirtNo || 0 : Math.max(0, SIRTLAR.indexOf(sirt)) }, ...ozel?.uniforms }, salin = ozel?.salin ?? 1;
  const taban = new THREE.PlaneGeometry(1, 1.4, 5, 9).rotateX(-PI / 2), geo = new THREE.InstancedBufferGeometry(), EN = 104, D = {}; geo.setIndex(taban.index); geo.setAttribute('position', taban.getAttribute('position'));
  for (const a of ['yer', 'yon', 'ka', 'kb', 'renk']) { const b = new THREE.InstancedBufferAttribute(new Float32Array(EN * 4), 4); b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(a, b); D[a] = b; } geo.instanceCount = 0;
  const ag = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: KART_V, fragmentShader: KART_F(ozel?.glsl || {}), transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); ag.frustumCulled = false; ag.renderOrder = 1; scene.add(ag);
  // fon: bakış eksenine dik, kameranın 24 birim önünde; dikey görüşü tam doldurur
  const fonU = { t: { value: null }, dalga: { value: new THREE.Vector4(0, 0, 0, 0) }, dalga2: { value: new THREE.Vector4(0, 0, 0, 0) }, dr: { value: new THREE.Color('#ffce7a') }, havuz: U.havuz, zaman: U.zaman };
  const FD = 24, fh = 2 * FD * Math.tan(FOV * PI / 360) * 1.03, fon = new THREE.Mesh(new THREE.PlaneGeometry(fh * 1080 / 1688, fh), new THREE.ShaderMaterial({ uniforms: fonU, vertexShader: FON_V, fragmentShader: FON_F, depthTest: false, depthWrite: false }));
  fon.position.copy(camera.position).add(new THREE.Vector3(0, 0, -FD).applyQuaternion(camera.quaternion)); fon.quaternion.copy(camera.quaternion); fon.renderOrder = -10; fon.frustumCulled = false; scene.add(fon);
  const qx = new THREE.Quaternion(), qy = new THREE.Quaternion(), qz = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
  const KOYU = new THREE.Color('#02060c'), ALTIN = new THREE.Color('#ffc65a').multiplyScalar(1.7);

  const kartlar = Array.from({ length: 52 }, (_, k) => {
    const h = hash('k' + k);
    // p: şimdiki poz, h: hedef, sira: çizim sırası, zemin: altındaki yüzeyin yüksekliği, isik: altın parıltı, golge: gölge gücü
    return { k, p: poz(0, 0, 0), h: poz(0, 0, 0), tw: null, sira: k, zemin: 0, isik: 0, isikH: 0, karart: 0, karartH: 0, parla: 0, golge: 1, hiz: 13, titre: 0, tut: false, j: [((h & 255) / 255 - .5), ((h >> 8 & 255) / 255 - .5), ((h >> 16 & 255) / 255 - .5)] };
  });

  // ---------- hareket ----------
  /** Kartı hedefe uçur. o: {dur, delay, yay (tepe yüksekliği), ez, don (ek tur sayısı), onEnd, sira} → Promise */
  function git(c, h, { dur = .35, delay = 0, yay = 0, ez = ease.inOut, don = 0, sira, egil = 0 } = {}) {
    c.tw?.bit?.(); Object.assign(c.h, h); c.tut = false; const f = { ...c.p }; if (don) f.yaw -= don * 2 * PI; else { while (h.yaw - f.yaw > PI) f.yaw += 2 * PI; while (h.yaw - f.yaw < -PI) f.yaw -= 2 * PI; }
    return new Promise(res => { c.tw = { f, t: -delay, dur, yay, ez, egil, sira, ilk: true, bit: () => { c.tw = null; res(); } }; });
  }
  const koy = (c, h) => { c.tw?.bit?.(); Object.assign(c.h, h); Object.assign(c.p, h); };
  function adim(c, dt) {
    const t = c.tw; if (t) { t.t += dt * hiz; if (t.t >= 0) { if (t.ilk) { t.ilk = false; if (t.sira != null) c.sira = t.sira; } const q = clamp(t.t / t.dur), e = t.ez(q); for (const a of ALAN) c.p[a] = t.f[a] + (c.h[a] - t.f[a]) * e; if (t.yay) c.p.y += Math.sin(q * PI) * t.yay; if (t.egil) c.p.bz = c.h.bz + Math.sin(q * PI) * t.egil; if (q >= 1) t.bit(); } }
    else for (let i = 0; i < ALAN.length; i++) { const a = ALAN[i], d = c.h[a] - c.p[a]; if (d !== 0) c.p[a] = d < 1e-5 && d > -1e-5 ? c.h[a] : damp(c.p[a], c.h[a], c.hiz, dt); } // yerine oturan kart yazılmaz: 52 × 10 sayı boşuna ayrılmasın
    if (c.isik !== c.isikH) c.isik = Math.abs(c.isik - c.isikH) < 1e-4 ? c.isikH : damp(c.isik, c.isikH, 9, dt); if (c.karart !== c.karartH) c.karart = Math.abs(c.karart - c.karartH) < 1e-4 ? c.karartH : damp(c.karart, c.karartH, 9, dt); if (c.parla) c.parla = c.parla < 1e-4 ? 0 : damp(c.parla, 0, 2.6, dt);
  }
  const sirali = kartlar.slice(), gq = new THREE.Quaternion(), kq = new THREE.Quaternion(), AL = Object.keys(D).map(a => D[a]); let nE = 0, eskiE = 0, oynadi = true, zorla = 0;
  const fark = (a, b) => a - b > 2e-4 || b - a > 2e-4, yaz4 = (a, i, x, y, z, w) => { const b = D[a].array; i *= 4; if (!oynadi && (fark(b[i], x) || fark(b[i + 1], y) || fark(b[i + 2], z) || fark(b[i + 3], w))) oynadi = true; b[i] = x; b[i + 1] = y; b[i + 2] = z; b[i + 3] = w; };
  /** Desteye oturmuş, üstündeki kartın tam altında kalan kart mı? */
  const ortulu = (c, u) => !!u && !c.tw && !u.tw && !c.elde && !u.elde && !c.tut && !u.tut && c.p.s === u.p.s && Math.abs(c.p.eg) < .01 && Math.abs(u.p.eg) < .01 && u.p.y > c.p.y && u.p.y - c.p.y < .05 && Math.abs(c.p.x - u.p.x) < .1 && Math.abs(c.p.z - u.p.z) < .1 && Math.abs(Math.sin(c.p.yaw - u.p.yaw)) < .17 && Math.abs(Math.sin(u.p.rul)) < .01;
  function ciz(c, T, ust) {
    const p = c.p, tx = c.titre ? Math.sin(T * 47 + c.k) * c.titre * .02 : 0, px = p.x + tx; qx.setFromAxisAngle(X, p.eg); qy.setFromAxisAngle(Y, p.yaw + tx); qz.setFromAxisAngle(Z, p.rul); kq.copy(qx).multiply(qy).multiply(qz);
    // gölge: masadaysa lambadan uzağa düşer; eldeyse kartın hemen altında durur
    const el = c.elde || Math.abs(p.eg) > .3, yk = Math.max(0, p.y - c.zemin), I = c.isik; let bl, al, gx, gy, gz;
    if (el) { gq.copy(qx).multiply(qy); t1.set(I > .02 ? 0 : -.035, -.02, I > .02 ? 0 : .03).applyQuaternion(gq).multiplyScalar(p.s); gx = px + t1.x; gy = p.y + t1.y; gz = p.z + t1.z; bl = .1 + I * .16; al = .42; }
    else { const k = yk / Math.max(2, 8.6 - yk) * 1.1; gq.setFromAxisAngle(Y, p.yaw); gx = p.x + p.x * k; gy = c.zemin + .002; gz = p.z + (p.z + 1.2) * k; bl = .07 + yk * .2 + I * .16; al = .5 / (1 + yk * .75); }
    const ga = (al + (.95 - al) * I) * (I > .02 ? 1 : c.golge);
    if (ga > .01) { yaz4('yer', nE, gx, gy, gz, p.s); yaz4('yon', nE, gq.x, gq.y, gq.z, gq.w); yaz4('ka', nE, -1, 0, 0, 0); yaz4('kb', nE, 0, 1 + bl, bl, el ? 1 : Math.max(.12, Math.abs(Math.cos(p.rul)))); yaz4('renk', nE, KOYU.r + (ALTIN.r - KOYU.r) * I, KOYU.g + (ALTIN.g - KOYU.g) * I, KOYU.b + (ALTIN.b - KOYU.b) * I, ga); nE++; }
    yaz4('yer', nE, px, p.y, p.z, p.s); yaz4('yon', nE, kq.x, kq.y, kq.z, kq.w); yaz4('ka', nE, c.k, p.bz * (Math.cos(p.rul) < 0 ? -1 : 1), p.bx, c.karart); yaz4('kb', nE, c.parla, ortulu(c, ust) ? 1 : 0, 0, 0); nE++;
  }

  // ---------- kamera, ışık, dalga ----------
  let hiz = 1, itis = 0, itisH = 0, dal = [{ t: 9, g: 0 }, { t: 9, g: 0 }], hv = { x: 0, z: -.6, g: 1 }, hvH = { x: 0, z: -.6, g: 1 }, saat = 0, sarT = 0; const zam = new Set();
  const bak = new THREE.Vector3(...HED), kon = new THREE.Vector3(...CAM);
  function kare(dt) {
    saat += dt; U.zaman.value = saat % 600; for (const z of zam) { z.t -= dt * hiz; if (z.t <= 0) { zam.delete(z); z.f(); } }
    for (let i = 0; i < 52; i++) adim(kartlar[i], dt);
    for (let i = 1; i < 52; i++) { const c = sirali[i]; let j = i - 1; while (j >= 0 && sirali[j].sira > c.sira) { sirali[j + 1] = sirali[j]; j--; } sirali[j + 1] = c; }
    nE = 0; for (let i = 0; i < 52; i++) ciz(sirali[i], saat, sirali[i + 1]); if (nE !== eskiE) oynadi = true; eskiE = nE;
    itis = damp(itis, itisH, itisH > itis ? 14 : 5, dt); camera.position.copy(kon).lerp(t2.set(MERKEZ.x, 0, MERKEZ.z), itis * .16); camera.lookAt(bak);
    const p = U.havuz.value, px = p.x, pz = p.y, pg = p.z; hv.x = damp(hv.x, hvH.x, 2.6, dt); hv.z = damp(hv.z, hvH.z, 2.6, dt); hv.g = damp(hv.g, hvH.g, 2.6, dt); p.set(hv.x + Math.sin(saat * .55) * .22 * salin, hv.z + Math.sin(saat * .4 + 1) * .14 * salin, hv.g);
    let dg = false; for (let i = 0; i < 2; i++) { const d = dal[i], v = i ? fonU.dalga2.value : fonU.dalga.value; d.t += dt; const g = d.g * Math.max(0, 1 - d.t / .85); if (g > 0 || v.w > 0) dg = true; v.set(d.x || 0, d.z || 0, d.t * 7.5, g); }
    const ek = api.ekKare?.(dt); // ek katman (yedili: tebeşir) her karede bir kez; kıpırdadıysa true döner
    if (ozel?.uyku) { sarT -= dt; zorla += dt; if (!oynadi && !dg && !ek && sarT < 0 && itis < .002 && zorla < .5 && Math.abs(p.x - px) + Math.abs(p.y - pz) + Math.abs(p.z - pg) < 4e-4) { api.bos++; return; } zorla = 0; }
    if (oynadi || !ozel?.uyku) { geo.instanceCount = nE; for (let i = 0; i < AL.length; i++) { const b = AL[i]; b.clearUpdateRanges(); b.addUpdateRange(0, nE * 4); b.needsUpdate = true; } } oynadi = false; stage.render(dt);
  }
  // ---------- ekran ↔ dünya ----------
  /** Ekrandaki (px,py) noktasından kameraya `u` uzaklığında dünya noktası */
  function nokta(px, py, u, out = {}) { const W = stage.width, H = stage.height, t = Math.tan(FOV * PI / 360); t1.set((px / W * 2 - 1) * t * W / H, (1 - py / H * 2) * t, -1).multiplyScalar(u).applyQuaternion(sabitQ).add(kon); out.x = t1.x; out.y = t1.y; out.z = t1.z; return out; }
  const sabitQ = camera.quaternion.clone();
  /** 1 birimlik (kart eni) nesnenin `gen` px görünmesi için kameraya uzaklık */
  const uzak = gen => stage.height / (2 * Math.tan(FOV * PI / 360)) / gen;
  /** Masa düzleminde z satırında görünen yarı genişlik */
  const yariEn = z => { const c = Math.cos(EGIM), s = Math.sin(EGIM); return (CAM[1] * c + (CAM[2] - z) * s) * Math.tan(FOV * PI / 360) * stage.width / stage.height; };
  /** Masa noktası → css px */
  const ekran = (x, y, z, o = {}) => stage.toScreen(t2.set(x, y, z), o);
  function masada(px, py, y0 = 0) { nokta(px, py, 1); const dx = t1.x - kon.x, dy = t1.y - kon.y, dz = t1.z - kon.z, k = (y0 - kon.y) / Math.min(-.01, dy); return { x: kon.x + dx * k, z: kon.z + dz * k }; }

  const api = {
    stage, kartlar, EGIM, git, koy, kare, nokta, uzak, yariEn, ekran, masada, poz,
    /** Uyku açıkken çizilmeden geçen kare sayısı */ bos: 0,
    async preload() {
      if (ozel) {
        const ek = Object.keys(ozel.doku || {}), siyah = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); siyah.needsUpdate = true; const [a, c, e, ...l] = await Promise.all([loadTexture(ozel.yuz, { flipY: false, aniso: 8 }), loadTexture(ozel.sirt, { flipY: false, aniso: 8 }), loadTexture(ozel.fon), ...ek.map(k => loadTexture(ozel.doku[k], { flipY: false, aniso: 4 }))]);
        U.yuzler.value = a; U.yuzM.value = U.sirtM.value = siyah; U.sirtlar.value = c; fonU.t.value = e; ek.forEach((k, i) => { U[k].value = l[i]; }); await stage.warm(); return;
      }
      const [a, b, c, d, e] = await Promise.all([loadTexture(V + 'deste.webp', { flipY: false, aniso: 8 }), loadTexture(V + 'deste-altin.webp', { flipY: false, srgb: false }), loadTexture(V + 'sirt.webp', { flipY: false, aniso: 8 }), loadTexture(V + 'sirt-altin.webp', { flipY: false, srgb: false }), loadTexture(V + `masa-${ORTULER.includes(ortu) ? ortu : 'yesil'}.webp`)]);
      U.yuzler.value = a; U.yuzM.value = b; U.sirtlar.value = c; U.sirtM.value = d; fonU.t.value = e; await stage.warm();
    },
    /** Sunum saatiyle bekle (sn); hız çarpanına uyar */ bekle: s => new Promise(f => zam.add({ t: s, f })),
    set hiz(v) { hiz = v; }, get hiz() { return hiz; },
    /** Kamera masaya eğilir */ yaklas(g) { itisH = g; },
    vurus(g) { itis = Math.min(1.4, itis + g); },
    /** Örtüde halka dalga */ dalga(x, z, g = 1, renk = '#ffce7a') { const d = dal.shift(); Object.assign(d, { x, z, g, t: 0 }); dal.push(d); fonU.dr.value.set(renk); },
    /** Işık havuzu: sıra kimdeyse ona doğru kayar */ isik(x, z, g = 1) { hvH = { x, z, g }; },
    sar(g, s) { sarT = (s || .4) + .4; stage.shake(g, s); }, /** Bir sonraki kareyi mutlaka çiz */ uyan() { zorla = 9; }, dispose() { zam.clear(); taban.dispose(); stage.dispose(); },
  };
  return api;
}
