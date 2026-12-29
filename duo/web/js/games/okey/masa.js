// 3B masa: fon, iki ıstaka, 106 taş, gölge/parıltı, yumuşak hareket. Kural bilmez; “şu taş şuraya” der.
import { THREE, createStage, loadTexture } from '../../shared/gfx3d.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, damp, ease, hash } from '../../core/util.js';

const V = 'assets/games/okey/', PI = Math.PI;
// Fon Blender’da bu kamerayla çizildi (docs/oyunlar/okey.md): değişirse birlikte değişmeli
const KAM = [0, 18.2, 8], HED = [0, 0, 0], ORAN = 1080 / 2460, YATAY = 5.35 / Math.hypot(18.2, 8), DIK = 2 * Math.atan(YATAY / ORAN);
export const EGIM = Math.atan2(KAM[2], KAM[1]), KAL = .36, BOY = 1.4;       // kameraya dönük taşın eğimi, taş kalınlığı, taş boyu
export const IST = { oran: 1.99885, ayak: [.4108, .8409], birim: 8.6 };       // ıstaka resmi: en/boy, sıraların ayak çizgisi, ene sığan taş
export const TAKIMLAR = { kemik: { ad: 'Fildişi', yuz: '#f6ead0', arka: '#c98a4c', oyma: '#fff0cf', mur: 0, sed: 0 }, sedef: { ad: 'Sedef', yuz: '#eef1f4', arka: '#3f9aa8', oyma: '#d9fbff', mur: 0, sed: 1 }, gul: { ad: 'Gül Kurusu', yuz: '#fbe6e2', arka: '#c4567c', oyma: '#ffe0ea', mur: 0, sed: .25 }, gece: { ad: 'Gece', yuz: '#2b3160', arka: '#d9a34a', oyma: '#fff1c9', mur: 1, sed: .3 } };
export const CUHALAR = { yesil: '#157a55', bordo: '#8e1f38', gece: '#2a3a94' };

const TAS_V = `attribute vec4 iA; varying vec3 p,n; varying vec4 a; varying vec3 w; void main(){ p=position; a=iA; vec4 q=modelMatrix*instanceMatrix*vec4(position,1.); w=q.xyz; mat3 m=mat3(instanceMatrix); float s=length(m[0]); n=normalize(mat3(viewMatrix)*(m*(normal))/s); gl_Position=projectionMatrix*viewMatrix*q; }`;
const TAS_F = `uniform sampler2D yuz; uniform vec3 cYuz,cArka,cOyma; uniform float mur,sed,zaman; uniform vec3 havuz; varying vec3 p,n; varying vec4 a; varying vec3 w;
vec4 hucre(float h,vec2 c){ h=floor(h+.5); return texture2D(yuz,vec2((mod(h,9.)+c.x)/9.,(floor(h/9.)+c.y)/6.)); }
void main(){ vec3 N=normalize(n), L=normalize(vec3(-.28,.62,.74)), H=normalize(L+vec3(0.,.12,1.)); float nl=dot(N,L), nh=max(dot(N,H),0.);
 float kat=smoothstep(-.035,-.025,p.y); vec3 c=mix(cArka,cYuz,kat); float oy=0., pr=0.;
 vec2 u=vec2(p.x+.5,p.z/${BOY.toFixed(1)}+.5); vec4 t; float yz=0.;
 if(p.y>${(KAL / 2 - .012).toFixed(3)}){ t=hucre(a.x,u); vec4 k=hucre(a.x,u-vec2(.011,.012)); vec3 m=mix(t.rgb,min(t.rgb*1.15+vec3(.34,.36,.42),1.),mur); if(mur>.5&&a.x>38.5&&a.x<51.5) m=vec3(.93,.94,1.); vec3 cc=pow(m,vec3(2.2)); c=mix(c,cc,t.a); oy=t.a; pr=max(k.a-t.a,0.); yz=1.; }
 else if(p.y<${(-KAL / 2 + .012).toFixed(3)}){ t=hucre(53.,vec2(1.-u.x,u.y)); vec4 k=hucre(53.,vec2(1.-u.x,u.y)-vec2(.011,.012)); c=mix(c,mix(c*.42,cOyma,.62),t.a*.85); pr=max(k.a-t.a,0.); }
 float P=mix(.70,1.14,exp(-dot(w.xz-havuz.xy,w.xz-havuz.xy)*.018))*havuz.z; P=mix(P,1.,smoothstep(1.2,3.4,w.y));
 float is=.40+.68*max(nl,0.)+.14*max(-nl,0.); vec3 r=c*vec3(1.08,1.,.90)*is*P; r+=c*vec3(.30,.55,.75)*.16*max(-N.x,0.)+c*vec3(.8,.3,.5)*.16*max(N.x,0.);
 r*=1.-.34*smoothstep(.30,.0,abs(p.y+.03)-.0)*step(abs(p.y),.10)*(1.-kat*.5)*.6;
 float parl=(pow(nh,70.)*.34+pow(nh,14.)*.07)*(1.-mur*.78); r+=vec3(1.,.94,.82)*parl*(1.-oy*.92)*P; r+=pr*vec3(1.,.97,.9)*mix(.30,.10,mur)*P;
 r=min(r,vec3(.97,.955,.93)); if(sed>0.){ float b=sin(p.x*5.+p.z*3.6+N.x*7.+N.y*5.+zaman*.35+sin(p.z*4.)*1.3); vec3 ir=.5+.5*cos(b*2.2+vec3(0.,2.1,4.2)); r+=(ir-.5)*.10*sed*kat*(1.-oy); }
 vec2 q=abs(vec2(p.x,p.z))-vec2(.5,.7)+.13; float d=min(max(q.x,q.y),0.)+length(max(q,0.))-.13;
 if(a.w>.001){ float bn=fract(zaman*.33)*4.2-1.1, x=p.x+p.z*.45; float par=exp(-pow((x-bn)*3.2,2.)); vec3 al=vec3(1.,.70,.24); r=mix(r,vec3(1.05,.62,.16),smoothstep(-.10,-.075,d)*(1.-smoothstep(-.045,-.02,d))*yz*a.w*.9); r+=al*(par*.55*yz+.03)*a.w; }
 r+=vec3(1.,.72,.28)*a.y*(smoothstep(-.15,-.0,d)*.92+.05)*(1.-oy); r=mix(r,r*vec3(.40,.43,.60),a.z); gl_FragColor=vec4(r,1.); }`;
const GOL_V = `attribute vec4 iB; attribute vec4 iR; varying vec2 u; varying vec4 b,r; void main(){ u=position.xz; b=iB; r=iR; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }`;
const GOL_F = `varying vec2 u; varying vec4 b,r; void main(){ vec2 q=abs(u*b.xy)-vec2(.5,.5*b.w)+.1; float d=min(max(q.x,q.y),0.)+length(max(q,0.))-.1; float a=1.-smoothstep(-b.z*.8,b.z,d); a*=a; a*=r.a; if(a<.004) discard; gl_FragColor=vec4(r.rgb,a); }`;
const FON_V = `varying vec2 u; varying vec3 w; void main(){ u=uv; vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`;
const FON_F = `uniform sampler2D t; uniform vec4 dalga; uniform vec3 dr,havuz; uniform vec4 golg; varying vec2 u; varying vec3 w;
void main(){ vec3 d=w-cameraPosition; vec2 p=(cameraPosition+d*(-cameraPosition.y/min(d.y,-.01))).xz; vec2 q=p-dalga.xy; float r=length(q)+1e-4, x=(r-dalga.z)/.55, k=exp(-x*x)*dalga.w; vec3 c=texture2D(t,u+vec2(q.x,-q.y)/r*k*.012).rgb; float P=mix(.74,1.13,exp(-dot(p-havuz.xy,p-havuz.xy)*.018))*havuz.z; c*=1.-.62*smoothstep(golg.x+.035,golg.x,u.y); vec2 rq=max(abs(u-vec2(golg.y,1.))-vec2(golg.z,golg.w),0.)*vec2(1.,2.277); c*=1.-.6*smoothstep(.05,.0,length(rq)); gl_FragColor=vec4(c*P+dr*k*.5*(.2+c*2.),1.); }`;
const RES_F = `uniform sampler2D t; uniform float k; uniform vec3 g; varying vec2 u; void main(){ vec4 c=texture2D(t,u); if(c.a<.01) discard; vec3 r=c.rgb*k; float s=smoothstep(.055,.02,u.y); r+=r*g*s*2.4; gl_FragColor=vec4(r,c.a); }`;

const ALAN = ['x', 'y', 'z', 'eg', 'yaw', 'rul', 'yat', 's'];
/** Poz: x,y,z; eg (kameraya eğim), yaw, rul (0 yüz üstte, π sırt üstte), yat (yana devrilme), s (ölçek) */
export const poz = (x, y, z, o = {}) => ({ x, y, z, eg: 0, yaw: 0, rul: 0, yat: 0, s: 1, ...o });

export function createMasa(ctx, { taslar = 'kemik', cuha = 'yesil' } = {}) {
  const stage = createStage(ctx, { fov: DIK * 180 / PI, bloom: .5, threshold: 1.04, shadows: false, near: 1, far: 60, vignette: .16, contrast: .04 }), { scene, camera } = stage, tk = TAKIMLAR[taslar] || TAKIMLAR.kemik;
  camera.position.set(...KAM); camera.lookAt(...HED); camera.updateMatrixWorld(); const sabitQ = camera.quaternion.clone(), kon = new THREE.Vector3(...KAM);
  let olcum, tamW = 1, tamH = 1, kayX = 0; // fonun ekrandaki tam boyu: üste yaslı, eni ekranı doldurur
  stage.onResize((W, H) => { tamW = Math.max(W, H * ORAN); tamH = tamW / ORAN; kayX = (tamW - W) / 2; camera.fov = DIK * 180 / PI; camera.aspect = ORAN; camera.setViewOffset(tamW, tamH, kayX, 0, W, H); camera.updateProjectionMatrix(); olcum?.(W, H); });
  const C = c => new THREE.Color(c), U = { zaman: { value: 0 }, havuz: { value: new THREE.Vector3(0, -3, 1) } }, tU = { ...U, yuz: { value: null }, cYuz: { value: C(tk.yuz) }, cArka: { value: C(tk.arka) }, cOyma: { value: C(tk.oyma) }, mur: { value: tk.mur }, sed: { value: tk.sed } };
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), qx = new THREE.Quaternion(), qy = new THREE.Quaternion(), qz = new THREE.Quaternion(), qk = new THREE.Quaternion(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), M4 = new THREE.Matrix4(), S3 = new THREE.Vector3();

  // ---------- fon ve ıstakalar ----------
  const fonU = { t: { value: null }, dalga: { value: new THREE.Vector4(0, 0, 9, 0) }, dr: { value: C('#ffce7a') }, havuz: U.havuz, golg: { value: new THREE.Vector4() } }, FD = 40, fh = 2 * FD * Math.tan(DIK / 2) * 1.02;
  const fon = new THREE.Mesh(new THREE.PlaneGeometry(fh * ORAN, fh), new THREE.ShaderMaterial({ uniforms: fonU, vertexShader: FON_V, fragmentShader: FON_F, depthTest: false, depthWrite: false })); fon.position.copy(kon).add(t1.set(0, 0, -FD).applyQuaternion(sabitQ)); fon.quaternion.copy(sabitQ); fon.renderOrder = -10; fon.frustumCulled = false; scene.add(fon);
  const resim = (k, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: k }, g: { value: C('#000') } }, vertexShader: FON_V, fragmentShader: RES_F, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false, depthTest: false })); m.quaternion.copy(sabitQ); m.renderOrder = r; m.frustumCulled = false; scene.add(m); return m; }, ist = resim(1, -6), isto = resim(.82, -8);

  // ---------- taşlar ----------
  const N = 106, geo = new RoundedBoxGeometry(1, KAL, BOY, 3, .085), aA = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); geo.setAttribute('iA', aA); aA.setUsage(THREE.DynamicDrawUsage);
  const im = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ uniforms: tU, vertexShader: TAS_V, fragmentShader: TAS_F }), N); im.frustumCulled = false; im.renderOrder = 5; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im);
  const gg = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), aB = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), aR = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); gg.setAttribute('iB', aB); gg.setAttribute('iR', aR); aB.setUsage(THREE.DynamicDrawUsage); aR.setUsage(THREE.DynamicDrawUsage);
  const gm = new THREE.InstancedMesh(gg, new THREE.ShaderMaterial({ vertexShader: GOL_V, fragmentShader: GOL_F, transparent: true, depthWrite: false }), N); gm.frustumCulled = false; gm.renderOrder = 2; gm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(gm);
  const taslarD = Array.from({ length: N }, (_, i) => { const h = hash('t' + i); return { i, h: poz(0, -9, 0), p: poz(0, -9, 0), tw: null, hucre: i >= 104 ? 52 : i % 52, isi: 0, isiH: 0, kar: 0, karH: 0, oky: 0, okyH: 0, parla: 0, titre: 0, hiz: 15, el: false, golge: 1, zemin: 0, j: [((h & 255) / 255 - .5), ((h >> 8 & 255) / 255 - .5), ((h >> 16 & 255) / 255 - .5)] }; });

  // ---------- hareket ----------
  let hiz = 1;
  /** Taşı hedefe uçur → Promise. yay: tepe yüksekliği (dünya), don: ek tur, takla: havada devrilme */
  function git(c, h, { dur = .34, delay = 0, yay = 0, ez = ease.inOut, don = 0, takla = 0, bas } = {}) {
    c.tw?.bit?.(); Object.assign(c.h, h); const f = { ...c.p }; if (don) f.yaw -= don * 2 * PI; else { while (h.yaw - f.yaw > PI) f.yaw += 2 * PI; while (h.yaw - f.yaw < -PI) f.yaw -= 2 * PI; } if (takla) f.rul -= takla * 2 * PI;
    return new Promise(res => { c.tw = { f, t: -delay, dur, yay, ez, bas, bit: () => { c.tw = null; res(); } }; });
  }
  const koy = (c, h) => { c.tw?.bit?.(); Object.assign(c.h, h); Object.assign(c.p, h); };
  function adim(c, dt) {
    const t = c.tw; if (t) { t.t += dt * hiz; if (t.t >= 0) { if (t.bas) { t.bas(); t.bas = null; } const q = clamp(t.t / t.dur), e = t.ez(q); for (const a of ALAN) c.p[a] = t.f[a] + (c.h[a] - t.f[a]) * e; if (t.yay) c.p.y += Math.sin(q * PI) * t.yay; if (q >= 1) t.bit(); } }
    else for (const a of ALAN) c.p[a] = damp(c.p[a], c.h[a], c.hiz, dt);
    c.isi = damp(c.isi, c.isiH, 9, dt); c.kar = damp(c.kar, c.karH, 8, dt); c.oky = damp(c.oky, c.okyH, 5, dt); c.parla = damp(c.parla, 0, 3.4, dt);
  }
  /** Duran taş yeniden hesaplanmaz, ekran kartına da gönderilmez */
  const DUR = new Float32Array(N * 15).fill(1e9), DEG = new Float32Array(15);
  function degisti(c) {
    const p = c.p, o = c.i * 15; let d = c.titre > 0; DEG[0] = p.x; DEG[1] = p.y; DEG[2] = p.z; DEG[3] = p.eg; DEG[4] = p.yaw; DEG[5] = p.rul; DEG[6] = p.yat; DEG[7] = p.s; DEG[8] = c.isi; DEG[9] = c.parla; DEG[10] = c.kar; DEG[11] = c.oky; DEG[12] = c.golge; DEG[13] = c.zemin; DEG[14] = c.titre;
    for (let k = 0; !d && k < 15; k++) if (Math.abs(DUR[o + k] - DEG[k]) > 2e-4) d = true; if (d) for (let k = 0; k < 15; k++) DUR[o + k] = DEG[k]; return d;
  }
  const KOYU = [.004, .012, .02], ALTIN = [1.9, 1.15, .34];
  function ciz(c, T) {
    const p = c.p, i = c.i, tx = c.titre ? Math.sin(T * 44 + i) * c.titre * .05 : 0; qx.setFromAxisAngle(X, p.eg); qy.setFromAxisAngle(Y, p.yaw + tx); qk.copy(qx).multiply(qy); qz.setFromAxisAngle(X, p.yat); qx.copy(qk).multiply(qz); qz.setFromAxisAngle(Z, p.rul); qx.multiply(qz);
    im.setMatrixAt(i, M4.compose(t1.set(p.x + tx, p.y, p.z), qx, S3.setScalar(p.s))); const I = Math.min(1, c.isi + c.parla); aA.setXYZW(i, c.hucre, I, c.kar, c.oky);
    // gölge: masadaysa lambadan uzağa düşer; ıstakadaysa taşın arkasındaki tahtaya
    let bl, al, sx = 1, k, yuk = 0; if (p.eg > .2) { t2.set(I > .05 ? 0 : .05, -KAL * .62, I > .05 ? 0 : .09).applyQuaternion(qk).multiplyScalar(p.s); t1.add(t2); bl = .12 + I * .2; al = .55; }
    else { const yk = Math.max(0, p.y - KAL * .5 * p.s - c.zemin); yuk = yk; k = yk * .16; qk.setFromAxisAngle(Y, p.yaw); t1.set(p.x + .03 + (p.x + .8) * k * .2 + yk * .1, c.zemin + .012, p.z + .06 + yk * .3); bl = .1 + yk * .11 + I * .22; al = .62 / (1 + yk * .28); sx = Math.max(.4, Math.abs(Math.cos(p.rul))); }
    const b = 1 + bl, by = BOY + bl; gm.setMatrixAt(i, M4.compose(t1, qk, S3.set(p.s * b * sx, 1, p.s * by))); aB.setXYZW(i, b, by, bl, BOY); const g = I > .05 ? Math.min(1, I) / (1 + yuk * 3) : 0; al = p.y < -5 ? 0 : (al + (.9 - al) * g) * (g ? 1 : c.golge); aR.setXYZW(i, KOYU[0] + (ALTIN[0] - KOYU[0]) * g, KOYU[1] + (ALTIN[1] - KOYU[1]) * g, KOYU[2] + (ALTIN[2] - KOYU[2]) * g, al);
  }

  // ---------- kamera, ışık ----------
  let itis = 0, itisH = 0, saat = 0, dal = { t: 9, g: 0, x: 0, z: 0 }; const hv = { x: 0, z: -3, g: 1 }, hvH = { x: 0, z: -3, g: 1 }, zam = new Set(), odak = new THREE.Vector3(0, 0, -2.4);
  function kare(dt) {
    saat += dt; U.zaman.value = saat % 600; for (const z of [...zam]) { z.t -= dt * hiz; if (z.t <= 0) { zam.delete(z); z.f(); } }
    let oynadi = false; for (const c of taslarD) { adim(c, dt); if (!degisti(c)) continue; ciz(c, saat); oynadi = true; } if (oynadi) im.instanceMatrix.needsUpdate = gm.instanceMatrix.needsUpdate = aA.needsUpdate = aB.needsUpdate = aR.needsUpdate = true;
    itis = damp(itis, itisH, itisH > itis ? 12 : 4, dt); camera.position.copy(kon).lerp(odak, itis * .12);
    for (const a of ['x', 'z', 'g']) hv[a] = damp(hv[a], hvH[a], 2.4, dt); U.havuz.value.set(hv.x + Math.sin(saat * .5) * .3, hv.z + Math.sin(saat * .37 + 1) * .2, hv.g);
    dal.t += dt; fonU.dalga.value.set(dal.x, dal.z, dal.t * 13, dal.g * Math.max(0, 1 - dal.t / .8)); stage.render(dt);
  }
  // ---------- ekran ↔ dünya ----------
  const tv = Math.tan(DIK / 2);
  /** Ekrandaki (px,py) noktasından, görüş ekseni boyunca `u` uzaklıkta dünya noktası */
  function nokta(px, py, u, out = {}) { t1.set(((px + kayX) / tamW * 2 - 1) * tv * ORAN, (1 - py / tamH * 2) * tv, -1).multiplyScalar(u).applyQuaternion(sabitQ).add(kon); out.x = t1.x; out.y = t1.y; out.z = t1.z; return out; }
  /** 1 birimlik nesnenin `gen` px görünmesi için uzaklık */
  const uzak = gen => tamW / (2 * YATAY) / gen;
  function masada(px, py, y0 = 0) { nokta(px, py, 1); const dx = t1.x - kon.x, dy = t1.y - kon.y, dz = t1.z - kon.z, k = (y0 - kon.y) / Math.min(-.01, dy); return { x: kon.x + dx * k, z: kon.z + dz * k }; }
  /** Masa noktası → css px (sarsıntıdan bağımsız) */
  function ekran(x, y, z) { t2.set(x, y, z).sub(kon).applyQuaternion(qz.copy(sabitQ).invert()); const u = -t2.z; return { x: (t2.x / u / (tv * ORAN) + 1) / 2 * tamW - kayX, y: (1 - t2.y / u / tv) / 2 * tamH, k: tamW / (2 * YATAY) / u }; }
  /** Istaka resmini ekrana oturt */
  function istaka(kim, x, y, w, birim) { const m = kim === 'ben' ? ist : isto, u = uzak(birim) + .9, h = w / IST.oran, q = nokta(x + w / 2, y + h / 2, u), k = tamW / (2 * YATAY) / u; m.position.set(q.x, q.y, q.z); m.scale.set(w / k, h / k, 1); if (kim === 'ben') fonU.golg.value.x = 1 - y / tamH; else { fonU.golg.value.y = (x + w / 2 + kayX) / tamW; fonU.golg.value.z = w / 2 / tamW; fonU.golg.value.w = (y + h) / tamH; } }

  return {
    stage, tas: taslarD, git, koy, kare, nokta, uzak, ekran, masada, istaka, poz, takim: tk,
    onOlcu(f) { olcum = f; if (stage.width) f(stage.width, stage.height); },
    async preload() {
      const cu = CUHALAR[cuha] ? cuha : 'yesil', [y, f, a, b] = await Promise.all([loadTexture(V + 'yuz.webp', { flipY: false, srgb: false, aniso: 8 }), loadTexture(V + `masa-${cu}.webp`), loadTexture(V + `istaka-${ctx.role.toLowerCase()}.webp`, { aniso: 8 }), loadTexture(V + `istaka-${ctx.partnerRole.toLowerCase()}.webp`)]);
      tU.yuz.value = y; fonU.t.value = f; ist.material.uniforms.t.value = a; isto.material.uniforms.t.value = b; await stage.warm();
    },
    /** Sunum saatiyle bekle (sn) */ bekle: s => new Promise(f => zam.add({ t: s, f })), set hiz(v) { hiz = v; }, get hiz() { return hiz; },
    yaklas(g) { itisH = g; }, vurus(g) { itis = Math.min(1.6, itis + g); },
    dalga(x, z, g = 1, renk = '#ffce7a') { dal = { x, z, g, t: 0 }; fonU.dr.value.set(renk); },
    isik(x, z, g = 1) { hvH.x = x; hvH.z = z; hvH.g = g; },
    /** Istakanın kenar ışığı: sıra kimdeyse parlar */ kenar(kim, g) { (kim === 'ben' ? ist : isto).material.uniforms.g.value.setScalar(g); },
    /** Elde olmayan taşı görünmez yap */ sakla(c) { koy(c, poz(0, -20, 0)); },
    sar(g, s) { stage.shake(g, s); }, get saat() { return saat; }, dispose() { zam.clear(); stage.dispose(); },
  };
}
