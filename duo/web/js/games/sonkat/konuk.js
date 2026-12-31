// Otelin konukları: tanınabilir huylar ve geceler arası hafıza. Kararları kat oyunu verir; buradaki huylar yol gösterir, hile yoktur.
import { lookFor } from '../../shared/looks.js';
/* huy: cesaret 0..1 (ne kadar risk alır) • yalan 0..1 • hiz (düşünme süresi çarpanı) • hedef: kime yönelir ('lider' | 'son' | 'kin' | 'rastgele') • taklit: insanın son hamlesini kopyalar */
export const KONUKLAR = {
  nazmiye: { ad: 'Nazmiye Hanım', unvan: 'Muhasebeci', huy: { cesaret: .35, yalan: 0, hiz: 1.15, hedef: 'lider' }, d: 'Hesabı şaşmaz, blöf bilmez.', gor: () => lookFor('girl', 'hirka', { hair: '#6f6a68', accessory: [{ type: 'gozluk', color: '#7a5236' }] }),
    soz: { gir: ['Kalemimi açtım, başlayalım.', 'Bu masanın hesabını ben tutarım.'], iyi: ['Hesapta vardı.', 'Rakamlar yalan söylemez.'], kotu: ['Bir yerde virgül kaymış.', 'Bunu deftere kırmızıyla yazarım.'], cik: ['Bilançom kapandı, iyi geceler.'] } },
  cevat: { ad: 'Cevat Bey', unvan: 'Gözü kara', huy: { cesaret: .72, yalan: .25, hiz: .75, hedef: 'rastgele', kizgin: .22 }, d: 'Geri düştükçe coşar.', gor: () => lookFor('boy', 'oduncu', { hair: '#2c211d', accessory: [{ type: 'sapka', color: '#5a3a24' }] }),
    soz: { gir: ['Bu gece benim gecem, hissediyorum.', 'Az cesaret, çok keyif.'], iyi: ['Gördünüz mü? Şans cesuru sever!', 'Bir daha, bir daha!'], kotu: ['Olsun, şimdi daha da hırslandım.', 'Bir dahakine iki katını deneyeceğim.'], cik: ['Fazla mı coştum ben?'] } },
  pelin: { ad: 'Pelin', unvan: 'Tatlı dilli', huy: { cesaret: .5, yalan: .7, hiz: .9, hedef: 'son' }, d: 'Çok konuşuyorsa dikkat: yalan geliyor.', gor: () => lookFor('girl', 'neon', { hair: '#c2703d', hairStyle: 'uzun' }),
    soz: { gir: ['Ben hiç yalan söylemem ki.', 'Canlarım, bana güvenebilirsiniz.'], iyi: ['Ay, tesadüf işte!', 'İnanmadınız mı yoksa?'], kotu: ['Kim yaptı bunu? Ben değil!', 'Bunu konuşacağız.'], cik: ['Dürüstlüğümden kaybettim.'], yalan: ['Bana inan, orası bomboş.', 'Sana kötülük eder miyim hiç?', 'Yemin ederim, en güvenlisi bu.'] } },
  ferit: { ad: 'Ferit', unvan: 'Taklitçi', huy: { cesaret: .5, yalan: .2, hiz: 1.3, hedef: 'kin', taklit: 1 }, d: 'Senin son yaptığını yapar.', gor: () => lookFor('boy', 'denizci', { hair: '#8a5a34' }),
    soz: { gir: ['Siz ne yaparsanız ben de onu.', 'Önce sen, sonra ben.'], iyi: ['Hocam sensin!', 'Kopya değil, ilham.'], kotu: ['Bunu senden öğrendim!', 'Yanlış kişiyi izlemişim.'], cik: ['Bir dahakine kendi aklımla.'] } },
  rifat: { ad: 'Rıfat Dede', unvan: 'Telaşsız', huy: { cesaret: .28, yalan: .1, hiz: 1.6, hedef: 'rastgele' }, d: 'Yavaş ama pişmiş. Acele etmez.', gor: () => lookFor('boy', 'kazak', { hair: '#d9d6d0', accessory: [{ type: 'gozluk', color: '#3a3a3a' }] }),
    soz: { gir: ['Acele işe şeytan karışır evlat.', 'Çayım gelmeden başlamam.'], iyi: ['Eskiler bilir.', 'Sabreden derviş…'], kotu: ['Bizim zamanımızda böyle değildi.', 'Gözlüğüm buğulandı.'], cik: ['Uykum gelmişti zaten.'] } },
  selim: { ad: 'Müfettiş Selim', unvan: 'Adaletçi', huy: { cesaret: .55, yalan: .05, hiz: 1, hedef: 'lider' }, d: 'Öndekinin peşini bırakmaz.', gor: () => lookFor('boy', 'gezgin', { hair: '#1f1a18', accessory: [{ type: 'atki', color: '#8a1f2c' }] }),
    soz: { gir: ['Önde gideni gözlüyorum.', 'Bu otelde bir şeyler dönüyor.'], iyi: ['Adalet yerini buldu.', 'Dosya kapandı.'], kotu: ['Bu bir komplo.', 'Bunu rapora yazacağım.'], cik: ['Soruşturma sürecek!'] } },
  ikizler: { ad: 'Can ile Cem', unvan: 'İkizler', huy: { cesaret: .6, yalan: .4, hiz: .8, hedef: 'rastgele', ikili: 1 }, d: 'İki kafa, bir karar. Kavga ederlerse saçmalarlar.', gor: () => lookFor('boy', 'sahil', { hair: '#b98a4a' }),
    soz: { gir: ['Ben oynarım. Hayır, ben!', 'İkimiz bir kişiyiz.'], iyi: ['Benim fikrimdi! Hayır, benim!', 'Çak kardeşim!'], kotu: ['Sana söylemiştim!', 'Senin yüzünden!'], cik: ['Biz küstük, gidiyoruz.'] } },
  tarcin: { ad: 'Kedi Tarçın', unvan: 'Otelin sahibi sanır', huy: { cesaret: .5, yalan: 0, hiz: .6, hedef: 'rastgele', rastgele: 1 }, d: 'Ne yapacağını kendi de bilmez.', gor: () => lookFor('girl', 'kedicik', { hair: '#b5652f', accessory: [{ type: 'kedi', color: '#b5652f' }] }),
    soz: { gir: ['Mırr.', 'Miyav?'], iyi: ['Mırrr mırr.', '(patisini yalar)'], kotu: ['Miyaaav!', '(masadan bir şey iter)'], cik: ['(kuyruğunu dikip gider)'] } },
};
/** Geceler arası hafıza. H: {id: {n: kaç gece, y: onu biz mi çıkardık, kin: 'A'|'B'|null}} → bu gecenin huyu ve hatırlama sözü */
export function hatirla(id, H, isim) { const h = H?.[id], k = KONUKLAR[id], huy = { ...k.huy, kin: h?.kin || null }; let soz = null; if (h?.kin) { huy.cesaret = Math.min(.95, huy.cesaret + .08); soz = `${isim(h.kin)}, dün beni sen yolladın. Unutmadım.`; } else if (h?.n > 2) soz = `Yine mi siz? ${h.n + 1}. gecemiz.`; return { id, ...k, huy, eski: soz }; }
/** Gece bitince: kim kaçıncı katta gitti, kim yolladı */
export function hafizaYaz(H, konuklar, kin) { const y = { ...H }; for (const id of konuklar) y[id] = { n: (y[id]?.n || 0) + 1, kin: kin[id] || null }; return y; }
