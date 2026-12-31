// Ham ağları (yap.py çıktısı) parçalara böler, sadeleştirir, nicemler, meshopt ile sıkıştırır → assets/games/ada/dunya.bin
// Kullanım: node paketle.mjs <çalışma klasörü> <çıktı klasörü> <node_modules (meshoptimizer)> [--esya ad]   (--esya: esya.py çıktısı → ad.bin)
import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import { pathToFileURL } from 'url';
const [ , , W, OUT, NM] = process.argv, { MeshoptEncoder: E, MeshoptSimplifier: S } = await import(pathToFileURL(path.join(NM, 'meshoptimizer/index.js'))).catch(() => import(pathToFileURL(path.join(NM, 'meshoptimizer/index.module.js'))));
await E.ready; await S.ready; S.useExperimentalFeatures = true;
const V = JSON.parse(fs.readFileSync(W + '/ham/veri.json')), T = { float32: Float32Array, uint32: Uint32Array }, D = {};
for (const [k, t, s] of V.liste) { const b = fs.readFileSync(`${W}/ham/${k.replace('/', '_')}.bin`); D[k] = new T[t](b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); D[k].w = s[1]; }
const blob = [], head = { ag: {} }; let top = 0;
const koy = u8 => { const o = top; blob.push(Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength)); top += u8.byteLength; return [o, u8.byteLength]; };
const cl = (x, a, b) => Math.max(a, Math.min(b, Math.round(x)));
/** seçilen üçgenlerden tekilleştirilmiş ağ; tur: kati | yaprak | arazi | su */
function yaz(ad, tur, F, A, lodF) {
  const has = k => A[k], stride = { p: 8, n: 4, c: 4, m: 4, s: 4, u: 4 }, kn = tur === 'arazi' ? ['p', 'n'] : tur === 'su' ? ['p', 'u', 'm'] : ['p', 'n', 'c', 'm', 's', 'u'], map = new Map(), rows = [], ix = [];
  const us = tur === 'yaprak' ? 16384 : tur === 'su' ? 256 : 512;
  const ekle = i => {
    const V_ = A.V, q = [cl(V_[i * 3] * 512, -32767, 32767), cl(V_[i * 3 + 1] * 512, -32767, 32767), cl(V_[i * 3 + 2] * 512, -32767, 32767)]; const r = { p: q };
    if (has('N')) { const n = [A.N[i * 3], A.N[i * 3 + 1], A.N[i * 3 + 2]], l = Math.hypot(...n) || 1; r.n = n.map(x => cl(x / l * 127, -127, 127)); }
    if (tur === 'kati' || tur === 'yaprak') { r.c = [0, 1, 2, 3].map(k => cl(A.C[i * 4 + k] * 255, 0, 255)); r.m = [cl(A.M[i * 4], 0, 255), cl(A.M[i * 4 + 1] * 255, 0, 255), cl(A.M[i * 4 + 2] * 255, 0, 255), 0]; r.s = [0, 1, 2, 3].map(k => cl(A.S[i * 4 + k] * 255, 0, 255)); r.u = [0, 1].map(k => cl((A.U[i * 2 + k]) * us, -32767, 32767)); }
    if (tur === 'su') { r.u = [0, 1].map(k => cl(A.U[i * 2 + k] * us, -32767, 32767)); r.m = [cl(A.K[i * 4] * 100, 0, 255), cl(A.K[i * 4 + 1] * 255, 0, 255), cl(A.K[i * 4 + 2], 0, 255), 0]; }
    const key = kn.map(k => r[k].join()).join('|'); let j = map.get(key); if (j === undefined) { map.set(key, j = rows.length); rows.push(r); } return j;
  };
  for (let i = 0; i < F.length; i++) ix.push(ekle(F[i])); const lx = lodF ? Array.from(lodF, ekle) : null;
  const temiz = a => { const o = []; for (let i = 0; i < a.length; i += 3) if (a[i] !== a[i + 1] && a[i + 1] !== a[i + 2] && a[i] !== a[i + 2]) o.push(a[i], a[i + 1], a[i + 2]); return new Uint32Array(o); };
  let I = temiz(ix), L = lx && temiz(lx); const [remap, nu] = E.reorderMesh(I, true, false); // I yeni sıraya geçer
  if (L) for (let i = 0; i < L.length; i++) L[i] = remap[L[i]]; if (nu > 65535) throw new Error(ad + ' çok köşeli ' + nu);
  const out = { t: tur, nv: nu, ni: I.length, a: {} }; const eski = new Uint32Array(nu); for (let i = 0; i < remap.length; i++) if (remap[i] < nu) eski[remap[i]] = i;
  for (const k of kn) { const b = new ArrayBuffer(nu * stride[k]), w = k === 'p' || k === 'u' ? new Int16Array(b) : k === 'n' ? new Int8Array(b) : new Uint8Array(b), n = stride[k] / w.BYTES_PER_ELEMENT; for (let i = 0; i < nu; i++) { const r = rows[eski[i]][k]; for (let j = 0; j < r.length; j++) w[i * n + j] = r[j]; } out.a[k] = koy(E.encodeVertexBufferLevel(new Uint8Array(b), nu, stride[k], 2, 0)); }
  const idx = a => koy(E.encodeIndexBuffer(new Uint8Array(new Uint16Array(a).buffer), a.length, 2)); out.i = idx(I); if (L && L.length < I.length * .85) { const [b] = [new Uint32Array(L)]; out.l = [L.length, ...idx(b)]; }
  let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const r of rows) { x0 = Math.min(x0, r.p[0]); x1 = Math.max(x1, r.p[0]); y0 = Math.min(y0, r.p[1]); y1 = Math.max(y1, r.p[1]); z0 = Math.min(z0, r.p[2]); z1 = Math.max(z1, r.p[2]); } out.k = [x0, y0, z0, x1, y1, z1]; head.ag[ad] = out; return out;
}
/** üçgenleri hücrelere ayır; küçükleri komşuya kat */
function bol(F, P, nx, nz, az) { const c = Array.from({ length: nx * nz }, () => []); for (let i = 0; i < F.length; i += 3) { const x = (P[F[i] * 3] + P[F[i + 1] * 3] + P[F[i + 2] * 3]) / 3, z = (P[F[i] * 3 + 2] + P[F[i + 1] * 3 + 2] + P[F[i + 2] * 3 + 2]) / 3, a = cl((x + 64) / 128 * nx - .5, 0, nx - 1), b = cl((z + 52) / 104 * nz - .5, 0, nz - 1); c[b * nx + a].push(F[i], F[i + 1], F[i + 2]); }
  for (let j = 0; j < c.length; j++) if (c[j].length && c[j].length < az * 3) { const a = j % nx, k = [a > 0 && j - 1, a < nx - 1 && j + 1, j >= nx && j - nx, j + nx < c.length && j + nx].filter(q => q !== false && c[q]?.length).sort((q, w) => c[q].length - c[w].length)[0]; if (k !== undefined) { c[k].push(...c[j]); c[j] = []; } }
  return c.map(x => new Uint32Array(x)); }
const al = ad => Object.fromEntries('VNCMUSKF'.split('').map(k => [k, D[`${ad}/${k}`]]).filter(x => x[1]));
const EK = process.argv.indexOf('--esya'), ESYA = EK > 0 && process.argv[EK + 1]; let tk = 0, ty = 0;
if (!ESYA) { // dünya
// arazi
{ const A = al('arazi'), hedef = 9500 * 3, [F, e] = S.simplifyWithAttributes(A.F, A.V, 3, A.N, 3, [.9, .9, .9], null, hedef, 1, []); console.log('arazi', A.F.length / 3, '→', F.length / 3, 'hata', e.toFixed(4)); bol(F, A.V, 3, 3, 250).forEach((f, j) => f.length && yaz('a' + j, 'arazi', f, A)); }
{ const A = al('kati'); bol(A.F, A.V, 5, 4, 900).forEach((f, j) => { if (!f.length) return; const at = new Float32Array(A.V.length / 3 * 3); for (let i = 0; i < at.length / 3; i++) { at[i * 3] = A.C[i * 4]; at[i * 3 + 1] = A.C[i * 4 + 1]; at[i * 3 + 2] = A.C[i * 4 + 2]; }
  const [r, m] = E.reorderMesh(new Uint32Array(f), true, false); void r; void m; let L = null; try { [L] = S.simplifyWithAttributes(f, A.V, 3, at, 3, [.35, .35, .35], null, (f.length / 3 * .42 | 0) * 3, .012, ['Permissive', 'Prune']); } catch (x) { [L] = S.simplify(f, A.V, 3, (f.length / 3 * .42 | 0) * 3, .012, []); } tk += f.length / 3; const o = yaz('k' + j, 'kati', f, A, L); process.stdout.write(`k${j}:${o.ni / 3}/${(o.l?.[0] || 0) / 3} `); }); console.log(); }
{ const A = al('yaprak'); bol(A.F, A.V, 5, 3, 300).forEach((f, j) => { if (!f.length) return; ty += f.length / 3; const L = []; for (let i = 0; i < f.length; i += 6) if (Math.sin(i * 12.9898) * 43758.5453 % 1 + (Math.sin(i * 12.9898) < 0) < .5) L.push(...f.slice(i, i + 6)); const o = yaz('y' + j, 'yaprak', f, A, L); process.stdout.write(`y${j}:${o.ni / 3} `); }); console.log(); }
}
for (const k in D) { const m = k.match(/^(.+)\.([ky])\/F$/); if (m) { const A = al(k.slice(0, -2)); yaz(m[1] + '.' + m[2], m[2] === 'k' ? 'kati' : 'yaprak', A.F, A); } }
{ // bütün su tek ağ: göl, dere, şelale
  const A = { V: [], U: [], K: [], F: [] }; let o = 0; for (const k in D) { const s = k.match(/^su\.(.+)\/F$/); if (!s) continue; const B = al('su.' + s[1]); A.V.push(...B.V); A.U.push(...B.U); A.K.push(...B.K); for (const i of B.F) A.F.push(i + o); o += B.V.length / 3; } if (o) yaz('su', 'su', A.F, A); }
// ızgaralar: satır farkı
const izg = (f, C) => { const b = fs.readFileSync(`${W}/ham/${f}.bin`), a = new C(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), o = new C(a.length), n = V.izgara.nx; for (let i = 0; i < a.length; i++) o[i] = i % n ? a[i] - a[i - 1] : i >= n ? a[i] - a[i - n] : a[i]; if (C === Int8Array) return koy(new Uint8Array(o.buffer)); const u = new Uint8Array(o.buffer), p = new Uint8Array(u.length), h = u.length / 2; for (let i = 0; i < h; i++) { p[i] = u[i * 2]; p[h + i] = u[i * 2 + 1]; } return koy(p); };
if (V.izgara) head.izgara = { ...V.izgara, yuk: izg('yuk', Int16Array), yurume: izg('yurume', Int16Array), sdf: izg('sdf', Int8Array) }; delete V.liste; delete V.izgara; head.veri = V;
const j = Buffer.from(JSON.stringify(head)), pad = Buffer.alloc((4 - (j.length + 4) % 4) % 4, 32), n = Buffer.alloc(4); n.writeUInt32LE(j.length + pad.length); const raw = Buffer.concat([n, j, pad, ...blob]), z = zlib.gzipSync(raw, { level: 9 }); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(`${OUT}/${ESYA || 'dunya'}.bin`, z);
if (!ESYA) for (const f of ['renk', 'maske', 'isik1', 'isik2', 'ayrinti']) if (fs.existsSync(`${W}/${f}.webp`)) fs.copyFileSync(`${W}/${f}.webp`, `${OUT}/${f}.webp`);
console.log('katı', tk, 'yaprak', ty, 'ham', raw.length >> 10, 'KB → ', z.length >> 10, 'KB');
