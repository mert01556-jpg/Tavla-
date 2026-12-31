// Hayvanların çizimi: hepsi TEK çizim çağrısı (BatchedMesh). Kemikler elle hesaplanır, tek kayan noktalı dokuya yazılır; gölgelendirici oradan okur.
// Model, renk, boy hayvan başına değişir; hareketlerin hepsi hesapla üretilir ve zamana bağlıdır. Kare başına nesne üretmez.
import { THREE } from '../../../shared/gfx3d.js';
import { MeshoptDecoder as MD } from 'three/addons/libs/meshopt_decoder.module.js';
import { clamp } from '../../../core/util.js';
import { nefes } from '../paket.js';
export const GOV = 0, BOY = 1, BAS = 2, KU1 = 3, KU2 = 4, FL1 = 5, FL2 = 6, FR1 = 7, FR2 = 8, BL1 = 9, BL2 = 10, BR1 = 11, BR2 = 12, KUL = 13, KUR = 14, CEN = 15, GOZ = 16;
const NB = 17, EN = 56, PALT = 51, AZ = 40, OL = 1 / 4096, { sin: S, cos: C, max, min, abs, exp, PI } = Math;
const PAR = [-1, GOV, BOY, GOV, KU1, GOV, FL1, GOV, FR1, GOV, BL1, GOV, BR1, BAS, BAS, BAS, BAS], PARK = PAR.slice(); PARK[KUL] = PARK[KUR] = GOV;
const NK = 25;

export async function createCanli(ada) {
  const { stage, dunya } = ada, { M, U } = dunya, R = await fetch('assets/games/ada/hayvan.bin'); if (!R.ok) throw new Error('hayvan.bin yüklenemedi');
  const b = await new Response(R.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); await MD.ready; const n0 = new DataView(b).getUint32(0, true), bas = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n0))), o0 = 4 + n0, al = (a, l) => new Uint8Array(b, o0 + a, l);
  const veri = new Float32Array(EN * AZ * 4), doku = new THREE.DataTexture(veri, EN, AZ, THREE.RGBAFormat, THREE.FloatType); doku.needsUpdate = true;
  // ───────── gereç: dünyanın ışığını aynen kullanır (aynı uniform nesneleri), tüyde yumuşak kenar ışığı ─────────
  const KEM = `uniform highp sampler2D uKemik; attribute vec4 c,m; mat4 kem(int b,int s){ vec4 x=texelFetch(uKemik,ivec2(b*3,s),0),y=texelFetch(uKemik,ivec2(b*3+1,s),0),z=texelFetch(uKemik,ivec2(b*3+2,s),0); return mat4(x.x,y.x,z.x,0.,x.y,y.y,z.y,0.,x.z,y.z,z.z,0.,x.w,y.w,z.w,1.); }`;
  const DERI = `int s=int(getIndirectIndex(gl_DrawID)+.5); mat4 K=kem(int(m.x+.5),s)*(1.-m.z/255.)+kem(int(m.y+.5),s)*(m.z/255.); vec3 p=(K*vec4(position*${OL},1.)).xyz*4096.; mat4 B=getBatchingMatrix(getIndirectIndex(gl_DrawID)); vec4 w=B*vec4(p,1.);`;
  const uni = { ...U, uKemik: { value: doku } }, fbas = M.kati.fragmentShader.slice(0, M.kati.fragmentShader.indexOf('void main()'));
  const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: `
#include <batching_pars_vertex>
${KEM} uniform mat4 uGm; varying vec3 vG,vW,vN,vC; varying vec4 vI; varying vec3 vU; vec3 dg(vec3 c){ return c*(c*(c*.305306011+.682171111)+.012522878); }
    void main(){ ${DERI} vW=w.xyz; vN=normalize(mat3(B)*(mat3(K)*normal)); float f=m.w; float pl=mod(f,2.); vec3 q=c.rgb; if(pl>.5) q=texelFetch(uKemik,ivec2(${PALT},s),0).rgb*c.r+texelFetch(uKemik,ivec2(${PALT + 1},s),0).rgb*c.g+texelFetch(uKemik,ivec2(${PALT + 2},s),0).rgb*c.b; vC=dg(q); vec4 e=texelFetch(uKemik,ivec2(${PALT + 3},s),0); vC=mix(vC,e.gba,step(.001,dot(e.gba,vec3(1.)))*.35);
      vI=vec4(e.r,c.a,(f-pl)/254.,pl); vU=vec3(0.); vG=(uGm*w).xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${fbas} void main(){ vec3 n=normalize(vN),V=normalize(cameraPosition-vW); float ndl=max(0.,dot(n,uGd)*.66+.34); ndl*=ndl*.35+.65; float g=golge(); float kn=pow(1.-max(0.,dot(n,V)),3.);
      vec3 L=uGc*vI.x*ndl*g+mix(uYr,uGk,n.y*.5+.5)*vI.y+fener(vW)*(.45+.55*vI.y); L=max(L,vec3(.02)); vec3 o=vC*L+(uGc*vI.x*(.35+.65*g)*.30+uGk*.16)*kn*vI.y*mix(.35,1.,vI.w)*(.35+.65*vC); float ks=vI.w<.5?pow(max(0.,dot(reflect(-V,n),uGd)),26.)*.30*vI.x*g:0.; gl_FragColor=vec4(sisle(o+uGc*ks+vC*vI.z*(.6+.5*uGece),vW),1.); }` }); mat.name = 'ada-hayvan'; mat.toneMapped = false;
  const derin = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: `#include <batching_pars_vertex>\n${KEM} void main(){ ${DERI} gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: '#include <packing>\nvoid main(){ gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }' }); derin.name = 'ada-hayvan-derin';
  // ───────── ağlar ─────────
  let nv = 0, ni = 0; const tut = []; for (const ad in bas.ag) {
    const a = bas.ag[ad], oku = (k, st) => { const u = new Uint8Array(a.nv * st); MD.decodeVertexBuffer(u, a.nv, st, al(...a.a[k])); return u; }, p = new Int16Array(oku('p', 8).buffer), n = new Int8Array(oku('n', 4).buffer), c = oku('c', 4), m = oku('m', 4); a.lod = [];
    for (const [l, ...yer] of a.l) { const ix = new Uint16Array(l); MD.decodeIndexBuffer(new Uint8Array(ix.buffer), l, 2, al(...yer)); const es = new Map(), I = new Uint16Array(l); for (let i = 0; i < l; i++) { let j = es.get(ix[i]); if (j === undefined) es.set(ix[i], j = es.size); I[i] = j; } const k = es.size, P = new Int16Array(k * 4), N = new Int8Array(k * 4), Q = new Uint8Array(k * 4), Z = new Uint8Array(k * 4); for (const [e, j] of es) for (let t = 0; t < 4; t++) { P[j * 4 + t] = p[e * 4 + t]; N[j * 4 + t] = n[e * 4 + t]; Q[j * 4 + t] = c[e * 4 + t]; Z[j * 4 + t] = m[e * 4 + t]; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 4)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('c', new THREE.BufferAttribute(Q, 4, true)); g.setAttribute('m', new THREE.BufferAttribute(Z, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); const r = max(a.h, a.L * 1.5) * .75; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, a.h * .5, 0).divideScalar(OL), r / OL); g.boundingBox = new THREE.Box3(new THREE.Vector3(-r, 0, -r).divideScalar(OL), new THREE.Vector3(r, a.h, r).divideScalar(OL)); tut.push([a, g]); nv += k; ni += l; }
    await nefes();
  }
  const D = new THREE.BatchedMesh(AZ, nv, ni, mat); D.sortObjects = false; D.frustumCulled = false; D.perObjectFrustumCulled = true; D.castShadow = true; D.customDepthMaterial = derin; D.name = 'hayvanlar'; for (const [a, g] of tut) { a.lod.push(D.addGeometry(g)); g.dispose(); } stage.scene.add(D);
  // yere basan yumuşak gölge: hepsi tek çağrı
  const lg = new THREE.InstancedBufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); lg.setIndex([0, 2, 1, 0, 3, 2]); const la = new THREE.InstancedBufferAttribute(new Float32Array(AZ * 4), 4), lb = new THREE.InstancedBufferAttribute(new Float32Array(AZ * 4), 4); la.setUsage(THREE.DynamicDrawUsage); lb.setUsage(THREE.DynamicDrawUsage); lg.setAttribute('a', la); lg.setAttribute('b', lb); lg.instanceCount = 0;
  const leke = new THREE.Mesh(lg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec4 a,b; varying vec2 vU; void main(){ vU=position.xz; float s=sin(a.w),c=cos(a.w); vec2 q=position.xz*b.xy; vec3 p=vec3(q.x*c+q.y*s,0.,-q.x*s+q.y*c); p.y=p.x*b.z+p.z*b.w+.02; gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz+p,1.); }', fragmentShader: 'varying vec2 vU; void main(){ float r=dot(vU,vU); gl_FragColor=vec4(.05,.04,.09,.50*pow(max(0.,1.-r),1.6)); }' })); leke.frustumCulled = false; leke.renderOrder = 6; stage.scene.add(leke);

  const L = [], bos = Array.from({ length: AZ }, (_, i) => AZ - 1 - i), m4 = new THREE.Matrix4(), rk = new THREE.Color(), W = new Float32Array(NB * 12); let kirli = false, sayac = 0;
  /** o: {ad, pal: [ana, ikinci, açık], k: boy, kafa: baş oranı (yavruda 1.3)} */
  function ekle({ ad, pal, k = 1, kafa = 1 }) {
    const a = bas.ag[ad]; if (!a) throw new Error('hayvan yok: ' + ad); const id = D.addInstance(a.lod[1]), kus = !!a.kus, par = kus ? PARK : PAR, r = new Float32Array(NB * 3), c = new Float32Array(NK), h = new Float32Array(NK), leg = a.leg, Lz = a.L; r[1] = leg;
    if (id >= AZ) throw new Error('çok hayvan'); for (let i = 1; i < NB; i++) { const q = a.k[i]; for (let j = 0; j < 3; j++) r[i * 3 + j] = q ? q[j] : r[max(0, par[i]) * 3 + j]; }
    const Z0 = new Float64Array(8), G = new Float64Array(NB * 9); Z0[0] = Math.random() * 6; Z0[1] = Math.random() * 90; Z0[4] = 1 + Math.random() * 3; for (let i = 0; i < NB; i++) G[i * 9 + 6] = G[i * 9 + 7] = G[i * 9 + 8] = 1; /* Z0: evre, zaman, duruş zamanı, kuyruk, kırpma, bakış yana, bakış yukarı */ const d = { id, par, r, c, h, Z0, G, leg, Lz, kus, hal: 'dur' }; let tip = ad, lod = 1;
    const o = {
      id, ad, a, x: 0, y: 0, z: 0, yaw: 0, k, kafa, hiz: 0, mut: .3, gor: true, yakin: 99, kus, sevinc: 0, get hal() { return d.hal; }, get ht() { return Z0[2]; }, get boy() { return a.h * k; }, get faz() { return Z0[0]; },
      /** Duruş: dur ye otur yat uyu gobek pati don sev oyun silkin zipla kos… */ dur(n) { if (d.hal !== n) { d.hal = n; Z0[2] = 0; } return o; }, /** Baş yönü (rad): yana, yukarı */ bak(x, y = 0) { Z0[5] = clamp(x, -1.15, 1.15); Z0[6] = clamp(y, -.8, .8); },
      model(n) { if (tip === n) return; tip = n; o.a = bas.ag[n]; D.setGeometryIdAt(id, o.a.lod[lod]); }, get tip() { return tip; },
      boya(p) { pal = p; for (let j = 0; j < 3; j++) { const q = (id * EN + PALT + j) * 4, v = parseInt(p[j].slice(1), 16); veri[q] = (v >> 16) / 255; veri[q + 1] = (v >> 8 & 255) / 255; veri[q + 2] = (v & 255) / 255; } kirli = true; },
      goster(v) { if (o.gor === v) return; o.gor = v; D.setVisibleAt(id, v && !o._uz); }, sil() { const i = L.indexOf(o); if (i >= 0) { L.splice(i, 1); D.deleteInstance(id); } },
      /** Kemik ucunun dünya konumu (yerel nokta kemik uzayının dinlenme konumunda) */ nokta(kem, out, dx = 0, dy = 0, dz = 0) { const q = (id * EN + kem * 3) * 4, X = r[kem * 3] + dx, Y = r[kem * 3 + 1] + dy, Z = r[kem * 3 + 2] + dz, px = (veri[q] * X + veri[q + 1] * Y + veri[q + 2] * Z + veri[q + 3]) * o.k, py = (veri[q + 4] * X + veri[q + 5] * Y + veri[q + 6] * Z + veri[q + 7]) * o.k, pz = (veri[q + 8] * X + veri[q + 9] * Y + veri[q + 10] * Z + veri[q + 11]) * o.k, s = S(o.yaw), e = C(o.yaw); return out.set(o.x + px * e + pz * s, o.y + py, o.z - px * s + pz * e); },
      /** Kare: poz hesabı + kemik dokusu */ tik(dt) { Z0[7] = dt; pozla(o, d, veri, W); kirli = true; },
    };
    o.egim = 0; o.lodAyar = d => { const l = d < 3.4 * max(.8, o.boy) ? 0 : d < 9 ? 1 : 2; if (l !== lod) { lod = l; D.setGeometryIdAt(id, o.a.lod[l]); } }; o.renkAt = (g, p) => { const q = (id * EN + PALT + 3) * 4; veri[q] = g; if (p) { rk.set(p); veri[q + 1] = rk.r; veri[q + 2] = rk.g; veri[q + 3] = rk.b; } else veri[q + 1] = veri[q + 2] = veri[q + 3] = 0; };
    o.boya(pal || ['#dddddd', '#888888', '#ffffff']); o.renkAt(1); L.push(o); o.tik(0); return o;
  }
  /** Gölge yalnız oyuncunun çevresindekilerden: ışık yatıkken gölge kutusu uzaklardaki sürüyü de içine alıyordu */ const golgeOnce = D.onBeforeShadow, uzakG = [];
  D.onBeforeShadow = function (...q) { const { x, z } = ada.ben || bos0; uzakG.length = 0; for (let i = 0; i < L.length; i++) { const o = L[i]; if (o.gor && !o._uz && (o.x - x) ** 2 + (o.z - z) ** 2 > 169) { D.setVisibleAt(o.id, false); uzakG.push(o.id); } } golgeOnce.apply(this, q); for (let i = 0; i < uzakG.length; i++) D.setVisibleAt(uzakG[i], true); }; const bos0 = { x: 0, z: 0 };
  const kd = new THREE.Vector3();
  return {
    ekle, L, ag: D, bas,
    /** Kare: görünen hayvanların pozu, ayrıntı basamağı, gölge lekeleri */ kare(dt) {
      sayac++; const cam = stage.camera.position, { arazi } = ada; stage.camera.getWorldDirection(kd); let n = 0; const A = la.array, B = lb.array;
      for (let i = 0; i < L.length; i++) {
        const o = L[i]; if (!o.gor) continue; const dx = o.x - cam.x, dz = o.z - cam.z, d = Math.hypot(dx, dz), on = dx * kd.x + dz * kd.z; o.yakin = d; { const u = 12 + o.a.h * o.k * 45, z = d > u * (o._uz ? .95 : 1); if (z !== !!o._uz) { o._uz = z; D.setVisibleAt(o.id, !z); } } /* birkaç pikselden küçük: çizilmez */ const gorunur = !o._uz && (d < 3 || on > 0 && d < 75); o.birik = (o.birik || 0) + dt; if (gorunur && (d < 20 || (sayac + i) % 2 === 0) || o.birik > .5) { o.lodAyar(d); o.tik(min(.12, o.birik)); o.birik = 0; o._g = (o._g ?? 1) + (dunya.gunesli(o.x, o.z) - (o._g ?? 1)) * .3; o.renkAt(o._g); }
        const k = o.k, s = k * OL, sy = S(o.yaw) * s, cy = C(o.yaw) * s, e = m4.elements; e[0] = cy; e[1] = 0; e[2] = -sy; e[3] = 0; e[4] = 0; e[5] = s; e[6] = 0; e[7] = 0; e[8] = sy; e[9] = 0; e[10] = cy; e[11] = 0; e[12] = o.x; e[13] = o.y + (o.zip || 0); e[14] = o.z; e[15] = 1; D.setMatrixAt(o.id, m4);
        if (gorunur && d < 45) { const q = n++ * 4, y = arazi.yer(o.x, o.z, o.y); A[q] = o.x; A[q + 1] = y; A[q + 2] = o.z; A[q + 3] = o.yaw; const u = 1 / (1 + max(0, o.y + (o.zip || 0) - y) * 2), en = (o.kus ? .16 : o.a.L * .42) * k; B[q] = en * 1.05 * u; B[q + 1] = (o.kus ? .2 : o.a.L * .82) * k * u; const h = .25; B[q + 2] = (arazi.yer(o.x + h, o.z, o.y) - arazi.yer(o.x - h, o.z, o.y)) / (2 * h); B[q + 3] = (arazi.yer(o.x, o.z + h, o.y) - arazi.yer(o.x, o.z - h, o.y)) / (2 * h); if (abs(B[q + 2]) > .8) B[q + 2] = 0; if (abs(B[q + 3]) > .8) B[q + 3] = 0; }
      }
      lg.instanceCount = n; leke.visible = n > 0; if (n) { la.needsUpdate = lb.needsUpdate = true; } if (kirli) { kirli = false; doku.needsUpdate = true; }
    },
    kapat() { if (D._matricesTexture) D.dispose(); /* sahne önce kapanmış olabilir */ doku.dispose(); lg.dispose(); leke.material.dispose(); mat.dispose(); derin.dispose(); },
  };
}
/** Tek paylaşılan işlev (hayvan başına kapanış olmasın diye): kanallar → kemik matrisleri → doku */
function pozla(o, d, veri, W) {
  const { id, par, r, c, h, Z0, G, leg, Lz, kus } = d, hal = d.hal, dt = Z0[7];
    const t = Z0[1] += dt, ht = Z0[2] += dt, lk = Z0[5], ly = Z0[6]; let ph = Z0[0]; const v = o.hiz / o.k, kos = clamp((v / leg - 5.5) / 3), yur = v > .03, ne = S(t * (hal === 'uyu' ? 1.5 : 2.4)) * .012; h.fill(0); h[15] = -ly; h[16] = lk * .55; h[14] = lk * .45;
    if (yur) { const A = kus ? .62 : .46 + kos * .26, w = PI * v / (2 * leg * S(A)) * (1 - .52 * kos); ph += dt * min(w, 21); const q = PI - kos * 2.2, r2 = kos > .5 ? 2.6 : PI, r3 = kos > .5 ? 3.3 : 0;
      if (kus) { h[5] = S(ph) * A; h[6] = -h[5]; h[9] = max(0, C(ph)) * .9; h[10] = max(0, -C(ph)) * .9; h[13] = S(ph * 2) * .14; h[0] = abs(C(ph)) * .010; h[3] = S(ph) * .06; h[20] = kos * (.9 + S(t * 36) * .7); }
      else { h[5] = -S(ph) * A; h[6] = -S(ph + q) * A; h[7] = -S(ph + r2) * A; h[8] = -S(ph + r3) * A; h[9] = max(0, -C(ph)) * (.75 + kos * .5); h[10] = max(0, -C(ph + q)) * (.75 + kos * .5); h[11] = max(0, -C(ph + r2)) * -(.6 + kos * .4) * -1; h[12] = max(0, -C(ph + r3)) * (.6 + kos * .4); h[0] = kos * abs(S(ph + .5)) * leg * .24 + (1 - kos) * abs(S(ph)) * leg * .03; h[2] = kos * S(ph + .8) * .085; h[13] = kos * -.22 - S(ph + .8) * .06 * kos + S(ph * 2) * .025 * (1 - kos); h[15] += S(ph * 2 + 1) * .03 - kos * .05; h[18] = kos * .5; h[4] = S(ph) * .03 * (1 - kos); h[22] = -kos * .35; } }
    else POZ[hal in POZ ? hal : 'dur'](h, Z0, leg, Lz, kus);
    const e = 1 - exp(-(yur ? 20 : 8.5) * dt); for (let i = 0; i < NK; i++) c[i] += (h[i] - c[i]) * e; Z0[0] = ph; if ((Z0[4] -= dt) < 0) Z0[4] = 1.6 + Math.random() * 4; const gk = max(c[23], Z0[4] < .13 ? 1 : 0), mt = o.mut, wag = S(Z0[3] += dt * (3.5 + mt * 13)) * (.06 + mt * .62);
    // kemikler: açılar G'ye (kemik başına kayma3, dönüş3, ölçek3), sonra tek döngü. İşlev çağrısı yok: sayı kutulanmaz, çöp çıkmaz
    const pit = c[2] - (o.egim || 0) * (kus ? .3 : 1), pz = -Lz * .40 * c[21], sp = S(pit), cp = C(pit);
    G[0] = c[24]; G[1] = leg + c[0] + sp * pz; G[2] = c[1] + pz - cp * pz; G[3] = pit; G[4] = c[4]; G[5] = c[3]; G[6] = G[7] = 1 + ne; G[12] = c[13]; G[13] = c[14]; G[21] = c[15]; G[22] = c[16]; G[23] = c[17]; G[24] = G[25] = G[26] = o.kafa;
    G[30] = -c[18] * .5 - .05 * S(t * 1.3); G[31] = kus ? 0 : wag * .7; G[39] = .07 * S(t * 1.1); G[40] = kus ? 0 : wag * .85; G[48] = c[5]; G[57] = c[9]; G[66] = c[6]; G[75] = c[10]; G[84] = c[7]; G[93] = c[11]; G[102] = c[8]; G[111] = c[12];
    const ku = S(t * .8 + id) > .965 ? S(t * 26) * .22 : 0; if (kus) { G[122] = -c[20]; G[131] = c[20]; } else { G[120] = G[129] = c[22] * .6; G[122] = -c[22] * .5 + ku; G[131] = c[22] * .5 - ku; }
    G[138] = c[19] + (kus ? 0 : max(0, mt - .55) * .5 * (.6 + .4 * S(t * 8))); G[151] = 1 - .90 * gk;
    const q0 = id * EN * 4; for (let i = 0; i < NB; i++) {
      const g = i * 9, w = i * 12, p = par[i], ax = G[g + 3], ay = G[g + 4], az = G[g + 5], sx = G[g + 6], sy = G[g + 7], sz = G[g + 8], ca = C(ax), sa = S(ax), cb = C(ay), sb = S(ay), cc = C(az), sc = S(az), m0 = cb * cc * sx, m1 = -cb * sc * sy, m2 = sb * sz, m3 = (ca * sc + sa * sb * cc) * sx, m4 = (ca * cc - sa * sb * sc) * sy, m5 = -sa * cb * sz, m6 = (sa * sc - ca * sb * cc) * sx, m7 = (sa * cc + ca * sb * sc) * sy, m8 = ca * cb * sz;
      if (p < 0) { W[w] = m0; W[w + 1] = m1; W[w + 2] = m2; W[w + 3] = G[g]; W[w + 4] = m3; W[w + 5] = m4; W[w + 6] = m5; W[w + 7] = G[g + 1]; W[w + 8] = m6; W[w + 9] = m7; W[w + 10] = m8; W[w + 11] = G[g + 2]; }
      else { const q = p * 12, X = r[i * 3] - r[p * 3], Y = r[i * 3 + 1] - r[p * 3 + 1], Z = r[i * 3 + 2] - r[p * 3 + 2]; for (let j = 0; j < 12; j += 4) { const a0 = W[q + j], a1 = W[q + j + 1], a2 = W[q + j + 2]; W[w + j] = a0 * m0 + a1 * m3 + a2 * m6; W[w + j + 1] = a0 * m1 + a1 * m4 + a2 * m7; W[w + j + 2] = a0 * m2 + a1 * m5 + a2 * m8; W[w + j + 3] = a0 * X + a1 * Y + a2 * Z + W[q + j + 3]; } }
      const u = q0 + w, X = r[i * 3], Y = r[i * 3 + 1], Z = r[i * 3 + 2]; for (let j = 0; j < 12; j += 4) { const a0 = W[w + j], a1 = W[w + j + 1], a2 = W[w + j + 2]; veri[u + j] = a0; veri[u + j + 1] = a1; veri[u + j + 2] = a2; veri[u + j + 3] = W[w + j + 3] - a0 * X - a1 * Y - a2 * Z; }
    }
}
// Kanal sırası: 0 y, 1 z, 2 pit, 3 rol, 4 dy, 5 fl, 6 fr, 7 bl, 8 br, 9 flk, 10 frk, 11 blk, 12 brk, 13 nx, 14 ny, 15 bx, 16 by, 17 bz, 18 k1, 19 cen, 20 wg, 21 uy(kalçadan dön), 22 kulak, 23 göz kapalı, 24 x
// Açı işareti: bacakta + geriye, − ileriye; gövdede − burun yukarı; boyunda + aşağı.
const otur = (h, leg, L) => { const p = .64; h[2] = -p; h[21] = 1; h[0] = -.80 * L * S(p) * .98; if (h[0] < -leg * .86) h[0] = -leg * .86; h[5] = h[6] = p + .04; h[7] = h[8] = -1.26; h[11] = h[12] = 1.02; h[13] = .34; h[15] += .26; };
const POZ = {
  dur(h, Z, leg, L, kus) { const t = Z[1]; h[13] = S(t * 1.7) * .02; h[17] = S(t * .6) * .03; h[14] += S(t * .37) * .12; if (kus && S(t * .9) > .6) { h[16] += .6 * Math.sign(S(t * .37)); h[13] += .1; } },
  ye(h, Z, leg, L, kus) { const ht = Z[2]; if (kus) { const q = max(0, S(ht * 8)) * (S(ht * 1.1) > -.3 ? 1 : 0); h[2] = .55; h[13] = .45 + q * .5; h[15] = .3; h[5] = h[6] = -.55; } else { h[13] = 1.10; h[15] = .20 + S(ht * 5) * .05; h[14] += S(ht * .8) * .12; h[19] = .10 + S(ht * 10) * .10; h[5] = -.10; h[6] = .12; } },
  otur(h, Z, leg, L, kus) { if (kus) { h[0] = -leg * .72; h[5] = h[6] = -1.2; } else otur(h, leg, L); },
  yat(h, Z, leg, L, kus) { if (kus) { h[0] = -leg * .78; h[5] = h[6] = -1.3; } else { h[0] = -leg * .80; h[5] = h[6] = -1.30; h[9] = h[10] = -.18; h[7] = h[8] = -1.15; h[11] = h[12] = 1.75; h[13] = -.02; h[15] += .06; } },
  uyu(h, Z, leg, L, kus) { POZ.yat(h, Z, leg, L, kus); h[23] = 1; if (kus) { h[13] = .45; h[16] = 1.5; } else { h[13] = .60; h[15] = .22; h[14] = .35; h[17] = .20; h[22] = .25; } },
  gobek(h, Z, leg, L, kus) { const ht = Z[2]; h[3] = PI * .94; h[0] = -leg * .46; h[5] = -.45 + S(ht * 6.5) * .20; h[6] = -.55 + S(ht * 6.5 + 2) * .20; h[9] = h[10] = -1.35; h[7] = .35 + S(ht * 5.5) * .14; h[8] = .45 + S(ht * 5.5 + 2) * .14; h[11] = h[12] = .95; h[13] = -.18; h[16] = S(ht * 2.2) * .45; h[23] = S(ht * .7) > .2 ? 1 : 0; },
  pati(h, Z, leg, L, kus) { const ht = Z[2]; otur(h, leg, L); h[6] = -1.02 + S(ht * 5) * .08; h[10] = -.22; h[17] = -.14; },
  don(h, Z, leg, L, kus) { const ht = Z[2]; h[2] = -1.12; h[21] = 1; h[0] = leg * .06; h[5] = h[6] = -.25 + S(ht * 9) * .3; h[9] = h[10] = -1.1; h[7] = h[8] = 1.02; h[13] = .70; },
  /** sevilirken: başını ele yaslar, gözleri kapanır */ sev(h, Z, leg, L, kus) { const ht = Z[2]; if (!kus) otur(h, leg, L); h[23] = 1; h[15] -= .22; h[17] = S(ht * 2.1) * .16; h[16] += S(ht * 1.4) * .10; h[22] = .18; if (kus) h[20] = .16 + S(ht * 13) * .1; },
  sevA(h, Z, leg, L, kus) { const ht = Z[2]; h[23] = S(ht * .9) > -.2 ? 1 : 0; h[13] = .14 + S(ht * 1.5) * .05; h[15] += .04; h[17] = S(ht * 1.9) * .12; h[22] = .15; },
  oyun(h, Z, leg, L, kus) { const ht = Z[2]; h[2] = .36; h[0] = -leg * .12; h[5] = h[6] = -1.0; h[9] = h[10] = .42; h[7] = h[8] = -.36; h[13] = -.58; h[18] = .8; h[4] = S(ht * 7) * .09; },
  silkin(h, Z, leg, L, kus) { const ht = Z[2]; const q = max(0, 1 - ht) * S(ht * 32); h[3] = q * .16; h[17] = -q * .45; h[22] = q; },
  zipla(h, Z, leg, L, kus) { const ht = Z[2]; const q = clamp(ht / .55), s = S(q * PI); h[0] = s * leg * 1.4; h[2] = -C(q * PI) * .3; h[5] = h[6] = -.6 * s; h[7] = h[8] = .7 * s; },
  /** sağılırken / kırkılırken sakin duruş */ sakin(h, Z, leg, L, kus) { const t = Z[1], ht = Z[2]; h[13] = .10; h[14] += .5; h[15] += .05 + S(ht * 3) * .02; h[19] = .06 + S(ht * 4) * .06; h[16] += S(t * .5) * .1; },
  bak(h, Z, leg, L, kus) { h[13] = -.12; h[22] = -.15; },
  /** kedi avlanma: yere yapışır, arkası sallanır */ av(h, Z, leg, L, kus) { const ht = Z[2]; h[0] = -leg * .42; h[5] = h[6] = -.62; h[9] = h[10] = .9; h[7] = h[8] = -.55; h[11] = h[12] = 1.1; h[13] = .16; h[15] = -.2; h[4] = S(ht * 15) * .07; h[18] = .2; },
  cirp(h, Z, leg, L, kus) { const t = Z[1], ht = Z[2]; h[20] = .9 + S(t * 36) * .7; h[0] = abs(S(ht * 9)) * leg * .3; },
};
