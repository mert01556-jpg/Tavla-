// Eski adadan (2.0 ve öncesi, `isl/i/*`) alınan eşyalar kaybolmaz: her biri yeni adanın deposuna bir kez düşer (`h…` kimlikli: ada parasına satılmaz). İki telefon aynı kimlikle aynı değeri yazar, çakışmaz.
import { ESYA } from './katalog.js';
const E = {
  // ağaç, çiçek
  kiraz: 'kiraz', limon: 'limon', cam: 'buyukbitki', hus: 'buyukbitki', palmiye: 'palmiyebitki', akcaagac: 'kiraz', sogut: 'pergola', kalpagac: 'kapikemer', papatya: 'ciceklik', saksi: 'sarkanbitki', planter: 'ciceklik', lale: 'ciceklik', lavanta: 'lavanta', karma: 'ciceklik', gul: 'gulcalisi', aycicegi: 'bostan', gulpembe: 'gulcalisi', ortanca: 'ortanca', mantar: 'yolfeneri',
  // ışık, oturma
  fener: 'yolfeneri', fener2: 'yolfeneri', mumyolu: 'mumluk', kavanoz: 'masalambasi', isikdirek: 'isikdirek', kagitfener: 'sarkit', sokak: 'fenerdirek', ates: 'atescukuru', neonkalp: 'kalptablo', kutuk: 'tabure', bank: 'bank', sezlong: 'sezlong', piknik: 'kilim', masa: 'bahcemasa', hamak: 'hamak', koltuk: 'koltuk', yumurta: 'salincak',
  // dostlar: eve oyuncağı, yatağı gelir
  kedi: 'patiyatagi', kus: 'kusevi', tavsan: 'ayicik', kopek: 'patiyatagi', ordek: 'fiskiye', kaplumbaga: 'akvaryum', kedi2: 'patiyatagi', kus2: 'kusevi', kopek2: 'patiyatagi',
  // yapılar
  teleskop: 'teleskop', gozlemevi: 'teleskop', sinema: 'kanepe', araba: 'salincak', gramofon: 'gramofon', cadir: 'semsiye', kursu: 'kitaplik', kulube: 'somine', labirent: 'calicit', magara: 'avize', kapi: 'kapikemer',
  // yol, su, süs
  tas: 'tasyol', ahsapyol: 'ahsapyol', cakil: 'tasyol', tugla: 'tasyol', kalptas: 'tasyol', kusbanyosu: 'kusevi', golet: 'fiskiye', cesme: 'fiskiye', selale: 'fiskiye', cit: 'cit', posta: 'kusevi', bisiklet: 'sepet', kemer: 'kapikemer', kuyu: 'fiskiye', degirmen: 'piyano', tekne: 'sallanan', kalpheykel: 'kalpheykel', ucurtma: 'tablo', balon: 'pergola', fenerkule: 'somine',
  // özel günler
  hediye: 'ayicik', balonlar: 'perisik', semsiye: 'semsiye', kabak: 'mumluk', hilal: 'aplik', kardanadam: 'ayicik', yilbasi: 'perisik',
};
/** Döner: bu telefonda ilk kez taşınan eşya sayısı */
export function esyaGocu(kayit) {
  const S = kayit.store, L = S.list('isl/i/'); let n = 0; if (!L.length) return 0;
  for (const e of L) { const id = String(e.id).split('/').pop(), t = E[e.v?.t]; if (!t || !ESYA[t] || /^d-/.test(id) || kayit.enCok('goc/' + id, 0)) continue; kayit.enCokYaz('goc/' + id, 1); if (!kayit.al('esya/h-' + id, null)) { kayit.yaz('esya/h-' + id, { t }); n++; } }
  return n;
}
