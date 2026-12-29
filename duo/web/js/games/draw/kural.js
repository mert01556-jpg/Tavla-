// Kurallar: tur sırası, süreler, puan, sabotaj jetonları. Saf işlevler; iki telefonda da aynı kayıttan aynı sonucu verir.
import { rng } from '../../core/util.js';
import { SEVIYE } from './kelime.js';
import { etkin } from './tuval.js';
export const karsi = r => r === 'A' ? 'B' : 'A';
export const ayarla = p => ({ tur: [1, 2, 3, 5].includes(+p?.tur) ? +p.tur : 3, sure: [40, 60, 80, 110].includes(+p?.sure) ? +p.sure : 80, seviye: ['kolay', 'karma', 'zor'].includes(p?.seviye) ? p.seviye : 'karma', sabotaj: p?.sabotaj !== 'kapali', bot: ['kolay', 'orta', 'zor'].includes(p?.bot) ? p.bot : 'orta' });
export const SEC_SN = 20, SON_SN = 13, GIRIS = 1.7;
export const ilkCizen = seed => rng(seed + ':ilk')() < .5 ? 'A' : 'B';
export const cizen = (n, seed) => n % 2 ? karsi(ilkCizen(seed)) : ilkCizen(seed);
export const altinMi = (n, ay) => ay.tur > 1 && n >= ay.tur * 2 - 2;
/** Sabotajlar. kime: 'c' çizene, 't' tahmin edene. sn: ne kadar sürer (0: tur sonuna dek) */
export const SAB = {
  ters: { ad: 'Ters El', d: 'Parmak sola, çizgi sağa', kime: 'c', sn: 22, u: 'Çizgilerin aynadan çıkıyor' },
  tek: { ad: 'Tek Çizgi', d: 'Kalem kâğıttan kalkmaz', kime: 'c', sn: 0, u: 'Bütün çizgiler birbirine bağlanır' },
  kor: { ad: 'Gözün Kapalı', d: 'Ne çizdiğini göremez', kime: 'c', sn: 20, u: 'Göremiyorsun, ama partnerin görüyor' },
  hizli: { ad: '15 Saniye', d: 'Mürekkep çabuk biter', kime: 'c', sn: 15, u: '15 saniyelik mürekkebin kaldı' },
  deprem: { ad: 'Deprem', d: 'Kâğıt yerinde durmaz', kime: 'c', sn: 18, u: 'Kâğıt sallanıyor, sıkı tut' },
  dev: { ad: 'Dev Fırça', d: 'Tek boy: kocaman', kime: 'c', sn: 22, u: 'İnce çizgi yasak' },
  takla: { ad: 'Baş Aşağı', d: 'Resmi ters görür', kime: 't', sn: 18, u: 'Resim takla attı' },
  firtina: { ad: 'Harf Fırtınası', d: 'Harfler yer değiştirir', kime: 't', sn: 18, u: 'Harfler yerinde durmuyor' },
  leke: { ad: 'Koca Leke', d: 'Silmeden göremez', kime: 't', sn: 0, u: 'Parmağınla ovala, temizlensin' },
};
/** Resimdeki görünen işlem ve çizgi sayısı (boya dökmek ve silmek çizgi sayılmaz) */
export function cizgiSay(ops) { const g = etkin(ops); return { hep: g.filter(o => o.k !== 'silgi').length, cizgi: g.filter(o => o.k !== 'silgi' && o.k !== 'kova').length }; }
export const CIMRI = 5, CIMRI_P = 15, JURI = 30, ORTAK = 30, TELAFI = .35;
/** Turdaki sabotaj: atan r'nin kaydı → {k, t0, t1} (çizim saatinde sn) ; yoksa null */
export function sabotaj(oku, r, n, bas) { const s = oku(`${r}.sab/${n}`); if (!s || !SAB[s.k]) return null; const t0 = Math.max(0, s.t - bas), sn = SAB[s.k].sn; return { k: s.k, t0, t1: sn ? t0 + sn : 1e9 }; }
/** Sonucu hesapla. f: çizim adımı {n,at,s}, ok: bildiği an ya da null */
export function hesapla(oku, f, ok, ay, seed) {
  const c = cizen(f.n, seed), t = karsi(c), B = SEVIYE[f.s].puan, sc = oku(`${t}.sab/${f.n}`), st = oku(`${c}.sab/${f.n}`), kat = (altinMi(f.n, ay) ? 2 : 1), pes = oku(`${t}.pes/${f.n}`), ops = [], p = { A: 0, B: 0 }, e = { A: [], B: [] }, ek = (r, m, v) => { v = Math.round(v); if (v) { p[r] += v; e[r].push([m, v]); } };
  for (let i = 0; ; i++) { const o = oku(`c/${f.n}/${i}`); if (o === undefined) break; if (o) ops.push(o); } const sy = cizgiSay(ops);
  if (ok != null) { const g = Math.min(1, Math.max(0, (ok - f.at) / ay.sure)), h = B * (1 - .55 * g); ek(t, 'Bildi', h); ek(c, 'Anlattı', h * .6); if (g < .2) ek(t, 'Şimşek hızı', 10); if (sc) { ek(t, 'Tuzak ×1,5', h * .5); ek(c, 'Tuzak ×1,5', h * .3); } if (st) ek(t, 'Tuzağa rağmen', 20); let s = 0; for (let k = f.n - 2; k >= 0; k -= 2) if (oku('s/' + k)?.ok != null) s++; else break; if (s) ek(t, 'Seri ' + (s + 1), Math.min(30, s * 10)); if (sy.cizgi <= CIMRI) ek(c, 'Cimri fırça', CIMRI_P); }
  // bilinemeyen resmin faturası ressama: zor kelime bu yüzden gerçek bir risk
  else if (sy.hep < 2) ek(t, 'Boş kâğıt bedeli', B * .5); else if (sc) ek(c, 'Tuzak kurbanı', 25); else if (pes) ek(t, 'Göz yorgunluğu', 10); else ek(t, 'Ressamdan telafi', B * TELAFI);
  if (kat > 1) for (const r of 'AB') if (p[r]) ek(r, 'Altın tur ×2', p[r]);
  return { ok: ok == null ? null : +(ok - f.at).toFixed(2), c, A: p.A, B: p.B, e, w: f.y };
}
export function toplam(oku, son) { const o = { A: 0, B: 0 }; for (let i = 0; i <= son; i++) { const s = oku('s/' + i); if (s) { o.A += s.A; o.B += s.B; } } const d = oku('odul'); if (d) { o.A += d.A; o.B += d.B; } return o; }
/** Elde kalan jeton: başta 2, bilinen her resim +1 (en çok 3 birikir) */
export function jeton(oku, r, n, seed) { let j = 2; for (let i = 0; i <= n; i++) { if (oku(`${r}.sab/${i}`)) j--; const s = oku('s/' + i); if (s && s.ok != null && karsi(cizen(i, seed)) === r) j = Math.min(3, j + 1); } return Math.max(0, j); }
/** Final oyları → ödül. oy: {A:n, B:n} (resim no). Partnerinin resmini seçen jüri de ressam kadar kazanır: puan için kendine oy vermek işe yaramaz. İkiniz aynı resmi seçerseniz ressamı ayrıca kazanır.
 * n: ödüllü resimler, pu: her birinin ressama getirdiği, ju: jüri payları */
export function odulle(oy, seed) {
  const p = { A: 0, B: 0 }, ju = { A: 0, B: 0 }, ort = oy.A != null && oy.A === oy.B, n = [...new Set([oy.A, oy.B].filter(x => x != null))];
  const pu = n.map(i => { const c = cizen(i, seed), v = (oy[karsi(c)] === i ? JURI : 0) + (ort ? ORTAK : 0); p[c] += v; return v; });
  for (const r of 'AB') if (oy[r] != null && cizen(oy[r], seed) !== r) { ju[r] = JURI; p[r] += JURI; }
  return { n, ort, pu, ju, ...p };
}
