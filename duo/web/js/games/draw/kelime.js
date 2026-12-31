// Kelimeler: seçenek üretimi, harf taşları, tahmin değerlendirme (kıl payı, sıcak, soğuk).
import { letters, lower, upper, baslik, ALFABE, sozluk } from '../../shared/sozluk.js';
import { ESKIZ } from './eskiz.js';
export const SEVIYE = { kolay: { ad: 'Kolay', puan: 60 }, orta: { ad: 'Orta', puan: 90 }, zor: { ad: 'Zor', puan: 130 } };
let havuz = null;
const ALMA = new Set(['tansiyon', 'mevlit', 'sünnet düğünü', 'savaş', 'rüşvet', 'mezarlık', 'cemre', 'poyraz', 'demokrasi', 'dedikodu', 'hafta sonu', 'fragman', 'senaryo', 'metamorfoz', 'aktarma', 'mesai', 'merak', 'imece', 'enflasyon', 'evcilik oynamak', 'hız', 'dalgakıran', 'gurur', 'inat', 'sabır', 'yankı', 'vergi', 'zam', 'emeklilik', 'adalet', 'çevirme', 'rötar']);
export async function kelimeYukle() { if (havuz) return havuz; const c = await sozluk.cizim(), o = {}; for (const s in SEVIYE) o[s] = c[s].map(x => ({ t: x.t, y: x.y || x.t, s, h: letters(x.t).join('') })).filter(x => x.h.length >= 2 && x.h.length <= 15 && !ALMA.has(x.t)); return havuz = o; }
const karis = (l, R) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Her tur üç seçenek. ay.seviye 'kolay' → kolay kolay orta; 'karma' → kolay orta zor; 'zor' → orta zor zor. eskizli: yalnız botun çizebildikleri. gordu: son maçlarda çıkanlar */
export function secenekler(rng, n, yeni, ay, { eskizli, gordu = [] } = {}) {
  const sev = { kolay: ['kolay', 'kolay', 'orta'], karma: ['kolay', 'orta', 'zor'], zor: ['orta', 'zor', 'zor'] }[ay.seviye] || ['kolay', 'orta', 'zor'], sira = {}, say = {}, es = new Set(ESKIZ), g = new Set(gordu);
  return sev.map(s => { sira[s] ||= karis(havuz[s].filter(x => !eskizli || es.has(x.t)), rng('k' + s + (eskizli ? 'e' : ''))); const adim = sev.filter(x => x === s).length, k = say[s] = (say[s] ?? -1) + 1, L = sira[s], i0 = (n * 2 + (yeni ? 1 : 0)) * adim + k; for (let q = 0; q < 6; q++) { const x = L[(i0 + q * 61) % L.length]; if (!g.has(x.t) || q === 5) return x; } });
}
/** Harf taşları: kelimenin harfleri + şaşırtmaca. Döner: ['K','A',…] */
export function taslar(k, R) { const h = [...k.h], hedef = h.length <= 6 ? 12 : h.length <= 10 ? 14 : h.length <= 13 ? 16 : 21, bol = 'AEİINRLKDMYTSUOBÜŞZGÇHĞVCÖPF', o = [...h]; while (o.length < hedef) { const c = bol[Math.pow(R(), 1.5) * bol.length | 0]; if (o.filter(x => x === c).length < Math.max(2, h.filter(x => x === c).length)) o.push(c); } return karis(o, R); }
/** Kelimenin kutu düzeni: [[harf sıraları]…] kelime kelime */
export const kutular = k => { let i = 0; return k.t.split(' ').map(w => letters(w).map(() => i++)); };
/** Zamanla açılan harfler: [{i, o}] ; o = sürenin oranı */
export function ipuclari(k, R) { const n = k.h.length, ad = n <= 3 ? 1 : n <= 5 ? 2 : n <= 8 ? 3 : Math.min(6, Math.round(n * .42)), sira = karis([...Array(n).keys()], R); return sira.slice(0, ad).map((i, j) => ({ i, o: .36 + .46 * j / Math.max(1, ad - 1 || 1) })); }

// ---------- anlam kümeleri: “ısındın” diyebilmek için ----------
const KUME = `
evcil: kedi köpek tavşan hamster kuş papağan muhabbet kuşu balık akvaryum kuş kafesi kuş yuvası evcil hayvan yavru tasma
çiftlik: inek koyun keçi kuzu at eşek domuz tavuk horoz civciv ördek kaz hindi buzağı öküz çoban traktör çiftçi köy evi
vahşi: aslan kaplan fil zürafa ayı kurt tilki maymun goril deve zebra gergedan su aygırı kanguru koala panda geyik sincap kirpi leopar çita köstebek yarasa timsah bukalemun
deniz canlısı: balık balina yunus köpek balığı ahtapot denizanası yengeç ıstakoz karides midye denizatı denizyıldızı kirpi balığı deniz kabuğu fok penguen kalamar kaplumbağa
böcek: arı kelebek örümcek uğur böceği karınca sivrisinek sinek tırtıl pire çekirge böcek akrep salyangoz solucan örümcek ağı arı kovanı arıcı
kanatlı: kuş baykuş kartal leylek flamingo papağan serçe karga martı güvercin tavus kuşu deve kuşu penguen ördek tavuk kelebek arı yarasa
sürüngen: yılan kaplumbağa timsah kertenkele kurbağa bukalemun dinozor ejderha
bitki: ağaç çiçek gül papatya lale ayçiçeği kaktüs yaprak mantar palmiye çim ot orman saksı vazo gelin buketi menekşe karanfil
gök: güneş ay yıldız bulut gökkuşağı gün batımı güneş tutulması yıldız kayması gökyüzü dünya gezegen uzay kara delik kuzey ışıkları uçan daire
hava: yağmur kar kar tanesi şimşek yıldırım bulut fırtına kasırga lodos rüzgar gökkuşağı dolu sis şemsiye sel çığ
yer: dağ deniz ada dalga nehir göl volkan orman çöl plaj sahil ıssız ada mağara şelale kumdan kale peri bacası palmiye
beden: göz burun kulak el ayak saç bıyık sakal diş dil dudak kalp kaş ağız parmak yüz baş kol bacak kemik iskelet röntgen
yüz ifadesi: gülen yüz gözyaşı gülmek ağlamak göz kırpmak esnemek utanmak korku gülümseme ağzı kulaklarında dudak öpücük
aşk: kalp öpücük yüzük aşk mektubu ilk öpücük ilk buluşma kırık kalp evlilik teklifi sarılmak el ele nişan yüzüğü gelin damat balayı sevgililer günü romantik yemek aşk iksiri düğün kalpli balon aşk kör randevu özlem barışmak
düğün: gelin damat gelinlik gelin buketi düğün pastası nişan yüzüğü nikah memuru evet demek düğün halayı takı töreni kına gecesi kız isteme gelin arabası evlilik teklifi yüzük balayı düğün fotoğrafı köy düğünü
kara taşıtı: araba otobüs tren bisiklet motosiklet kamyon traktör ambulans taksi dolmuş metro tramvay polis arabası itfaiye minibüs çift kişilik bisiklet gelin arabası tekerlek trafik sıkışıklığı benzin istasyonu
uçan taşıt: uçak helikopter roket balon sıcak hava balonu uçan daire paraşüt uçurtma drone zeplin teleferik pilot astronot uzay istasyonu
su taşıtı: gemi yelkenli vapur kayık sandal denizaltı tekne feribot batık gemi korsan can simidi sörf
meyve: elma armut muz çilek karpuz kiraz üzüm limon portakal ananas kavun şeftali kayısı erik nar incir mandalina meyve
sebze: havuç mısır domates patlıcan biber soğan patates salatalık kabak lahana marul turp sebze turşu cacık
hamur işi: ekmek pizza simit börek su böreği gözleme lahmacun mantı kruvasan ramazan pidesi pide poğaça tost sandviç hamburger sosisli
yemek: pizza hamburger döner kebap makarna köfte kokoreç menemen yaprak sarma midye dolma balık ekmek çiğ köfte suşi noodle yumurta peynir sosisli tost iftar sofrası sahur açık büfe zeytin
tatlı: dondurma pasta kurabiye çikolata şeker lolipop baklava künefe donut pamuk şeker doğum günü pastası düğün pastası kek milkshake patlamış mısır bayram şekeri
içecek: çay kahve su bardağı süt ayran türk kahvesi milkshake meyve suyu kola ince belli bardak semaver bardak fincan çaydanlık kahve falı limonata tuzlu kahve
giysi: şapka eldiven çorap ayakkabı çizme terlik tişört pantolon etek elbise mayo atkı gömlek kazak ceket mont gelinlik kravat papyon kemer ne giysem
takı: yüzük kolye küpe taç gözlük güneş gözlüğü saat çanta nişan yüzüğü bilezik kemer kravat papyon şapka
mobilya: masa sandalye yatak koltuk yastık dolap halı perde lamba abajur avize ayna sehpa kanepe şezlong mobilya kurmak yorgan kavgası
mutfak: bıçak çatal kaşık tencere tava çaydanlık fincan bardak şişe tabak buzdolabı mikrodalga tost makinesi ocak fırın bulaşık yıkamak sepet
ev aleti: buzdolabı çamaşır makinesi elektrikli süpürge ütü televizyon klima vantilatör robot süpürge mikrodalga saç kurutma makinesi tost makinesi süpürge soba şömine
banyo: diş fırçası sabun havlu duş küvet tarak ayna tuvalet kağıdı tıraş olmak tırnak makası şampuan duşta şarkı söylemek diş çorap
ışık: ampul lamba mum mum ışığı abajur avize sokak lambası deniz feneri el feneri kamp ateşi havai fişek trafik ışığı güneş yıldız fener
okul: kalem silgi cetvel defter kitap zarf mektup makas ataş zımba tahta öğretmen sınav kopya çekmek okuldan kaçmak mezuniyet hesap makinesi ressam
alet: çekiç balta tornavida testere matkap çivi makas merdiven kürek tırmık el arabası hortum tamirci marangoz tadilat
elektronik: telefon bilgisayar televizyon kamera robot radyo kulaklık mikrofon hoparlör uzaktan kumanda şarj aleti fotoğraf makinesi pil priz tablet özçekim şarjı bitmek
zaman: saat çalar saat kum saati takvim zaman makinesi gelecek geçmiş geç kalmak pazartesi sendromu
kesici: bıçak kılıç makas balta testere jilet
müzik: gitar piyano davul keman mikrofon plak konser karaoke flüt nota orkestra şefi hoparlör rap
spor: top futbol topu basketbol potası tenis raketi boks eldiveni kayak buz pateni kaykay paten yüzmek futbolcu kaleci hakem halter yoga okçuluk koşu maraton penaltı kaçırmak faul ofsayt ip atlamak
oyun: zar satranç tavla okey taşı langırt bilardo dart tahtası yapboz saklambaç körebe topaç uçurtma şah mat kumar blöf piyango labirent sessiz sinema
park: salıncak kaydırak tahterevalli dönme dolap atlıkarınca lunapark park bankı piknik hamak pamuk şeker
tatil: plaj şezlong hamak valiz pasaport otel odası balayı çadır kamp ateşi güneş gözlüğü kumdan kale turist bavul kaybetmek uyku tulumu tatil kampçı
masal: ejderha cadı büyücü peri dev prenses kral kraliçe şövalye denizkızı tek boynuzlu at vampir zombi mumya hayalet sihirli değnek kale kılıç kalkan sihirbaz
kahraman: süper kahraman kovboy korsan astronot robot uzaylı görünmez adam dedektif casus palyaço kardan adam
meslek: doktor hemşire aşçı itfaiyeci polis öğretmen berber çiftçi postacı garson ressam pilot dedektif fotoğrafçı terzi marangoz dişçi arıcı balıkçı çoban hakem balerin palyaço cambaz
yapı: ev kapı pencere köprü kale gökdelen cami kız kulesi galata kulesi eyfel kulesi piramit değirmen deniz feneri çadır kuyu çeşme apartman köy evi otopark antik tiyatro kule
yön: pusula hazine haritası navigasyon yol tarifi ok harita dünya
kutu: hediye kutu hediye paketi sepet çanta zarf hazine sandığı posta kutusu çöp kutusu çeyiz sandığı valiz
kutlama: hediye doğum günü pastası balon havai fişek sürpriz parti pasta konfeti sürpriz yapmak mum yıl dönümü
kilitli: anahtar kilit kapı kasa kredi kartı para hazine sandığı gizli geçit sır
bilim: dna mikroskop teleskop yer çekimi fotosentez röntgen fosil küresel ısınma zaman makinesi virüs yapay zeka
ruh hâli: kıskançlık küsmek trip atmak özlem korku heyecan utanmak umut şans uğursuzluk tembellik kaos sessizlik
uyku: yatak yastık rüya kabus uyuyakalmak horlamak uyurgezer uykusuzluk birlikte uyumak yorgan kavgası esnemek hipnoz uyku tulumu
delikli yuvarlak: donut simit yüzük can simidi tekerlek
internet: mesajı görmek görüldü atmak takip etmek sosyal medya beğeni takipçi hashtag filtre viral video canlı yayın şifremi unuttum klavye kahramanı güncelleme internet kesintisi telefon şarjı bitmek özçekim
flört: ilk görüşte aşk kalbi çalmak çöpçatan eski sevgili kalp atışı göz kırpmak kelebekler uçuşmak gizlice sevgililer günü gıdıklamak masaj öpücük laf sokmak bekarlığa veda kör randevu
ev hâli: kumanda kavgası yorgan kavgası buz gibi ayaklar film seçememek son dilim gizlice atıştırmak yemeği yakmak horlamak ayak masajı ev taşımak mobilya kurmak bulaşık yıkamak soğuk espri hazırlanamamak
sahne: alkış konser tiyatro sahne heyecanı dizi finali reklam arası yönetmen dublör sinema bileti karaoke maske orta oyunu meddah karagöz sessiz sinema dans etmek
halk oyunu: halay horon zeybek düğün halayı mehter takımı davulcu dans etmek davul yağlı güreş köy düğünü
polisiye: parmak izi ipucu tanık suç ortağı kaçış planı banka soygunu mahkeme casus dedektif yalan yalan makinesi polis dürbün gölge
macera: define arkeolog hazine haritası dağcı kampçı dalgıç batık gemi bungee jumping paraşüt antik tiyatro mumya laneti piramit pusula
hastane: diş ağrısı aşı olmak alçı ameliyat baş dönmesi alerji hapşırmak hıçkırık doktor hemşire röntgen ambulans ambulans sireni deniz tutması dişçi
makyaj: ruj parfüm ayna tarak dudak tırnak makası kolonya
bebek işi: bebek oyuncak ayı balon köpek topaç yapboz salıncak süt
yolculuk: uzun yol valiz toplamak balayı bavulu son durak jet lag rehber turist uçak modu otostop bavul kaybetmek pasaport hatıra eşyası sahilde yürüyüş
kemirgen: fare hamster sincap köstebek kunduz peynir
yuvarlak: top güneş dünya balon elma portakal pizza saat ay nazar boncuğu gülen yüz düğme para dart tahtası tabak davul göz pusula yumurta futbol topu`.trim().split('\n').map(l => { const i = l.indexOf(':'); return { ad: l.slice(0, i), m: l.slice(i + 1) }; });
let uye = null; // harf dizisi → kümeler
function kur() { uye = new Map(); const kat = (h, i) => { if (!uye.has(h)) uye.set(h, new Set()); uye.get(h).add(i); }; const tum = Object.values(havuz).flat().sort((a, b) => b.t.length - a.t.length); KUME.forEach((k, i) => { let m = ' ' + k.m.trim() + ' '; for (const w of tum) if (w.t.includes(' ') && m.includes(' ' + w.t + ' ')) { kat(w.h, i); m = m.replace(' ' + w.t + ' ', ' · '); } for (const w of m.split(/\s+/)) if (w && w !== '·') kat(letters(w).join(''), i); }); }
export const kumeler = h => { if (!uye) kur(); return uye.get(h) || new Set(); };
/** Aynı kümeden rastgele bir kelime (bot tahminleri için) */
export const kumedasi = (h, R) => { const k = [...kumeler(h)]; if (!k.length) return null; const i = k[R() * k.length | 0], l = Object.values(havuz).flat().filter(x => x.h !== h && x.h.length < 12 && kumeler(x.h).has(i)); return l.length ? l[R() * l.length | 0] : null; };
export const tumu = () => Object.values(havuz).flat();
export const bul = t => tumu().find(x => x.t === t) || { t, y: t, s: 'kolay', h: letters(t).join('') };

const uzak = (a, b) => { const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9; let o = [...Array(n + 1).keys()], oo = null; for (let i = 1; i <= m; i++) { const y = [i]; for (let j = 1; j <= n; j++) { y[j] = Math.min(o[j] + 1, y[j - 1] + 1, o[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) y[j] = Math.min(y[j], oo[j - 2] + 1); } oo = o; o = y; } return o[n]; };
const ES = { KARTANESİ: ['KAR'], GÜLENYÜZ: ['GÜLÜMSEME', 'EMOJİ', 'GÜLENSURAT', 'MUTLUYÜZ'], BİLGİSAYAR: ['LAPTOP', 'PC', 'DİZÜSTÜ'], TELEVİZYON: ['TV'], ARABA: ['OTOMOBİL', 'OTO'], TELEFON: ['CEP', 'CEPTELEFONU'], ŞİMŞEK: ['YILDIRIM'], SİHİRBAZ: ['BÜYÜCÜ'], BÜYÜCÜ: ['SİHİRBAZ'], KAMPATEŞİ: ['ATEŞ'], UÇANDAİRE: ['UFO'], GÖZYAŞI: ['DAMLA', 'SUDAMLASI'], VAPUR: ['FERİBOT'], ÖZÇEKİM: ['SELFİE'], TIRAŞOLMAK: ['TIRAŞ'], KREDİKARTI: ['KART'], TOP: ['FUTBOLTOPU'], FUTBOLTOPU: ['TOP'], ÇAYDANLIK: ['DEMLİK'], KAMERA: ['FOTOĞRAFMAKİNESİ'], FOTOĞRAFMAKİNESİ: ['KAMERA'], HAYALET: ['HORTLAK'], BAVUL: ['VALİZ'], GELİNBUKETİ: ['BUKET'], DOĞUMGÜNÜPASTASI: ['PASTA'], SARILMAK: ['SARILMA'], DUDAK: ['DUDAKLAR'], KULAKLIK: ['KULAKLIKLAR'], EVLİLİKTEKLİFİ: ['TEKLİF'] };
const ISI = { bildi: 4, kil: 3, sicak: 2, ilik: 1, soguk: 0 };
/** Tahmini değerlendir → {s:'bildi'|'kil'|'sicak'|'ilik'|'soguk', m:'kısa ileti'} */
export function degerlendir(tahmin, k) {
  const a = letters(tahmin).join(''), b = k.h; if (a === b || ES[b]?.includes(a)) return { s: 'bildi', m: 'Bildin!' }; if (a.length < 2) return { s: 'soguk', m: 'Bu kadar kısa mı?' };
  const d = uzak(a, b), sade = x => x.replace(/[İIŞÇÖÜĞ]/g, c => ({ İ: 'I', I: 'I', Ş: 'S', Ç: 'C', Ö: 'O', Ü: 'U', Ğ: 'G' })[c]), ek = b.length > 2 && a.startsWith(b) && /^(L[AE]R|C[Iİ]K)$/.test(a.slice(b.length)); if (ek || sade(a) === sade(b)) return { s: 'bildi', m: 'Bildin!' };
  if (d === 1 && b.length > 3 || d === 2 && b.length >= 7) return { s: 'kil', m: d === 1 ? 'Kıl payı! Bir harf' : 'Kıl payı! İki harf' };
  const kel = k.t.split(' ').map(w => letters(w).join('')), tk = lower(tahmin).trim().split(/\s+/).map(w => letters(w).join('')); if (kel.length > 1) { const v = kel.find(w => w.length > 2 && (tk.includes(w) || a.includes(w))); if (v) return { s: 'kil', m: `“${baslik(lower(v))}” tuttu, devamı?` }; }
  if (b.length >= 5 && (a.length >= 4 && b.includes(a) || a.includes(b))) return { s: 'kil', m: 'Neredeyse! Biraz oyna' };
  const ka = kumeler(a), kb = kumeler(b); let or = 0; for (const x of ka) if (kb.has(x)) or++; if (or > 1) return { s: 'sicak', m: 'Yanıyorsun!' }; if (or) return { s: 'sicak', m: 'Isındın!' };
  let ay = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) ay++; if (a.length === b.length && ay / b.length >= .5) return { s: 'ilik', m: 'Harfler ısındı' }; if (a[0] === b[0] && a.length === b.length) return { s: 'ilik', m: 'Baş harf doğru' };
  return { s: 'soguk', m: ['Buz gibi', 'Soğuk', 'Alakası yok', 'Kutuplar kadar soğuk'][(a.length + b.length) % 4] };
}
export const isi = s => ISI[s] ?? 0;
export { letters, lower, upper, baslik, ALFABE };
