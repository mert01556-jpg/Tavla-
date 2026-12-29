// Ada model paketlerini hafifletir: her modelin asıl ağını gözle ayırt edilmeyecek ölçüde sadeleştirir, uzaklık için iki kaba ağ (yalnız dizin) ekler,
// konum/renk adımlarını kabalaştırıp yeniden sıkıştırır. Kullanım: node sade.mjs <girdi klasörü> <çıktı klasörü> [meshoptimizer yolu]
import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import { pathToFileURL } from 'url';
const [src, dst, mo = '/tmp/claude-0/s/958485513561/scratchpad/npm/node_modules/meshoptimizer'] = process.argv.slice(2);
const { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(mo, 'meshopt_simplifier.js'))); const { MeshoptEncoder: E } = await import(pathToFileURL(path.join(mo, 'meshopt_encoder.js'))); await S.ready; await E.ready;

function read(f) {
  const b = zlib.gunzipSync(fs.readFileSync(f)), n = b.readUInt32BE(0), head = JSON.parse(b.subarray(4, 4 + n)), u = b.subarray(4 + n); let o = 0;
  const d16 = c => { const r = new Int32Array(c); let a = 0; for (let i = 0; i < c; i++) { a = (a + u[o + i] + (u[o + c + i] << 8)) & 65535; r[i] = a; } o += c * 2; return r; }, d8 = c => { const r = new Uint8Array(c); let a = 0; for (let i = 0; i < c; i++) { a = (a + u[o + i]) & 255; r[i] = a; } o += c; return r; };
  for (const k in head) for (const g in head[k].g) { const h = head[k].g[g], [nv, nf, x, y, z, sz] = h, q = { nv, lo: [x, y, z], sz, p: [0, 1, 2].map(() => d16(nv)), b: [...Array(10)].map(() => d8(nv)), uv: [d16(nv), d16(nv)], part: d8(nv) }; if (h[6]) q.ek = [d8(nv), d8(nv), d8(nv)]; q.ix = Uint32Array.from(d16(nf * 3)); head[k].g[g] = q; }
  return head;
}
// b: 0 nx, 1 ny (oktahedral), 2-4 renk, 5 ao, 6 katman, 7 pürüz, 8 ışıma, 9 rüzgâr
const oct = (X, Y) => { let a = X / 127.5 - 1, c = Y / 127.5 - 1; const w = 1 - Math.abs(a) - Math.abs(c); if (w < 0) { const t = a; a = (1 - Math.abs(c)) * (t >= 0 ? 1 : -1); c = (1 - Math.abs(t)) * (c >= 0 ? 1 : -1); } const m = 1 / (Math.hypot(a, c, w) || 1); return [a * m, c * m, w * m]; };
function sade(q, e, permissive) { // e: metre cinsinden hata
  const N = q.nv, P = new Float32Array(N * 3), A = new Float32Array(N * 13), us = 512; for (let i = 0; i < N; i++) { for (let j = 0; j < 3; j++) P[i * 3 + j] = q.p[j][i] / 65535 * q.sz + q.lo[j]; const n = oct(q.b[0][i], q.b[1][i]); A.set([...n, q.b[2][i] / 255, q.b[3][i] / 255, q.b[4][i] / 255, q.b[5][i] / 255, q.uv[0][i] / us, q.uv[1][i] / us, q.b[6][i], q.b[8][i] / 255, q.b[9][i] / 255, q.part[i]], i * 13); }
  if (q.ek) { /* iskelet: kemiği değişen kenar çökmesin */ for (let i = 0; i < N; i++) A[i * 13 + 12] = q.part[i] * 31 + q.ek[0][i] + q.ek[1][i] / 255; }
  const w = [.75, .75, .75, 7, 7, 7, 4, 3, 3, 400, 6, 6, 60].map(k => k * e); let [ix, er] = S.simplifyWithAttributes(q.ix, P, 3, A, 13, w, null, 0, e, ['ErrorAbsolute', 'Prune', ...(permissive ? ['Permissive'] : [])]);
  return [ix, er];
}
const step = { ada: .0018, ada2: .0018, hayvan: 8e-4, mobilya: .0012, yasam: 7e-4 };
const base = (pk, k, size) => pk === 'yasam' ? Math.min(.0022, size * .0032) : pk === 'hayvan' ? .0022 : pk === 'mobilya' ? Math.min(.003, size * .0035) : /^(kedi|kopek|tavsan|kap|ordek|kus)/.test(k) ? .002 : Math.min(.0045, size * .0035);
const ozet = [];
for (const pk of ['ada', 'ada2', 'hayvan', 'mobilya', 'yasam']) {
  const H = read(path.join(src, pk + '.bin')), head = {}, duz = Array.from({ length: 13 }, () => []); let v0 = 0, t0 = 0, v1 = 0, t1 = 0, l1 = 0, l2 = 0; const rows = [];
  // düzlemler: 0-1 konum (alt, üst bayt), 2 yön, 3 renk, 4 gölge, 5 katman…rüzgâr, 6-7 uv, 8 parça, 9 iskelet, 10 dizin, 11 kaba dizinler. Benzer veriler yan yana durunca gzip %13 daha iyi sıkıştırır
  const d8 = (w, a) => { const o = Buffer.alloc(a.length); let p = 0; a.forEach((x, i) => { o[i] = (x - p) & 255; p = x; }); duz[w].push(o); }, d16 = (w, a) => { const n = a.length, o = Buffer.alloc(n), q = Buffer.alloc(n); let p = 0; a.forEach((x, i) => { const d = (x - p) & 65535; o[i] = d & 255; q[i] = d >> 8; p = x; }); duz[w].push(o); duz[w + 1].push(q); };
  for (const k in H) { head[k] = { ...H[k], g: {} }; for (const g in H[k].g) {
    const q = H[k].g[g], size = q.sz; v0 += q.nv; t0 += q.ix.length / 3; let ix = q.ix, lods = []; const e0 = base(pk, k, size);
    if (g === 's' && ix.length > 180) { let [a] = sade(q, e0); if (a.length < ix.length * .97) ix = a; const qq = { ...q, ix }; for (const e of [Math.max(.013, e0 * 3), .045]) { let [b] = sade(qq, e, true); const son = lods.at(-1)?.ix.length ?? ix.length; if (b.length < son * .8 && b.length >= 12) lods.push({ ix: b, e }); } }
    // köşeleri tekilleştir + sırala
    const st = step[pk] * (size > 3 ? 1.6 : 1), sz = 65535 * st, Q = (v, j) => Math.round((v / 65535 * q.sz) / st), key = new Map(), nw = [], map = new Int32Array(q.nv).fill(-1);
    const bq = (j, v) => j < 2 ? Math.min(255, Math.round(v / 5) * 5) : j < 5 ? Math.min(255, Math.round(v / 3) * 3) : j === 5 ? Math.min(255, Math.round(v / 12) * 12) : j === 9 ? Math.min(255, Math.round(v / 4) * 4) : v; const uvq = g === 'l' ? 16 : 6;
    const vid = i => { if (map[i] >= 0) return map[i]; const r = [Q(q.p[0][i]), Q(q.p[1][i]), Q(q.p[2][i]), ...q.b.map((b, j) => bq(j, b[i])), Math.round(q.uv[0][i] / uvq) * uvq, Math.round(q.uv[1][i] / uvq) * uvq, q.part[i], ...(q.ek ? q.ek.map(e => e[i]) : [])]; if (g === 'l') { map[i] = nw.length; nw.push(r); return map[i]; } const s = r.join(); let x = key.get(s); if (x == null) { key.set(s, x = nw.length); nw.push(r); } return map[i] = x; };
    let fin; if (g === 'l') { for (let i = 0; i < q.nv; i++) vid(i); fin = [...q.ix]; } else { const temiz = L => { const o = []; for (let i = 0; i < L.length; i += 3) { const a = vid(L[i]), b = vid(L[i + 1]), c = vid(L[i + 2]); if (a !== b && b !== c && a !== c) o.push(a, b, c); } return o; }; fin = temiz(ix); lods = lods.map(l => ({ e: l.e, ix: temiz(l.ix) }));
      const f2 = Uint32Array.from(fin), [rm, un] = E.reorderMesh(f2, true, true), A2 = Array(un), kul = i => { if (rm[i] === 0xffffffff || rm[i] == null) throw new Error('kaba ağ yeni köşe istiyor ' + k); return rm[i]; }; nw.forEach((r, i) => { if (rm[i] !== 0xffffffff) A2[rm[i]] = r; }); fin = [...f2]; lods = lods.map(l => ({ e: l.e, ix: l.ix.map(kul) })); nw.length = 0; nw.push(...A2); }
    const n = nw.length; if (n > 65535) throw new Error(k); const kod = L => { const u = Uint32Array.from(L); return Buffer.from(E.encodeIndexBuffer(new Uint8Array(u.buffer), u.length, 4)); }, B0 = kod(fin), BL = lods.map(l => kod(l.ix)); head[k].g[g] = [n, fin.length / 3, ...q.lo, +sz.toFixed(3), q.ek ? 1 : 0, B0.length, lods.map((l, i) => [l.ix.length / 3, l.e, BL[i].length])];
    const col = j => nw.map(r => r[j]); for (let j = 0; j < 3; j++) d16(0, col(j)); for (let j = 3; j < 13; j++) d8(j < 5 ? 2 : j < 8 ? 3 : j < 9 ? 4 : 5, col(j)); d16(6, col(13)); d16(6, col(14)); d8(8, col(15)); if (q.ek) for (let j = 16; j < 19; j++) d8(9, col(j)); duz[10].push(B0); duz[11].push(...BL);
    v1 += n; t1 += fin.length / 3; l1 += (lods[0]?.ix.length ?? fin.length) / 3; l2 += (lods.at(-1)?.ix.length ?? fin.length) / 3; rows.push([k + '.' + g, q.ix.length / 3, fin.length / 3, ...lods.map(l => l.ix.length / 3)]);
  } }
  const D = duz.map(b => Buffer.concat(b)); head._ = D.map(b => b.length); const j = Buffer.from(JSON.stringify(head)), L = Buffer.alloc(4); L.writeUInt32BE(j.length); const ham = Buffer.concat([L, j, ...D]); if (process.env.HAM) fs.writeFileSync(path.join(dst, pk + '.ham'), ham); const z = zlib.gzipSync(ham, { level: 9, memLevel: 9 }); fs.writeFileSync(path.join(dst, pk + '.bin'), z);
  ozet.push(`${pk}: ${fs.statSync(path.join(src, pk + '.bin')).size >> 10} → ${z.length >> 10} KB, köşe ${v0} → ${v1}, üçgen ${t0} → ${t1}, orta ${l1}, uzak ${l2}`); if (process.env.SATIR) console.log(rows.sort((a, b) => b[1] - a[1]).slice(0, +process.env.SATIR).map(r => r.join(' ')).join('\n'));
}
console.log(ozet.join('\n'));
