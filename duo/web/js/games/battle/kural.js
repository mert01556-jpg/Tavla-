// Amiral Battı kuralları. DOM'suz saf modül: yerleştirme, atış çözümü, mühür (sha-256) ve ortak kayıttan durum kurma.
import { rng as RNG } from '../../core/util.js';

/** Gemi türleri. i sırası model/simge sırasıdır. */
export const TIP = [
  { id: 'ucak', ad: 'Uçak Gemisi', boy: 5 },
  { id: 'zirhli', ad: 'Zırhlı', boy: 4 },
  { id: 'muhrip', ad: 'Muhrip', boy: 3 },
  { id: 'denizalti', ad: 'Denizaltı', boy: 3 },
  { id: 'hucum', ad: 'Hücumbot', boy: 2 },
];
export const SUB = 3;
export const TAHTA = { hizli: { N: 8, filo: [1, 2, 3, 4], atis: 3, dizme: 60, sure: 25, firtina: [15, 24] }, klasik: { N: 10, filo: [0, 1, 2, 3, 4], atis: 4, dizme: 75, sure: 30, firtina: [26, 40] } };

/** Özel silahlar. bilgi: atış hakkını harcamaz */
export const SILAH = {
  top: { ad: 'Top', en: 0 },
  sonar: { ad: 'Sonar', en: 2, bilgi: true, d: 'En yakın gemi kaç kare ötede, söyler' },
  radar: { ad: 'Radar', en: 3, bilgi: true, d: '3×3 alanı tarar. Denizaltıyı görmez!' },
  sis: { ad: 'Sis', en: 3, bilgi: true, kendi: true, d: 'Yara almamış bir gemini gizlice taşı' },
  torpido: { ad: 'Torpido', en: 4, d: 'Alttan yukarı gider, ilk gemiye çarpar' },
  bomba: { ad: 'Bomba', en: 5, d: 'Artı biçiminde beş kareyi vurur' },
};
export const SIRA = ['sonar', 'radar', 'sis', 'torpido', 'bomba'];
export const ENMAX = 8;
/** Fırtına: iki tarafın toplam atışı bu sayıyı bulunca kopar; sonrasında her atış 1 enerji daha verir (son gemi avı uzamasın) */
export const firtinaEsik = A => A.silah ? A.firtina[A.salvo ? 1 : 0] : Infinity;

// Bilinen kare durumları (saldıranın gözünden savunanın denizi)
export const BOS = 0, KARAVANA = 1, ISABET = 2, BATIK = 3, HALE = 4, TEMAS = 5, TEMIZ_R = 6, TEMIZ_S = 7;

export const ayar = p => ({ ...TAHTA[p?.tahta] || TAHTA.klasik, salvo: p?.mod === 'salvo', silah: p?.silah !== 'kapali', hedef: p?.tur === 3 ? 2 : 1 });
export const other = r => r === 'A' ? 'B' : 'A';
export const cx = (c, N) => c % N, cy = (c, N) => c / N | 0;
export const kareAdi = (c, N) => 'ABCDEFGHIJ'[c % N] + ((c / N | 0) + 1);

/** Geminin kareleri; tahtadan taşarsa null. gemi = [kare, yön(0 yatay, 1 dikey)] */
export function kareler(boy, [c, d], N) { const x = c % N, y = c / N | 0; if (c < 0 || (d ? y : x) + boy > N) return null; const o = []; for (let i = 0; i < boy; i++) o.push(d ? c + i * N : c + i); return o; }
export function komsular(c, N, capraz = true) { const x = c % N, y = c / N | 0, o = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j || !capraz && i && j) continue; const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < N && b < N) o.push(b * N + a); } return o; }
export const arti = (c, N) => [c, ...komsular(c, N, false)];
/** Tahtadan taşmayan 3×3 alanın merkezi */
export const merkez3 = (c, N) => Math.min(N - 2, Math.max(1, c / N | 0)) * N + Math.min(N - 2, Math.max(1, c % N));
export const alan3 = (c, N) => { c = merkez3(c, N); return [c, ...komsular(c, N)]; };
export const uzak = (a, b, N) => Math.max(Math.abs(a % N - b % N), Math.abs((a / N | 0) - (b / N | 0)));

/** Filo doğru mu: taşma, üst üste binme, değme yok. Döner: hatalı gemi sıralarının kümesi */
export function hatalar(filo, tipler, N) {
  const say = new Int8Array(N * N).fill(-1), kotu = new Set(); const kr = filo.map((g, i) => kareler(TIP[tipler[i]].boy, g, N));
  kr.forEach((k, i) => { if (!k) return kotu.add(i); for (const c of k) if (say[c] >= 0) { kotu.add(i); kotu.add(say[c]); } else say[c] = i; });
  kr.forEach((k, i) => { if (k) for (const c of k) for (const n of komsular(c, N)) if (say[n] >= 0 && say[n] !== i) { kotu.add(i); kotu.add(say[n]); } }); return kotu;
}
/** Tek gemi, geri kalana göre buraya oturur mu. yasak(c) → bu kare kullanılamaz */
export function uyar(i, g, filo, tipler, N, yasak) {
  const k = kareler(TIP[tipler[i]].boy, g, N); if (!k || yasak && k.some(yasak)) return false; const dolu = new Set(); filo.forEach((q, j) => { if (j !== i && q) for (const c of kareler(TIP[tipler[j]].boy, q, N) || []) { dolu.add(c); for (const n of komsular(c, N)) dolu.add(n); } }); return !k.some(c => dolu.has(c));
}
export function rastgeleFilo(r, tipler, N) {
  for (let d = 0; d < 400; d++) { const f = []; let ok = true; for (let i = 0; i < tipler.length && ok; i++) { ok = false; for (let k = 0; k < 60; k++) { const g = [Math.floor(r() * N * N), r() < .5 ? 0 : 1]; if (uyar(i, g, f, tipler, N)) { f.push(g); ok = true; break; } } } if (ok) return f; }
  return tipler.map((t, i) => [i * 2 * N, 0]);
}

/** Saldırıyı savunanın gerçek filosunda çözer. vur: Set(vurulmuş kareler) — GÜNCELLENİR. */
export function coz(filo, tipler, N, vur, w, c, bilinen) {
  const sahip = new Map(); filo.forEach((g, i) => { for (const k of kareler(TIP[tipler[i]].boy, g, N)) sahip.set(k, i); });
  if (w === 'radar') return { b: alan3(c, N).filter(k => sahip.has(k) && !vur.has(k) && tipler[sahip.get(k)] !== SUB) };
  if (w === 'sonar') { let d = 99; for (const k of sahip.keys()) if (!vur.has(k)) d = Math.min(d, uzak(k, c, N)); return { d }; }
  let hedef = [c]; const m = [], h = [], s = [];
  if (w === 'bomba') hedef = arti(c, N);
  if (w === 'torpido') { hedef = []; for (let y = N - 1; y >= 0; y--) { const k = y * N + c % N; hedef.push(k); if (sahip.has(k) && !vur.has(k)) break; } }
  for (const k of hedef) { if (sahip.has(k)) { if (!vur.has(k)) { vur.add(k); h.push(k); } } else if (bilinen[k] !== KARAVANA && bilinen[k] !== HALE) m.push(k); }
  for (const i of new Set(h.map(k => sahip.get(k)))) { const kr = kareler(TIP[tipler[i]].boy, filo[i], N); if (kr.every(k => vur.has(k))) s.push([i, filo[i][0], filo[i][1]]); }
  return { h, m, s };
}
/** Sonucu bilinen haritasına işler */
export function isle(K, tipler, N, w, c, r) {
  if (w === 'radar') { const b = new Set(r.b); for (const k of alan3(c, N)) if (b.has(k)) K[k] = TEMAS; else if (K[k] === BOS || K[k] === TEMAS) K[k] = TEMIZ_R; return; }
  if (w === 'sonar') { for (let k = 0; k < N * N; k++) if (uzak(k, c, N) < r.d && [BOS, TEMAS, TEMIZ_R].includes(K[k])) K[k] = TEMIZ_S; if (!r.d) K[c] = TEMAS; return; }
  for (const k of r.m) K[k] = KARAVANA; for (const k of r.h) K[k] = ISABET;
  for (const [i, g, d] of r.s) { const kr = kareler(TIP[tipler[i]].boy, [g, d], N); for (const k of kr) K[k] = BATIK; for (const k of kr) for (const n of komsular(k, N)) if (![KARAVANA, BATIK, HALE, ISABET].includes(K[n])) K[n] = HALE; }
}
const vurulan = K => { let n = 0; for (const v of K) if (v === ISABET || v === BATIK) n++; return n; };
export const atilir = (K, c) => c >= 0 && ![KARAVANA, ISABET, BATIK, HALE].includes(K[c]);
/** Bu silah bu kareye atılabilir mi (boşa gitmesin) */
export function gecerli(K, N, w, c) { if (c == null || c < 0 || c >= N * N) return false; if (w === 'top') return atilir(K, c); if (w === 'bomba') return arti(c, N).some(k => atilir(K, k)); if (w === 'torpido') { for (let y = 0; y < N; y++) if (atilir(K, y * N + c % N)) return true; return false; } if (w === 'radar') return alan3(c, N).some(k => atilir(K, k)); return w === 'sonar'; }

/** Ortak kayıttan bir turun durumunu baştan kurar. al(anahtar) → değer.
    Anahtarlar (t = tur no): p/t/R mühür · n/t/i hamle, c/t/i cevap (sırayla) · v/t/k/R salvo emri, w/t/k/R o emrin cevabı (savunan yazar)
    · i/t/R/j salvoda bilgi hamlesi, j/t/R/j cevabı */
export function durum(al, A, t, ilk) {
  const { N, filo: T } = A, yan = () => ({ K: new Uint8Array(N * N), bat: [], en: 0, vur: 0, atis: 0, seri: 0, enSeri: 0, sisler: [] });
  // S[R]: R'nin SALDIRAN olarak bildikleri; bat: R'nin batırdığı gemiler [i,c,d]
  const S = { A: yan(), B: yan() }, d = { t, S, hazir: { A: !!al(`p/${t}/A`), B: !!al(`p/${t}/B`) }, evre: 'dizilis', sira: ilk, olay: [], bekle: null, volley: 0, emir: {}, kazanan: undefined, firtina: false, bilgi: { A: 0, B: 0 } };
  if (!d.hazir.A || !d.hazir.B) return d; d.evre = 'savas'; S[ilk].en = 1; S[other(ilk)].en = 2; const top = T.length, esik = firtinaEsik(A);
  const enerji = (R, n) => { S[R].en = Math.min(ENMAX, S[R].en + n); };
  const uygula = (R, h, r, ek) => {
    const s = S[R], o = other(R); s.en = Math.max(0, s.en - SILAH[h.w].en); const e = { R, w: h.w, c: h.c, r, onceki: s.K.slice(), ...ek };
    if (h.w === 'sis') { const k = S[o].K; for (let i = 0; i < k.length; i++) if ([TEMAS, TEMIZ_R, TEMIZ_S].includes(k[i])) k[i] = BOS; s.sisler.push(h); }
    else { isle(s.K, T, N, h.w, h.c, r); if (r.h) { s.atis++; if (d.firtina && !A.salvo) enerji(R, 1); if (r.h.length) { s.vur++; s.seri++; s.enSeri = Math.max(s.enSeri, s.seri); enerji(R, Math.min(2, r.h.length) + r.s.length); enerji(o, 1); } else { s.seri = 0; if (!A.salvo) enerji(R, 1); } for (const b of r.s) s.bat.push(b); } }
    e.sonra = S[h.w === 'sis' ? o : R].K.slice(); e.seri = s.seri; e.son = s.bat.length >= top; if (!d.firtina && !A.salvo) e.firtina = d.firtina = S.A.atis + S.B.atis >= esik; d.olay.push(e); return e;
  };
  if (!A.salvo) for (let n = 0; ; n++) {
    const h = al(`n/${t}/${n}`); d.no = n; if (!h || h.k !== d.sira) break; const r = h.w === 'sis' ? {} : al(`c/${t}/${n}`); if (!r) { d.bekle = { ...h, n }; break; }
    const e = uygula(h.k, h, r, { id: 'n' + n }); if (e.son) { d.evre = 'bitti'; d.kazanan = h.k; break; } if (!SILAH[h.w].bilgi && !r.h.length) d.sira = other(d.sira);
  } else for (let k = 0; ; k++) {
    d.volley = k; const bil = R => { for (; ;) { const j = d.bilgi[R], h = al(`i/${t}/${R}/${j}`); if (!h || h.v !== k) break; const r = h.w === 'sis' ? {} : al(`j/${t}/${R}/${j}`); if (!r) { (d.bilgiBekle ||= {})[R] = { ...h, j }; break; } uygula(R, h, r, { id: `i${R}${j}` }); d.bilgi[R]++; } };
    bil('A'); bil('B'); const v = { A: al(`v/${t}/${k}/A`), B: al(`v/${t}/${k}/B`) }, w = { A: al(`w/${t}/${k}/A`), B: al(`w/${t}/${k}/B`) }; d.emir = v; d.cevap = w; if (!v.A || !v.B || !w.A || !w.B) break;
    const once = { A: vurulan(S.A.K), B: vurulan(S.B.K) }; let sonE; for (const R of ['A', 'B']) v[R].forEach((h, q) => { sonE = uygula(R, h, w[R][q], { id: `v${k}${R}${q}`, v: k }); }); if (!d.firtina && sonE) sonE.firtina = d.firtina = S.A.atis + S.B.atis >= esik; d.emir = {}; d.cevap = {}; for (const R of ['A', 'B']) enerji(R, d.firtina ? 3 : 1); // salvoda karavana enerji vermez: çok atış var, silah seçimi anlamlı kalsın
    const a = S.A.bat.length >= top, b = S.B.bat.length >= top; if (a || b) { d.evre = 'bitti'; d.foto = a && b && once.A !== once.B; d.kazanan = a && b ? d.foto ? once.A > once.B ? 'A' : 'B' : null : a ? 'A' : 'B'; break; } // aynı salvoda battılarsa: son salvoya daha çok isabetle giren alır
  }
  return d;
}
/** Kendi filomun, sis taşımalarından sonraki hâli. sisler: [{i, g}] benim yerelde tuttuğum gerçek taşımalar */
export const sonFilo = (filo, tasima) => { const f = filo.map(g => g.slice()); for (const [i, g] of tasima || []) f[i] = g.slice(); return f; };

const YERLER = new Map();
/** N boyundaki tahtada bir uzunluğun bütün yerleşimleri: [{g, k kareler, e kareler + çevresi}] (önbellekli) */
export function yerler(boy, N) { const a = boy + ':' + N; if (!YERLER.has(a)) { const o = []; for (let c = 0; c < N * N; c++) for (let d = 0; d < 2; d++) { const k = kareler(boy, [c, d], N); if (k) o.push({ g: [c, d], k, e: [...new Set(k.flatMap(x => komsular(x, N)))].filter(x => !k.includes(x)) }); } YERLER.set(a, o); } return YERLER.get(a); }
/** Bilinenlerle çelişmeyen rastgele filolar üretici (bot tahmini + kayıp filo kurtarma). batik: [[i,c,d]]. Döner: () => filo | null */
export function filoUretici(r, K, batik, T, N) {
  const isab = []; for (let c = 0; c < N * N; c++) if (K[c] === ISABET) isab.push(c); const bat = new Map(batik.map(b => [b[0], [b[1], b[2]]])), kal = T.map((_, i) => i).filter(i => !bat.has(i));
  // bilinenlerle tek başına çelişmeyen yerler
  const aday = T.map((t, i) => bat.has(i) ? [] : yerler(TIP[t].boy, N).filter(p => !p.k.some(x => K[x] === KARAVANA || K[x] === HALE || K[x] === BATIK || K[x] === TEMIZ_S || K[x] === TEMIZ_R && t !== SUB) && p.k.some(x => K[x] !== ISABET) && !p.e.some(x => K[x] === ISABET)));
  return () => { const f = T.map((_, i) => bat.get(i) || null), dolu = new Uint8Array(N * N), acik = new Set(isab);
    for (const i of r.shuffle(kal)) { let ad = aday[i].filter(p => { for (const x of p.k) if (dolu[x]) return false; return true; }); if (acik.size && r() < .92) { const o = acik.values().next().value; const b = ad.filter(p => p.k.includes(o)); if (b.length) ad = b; } if (!ad.length) return null; const p = r.pick(ad); f[i] = p.g; for (const x of p.k) { dolu[x] = 1; acik.delete(x); } for (const x of p.e) dolu[x] = 1; }
    return acik.size ? null : f; };
}
export function uyumluFilo(r, K, batik, T, N, deneme = 300) { const u = filoUretici(r, K, batik, T, N); for (let q = 0; q < deneme; q++) { const f = u(); if (f) return f; } return null; }

// ---------- mühür ----------
const KK = (() => { const p = [], o = []; for (let n = 2; o.length < 64; n++) { if (p.every(q => n % q)) { p.push(n); o.push((Math.cbrt(n) % 1) * 2 ** 32 >>> 0); } } return o; })(), H0 = [2, 3, 5, 7, 11, 13, 17, 19].map(n => (Math.sqrt(n) % 1) * 2 ** 32 >>> 0);
/** SHA-256 (eşzamanlı; file:// ve http üzerinde de çalışsın diye crypto.subtle yerine) */
export function sha256(s) {
  const b = [...new TextEncoder().encode(s)], L = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : L >>> i * 8 & 255);
  const H = H0.slice(), W = new Uint32Array(64), rr = (x, n) => x >>> n | x << 32 - n;
  for (let o = 0; o < b.length; o += 64) { for (let i = 0; i < 16; i++) W[i] = b[o + i * 4] << 24 | b[o + i * 4 + 1] << 16 | b[o + i * 4 + 2] << 8 | b[o + i * 4 + 3]; for (let i = 16; i < 64; i++) { const x = W[i - 15], y = W[i - 2]; W[i] = W[i - 16] + (rr(x, 7) ^ rr(x, 18) ^ x >>> 3) + W[i - 7] + (rr(y, 17) ^ rr(y, 19) ^ y >>> 10); }
    let [a, c, d, e, f, g, h, k] = H; for (let i = 0; i < 64; i++) { const t = k + (rr(f, 6) ^ rr(f, 11) ^ rr(f, 25)) + (f & g ^ ~f & h) + KK[i] + W[i] | 0, u = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + (a & c ^ a & d ^ c & d) | 0; k = h; h = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
    [a, c, d, e, f, g, h, k].forEach((v, i) => H[i] = H[i] + v >>> 0); }
  return H.map(v => v.toString(16).padStart(8, '0')).join('');
}
export const muhur = (tuz, filo) => sha256(tuz + '|' + JSON.stringify(filo));
/** Tur sonu denetimi: açılan filo mühürle ve verilen bütün cevaplarla tutarlı mı. acik = {f, z tuz, s:[[i,g,tuz2]…]} */
export function denetle(acik, ilkMuhur, d, R, A, sisMuhur) {
  try { if (muhur(acik.z, acik.f) !== ilkMuhur || hatalar(acik.f, A.filo, A.N).size) return false; let f = acik.f.map(g => g.slice()), n = 0; const vur = new Set(), K = new Uint8Array(A.N ** 2);
    for (const e of d.olay) { if (e.R === R) { if (e.w === 'sis') { const [i, g, z] = acik.s[n]; f = sonFilo(f, [[i, g]]); if (muhur(z, f) !== sisMuhur[n]) return false; n++; for (let i2 = 0; i2 < K.length; i2++) if (K[i2] > 4) K[i2] = 0; } continue; } if (e.w === 'sis') continue;
      const r = coz(f, A.filo, A.N, vur, e.w, e.c, K); if (JSON.stringify(r) !== JSON.stringify(e.r)) return false; isle(K, A.filo, A.N, e.w, e.c, r); } return true; } catch { return false; }
}
export { RNG };
