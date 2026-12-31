// Karakterin seyrek ağları: chibi-boy.bin / chibi-girl.bin → chibi-seyrek.bin. Köşeler aynı kalır, yalnız iki yeni üçgen dizini üretilir:
//   orta (küçük görünen karakterler ve dış çizgileri) ve kaba (yalnız gölge). Karakter paketi yeniden üretilirse bu da çalıştırılmalıdır.
// Kullanım:  npm i meshoptimizer (MIT, yalnız burada; uygulamaya girmez)  →  NODE_MODULES=<klasör> node tools/uretim/chibi-seyrek.mjs
// Dosya: gzip( u32 başlık boyu | JSON [[tür, [[orta, kaba] …parça sırasıyla]]] | dizinler (fark, bayt düzlemi) )
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath, pathToFileURL } from 'url';
const { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(process.env.NODE_MODULES || 'node_modules', 'meshoptimizer/index.js')).href); await S.ready;
const K = process.argv[2] ? path.resolve(process.argv[2]) + '/' : path.join(path.dirname(fileURLToPath(import.meta.url)), '../../web/assets/shared/'), ORTA = .42, KABA = .13, bas = [], veri = [];
for (const tur of ['boy', 'girl']) {
  const b = zlib.gunzipSync(fs.readFileSync(K + `chibi-${tur}.bin`)), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), u = b.subarray(4 + n), L = []; let o = 0; const say = [0, 0, 0];
  for (const [part, zone, nv, nf, ek] of head.parts) {
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), ix = new Uint32Array(nf * 3); for (let k = 0; k < 3; k++) { let a = 0; for (let i = 0; i < nv; i++) { a = (a + u[o + k * nv + i] + (u[o + (3 + k) * nv + i] << 8)) & 65535; pos[i * 3 + k] = a / 65535 * head.size + head.lo[k]; } }
    let x = 0, y = 0; for (let i = 0; i < nv; i++) { x = (x + u[o + 6 * nv + i]) & 255; y = (y + u[o + 7 * nv + i]) & 255; let a = x / 127.5 - 1, c = y / 127.5 - 1, z = 1 - Math.abs(a) - Math.abs(c); if (z < 0) { const t = a; a = (1 - Math.abs(c)) * (t >= 0 ? 1 : -1); c = (1 - Math.abs(t)) * (c >= 0 ? 1 : -1); } const m = Math.hypot(a, c, z) || 1; nor.set([a / m, c / m, z / m], i * 3); }
    o += nv * 17; let a = 0; const ni = nf * 3; for (let i = 0; i < ni; i++) ix[i] = a = (a + u[o + i] + (u[o + ni + i] << 8)) & 65535; o += ni * 2 + (ek ? nv * 5 : 0);
    const az = (oran, hata, agirlik, bayrak) => S.simplifyWithAttributes(ix, pos, 3, nor, 3, [agirlik, agirlik, agirlik], null, Math.max(12, Math.floor(ni * oran / 3) * 3), hata, bayrak)[0];
    const orta = ek ? az(ORTA, .05, .12, []) : az(ORTA, .03, .35, ['LockBorder']), kaba = az(KABA, .12, .05, []); say[0] += nf; say[1] += orta.length / 3; say[2] += kaba.length / 3; L.push([orta.length, kaba.length]);
    for (const d of [orta, kaba]) { const lo = Buffer.alloc(d.length), hi = Buffer.alloc(d.length); let p = 0; for (let i = 0; i < d.length; i++) { const f = (d[i] - p) & 65535; lo[i] = f & 255; hi[i] = f >> 8; p = d[i]; } veri.push(lo, hi); }
  } bas.push([tur, L]); console.log(tur, 'üçgen', ...say);
}
const j = Buffer.from(JSON.stringify(bas)), u4 = Buffer.alloc(4); u4.writeUInt32LE(j.length); const c = zlib.gzipSync(Buffer.concat([u4, j, ...veri]), { level: 9 }); fs.writeFileSync(K + 'chibi-seyrek.bin', c); console.log('chibi-seyrek.bin', c.length);
