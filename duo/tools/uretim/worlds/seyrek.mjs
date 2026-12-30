// İki Dünya model takımının seyrek ağları: kit.bin → kit-seyrek.bin. Köşeler aynı kalır; her model için orta (çizilen) ve kaba (yalnız gölge) üçgen dizini. kit.bin yeniden üretilirse bu da çalıştırılır.
// Kullanım:  npm i meshoptimizer (MIT, uygulamaya girmez)  →  NODE_MODULES=<klasör> node tools/uretim/worlds/seyrek.mjs [orta oranı] [kaba oranı]
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath, pathToFileURL } from 'url';
const { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(process.env.NODE_MODULES || 'node_modules', 'meshoptimizer/index.js')).href); await S.ready;
const K = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../web/assets/games/worlds/'), ORTA = +(process.argv[2] || .5), KABA = +(process.argv[3] || .14);
const z = zlib.gunzipSync(fs.readFileSync(K + 'kit.bin')), b = z.buffer.slice(z.byteOffset, z.byteOffset + z.length), n = z.readUInt32LE(0), head = JSON.parse(z.subarray(4, 4 + n)), bas = [], veri = [], dok = []; let o = 4 + n;
for (const [ad, nv, ni, sc] of head) {
  const p0 = new Int16Array(b, o, nv * 4); o += nv * 8; const nr = new Int8Array(b, o, nv * 4); o += nv * 4; const c = new Uint8Array(b, o, nv * 4); o += nv * 4; const m = new Uint8Array(b, o, nv * 2); o += nv * 2; if (o % 2) o++; const ix = new Uint32Array(new Uint16Array(b, o, ni)); o += ni * 2; while ((o - 4 - n) % 4) o++;
  const pos = new Float32Array(nv * 3), at = new Float32Array(nv * 7); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = p0[i * 4 + k] * sc; at[i * 7 + k] = nr[i * 4 + k] / 127; at[i * 7 + 3 + k] = c[i * 4 + k] / 255; } at[i * 7 + 6] = m[i * 2] / 32; }
  const az = (oran, hata, w, bay) => S.simplifyWithAttributes(ix, pos, 3, at, 7, [w, w, w, w * .6, w * .6, w * .6, w * 4], null, Math.max(12, Math.floor(ni * oran / 3) * 3), hata, bay)[0];
  const orta = ni < 600 ? ix : az(ORTA, .018, .25, []), kaba = ni < 200 ? orta : az(KABA, .10, .02, ['Prune']); bas.push([ad, orta.length, kaba.length]); dok.push(`${ad}:${ni / 3}>${orta.length / 3}>${kaba.length / 3}`);
  for (const d of [orta, kaba]) { const lo = Buffer.alloc(d.length), hi = Buffer.alloc(d.length); let p = 0; for (let i = 0; i < d.length; i++) { const f = (d[i] - p) & 65535; lo[i] = f & 255; hi[i] = f >> 8; p = d[i]; } veri.push(lo, hi); }
}
const j = Buffer.from(JSON.stringify(bas)), u4 = Buffer.alloc(4); u4.writeUInt32LE(j.length); const q = zlib.gzipSync(Buffer.concat([u4, j, ...veri]), { level: 9 }); fs.writeFileSync(K + 'kit-seyrek.bin', q); console.log(dok.join(' ')); console.log('kit-seyrek.bin', q.length);
