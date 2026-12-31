// Rakip Defteri: geceler boyunca biriken küçük sırlar. Sayılar çiftin ortak kaydında ({on}defter), yalnız hakem yazar.
import { ilkAd } from '../../shared/ad.js';
export const SATIR = [ // [anahtar, tek cümle ({ad} {n}), en az kaç olunca anlamlı]
  ['papazYedi', '{ad} papazı {n} kez yedirdi', 2], ['ariza', '{ad} arızalı şalteri {n} kez buldu', 2], ['bavulYedi', '{ad} bavulu {n} kez tam zamanında yolladı', 2],
  ['sozBozdu', '{ad} kasada {n} kez sözünü bozdu', 1], ['sozTuttu', '{ad} {n} kez sözünü tuttu', 2], ['cesur', '{ad} {n} kez bilmeden kendine taktı', 2], ['canliO', '{ad} rakibinin {n} ampulünü patlattı', 3], ['canliBen', '{ad} kendi {n} ampulünü patlattı', 2], ['geri', '{ad} {n} kez geriden gelip kazandı', 1], ['emek', '{ad} {n} katta takımı sırtladı', 2], ['camDus', '{ad} {n} kez camdan uçtu', 2], ['camYalan', '{ad} {n} kez çürük camı gösterip kandırdı', 1], ['davYak', '{ad} {n} kez güveye yakalandı', 2], ['davYalan', '{ad} {n} kez yalandan döndü', 3], ['gec', '{ad} {n} kez süreyi kaçırdı', 2],
];
/** Anahtar tablosu: iki kişinin ayrı ayrı kazandığı on pirinç anahtar. [simge, ad, nasıl alınır, sayaç, kaç] */
export const ANAHTAR = [
  ['crown', 'Kral Dairesi', 'Bir geceyi kazan', 'kral', 1], ['trophy', 'Daimi Konuk', 'Üst üste 3 gece kazan', 'seriEn', 3], ['trending-up', 'Asansör', 'Finale geride girip geceyi al', 'geri', 1], ['heart-handshake', 'Sözünün Eri', 'Kasada 5 kez sözünü tut', 'sozTuttu', 5], ['hand', 'Uzun Parmak', '3 kez söz verip kap', 'sozBozdu', 3],
  ['zap', 'Gözü Kara', 'Bilmeden 5 sigortayı kendine tak', 'cesur', 5], ['layers', 'Papaz Postacısı', 'Papazı 10 kez yedir', 'papazYedi', 10], ['briefcase-business', 'Saatçi', 'Bavulu 8 kez tam zamanında yolla', 'bavulYedi', 8], ['footprints', 'Camcı', 'Çürük camı 5 kez doğru diye göster', 'camYalan', 5], ['eye-off', 'Hayalet', 'Güveye hiç yakalanmadan 3 kez var', 'hayalet', 3],
];
export const anahtarlar = (d, r) => ANAHTAR.filter(x => (d?.[r]?.[x[3]] || 0) >= x[4]);
const bos = () => ({ A: {}, B: {} });
export function defterEkle(ctx, on, df, kazanan, tek, sonuc) {
  const eski = ctx.progress.get(on + 'defter', null), d = structuredClone(eski || bos()); for (const r of 'AB') { d[r] ||= {}; for (const k in df[r] || {}) d[r][k] = (d[r][k] || 0) + df[r][k]; if (!tek && kazanan === r) d[r].kral = (d[r].kral || 0) + 1; } if (!tek) { d.gece = (d.gece || 0) + 1; for (const r of 'AB') { d[r].seri = kazanan === r ? (d[r].seri || 0) + 1 : 0; d[r].seriEn = Math.max(d[r].seriEn || 0, d[r].seri); } } ctx.progress.set(on + 'defter', d);
  // Sonuç ekranı: bu gecenin öne çıkanları
  const p = r => ilkAd(ctx.players[r].name), st = [], u = k => { const a = df.A?.[k] || 0, b = df.B?.[k] || 0; return a === b ? null : [a > b ? 'A' : 'B', Math.max(a, b)]; }; const ek = (l, x) => x && st.length < 5 && st.push({ label: l, value: `${p(x[0])} · ${x[1]}` });
  for (const r of 'AB') { const y = anahtarlar(d, r).filter(x => !anahtarlar(eski, r).includes(x)); if (y.length && st.length < 2) st.push({ label: 'Yeni anahtar', value: `${p(r)} · ${y[0][1]}${y.length > 1 ? ` +${y.length - 1}` : ''}` }); } const ks = sonuc.find(s => s.sec); if (ks) st.push({ label: 'Kasada', value: ks.sec.A === ks.sec.B ? (ks.sec.A === 'paylas' ? 'Paylaştınız' : 'İkiniz de kaptınız') : `${p(ks.sec.A === 'kap' ? 'A' : 'B')} kaptı` }); ek('En çok ampul patlatan', u('canliO')); ek('En gözü kara', u('cesur')); ek('Kendi ampulünü yakan', u('canliBen')); ek('Camdan en çok uçan', u('camDus')); ek('Çürüğü gösterip kandıran', u('camYalan')); ek('Güveye yakalanan', u('davYak')); if (!tek && d.gece) st.push({ label: 'Kral Dairesi', value: `${p('A')} ${d.A.kral || 0} – ${d.B.kral || 0} ${p('B')}` }); return st.slice(0, 5);
}
/** Kurulum ekranındaki satırlar: anlamlı olanlardan en çok n tane, güne göre döner */
export function defterSatir(d, ad, gun = 0, n = 3) { const l = []; for (const [k, s, en] of SATIR) { const a = d?.A?.[k] || 0, b = d?.B?.[k] || 0, r = a >= b ? 'A' : 'B', m = Math.max(a, b); if (m >= en && a !== b) l.push(s.replace('{ad}', ad(r)).replace('{n}', m)); } return l.length <= n ? l : Array.from({ length: n }, (_, i) => l[(gun + i) % l.length]); }
