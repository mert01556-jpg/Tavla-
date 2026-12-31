// Sonradan konan her şey (mobilya, çit, bitki, hayvan yemliği…): tür başına bir geometri, hepsi TEK çizim çağrısında (BatchedMesh, çoklu çizim).
// Katalog: paketle.mjs --esya çıktısı. Taşımak, döndürmek, boyamak yalnız bir matris/renk yazar; kare başına iş yoktur.
import { THREE } from '../../shared/gfx3d.js';
import { paketYukle, nefes, OLCEK } from './paket.js';
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), Yk = new THREE.Vector3(0, 1, 0), rk = new THREE.Color();
/** Aynı gerecin çoklu çizime ayrılmış yüzü: tek ağ ile BatchedMesh aynı malzemeyi paylaşırsa three her karede program anahtarını yeniden hesaplar (çöp ve süre). Özellikler asıldan okunur */
// three'nin eksiği: renk kontrolü olmayan `colorTexture` alanına bakar; tanımsız kalınca renksiz toplu ağlar her karede yeniden gölgelendirici arar (kare başına ~30 KB çöp)
if (!('colorTexture' in THREE.BatchedMesh.prototype)) Object.defineProperty(THREE.BatchedMesh.prototype, 'colorTexture', { get() { return this._colorsTexture; } });
export const cokluGerec = (M, e) => e === 'k' ? M.katiCok ||= Object.create(M.kati) : M.yaprakCok ||= Object.create(M.yaprak);
export function createYerlesim({ stage, dunya, arazi, isik }) {
  const { M } = dunya, turler = new Map(), D = { k: null, y: null }, N = new Map(); let sira = 0;
  const topla = async (P, sec) => {
    for (const e of ['k', 'y']) {
      const A = P.adlar.filter(a => a.endsWith('.' + e) && (!sec || sec(a.slice(0, -2)))); if (!A.length) continue; let nv = 0, ni = 0; for (const a of A) { nv += P.bas.ag[a].nv; ni += P.bas.ag[a].ni; }
      if (!D[e]) { D[e] = new THREE.BatchedMesh(600, Math.max(nv, 1) + 60000, Math.max(ni, 1) + 150000, cokluGerec(M, e)); const b = D[e]; b.sortObjects = false; b.perObjectFrustumCulled = true; b.frustumCulled = false; b.castShadow = true; b.receiveShadow = false; b.renderOrder = e === 'k' ? 0 : 1; b.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); /* ortak derinlik malzemesi tür değiştirip durmasın */ b.name = 'yerlesim-' + e; stage.scene.add(b); }
      let i = 0; for (const a of A) { const ad = a.slice(0, -2), g = P.geo(a), t = turler.get(ad) || { ad, kutu: new THREE.Box3(), oz: P.veri?.esya?.[ad] || {} }; g.setDrawRange(0, Infinity); const ix = g.index.array.slice(0, g.userData.tam[1]); g.setIndex(new THREE.BufferAttribute(ix, 1)); t[e] = D[e].addGeometry(g); const b = g.boundingBox; t.kutu.union(new THREE.Box3(b.min.clone().multiplyScalar(OLCEK), b.max.clone().multiplyScalar(OLCEK))); turler.set(ad, t); g.dispose(); if (++i % 8 === 0) await nefes(); }
    }
  };
  const yaz = o => { p.set(o.x, o.y, o.z); q.setFromAxisAngle(Yk, o.r || 0); s.setScalar(OLCEK * (o.k || 1)); m4.compose(p, q, s); for (const e of ['k', 'y']) if (o['_' + e] !== undefined) D[e].setMatrixAt(o['_' + e], m4); };
  const sok = o => { const t = turler.get(o.tur); for (const e of ['k', 'y']) if (t[e] !== undefined) { const i = o['_' + e] = D[e].addInstance(t[e]); D[e].setColorAt(i, rk.set(o.renk || '#ffffff')); } yaz(o); };
  const bag = o => { const t = turler.get(o.tur), oz = t.oz; o._kes?.forEach(f => f()); o._kes = []; if (o.engel !== false && oz.engel !== 0) { const b = t.kutu, e = oz.engel; o._kes.push(arazi.engel(e?.r ? { x: o.x, z: o.z, r: e.r, y0: o.y - .4, y1: o.y + 1.9 } : { x: o.x, z: o.z, y0: o.y - .4, y1: o.y + 1.9, w: e?.w ?? b.max.x - b.min.x, d: e?.d ?? b.max.z - b.min.z, aci: o.r || 0 })); } for (const l of oz.isik || []) { const c = Math.cos(o.r || 0), n = Math.sin(o.r || 0); o._kes.push(isik.ekle({ x: o.x + l[0] * c + l[2] * n, y: o.y + l[1], z: o.z - l[0] * n + l[2] * c, guc: l[3], r: l[4], renk: l[5] })); } };
  const gor = (o, v) => { for (const e of ['k', 'y']) if (o['_' + e] !== undefined) D[e].setVisibleAt(o['_' + e], v); };
  const Y = {
    turler, nesneler: N,
    /** Katalog ekle (yüklemede). sec: ad süzgeci */ async katalog(url, sec) { const P = await paketYukle(url); await topla(P, sec); return P; }, topla,
    /** {tur, x, z, y?, r?, k?, renk?, engel?} → nesne. y verilmezse zemine oturur */ ekle(o) { if (!turler.has(o.tur)) { console.warn('yerleşim: tür yok', o.tur); return null; } o.id ??= 'y' + ++sira; o.y ??= arazi.yer(o.x, o.z); sok(o); bag(o); N.set(o.id, o); return o; },
    /** Sürüklerken: yalnız matris; bırakınca kesin(o) engel ve ışığı günceller */ tasi(o, x, z, r = o.r, y) { o.x = x; o.z = z; o.r = r; o.y = y ?? arazi.toprak(x, z); yaz(o); }, kesin: bag,
    renk(o, c) { o.renk = c; for (const e of ['k', 'y']) if (o['_' + e] !== undefined) D[e].setColorAt(o['_' + e], rk.set(c)); }, goster(o, v) { o._giz = !v; gor(o, v && !o._uz); },
    /** Uzakta birkaç pikseli geçmeyen eşya çizilmez (saniyede dört kez çağrılır) */ buda(c) { for (const o of N.values()) { const b = turler.get(o.tur).kutu, u = 10 + b.min.distanceTo(b.max) * (o.k || 1) * 40, d = (o.x - c.x) ** 2 + (o.y - c.y) ** 2 + (o.z - c.z) ** 2, z = d > u * u * (o._uz ? .92 : 1); if (z !== !!o._uz) { o._uz = z; if (!o._giz) gor(o, !z); } } },
    sil(o) { if (!N.delete(o.id)) return; o._kes?.forEach(f => f()); for (const e of ['k', 'y']) if (o['_' + e] !== undefined) { D[e].deleteInstance(o['_' + e]); delete o['_' + e]; } },
    /** Alan boş mu? (yerleştirme önizlemesi) haric: taşınan nesne; y: üst katta yükseklik */ bosMu(tur, x, z, r = 0, haric, y) { const t = turler.get(tur), b = t.kutu, c = Math.cos(r), n = Math.sin(r); haric?._kes?.forEach(f => f()); let iyi = true; for (let i = 0; i <= 2 && iyi; i++) for (let j = 0; j <= 2; j++) { const u = b.min.x + (b.max.x - b.min.x) * i / 2, v = b.min.z + (b.max.z - b.min.z) * j / 2; if (arazi.acik(x + u * c + v * n, z - u * n + v * c, y) < .05) { iyi = false; break; } } if (haric) bag(haric); return iyi; },
  };
  return Y;
}
