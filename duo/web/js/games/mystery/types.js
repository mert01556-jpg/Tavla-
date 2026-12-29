// Bulmaca türleri: üretim, doğruluk, otomatik oyuncu adımları ve iki tarafın metinleri. Görünüm widgets.js içinde.
// gen(r, o) → { d: aygıt verisi, ans: yazıyla kabul edilen yanıt(lar), pages: günlük sayfaları, sheets: ayrı belgeler,
//   need: arşivcinin iletmesi gereken satırlar, inv: odadakinin görüp anlatması gereken, ask: hazır sorular, hints: [[A, B] × 3] }
import { G, GN, GE, GK } from './glyphs.js';

const ALF = [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'], up = s => s.toLocaleUpperCase('tr-TR');
export const mod = (a, n) => ((a % n) + n) % n;
const cap = s => s[0].toLocaleUpperCase('tr-TR') + s.slice(1);
const ORD = ['birinci', 'ikinci', 'üçüncü', 'dördüncü', 'beşinci'], AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1];
export const hm = t => `${Math.floor(t / 60)}.${String(t % 60).padStart(2, '0')}`;
export const RENK = [['kırmızı', '#c0282e'], ['mavi', '#2f66cc'], ['sarı', '#e2a321'], ['yeşil', '#2e9a55'], ['beyaz', '#ece6d6']];
const ODA = { library: ['Okuma salonu', 'Arşiv', 'Giriş', 'Tavan arası', 'Kiler', 'Merdiven'], light: ['Fener odası', 'Mutfak', 'Yatak odası', 'Depo', 'Merdiven', 'Kazan dairesi'], tower: ['Çan odası', 'Kadran odası', 'Atölye', 'Merdiven', 'Bodrum', 'Giriş'] };
export const ROMA = ['I', 'II', 'III', 'IV', 'V'];

// ---------- harf / rakam tekerlekleri ----------
const L8 = [...'ABDEGKLMNORSTUYZİ'];
function wheels(r, ans, digits) { const a = [...ans]; return a.map(c => { let w; if (digits) w = [...'0123456789']; else { const o = r.shuffle(L8.filter(x => x !== c)).slice(0, 7); w = r.shuffle([c, ...o]); } let s = r.int(0, w.length - 1); if (w[s] === c) s = (s + 1 + r.int(0, w.length - 3)) % w.length; return { w, s }; }); }
const wInit = d => ({ w: d.wh.map(x => x.s) }), wOk = (s, d) => d.wh.map((x, i) => x.w[s.w[i]]).join('') === d.key;
function wSteps(d, s) { const w = s.w.slice(), o = []; d.wh.forEach((x, i) => { const t = x.w.indexOf([...d.key][i]), n = x.w.length; let k = 0; while (w[i] !== t && k++ < 12) { const f = mod(t - w[i], n); w[i] = mod(w[i] + (f <= n / 2 ? 1 : -1), n); o.push({ s: { ...s, w: w.slice() }, ms: 190 }); } o.push({ s: { ...s, w: w.slice() }, ms: 260 }); }); return o; }
const digits = (r, n) => { let s = ''; while (s.length < n) { const c = String(r.int(s.length ? 0 : 1, 9)); if (!s.includes(c)) s += c; } return s; };
const say = s => [...s].join(' ');

const SATIR = {
  S: ['Sokaklar sensiz daha uzun geliyor.', 'Sabahları ilk senin pencerene bakıyorum.'], E: ['Eski iskeleye yeni bir bank koydular.', 'Erkenden uyanıp denize iniyorum.'], L: ['Limana bugün iki gemi yanaştı.', 'Lambayı her gece açık bırakıyorum.'],
  A: ['Akşam olunca kuleye çıkıyorum.', 'Adını duyunca hâlâ gülümsüyorum.'], M: ['Martılar sesini öğrendi sanırım.', 'Mendilin hâlâ ceketimin cebinde.'], D: ['Dün gece rüyamda gülüyordun.', 'Deniz bugün çarşaf gibiydi.'], N: ['Nar ağacı bu yıl erken çiçek açtı.', 'Nereye baksam seni hatırlıyorum.'],
  İ: ['İki bardak çay koyuyorum, alışkanlık işte.', 'İskeledeki kedi seni soruyor.'], Z: ['Zaman sen yokken ağır yürüyor.', 'Zil çalınca hep sen sanıyorum.'], F: ['Fırıncı hâlâ iki simit ayırıyor.', 'Fotoğrafın masamın üstünde duruyor.'], R: ['Rüzgâr bugün senin şarkını söyledi.', 'Radyoda o eski valsi çaldılar.'],
  K: ['Kasabada herkes seni soruyor.', 'Kitabının arasına bir çiçek koydum.'], U: ['Uzun bir yolun başındayım.', 'Uykum kaçınca yıldızları sayıyorum.'], Y: ['Yağmur başlayınca seni düşündüm.', 'Yarın yine aynı yerde olacağım.'], O: ['Ocakta çay var, iki kişilik.', 'Odan bıraktığın gibi duruyor.'], T: ['Tren saatlerini ezberledim.', 'Tek dileğim bir kez daha yürümek.'],
  B: ['Bir gün bu satırlara güleriz.', 'Bahçedeki salıncağı onardım.'], V: ['Vapur düdüğünü saat sanıyorum.', 'Vazoya her hafta taze çiçek koyuyorum.'], P: ['Perdeleri hiç kapatmıyorum.', 'Pazar günleri kütüphaneye uğruyorum.'], H: ['Her akşam aynı saatte bekliyorum.', 'Hiçbir şey eskisi gibi değil.'], G: ['Geceleri ışığı açık bırakıyorum.', 'Gözüm hep yolda kaldı.'],
};
const KELIME = ['SELAM', 'DENİZ', 'FENER', 'LİMAN', 'BAHAR', 'KUMRU', 'MASAL', 'NİSAN', 'ZAMAN', 'KALEM', 'VAPUR', 'ROMAN', 'HAYAL', 'GELİN', 'NEHİR', 'MELEK', 'YAZAR', 'BULUT', 'TAVUS', 'PETEK'];
export const MORS = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', Y: '-.--', Z: '--..' };
const morsSay = w => [...w].map(c => [...MORS[c]].map(x => x === '.' ? 'kısa' : 'uzun').join('-')).join(', ');
export const NOTA = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do′'];
export const FLAMA = { h: ['yatay iki şerit', 2], v: ['dikey iki şerit', 2], d: ['çapraz bölünmüş', 2], c: ['artı işaretli', 2], b: ['kenarları çerçeveli', 2], o: ['ortası yuvarlak', 2], q: ['dört kareli dama', 2], s: ['yatay üç şerit', 2], x: ['çarpı işaretli', 2], t: ['üçgenli', 2] };
const FR = [['kırmızı', '#c62f33'], ['mavi', '#2c5fc0'], ['sarı', '#edb52c'], ['beyaz', '#f1ece0'], ['yeşil', '#2f9458']];
export const DISLI = [8, 10, 12, 16, 20, 24], DR = { 8: 26, 10: 32, 12: 38, 16: 50, 20: 62, 24: 74 };

export const T = {
  // 1) Sembollü dolap
  sym: {
    name: 'Sembollü dolap', ic: 'puzzle',
    gen(r, o) {
      const n = o.d < 2 ? 3 : o.d < 4 ? 4 : 5, gl = r.shuffle(GK).slice(0, 9), sq = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n), k = sq.map(i => gl[i]);
      const line = k.map((g, i) => (i === 0 ? 'Önce ' : i === n - 1 ? 'en son ' : 'sonra ') + GE(g)).join(', ') + '.';
      return { d: { gl, sq }, ans: k.map(GN), pages: [{ t: 'Dolabın sırası', b: ['Dolabı bir sırrı saklar gibi kapattık. Açmak isteyen şu sırayı bilmeli:', { q: 'seq', t: line, say: line }, 'Adlarını bilen, şekillerini cetvelde bulur.'] }],
        sheets: [{ id: 'cetvel', kind: 'sheet', t: 'Sembol cetveli', b: [{ h: 'Sembol cetveli' }, { rows: r.shuffle(GK).map(g => ({ g, t: cap(GE(g)), q: k.includes(g) ? 'g' + k.indexOf(g) : 'x', say: `${cap(GE(g))}: ${GN(g)}` })) }] }],
        need: ['seq', ...k.map((_, i) => 'g' + i)], inv: `Kapakta dokuz sembol var: ${list(gl.map(GN))}. ${n} tanesine basmam gerekiyor.`,
        ask: [{ s: 'Günlükte dolabın sırası yazıyor mu?', a: `Yazıyor: “${line}”` }, { s: 'Bu adlar cetvelde hangi şekiller?', a: k.map((g, i) => `${i + 1}: ${GN(g)}`).join(', ') + '.' }],
        hints: [[`${o.B} günlüğünde dolabın sırasını tutuyor. Ona “sıra nasıl?” diye sor.`, 'Günlükte “Dolabın sırası” sayfasını bul ve oku.'], [`${o.B} şiirsel adları okuyacak. Cetvelde her adın bir şekli var, şekli tarif etmesini iste.`, 'Sayfadaki adları “Sembol cetveli” belgesinde ara, şekli tarif et.'], [`İlk basacağın: ${GN(k[0])}. Son basacağın: ${GN(k[n - 1])}.`, `Sıra şöyle: ${list(k.map(GN))}.`]] };
    },
    init: () => ({ p: [] }), ok: (s, d) => s.p.length === d.sq.length && s.p.every((x, i) => x === d.sq[i]), steps: d => d.sq.map((_, i) => ({ s: { p: d.sq.slice(0, i + 1) }, ms: 620 })),
  },
  // 2) Saat
  clock: {
    name: 'Duvar saati', ic: 'clock',
    gen(r, o) {
      if (o.fix) { const t = o.fix; return { d: { t: t % 720, s0: 220 }, ans: [hm(t % 720), hm(t % 720).replace('.', ':')], pages: [{ t: 'O saat', b: ['Kulenin saati yıllarca tek bir anda durdu.', { q: 'a', t: 'Tren sekizi yirmi iki geçe kalktı. Ben perona yirmi beş dakika sonra vardım.', say: 'Tren 8.22’de kalktı, ben 25 dakika sonra vardım.' }, 'Saati o ana kur. Çan çalarsa ikisi de duyar.'] }], sheets: [], need: ['a'], inv: 'Kürsüde bir ana saat var. Kollarını çevirebiliyorum ama kaça kuracağımı bilmiyorum.', ask: [{ s: 'Saat kaçta durmuş, yazıyor mu?', a: 'Tren 8.22’de kalkmış, Nermin 25 dakika sonra varmış. Yani 8.47.' }], hints: [[`${o.B} defterinde “O saat” sayfasını okusun.`, 'Defterde “O saat” sayfasında iki bilgi var: kalkış ve gecikme.'], ['Kalkış saatine gecikmeyi ekleyin.', '8.22’ye 25 dakika ekle ve sonucu söyle.'], ['Saat: 8.47. Akrep sekizle dokuz arasında, yelkovan on ikiyi 47 dakika geçe.', 'Saat 8.47 olmalı.']] }; }
      const C = r.shuffle(['Ankara', 'İzmir', 'Edirne', 'Konya', 'Bursa', 'Adana', 'Samsun']).slice(0, 5), dep = [], back = r.pick(o.d < 2 ? [10, 15, 20] : [25, 35, 40, 55]); while (dep.length < 5) { const t = r.int(6 * 12, 21 * 12) * 5; if (dep.every(x => Math.abs(x - t) > 40) && ((t - back) % 720) > 35) dep.push(t); } dep.sort((a, b) => a - b); const i = r.int(0, 4), t = dep[i] - back, u = o.d > 2 && r.chance(.5), T2 = u ? dep[i] + back : t;
      const line = `Saat hep ${C[i]} treninden ${back} dakika ${u ? 'sonrasını' : 'öncesini'} gösterirdi.`;
      return { d: { t: T2 % 720, s0: (T2 + 200) % 720 }, ans: [hm(T2 % 720), hm(T2 % 720).replace('.', ':'), hm(T2), hm(T2).replace('.', ':')], pages: [{ t: 'Durmuş saat', b: [{ q: 'a', t: line, say: line }, 'Garip bir alışkanlıktı. Trenleri değil, sanki birini bekliyordu.'] }],
        sheets: [{ id: 'tarife', kind: 'print', t: 'Tren tarifesi', b: [{ h: 'Akçakıyı istasyonu', sub: 'Kalkış saatleri' }, { tbl: dep.map((x, j) => [C[j], hm(x)]), q: dep.map((_, j) => j === i ? 'b' : 'x'), say: dep.map((x, j) => `${C[j]} treni ${hm(x)}’de kalkıyor.`) }] }],
        need: ['a', 'b'], inv: 'Duvarda bir saat var, kollarını çevirebiliyorum. Kaça kurmam gerektiğini bilmiyorum.', ask: [{ s: 'Günlükte saatle ilgili bir şey var mı?', a: line }, { s: `${C[i]} treni kaçta kalkıyor?`, a: `Tarifeye göre ${hm(dep[i])}. Hesapladım: saati ${hm(T2 % 720)} yap.` }],
        hints: [[`${o.Bin} günlüğünde bu saatle ilgili bir satır var.`, 'Günlükteki “Durmuş saat” sayfası hangi trenden söz ediyor?'], [`Trenin kalkışını ${o.B} tarifeden okusun, sonra birlikte hesaplayın.`, `Tarifede ${C[i]} satırına bak, ${back} dakika ${u ? 'ekle' : 'çıkar'}.`], [`Saati ${hm(T2 % 720)} yap.`, `Kalkış ${hm(dep[i])}. Sonuç ${hm(T2 % 720)}.`]] };
    },
    init: d => ({ t: d.s0 }), ok: (s, d) => Math.min(mod(s.t - d.t, 720), mod(d.t - s.t, 720)) <= 1, steps: (d, s) => { const o = [], a = s.t; let k = mod(d.t - a, 720); if (k > 360) k -= 720; for (let i = 1; i <= 10; i++) o.push({ s: { t: mod(Math.round(a + k * i / 10), 720) }, ms: 150 }); return o; },
  },
  // 3) Kasa
  safe: {
    name: 'Kasa', ic: 'lock',
    gen(r, o) {
      const no = r.int(3, 39), gun = r.int(1, 28), yas = r.int(19, 32), ay = r.pick(AY.slice(3, 10)), B = [['ev', no, 'evimin kapı numarası'], ['gun', gun, 'ilk vapur gezimizin günü'], ['yas', yas, 'annemin kutladığı yaşım']], ord = r.shuffle(B), n = ord.map(x => x[1]), line = `Üç sayı: önce ${ord[0][2]}, sonra ${ord[1][2]}, en son ${ord[2][2]}.`;
      return { d: { n }, ans: [n.join(' '), n.join('-')], pages: [{ t: 'Kasanın üç sayısı', b: ['Unutmamak için rakam yazmıyorum. Beni tanıyan bulur.', { q: 'seq', t: line, say: line }] }],
        sheets: [{ id: 'zarf', kind: 'envelope', t: 'Eski zarf', b: [{ to: ['Bayan Nermin Alkan', { q: 'ev', t: `İskele Sokağı, No: ${no}`, say: `Zarfta adres: İskele Sokağı, No ${no}.` }, 'Akçakıyı'] }] }, { id: 'foto', kind: 'photo', t: 'Fotoğrafın arkası', b: [{ q: 'gun', t: `İlk vapur gezimiz. ${gun} ${ay} 1935`, say: `Fotoğrafın arkasında: ilk vapur gezimiz, ${gun} ${ay} 1935.` }, 'Güvertede. Rüzgâr şapkamı uçurmuştu.'] }, { id: 'tel', kind: 'telegram', t: 'Telgraf', b: [{ h: 'TELGRAF' }, { q: 'yas', t: `${yas} YAŞIN KUTLU OLSUN = NİCE SENELERE = ANNEN`, say: `Telgrafta “${yas} yaşın kutlu olsun” yazıyor.` }] }],
        need: ['seq', 'ev', 'gun', 'yas'], inv: 'Karşımda bir kasa var. Kadranı 0’dan 39’a kadar. Üç sayı girmem gerekiyor.',
        ask: [{ s: 'Kasanın sayıları nerede yazıyor?', a: line }, { s: 'Kapı numarası, gün ve yaş kaç?', a: `Zarfta kapı no ${no}. Fotoğrafta ${gun} ${ay}. Telgrafta ${yas} yaş. Sırayla: ${n.join(', ')}.` }],
        hints: [['Kadranı çevir, sayı okun altına gelince ortadaki topuza bas. Üç sayı lazım.', 'Günlükteki “Kasanın üç sayısı” sayfası neyi arayacağını söylüyor.'], [`${o.B} sayıları zarf, fotoğraf ve telgrafta bulacak.`, 'Kapı numarası zarfta, gün fotoğrafın arkasında, yaş telgrafta.'], [`İlk sayı ${n[0]}, ikinci ${n[1]}.`, `Sayılar sırayla ${n.join(', ')}.`]] };
    },
    init: () => ({ e: [], a: 0 }), ok: (s, d) => s.e.length === 3 && s.e.every((x, i) => x === d.n[i]),
    steps(d) { const o = []; let a = 0; d.n.forEach((n, i) => { let k = mod(n - a, 40); if (k > 20) k -= 40; for (let j = 1; j <= 5; j++) o.push({ s: { e: d.n.slice(0, i), a: mod(Math.round(a + k * j / 5), 40) }, ms: 130 }); a = n; o.push({ s: { e: d.n.slice(0, i + 1), a }, ms: 520 }); }); return o; },
  },
  // 4) Kitap sırası
  books: {
    name: 'Amblemli kitaplar', ic: 'book-open',
    gen(r, o) {
      const gl = r.shuffle(GK).slice(0, 7), n = o.d < 2 ? 3 : 4, pick = r.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, n), m0 = r.int(0, 5), days = pick.map((_, i) => ({ m: m0 + i, g: r.int(2, 27) }));
      const AD = r.shuffle(['Uzun Kış', 'Kayıp Ada', 'Mavi Defter', 'Son Vapur', 'Gece Bahçesi', 'Tuz ve Rüzgâr', 'Sessiz Sokak', 'Kırık Pusula']), cards = r.shuffle(pick.map((b, i) => ({ b, i, ad: AD[i], g: gl[b], d: `${days[i].g} ${AY[days[i].m]}` })));
      return { d: { gl, sq: pick }, ans: pick.map(i => GN(gl[i])), pages: [{ t: 'Raftaki sıra', b: [{ q: 'seq', t: `${n} kitap ödünç aldım, hep aynı raftan. İlk aldığımdan başlayarak çek.`, say: `${n} kitabı ödünç alınma sırasına göre çek, ilk alınandan başla.` }, 'Ödünç kartlarını kütüphaneci saklar.'] }],
        sheets: [{ id: 'kart', kind: 'print', t: 'Ödünç kartları', b: [{ h: 'Ödünç defteri', sub: 'Nermin Alkan' }, { rows: cards.map(c => ({ g: c.g, t: c.ad, s: c.d, q: 'k' + c.i, say: `“${c.ad}”, sırtında ${GN(c.g)}: ${c.d}.` })) }] }],
        need: ['seq', ...pick.map((_, i) => 'k' + i)], inv: `Rafta yedi kitap var. Sırtlarında şunlar: ${list(gl.map(GN))}.`,
        ask: [{ s: 'Bu raftan hangi kitaplar alınmış?', a: cards.map(c => `“${c.ad}” (${GN(c.g)}): ${c.d}`).join('; ') + '.' }, { s: 'Hangi sırayla çekeyim?', a: `Tarihe göre: ${pick.map(i => GN(gl[i])).join(', ')}.` }],
        hints: [[`${o.B} ödünç kartlarına bakabiliyor.`, 'Ödünç kartlarında tarihler karışık duruyor.'], ['Kitapları tarih sırasıyla çekmelisin, en eskisi önce.', 'Kartları en eski tarihten yeniye doğru sırala, amblemi söyle.'], [`İlk kitap: ${GN(gl[pick[0]])}. İkincisi: ${GN(gl[pick[1]])}.`, `Sıra: ${pick.map(i => GN(gl[i])).join(', ')}.`]] };
    },
    init: () => ({ p: [] }), ok: (s, d) => s.p.length === d.sq.length && s.p.every((x, i) => x === d.sq[i]), steps: d => d.sq.map((_, i) => ({ s: { p: d.sq.slice(0, i + 1) }, ms: 700 })),
  },
  // 5) Görünmez mürekkep
  uv: {
    name: 'Demir kutu', ic: 'lock', find: ['Boş mektup', 'i-letter', 'Zarfın içinden bomboş bir kâğıt çıktı.'],
    gen(r, o) {
      const k = digits(r, 4), pos = r.shuffle([[.24, .22], [.72, .30], [.30, .62], [.74, .74], [.50, .46]]).slice(0, 4), rot = pos.map(() => r.int(-24, 24)); let fake = String(r.int(1, 9)); while (k.includes(fake)) fake = String(r.int(1, 9));
      return { d: { wh: wheels(r, k, true), key: k, digits: 1 }, ans: [k, say(k)], pages: [{ t: 'Limon suyu', b: ['Çocukken limon suyuyla yazardık. Kuruyunca kaybolur, mor ışıkta geri gelir.', { q: 'seq', t: 'Rakamların altındaki noktaları say. Bir nokta birinci, iki nokta ikinci demek.', say: 'Rakamların altındaki noktalar sırayı veriyor.' }] }],
        sheets: [{ id: 'bos', kind: 'uv', t: 'Boş mektup', sent: 1, b: [{ uv: [...k].map((c, i) => ({ c, n: i + 1, x: pos[i][0], y: pos[i][1], r: rot[i] })), q: 'kod', say: `Mor ışıkta çıkan sayı: ${say(k)}.`, key: k }] }],
        need: ['kod'], inv: 'Dört rakamlı bir demir kutu var. Yanında bomboş bir mektup buldum, sana yolluyorum.', ask: [{ s: 'Mektubu yolladım. Bir şey görünüyor mu?', a: `Mor ışığı tuttum, rakamlar çıktı! Noktalara göre: ${say(k)}.`, x: 1 }],
        hints: [['Odada boş bir mektup saklı. Bul ve eşine gönder.', `Boş mektup sana ulaşınca belgeyi aç. ${o.A} göndermediyse ona hatırlat.`], ['Boş kâğıt aslında boş değil. Arşivcide mor ışık var.', 'Belgede mor ışığı yak, kâğıdın üstünde gezdir.'], [`Kod ${k[0]} ile başlıyor.`, `Noktalara göre sırala: ${say(k)}.`]] };
    }, init: wInit, ok: wOk, steps: wSteps,
  },
  // 6) Akrostiş kilit
  acro: {
    name: 'Harfli kilit', ic: 'lock',
    gen(r, o) {
      const w = r.pick(KELIME.filter(x => [...x].every(c => SATIR[c]) && new Set(x).size > 3)), used = {}, L = [...w].map(c => { const p = SATIR[c]; used[c] = (used[c] ?? r.int(0, 1)) + 1; return p[used[c] % p.length]; });
      return { d: { wh: wheels(r, w), key: w }, ans: [w], pages: [{ t: 'Kilidin sözü', b: [{ q: 'ip', t: 'Kilidin sözünü mektubun içine sakladım. Okurken acele etme, her satır bir kapı, sen yalnız eşiğine bak.', say: 'Kilidin sözü mektupta saklı: her satırın yalnız eşiğine bak.' }] }],
        sheets: [{ id: 'mektup', kind: 'letter', t: 'Selim’in mektubu', b: [{ h: 'Nermin’e' }, { lines: L, q: 'kod', say: `Satırların ilk harfleri: ${say(w)}.`, key: w }, 'Selim'] }],
        need: ['kod'], inv: `Sandıkta ${w.length} harfli bir asma kilit var.`, ask: [{ s: 'Mektupta gizli bir kelime var mı?', a: `Satırların ilk harflerini okuyunca “${w}” çıkıyor.` }],
        hints: [[`Kilit ${w.length} harfli bir kelime istiyor. Kelime ${o.Bin} masasındaki mektupta.`, 'Mektup sıradan görünüyor ama satırların dizilişi tesadüf değil.'], ['Her satırın ilk harfini okumasını iste.', 'Yukarıdan aşağıya, her satırın ilk harfini oku.'], [`Kelime ${[...w].slice(0, 2).join('')} ile başlıyor.`, `Kelime: ${w}.`]] };
    }, init: wInit, ok: wOk, steps: wSteps,
  },
  // 7) Şifre çarkı
  cipher: {
    name: 'Şifreli kilit', ic: 'lock',
    gen(r, o) {
      const w = r.pick(KELIME), k = r.int(3, 25), enc = [...w].map(c => ALF[(ALF.indexOf(c) + k) % 29]).join('');
      return { d: { wh: wheels(r, w), key: w, enc, ok: ALF[k] }, ans: [w], pages: [{ t: 'Çark nasıl okunur', b: [{ q: 'ip', t: 'Kilitteki okun gösterdiği harfi çarkın dış halkasında bul, iç halkadaki A’yı onun altına getir.', say: 'Oktaki harfi dış halkada bulup iç halkadaki A’yı altına getiriyorum.' }, 'Şifreli harfi dış halkadan oku, gerçeği hemen altında, iç halkadadır.'] }],
        sheets: [{ id: 'cark', kind: 'wheel', t: 'Şifre çarkı', b: [{ wheel: 1, enc, key: w, k }] }],
        need: [], typed: 1, inv: `Kilidin üstünde “${say(enc)}” kazılı, yanında ok işareti ${ALF[k]} harfini gösteriyor.`, ask: [{ s: `Kilitte ${say(enc)} yazıyor, ok ${ALF[k]} harfinde. Çözebilir misin?`, a: `Çarkı ${ALF[k]} harfine ayarladım. Kelime: ${w}.` }],
        hints: [['Kilidin üstündeki harfleri ve okun gösterdiği harfi eşine söyle.', `${o.A} sana iki şey söylemeli: kazılı harfler ve okun gösterdiği harf.`], ['Arşivcideki çark bu harfleri çözer.', 'Çarkta iç halkanın A’sını okun harfiyle hizala, sonra dıştan içe oku.'], [`Kelime ${[...w].slice(0, 2).join('')} ile başlıyor.`, `Ok ${ALF[k]}, yazı ${say(enc)}. Kelime: ${w}.`]] };
    }, init: wInit, ok: wOk, steps: wSteps,
  },
  // 8) Sigorta kutusu
  fuse: {
    name: 'Sigorta kutusu', ic: 'zap',
    gen(r, o) {
      const oda = r.shuffle(ODA[o.room] || ODA.library).slice(0, 5), pr = r.shuffle([0, 1, 2, 3, 4]), od = r.shuffle([0, 1, 2, 3, 4]); // kablo i → oda i → priz pr[i]
      return { d: { sq: pr, ord: od }, ans: [pr.map((p, i) => RENK[i][0] + ' ' + (p + 1)).join(' ')], pages: [{ t: 'Elektrikçinin notu', b: ['Kabloları karıştırmayın diye yazıyorum:', ...pr.map((_, i) => ({ q: 'w' + i, t: `${cap(RENK[i][0])} kablo: ${oda[i].toLocaleLowerCase('tr-TR')}.`, say: `${cap(RENK[i][0])} kablo ${oda[i].toLocaleLowerCase('tr-TR')} için.` }))] }],
        sheets: [{ id: 'plan', kind: 'blue', t: 'Bina planı', b: [{ svg: 'plan', rooms: od.map(i => ({ t: oda[i], n: ROMA[pr[i]], q: 'r' + i, say: `Planda ${oda[i].toLocaleLowerCase('tr-TR')}: ${ROMA[pr[i]]} numaralı priz.` })) }] }],
        need: pr.flatMap((_, i) => ['w' + i, 'r' + i]), inv: 'Burası karanlık. Sigorta kutusunda beş renkli kablo ve I’den V’e beş priz var.',
        ask: [{ s: 'Hangi kablo hangi odaya gidiyor?', a: pr.map((_, i) => `${RENK[i][0]}: ${oda[i].toLocaleLowerCase('tr-TR')}`).join(', ') + '.' }, { s: 'Prizlerin numaraları neymiş?', a: pr.map((p, i) => `${RENK[i][0]} ${ROMA[p]}`).join(', ') + '. Hepsini takınca kolu indir.' }],
        hints: [[`Kabloların yerini ${o.B} biliyor: elektrikçinin notu ve bina planı onda.`, 'Not kabloyu odaya, plan odayı priz numarasına bağlıyor.'], ['Her renk için sor: hangi oda, o odanın numarası kaç?', 'Önce nottan odayı bul, sonra planda o odanın numarasını oku.'], [`Kırmızı ${ROMA[pr[0]]}, mavi ${ROMA[pr[1]]}, sarı ${ROMA[pr[2]]}.`, pr.map((p, i) => `${RENK[i][0]} ${ROMA[p]}`).join(', ') + '.']] };
    },
    init: () => ({ w: [-1, -1, -1, -1, -1], on: 0 }), ok: (s, d) => s.on && s.w.every((x, i) => x === d.sq[i]), steps: d => [...d.sq.map((_, i) => ({ s: { w: d.sq.map((p, j) => j <= i ? p : -1), on: 0 }, ms: 560 })), { s: { w: d.sq.slice(), on: 1 }, ms: 500 }],
  },
  // 9) Kayan karolar
  slide: {
    name: 'Kayan tablo', ic: 'grid-2x2',
    gen(r, o) {
      const gl = r.shuffle(GK).slice(0, 8), goal = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).concat(0), g = goal.slice(); let z = 8, last = -1; const n = [10, 14, 20, 26][o.d - 1] || 20;
      for (let i = 0; i < n || g.every((x, j) => x === goal[j]); i++) { const m = [z % 3 && z - 1, z % 3 < 2 && z + 1, z > 2 && z - 3, z < 6 && z + 3].filter(x => x !== false && x !== last && (x || z === 1 || z === 3)); const t = r.pick(m); g[z] = g[t]; g[t] = 0; last = z; z = t; }
      const row = i => list(goal.slice(i * 3, i * 3 + 3).map(x => x ? GN(gl[x - 1]) : 'boş'));
      return { d: { gl, goal, g0: g }, ans: [], pages: [{ t: 'Bozulan tablo', b: ['Tabloyu düşürünce karolar yerinden oynadı. Neyse ki krokisini saklamıştım.', 'Boşluk sağ alt köşede kalmalı.'] }],
        sheets: [{ id: 'tablo', kind: 'sheet', t: 'Tablonun aslı', b: [{ h: 'Tablonun aslı' }, { svg: 'grid', gl: goal.map(x => x ? gl[x - 1] : null), q: 'kod', say: `Üst sıra ${row(0)}. Orta sıra ${row(1)}. Alt sıra ${row(2)}.` }] }],
        need: ['kod'], inv: `Duvardaki tablonun karoları karışmış. ${list(gl.map(GN))} var, bir yer boş.`, ask: [{ s: 'Tablonun aslı nasıldı?', a: `Üst sıra: ${row(0)}. Orta: ${row(1)}. Alt: ${row(2)}.` }],
        hints: [['Boşluğun yanındaki karoya dokununca kayar. Doğru dizilişi eşin görüyor.', '“Tablonun aslı” belgesini sırayla anlat: üst, orta, alt.'], [`Önce üst sırayı kur: ${row(0)}.`, 'Önce üst sırayı tamamlatın, sonra sol sütunu. En son kalan dört yer.'], ['Bir karoyu yerine koyarken üst sırayı bozman gerekebilir, geri kurması kolaydır.', `Üst: ${row(0)}. Orta: ${row(1)}. Alt: ${row(2)}.`]] };
    },
    init: d => ({ g: d.g0.slice() }), ok: (s, d) => s.g.every((x, i) => x === d.goal[i]), steps: (d, s) => solve8(s.g, d.goal).map(g => ({ s: { g }, ms: 260 })),
  },
  // 10) Satranç
  chess: {
    name: 'Satranç masası', ic: 'crown',
    gen(r, o) {
      const TS = [['w-queen', 'beyaz vezir'], ['w-knight', 'beyaz at'], ['w-bishop', 'beyaz fil'], ['w-rook', 'beyaz kale'], ['b-king', 'siyah şah'], ['b-queen', 'siyah vezir'], ['b-knight', 'siyah at'], ['b-pawn', 'siyah piyon']], used = new Set(), put = () => { let k; do k = r.int(0, 7) * 8 + r.int(0, 7); while (used.has(k)); used.add(k); return k; };
      const p = r.shuffle(TS).slice(0, 6).map(t => ({ k: t[0], n: t[1], c: put() })), n = o.d < 2 ? 2 : 3, mv = r.shuffle(p.map((_, i) => i).filter(i => reach(p, i, used).length)).slice(0, n).map(i => { const c = r.pick(reach(p, i, used)); if (c === undefined) return null; used.add(c); return { i, c }; }).filter(Boolean), sq = c => 'abcdefgh'[c % 8] + (1 + (c >> 3));
      return { d: { p: p.map(x => ({ k: x.k, c: x.c })), mv }, ans: [mv.map(m => sq(m.c)).join(' ')], pages: [{ t: 'Yarım kalan oyun', b: ['Oyunu hiç bitiremedik. Son hamleleri buraya yazıyorum:', ...mv.map((m, j) => ({ q: 'm' + j, t: `${j + 1}. ${cap(p[m.i].n)}, ${sq(m.c)} karesine.`, say: `${j + 1}. hamle: ${p[m.i].n} ${sq(m.c)} karesine.` }))] }],
        sheets: [{ id: 'tahta', kind: 'sheet', t: 'Tahta şeması', b: [{ h: 'Tahta şeması' }, { svg: 'chess', mv: mv.map(m => m.c), q: 'tahta', say: mv.map((m, j) => `${j + 1}. kare soldan ${m.c % 8 + 1}, alttan ${(m.c >> 3) + 1}`).join('; ') + '.' }] }],
        need: mv.map((_, j) => 'm' + j).concat('tahta'), inv: 'Yarım kalmış bir satranç oyunu var ama tahtada harf ya da rakam yok.', ask: [{ s: 'Son hamleler neymiş?', a: mv.map((m, j) => `${j + 1}. ${p[m.i].n} ${sq(m.c)}`).join(', ') + '.' }, { s: 'Tahtamda harf yok. O kareleri saysana.', a: mv.map((m, j) => `${j + 1}. hamle: soldan ${m.c % 8 + 1}, alttan ${(m.c >> 3) + 1}. kare`).join('; ') + '.' }],
        hints: [['Hamleleri eşin biliyor. Taşı sürükleyip karesine bırak.', 'Günlükte hamleler, şemada karelerin yeri var.'], ['Kareleri soldan ve alttan sayın.', `${o.A} tahtasında harf görmüyor. “Soldan 3, alttan 5” diye tarif et.`], [`İlk hamle: ${p[mv[0].i].n}, soldan ${mv[0].c % 8 + 1}, alttan ${(mv[0].c >> 3) + 1}.`, mv.map((m, j) => `${p[m.i].n}: soldan ${m.c % 8 + 1}, alttan ${(m.c >> 3) + 1}`).join('; ') + '.']] };
    },
    init: d => ({ c: d.p.map(x => x.c), n: 0 }), ok: (s, d) => s.n === d.mv.length, steps: (d, s) => { const c = s.c.slice(); return d.mv.slice(s.n).map((m, j) => { c[m.i] = m.c; return { s: { c: c.slice(), n: s.n + j + 1 }, ms: 900 }; }); },
  },
  // 11) Yırtık kâğıt
  torn: {
    name: 'Şifreli bavul', ic: 'lock', find: ['Yırtık kâğıtlar', 'i-ticket', 'Yırtılmış bir bagaj fişi buldun.'],
    gen(r, o) {
      const k = digits(r, 4), pc = r.shuffle([0, 1, 2, 3, 4, 5]).map((p, i) => ({ p, x: .165 + (i % 3) * .335 + r.range(-.012, .012), y: .505 + (i > 2 ? .245 : 0) + r.range(-.008, .008) }));
      return { d: { wh: wheels(r, k, true), key: k, digits: 1 }, ans: [k, say(k)], pages: [{ t: 'Bagaj fişi', b: ['Fişi sinirden yırttım, sonra atmaya kıyamadım.', { q: 'ip', t: 'Parçalar birleşirse bavulun sayısı okunur.', say: 'Parçaları birleştirince bavulun sayısı okunuyor.' }] }],
        sheets: [{ id: 'fis', kind: 'torn', t: 'Yırtık fiş', sent: 1, b: [{ torn: k, pc, q: 'kod', say: `Fişte yazan sayı: ${say(k)}.`, key: k }] }],
        need: ['kod'], inv: 'Dört rakamlı bir kilit var. Yırtılmış bir fiş buldum, parçaları sana yolluyorum.', ask: [{ s: 'Parçaları yolladım. Birleştirebildin mi?', a: `Uğraştırdı ama oldu. Fişte ${say(k)} yazıyor.`, x: 1 }],
        hints: [['Odada yırtık bir kâğıt var. Bul ve eşine gönder.', `Yırtık fiş sana ulaşınca belgeyi aç. ${o.A} göndermediyse ona hatırlat.`], ['Parçaları eşin birleştirecek.', 'Parçaları çerçevenin içine sürükle. Kenar süslerinden başla.'], [`Sayı ${k[0]} ile başlıyor.`, `Birleşince ${say(k)} okunuyor.`]] };
    }, init: wInit, ok: wOk, steps: wSteps,
  },
  // 12) Mors lambası
  morse: {
    name: 'İşaret lambası', ic: 'lamp',
    gen(r, o) {
      const w = o.word || r.pick(o.d < 3 ? ['SEN', 'GEL', 'KAL', 'YAZ', 'ADA', 'KAR', 'SES'] : ['KALE', 'ELMA', 'SELAM', 'SEVDA', 'DENE', 'HABER']);
      return { d: { wh: wheels(r, w), key: w, sig: [...w].map(c => MORS[c]) }, ans: [w], pages: [{ t: 'Işıkla konuşmak', b: [{ q: 'ip', t: 'Kısa yanarsa nokta, uzun yanarsa çizgi. Harfler arasında bir nefes beklenir.', say: 'Kısa ışık nokta, uzun ışık çizgi demek.' }] }],
        sheets: [{ id: 'mors', kind: 'print', t: 'Mors alfabesi', b: [{ h: 'Mors alfabesi' }, { mors: 1, key: w }] }],
        need: [], typed: 1, inv: `Lamba sürekli yanıp sönüyor: ${morsSay(w)}.`, ask: [{ s: `Lamba şöyle yanıyor: ${morsSay(w)}.`, a: `Tabloya baktım: ${say(w)}. Yani “${w}”.` }],
        hints: [['Işığı sesli anlat: “kısa, uzun, kısa” gibi.', `${o.A} ışığı “kısa” ve “uzun” diye anlatacak. Tabloda karşılığını bul.`], ['Harflerin arasında daha uzun karanlık var. Harf harf gidin.', 'Her harften sonra dur ve not al.'], [`İlk harf: ${w[0]}.`, `Kelime: ${w}.`]] };
    }, init: wInit, ok: wOk, steps: wSteps,
  },
  // 13) Vanalar
  valve: {
    name: 'Basınç vanaları', ic: 'sliders-horizontal',
    gen(r, o) {
      const H = ['AÇIK HAVA', 'SİS', 'YAĞMUR', 'FIRTINA'], rows = H.map(() => { let a, b, c; do { a = r.int(2, 9); b = r.int(2, 9); c = 15 - a - b; } while (c < 2 || c > 9 || (a === 5 && b === 5)); return [a, b, c]; }), i = o.storm ? 3 : r.int(0, 3);
      return { d: { h: H[i], g: rows[i] }, ans: [rows[i].join(' '), rows[i].join('-')], pages: [{ t: 'Kazan dairesi', b: [{ q: 'ip', t: 'Basınç havaya göre ayarlanır. Panelin üstünde o günkü hava yazar.', say: 'Basınç, panelin üstünde yazan havaya göre ayarlanıyor.' }, 'Bir vana açılınca bir sonrakinin basıncı düşer. Sabırlı ol.'] }],
        sheets: [{ id: 'basinc', kind: 'print', t: 'Basınç cetveli', b: [{ h: 'Basınç cetveli', sub: 'Kırmızı / Mavi / Sarı' }, { tbl: rows.map((x, j) => [cap(H[j].toLocaleLowerCase('tr-TR')), ...x]), q: rows.map((_, j) => j === i ? 'b' : 'x'), say: rows.map((x, j) => `${cap(H[j].toLocaleLowerCase('tr-TR'))}: kırmızı ${x[0]}, mavi ${x[1]}, sarı ${x[2]}.`) }] }],
        need: ['b'], inv: `Üç basınç göstergesi ve üç vana var. Panelin üstünde “${H[i]}” yazıyor.`, ask: [{ s: `Panelde “${H[i].toLocaleLowerCase('tr-TR')}” yazıyor. Basınçlar kaç olmalı?`, a: `Cetvele göre kırmızı ${rows[i][0]}, mavi ${rows[i][1]}, sarı ${rows[i][2]}.` }],
        hints: [['Panelin üstünde yazan havayı eşine söyle.', `${o.A} panelde hangi havanın yazdığını söylemeli.`], ['Her vana kendi göstergesini artırır, sağındakini azaltır.', 'Cetvelde o havanın satırını oku: kırmızı, mavi, sarı.'], [`Hedef: kırmızı ${rows[i][0]}, mavi ${rows[i][1]}, sarı ${rows[i][2]}.`, `Kırmızı ${rows[i][0]}, mavi ${rows[i][1]}, sarı ${rows[i][2]}.`]] };
    },
    init: () => ({ v: [0, 0, 0] }), ok: (s, d) => gauges(s.v).every((x, i) => x === d.g[i]),
    steps(d, s) { const v0 = d.g[0] - 5, v1 = v0 + d.g[1] - 5, t = [v0, v1, 0], m = Math.round((Math.max(...t) + Math.min(...t)) / 2), q = t.map(x => x - m), v = s.v.slice(), o = []; let k = 0; while (v.some((x, i) => x !== q[i]) && k++ < 60) { const i = k % 3; if (v[i] !== q[i]) { v[i] += Math.sign(q[i] - v[i]); o.push({ s: { v: v.slice() }, ms: 260 }); } } return o; },
  },
  // 14) Radyo
  radio: {
    name: 'Eski radyo', ic: 'music',
    gen(r, o) {
      const W = r.shuffle(['Martı', 'Lodos', 'Yelken', 'Mercan', 'Poyraz', 'Yakamoz', 'Dümen', 'İskele']), dg = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8]), k = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3), key = k.map(i => dg[i]).join(''), P = r.shuffle(['Haberler', 'Tango saati', 'Denizcilere hava', 'Radyo tiyatrosu', 'Klasik müzik']), fr = [], tm = [19, 20, 21, 22, 23]; while (fr.length < 5) { const f = r.int(56, 158) * 10; if (fr.every(x => Math.abs(x - f) > 120)) fr.push(f); } const j = r.int(0, 4), nm = P[j].toLocaleLowerCase('tr-TR');
      return { d: { f: fr[j], fr, w: k.map(i => W[i]), wh: wheels(r, key, true), key, digits: 1 }, ans: [key, say(key)], pages: [{ t: 'Radyodaki ses', b: [{ q: 'a', t: `Her gece saat ${tm[j]}.00’de, ${nm} yayınının arasına üç kelime gizlerdi.`, say: `Üç kelime saat ${tm[j]}.00’deki yayında gizli.` }, 'Kelimelerin anlamını kod defterine yazdım.'] }],
        sheets: [{ id: 'yayin', kind: 'print', t: 'Yayın akışı', b: [{ h: 'Bu gece radyoda' }, { tbl: P.map((p, i) => [`${tm[i]}.00`, p, fr[i] + ' kHz']), q: P.map((_, i) => i === j ? 'f' : 'x'), say: P.map((p, i) => `Saat ${tm[i]}.00, ${p}: ${fr[i]} kHz.`) }] }, { id: 'kod', kind: 'sheet', t: 'Kod defteri', b: [{ h: 'Kod defteri' }, { rows: W.map((w, i) => ({ t: w, s: String(dg[i]), q: k.includes(i) ? 'k' + k.indexOf(i) : 'x', say: `${w}: ${dg[i]}`, pad: String(dg[i]) })) }] }],
        need: ['a', 'f', 'k0', 'k1', 'k2'], inv: 'Eski bir radyo ve üç rakamlı bir kilit var. İbreyi çevirebiliyorum.', inv2: `Yayını buldum! Şu kelimeler tekrar ediyor: ${k.map(i => W[i]).join(', ')}.`,
        ask: [{ s: 'Hangi istasyonu aramalıyım?', a: `Saat ${tm[j]}.00’deki yayın: ${fr[j]} kHz.` }, { s: `Yayında ${k.map(i => W[i]).join(', ')} diyorlar. Kaç demek?`, a: `Kod defterine göre ${k.map(i => `${W[i]} ${dg[i]}`).join(', ')}. Yani ${say(key)}.`, tuned: 1 }],
        hints: [[`Frekansı ${o.B} biliyor. Düğmeyi çevir, cızırtı azalınca yaklaşmışsın demektir.`, 'Günlük saati, yayın akışı frekansı veriyor.'], [`${fr[j]} kHz’i bul, duyduğun üç kelimeyi söyle.`, 'Duyulan kelimelerin rakamları kod defterinde.'], [`Frekans ${fr[j]}. Kod ${key[0]} ile başlıyor.`, `Kod: ${say(key)}.`]] };
    }, init: d => ({ ...wInit(d), f: 1040 }), ok: wOk, steps: (d, s) => { const o = []; for (let i = 1; i <= 8; i++) o.push({ s: { ...s, f: Math.round((s.f + (d.f - s.f) * i / 8) / 10) * 10 }, ms: 170 }); o.push({ s: { ...s, f: d.f }, ms: 1400 }); return o.concat(wSteps(d, { ...s, f: d.f })); },
  },
  // 15) Müzik kutusu
  music: {
    name: 'Müzik kutusu', ic: 'music-2',
    gen(r, o) {
      const n = [4, 5, 6, 7][o.d - 1] || 5, m = [r.int(0, 7)]; while (m.length < n) { const x = m[m.length - 1] + r.pick([-3, -2, -1, 1, 2, 3]); if (x >= 0 && x < 8) m.push(x); } const nm = m.map(i => NOTA[i]);
      return { d: { m }, ans: [nm.join(' ')], pages: [{ t: 'Bizim şarkımız', b: ['Onu sözleriyle değil, notalarıyla hatırlıyorum.', { q: 'ip', t: 'Çubukların en uzunu Do’dur. Kısaldıkça ses yükselir.', say: 'En uzun çubuk Do, kısaldıkça ses yükseliyor.' }] }],
        sheets: [{ id: 'nota', kind: 'sheet', t: 'Nota kâğıdı', b: [{ h: 'Bizim şarkımız' }, { svg: 'staff', m, q: 'kod', say: `Notalar: ${nm.join(', ')}.` }] }],
        need: ['ip', 'kod'], inv: 'Sekiz pirinç çubuğu olan bir müzik kutusu var. Hangi sırayla vuracağımı bilmiyorum.', ask: [{ s: 'Notalar neymiş?', a: `${nm.join(', ')}. En uzun çubuk Do.` }, { s: 'Çubukları say: baştan kaçıncılar?', a: `En uzundan sayarsan: ${m.map(i => i + 1).join(', ')}.` }],
        hints: [['Çubuklara dokun, sesleri dinle. Şarkıyı eşin biliyor.', 'Nota kâğıdında “Dinle”ye basıp şarkıyı mırıldanabilirsin.'], ['En uzun çubuk Do. Notaları sırayla söylemesini iste.', 'Notaların adını ya da çubuk sırasını söyle.'], [`İlk iki çubuk: ${m[0] + 1} ve ${m[1] + 1} (en uzundan sayınca).`, `En uzundan sayınca: ${m.map(i => i + 1).join(', ')}.`]] };
    },
    init: () => ({ p: [] }), ok: (s, d) => s.p.length === d.m.length && s.p.every((x, i) => x === d.m[i]), steps: d => d.m.map((_, i) => ({ s: { p: d.m.slice(0, i + 1) }, ms: 520 })),
  },
  // 16) Dişliler
  gears: {
    name: 'Dişli tablası', ic: 'settings',
    gen(r, o) {
      const D = [[16, 8], [20, 10], [24, 12]], pr = r.pick(D), a = r.shuffle([...pr, ...r.shuffle(DISLI.filter(x => !pr.includes(x))).slice(0, 2)]), n = a.length, L = 'ABCD'; let tx = [];
      a.forEach((t, i) => { let s = `${L[i]} miline ${t} dişli çark.`; if (o.d > 2) { const j = a.findIndex(x => x === t * 2), h = a.findIndex(x => x * 2 === t); if (j > -1 && j < i) s = `${L[i]} milindeki çark, ${L[j]} milindekinin yarısı kadar dişlidir.`; else if (h > -1 && h < i) s = `${L[i]} milindeki çark, ${L[h]} milindekinin iki katı dişlidir.`; } tx.push(s); });
      return { d: { a, tray: r.shuffle(DISLI) }, ans: [a.join(' ')], pages: [{ t: 'Usta notu', b: ['Çarkın üstünde diş sayısı yazar. Yanlış çark mekanizmayı kilitler.', { q: 'ip', t: 'Milleri soldan sağa A, B, C, D diye okuyun.', say: 'Miller soldan sağa A, B, C, D.' }] }],
        sheets: [{ id: 'dis', kind: 'blue', t: 'Mekanizma çizimi', b: [{ svg: 'gears', a, hide: o.d > 2 }, { list: tx.map((t, i) => ({ q: 'g' + i, t, say: t })) }] }],
        need: a.map((_, i) => 'g' + i), inv: `Tablada dört boş mil var. Elimde ${list(r.shuffle(DISLI).sort((x, y) => x - y).map(String))} dişli çarklar duruyor.`,
        ask: [{ s: 'Hangi mile hangi çark takılıyor?', a: tx.join(' ') }, { s: 'Sayıları sırayla söyler misin?', a: a.map((t, i) => `${L[i]}: ${t}`).join(', ') + '.' }],
        hints: [['Mekanizma çizimi eşinde. Çarkları sürükleyip mile bırak.', 'Mekanizma çiziminin altındaki notları oku.'], ['Miller soldan sağa A, B, C, D.', 'Bazı satırlar hesap istiyor: yarısı ya da iki katı.'], [`A: ${a[0]}, B: ${a[1]}.`, a.map((t, i) => `${L[i]}: ${t}`).join(', ') + '.']] };
    },
    init: () => ({ p: [0, 0, 0, 0] }), ok: (s, d) => s.p.every((x, i) => x === d.a[i]), steps: d => d.a.map((_, i) => ({ s: { p: d.a.map((x, j) => j <= i ? x : 0) }, ms: 700 })),
  },
  // 17) Teleskop + işaret flamaları
  scope: {
    name: 'Teleskop', ic: 'telescope',
    gen(r, o) {
      const FK = r.shuffle(Object.keys(FLAMA)).slice(0, 8), dg = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8]), fl = FK.map((k, i) => { const c = r.shuffle([0, 1, 2, 3, 4]).slice(0, 2); if ((c[0] === 2 && c[1] === 3) || (c[0] === 3 && c[1] === 2)) c[1] = 1; return { k, a: FR[c[0]][1], b: FR[c[1]][1], t: `${FR[c[0]][0]}-${FR[c[1]][0]}, ${FLAMA[k][0]}`, n: dg[i] }; });
      const b0 = r.int(4, 32) * 10, ships = [0, 1, 2, 3].map(i => ({ b: (b0 + i * 90 + r.int(-3, 3) * 5 + 360) % 360, f: r.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3) })), s = ships[0], N = r.shuffle(['Hayırsız Ada', 'Kız Kayası', 'Martı Burnu', 'Eski Dalyan']), j = r.int(0, 3), off = r.pick([-30, -20, 20, 30, 40]), lb = N.map((_, i) => i === j ? mod(s.b - off, 360) : mod(s.b + 70 + i * 60 + r.int(0, 3) * 10, 360)), key = s.f.map(i => fl[i].n).join(''), line = `Gemi ${N[j]} yönünün ${Math.abs(off)} derece ${off > 0 ? 'fazlasında' : 'eksiğinde'} bekler.`;
      return { d: { fl, ships, b: s.b, b1: mod(s.b + 150, 360), wh: wheels(r, key, true), key, digits: 1 }, ans: [key, say(key)], pages: [{ t: 'Ufuktaki gemi', b: [{ q: 'a', t: line, say: line }, 'Direğindeki üç flamayı soldan sağa oku.'] }],
        sheets: [{ id: 'harita', kind: 'map', t: 'Kıyı haritası', b: [{ svg: 'map', p: N.map((t, i) => ({ t, b: lb[i], q: i === j ? 'b' : 'x', say: `${t}: ${lb[i]} derece.` })) }] }, { id: 'flama', kind: 'sheet', t: 'Flama cetveli', b: [{ h: 'Flama cetveli' }, { rows: r.shuffle(fl.map((f, i) => ({ fl: f, t: cap(f.t), s: String(f.n), q: s.f.includes(i) ? 'f' + s.f.indexOf(i) : 'x', say: `${cap(f.t)}: ${f.n}`, pad: String(f.n) }))) }] }],
        need: ['a', 'b', 'f0', 'f1', 'f2'], inv: 'Teleskopta yön dereceleri ve altında üç rakamlı bir kilit var. Hangi yöne bakayım?', inv2: `Gemiyi gördüm. Flamaları: ${s.f.map(i => fl[i].t).join('; ')}.`,
        ask: [{ s: 'Teleskopu hangi yöne çevireyim?', a: `${line} Haritada orası ${lb[j]} derece. Yani ${s.b} dereceye bak.` }, { s: 'Gemideki flamalar ne demek?', a: s.f.map(i => `${fl[i].t}: ${fl[i].n}`).join('; ') + `. Kod ${say(key)}.`, tuned: 1 }],
        hints: [['Teleskopu parmağınla çevir. Yönü eşinden öğren.', 'Günlük bir yerden söz ediyor. O yerin derecesi haritada.'], [`${s.b} dereceye bak ve flamaları tarif et.`, `${N[j]} ${lb[j]} derecede. Hesapla ve söyle, sonra flamaları cetvelde bul.`], [`Yön ${s.b}. Kod ${key[0]} ile başlıyor.`, `Kod: ${say(key)}.`]] };
    }, init: d => ({ ...wInit(d), b: d.b1 }), ok: wOk, steps: (d, s) => { const o = []; let k = mod(d.b - s.b, 360); if (k > 180) k -= 360; for (let i = 1; i <= 12; i++) o.push({ s: { ...s, b: mod(s.b + k * i / 12, 360) }, ms: 130 }); o.push({ s: { ...s, b: d.b }, ms: 1200 }); return o.concat(wSteps(d, { ...s, b: d.b })); },
  },
  // 18) Ayna ve ışık
  beam: {
    name: 'Ayna masası', ic: 'sun',
    gen(r, o) {
      const nm = o.d < 3 ? 6 : 7, nt = o.d < 3 ? 2 : 3; for (let q = 0; q < 400; q++) {
        const cells = r.shuffle(Array.from({ length: 25 }, (_, i) => i)).slice(0, nm), src = r.int(0, 4); if (!cells.some(c => (c / 5 | 0) === src)) continue; const ex = {}; for (let m = 0; m < 1 << nm; m++) { const e = trace(cells, m, src).out; if (e && e !== 'L' + src) (ex[e] ||= []).push(m); }
        const E = r.shuffle(Object.keys(ex)); if (E.length < 4) continue; const ga = E.slice(0, 4), gl = r.shuffle(GK).slice(0, 4), sq = r.shuffle([0, 1, 2, 3]).slice(0, nt), m0 = r.int(0, (1 << nm) - 1); if (trace(cells, m0, src).out === ga[sq[0]]) continue;
        const line = sq.map((i, j) => (j === 0 ? 'Işık önce ' : j === nt - 1 ? 'en son ' : 'sonra ') + GE(gl[i])).join(', ') + ' taşına düşsün.';
        return { d: { cells, src, m0, ga, gl, sq }, ans: sq.map(i => GN(gl[i])), pages: [{ t: 'Işığın yolu', b: ['Aynalar ışığı istediğin yere götürür. Yeter ki sırayı bil.', { q: 'seq', t: line, say: line }] }],
          sheets: [{ id: 'cetvel', kind: 'sheet', t: 'Sembol cetveli', b: [{ h: 'Sembol cetveli' }, { rows: r.shuffle(GK).map(g => ({ g, t: cap(GE(g)), q: sq.some(i => gl[i] === g) ? 'g' + sq.findIndex(i => gl[i] === g) : 'x', say: `${cap(GE(g))}: ${GN(g)}` })) }] }],
          need: ['seq', ...sq.map((_, i) => 'g' + i)], inv: `Aynalı bir masa ve dört taş var: ${list(gl.map(GN))}. Işığı hangisine düşüreyim?`, ask: [{ s: 'Işık hangi taşlara düşecek?', a: `“${line}”` }, { s: 'Bu adlar hangi semboller?', a: sq.map((i, j) => `${j + 1}: ${GN(gl[i])}`).join(', ') + '.' }],
          hints: [['Aynaya dokununca döner. Hedef taşları eşin biliyor.', 'Günlükte ışığın sırası, cetvelde sembollerin şekli var.'], ['Işığı kaynağından takip et. İlk çarptığı ayna yönü belirler.', 'Şiirsel adları sembol cetvelinde bul, şekli tarif et.'], [`Sıra: ${sq.map(i => GN(gl[i])).join(', ')}.`, `Sıra: ${sq.map(i => GN(gl[i])).join(', ')}.`]] }; }
      throw new Error('beam');
    },
    init: d => ({ m: d.m0, k: 0 }), ok: (s, d) => s.k >= d.sq.length,
    steps(d, s) { const o = []; let m = s.m, k = s.k; for (; k < d.sq.length;) { const g = d.ga[d.sq[k]]; let best = null; for (let q = 0; q < 1 << d.cells.length; q++) if (trace(d.cells, q, d.src).out === g) { const h = bits(q ^ m); if (best === null || h < bits(best ^ m)) best = q; } for (let i = 0; i < d.cells.length; i++) if ((best ^ m) >> i & 1) { m ^= 1 << i; o.push({ s: { m, k }, ms: 420 }); if (trace(d.cells, m, d.src).out === g) break; } k++; o.push({ s: { m, k }, ms: 800 }); } return o; },
  },
  // 19) Terazi
  scale: {
    name: 'Terazi', ic: 'coins',
    gen(r, o) {
      const O = r.shuffle([['pirinç pusula', 'pusula'], ['cep saati', 'saat'], ['gümüş ayna', 'ayna'], ['yeşim yüzük', 'yüzük'], ['bronz at', 'at'], ['madalyon', 'madalyon']]).slice(0, 5); let w, sub, tg; for (; ;) { w = []; while (w.length < 5) { const x = r.int(2, 23); if (!w.includes(x)) w.push(x); } w.sort((a, b) => a - b); const n = o.d < 3 ? 2 : 3; sub = r.shuffle([0, 1, 2, 3, 4]).slice(0, n); tg = sub.reduce((a, i) => a + w[i], 0); let c = 0; for (let m = 1; m < 32; m++) if ([0, 1, 2, 3, 4].reduce((a, i) => a + (m >> i & 1 ? w[i] : 0), 0) === tg) c++; if (c === 1) break; }
      const gl = r.shuffle(GK).slice(0, 5), j = r.int(0, 4), ow = O.map((_, i) => i === j ? tg : r.int(8, 58)), wn = sub.map(i => GN(gl[i]));
      return { d: { w, gl, tg, ob: O[j][0] }, ans: [wn.join(' ')], pages: [{ t: 'Sahafın terazisi', b: [{ q: 'ip', t: 'Emanetler tam ağırlığıyla teslim edilir. Ne bir dirhem eksik, ne bir dirhem fazla.', say: 'Emanet, tam ağırlığıyla dengelenmeli.' }] }],
        sheets: [{ id: 'emanet', kind: 'print', t: 'Emanet defteri', b: [{ h: 'Emanet defteri', sub: 'Dirhem olarak' }, { tbl: O.map((x, i) => [cap(x[0]), ow[i]]), q: O.map((_, i) => i === j ? 'o' : 'x'), say: O.map((x, i) => `${cap(x[0])}: ${ow[i]} dirhem.`) }] }, { id: 'agirlik', kind: 'sheet', t: 'Ağırlık takımı', b: [{ h: 'Ağırlık takımı' }, { rows: gl.map((g, i) => ({ g, t: cap(GN(g)) + ' işaretli', s: w[i] + ' dirhem', q: 'w' + i, say: `${cap(GN(g))} işaretli ağırlık ${w[i]} dirhem.` })) }] }],
        need: ['o', ...w.map((_, i) => 'w' + i)], inv: `Terazinin sol kefesinde ${O[j][0]} var. Ağırlıkların üstünde ${list(gl.map(GN))} işaretleri görüyorum.`,
        ask: [{ s: `Kefede ${O[j][0]} var. Kaç dirhem?`, a: `Emanet defterinde ${tg} dirhem yazıyor.` }, { s: 'Ağırlıklar kaçar dirhem?', a: gl.map((g, i) => `${GN(g)} ${w[i]}`).join(', ') + `. ${tg} için ${list(wn)} yeter.` }],
        hints: [['Sol kefedeki eşyanın adını eşine söyle.', `${o.A} hangi eşyayı görüyor? Emanet defterinde ağırlığını bul.`], ['Her ağırlığın üstünde bir işaret var. Kaç dirhem olduklarını eşin biliyor.', `Toplamı tam ${tg} olan ağırlıkları bulun.`], [`${cap(wn[0])} ağırlığını mutlaka koy.`, `${tg} dirhem: ${list(wn)}.`]] };
    },
    init: () => ({ on: 0, r: null }), ok: (s, d) => s.r === 0, steps(d) { let m = 0; for (let q = 1; q < 32; q++) if (sumW(d, q) === d.tg) m = q; const o = []; let a = 0; for (let i = 0; i < 5; i++) if (m >> i & 1) { a |= 1 << i; o.push({ s: { on: a, r: null }, ms: 600 }); } o.push({ s: { on: a, r: 0 }, ms: 900 }); return o; },
  },
  // 20) Karo yolu
  tiles: {
    name: 'Karo pano', ic: 'layers',
    gen(r, o) {
      let p; const n0 = [6, 7, 8, 9][o.d - 1] || 7; for (; ;) { p = [r.int(0, 3)]; let ok = true; while (p[p.length - 1] < 16) { const c = p[p.length - 1], x = c % 4, m = [x > 0 && c - 1, x < 3 && c + 1, c + 4].filter(q => q !== false && !p.includes(q)); if (!m.length || p.length > n0 + 2) { ok = false; break; } p.push(r.pick(m)); } if (ok && p.length >= n0 - 1 && p.length <= n0 + 1) break; }
      const mir = o.d > 2, pic = Array.from({ length: 20 }, () => r.int(0, 3)), dir = p.slice(1).map((c, i) => c - p[i] === 4 ? 'aşağı' : (c - p[i] === 1) ? 'sağa' : 'sola'), first = `Üst sırada soldan ${p[0] + 1}. karo`;
      return { d: { p, pic }, ans: [dir.join(' ')], pages: [{ t: 'Çini ustasının yolu', b: ['Karolara doğru sırayla basan, duvarın arkasını görür.', mir ? { q: 'ip', t: 'Krokiyi aynaya bakarak çizmişim. Sağı sol, solu sağ oku.', say: 'Kroki aynadan çizilmiş: sağ ile sol yer değiştiriyor.' } : { q: 'ip', t: 'Kroki, karşıdan nasıl görünüyorsa öyledir.', say: 'Kroki karşıdan göründüğü gibi.' }] }],
        sheets: [{ id: 'kroki', kind: 'blue', t: 'Karo krokisi', b: [{ svg: 'route', p: mir ? p.map(c => (c >> 2) * 4 + 3 - c % 4) : p, q: 'kod', say: `${first}, sonra ${dir.join(', ')}.` }] }],
        need: ['ip', 'kod'], inv: 'Duvarda dört sütun, beş sıra çini karo var. Bir sırayla basmam gerekiyor.', ask: [{ s: 'Karolara hangi sırayla basayım?', a: `${first} ile başla. Sonra ${dir.join(', ')}.` }],
        hints: [['Doğru yolu eşin krokide görüyor. Üst sıradan başlar, en altta biter.', 'Krokideki çizgiyi adım adım anlat.'], [`${first} ile başla.`, mir ? 'Dikkat: kroki aynadan çizilmiş. Sağ ile solu değiştir.' : 'Yönleri “aşağı, sağa, sola” diye söyle.'], [`${first}, sonra ${dir.slice(0, 3).join(', ')}…`, `${first}, sonra ${dir.join(', ')}.`]] };
    },
    init: () => ({ p: [] }), ok: (s, d) => s.p.length === d.p.length, steps: d => d.p.map((_, i) => ({ s: { p: d.p.slice(0, i + 1) }, ms: 420 })),
  },
  // 21) İki anahtar: iki telefonda aynı anda
  twin: {
    name: 'İki anahtarlı kutu', ic: 'heart', gen: (r, o) => ({ d: {}, ans: [], pages: [{ t: 'Son kilit', b: ['Bu kutunun iki anahtarı var. Biri sende, biri onda.', 'Aynı anda çevirmezseniz açılmaz. Birbirinizi dinleyin, sayın ve çevirin.'] }], sheets: [], need: [], inv: 'Kutuda iki anahtar deliği var. Biri senin, biri benim. Birlikte sayalım mı?', ask: [{ s: 'Üç deyince birlikte çevirelim!', a: 'Hazırım. Üç, iki, bir, şimdi!' }], hints: [['Anahtarı basılı tut. İkiniz de basınca kilit döner.', 'Anahtarı basılı tut. İkiniz de basınca kilit döner.'], ['Sesli sayın: üç, iki, bir.', 'Sesli sayın: üç, iki, bir.'], ['Aynı anda basıp bırakmadan bekleyin.', 'Aynı anda basıp bırakmadan bekleyin.']] }), init: () => ({}), ok: () => false, steps: () => [],
  },
};
export const gauges = v => [5 + v[0] - v[2], 5 + v[1] - v[0], 5 + v[2] - v[1]];
export const sumW = (d, m) => d.w.reduce((a, x, i) => a + (m >> i & 1 ? x : 0), 0);
/** Taşın boş karelere yasal gidişleri */
function reach(p, i, used) { const [x, y] = [p[i].c % 8, p[i].c >> 3], k = p[i].k.slice(2), o = [], D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], X4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]], go = (D, n) => { for (const [a, b] of D) for (let j = 1; j <= n; j++) { const u = x + a * j, v = y + b * j; if (u < 0 || v < 0 || u > 7 || v > 7 || used.has(v * 8 + u)) break; o.push(v * 8 + u); } };
  if (k === 'queen') go([...D4, ...X4], 8); else if (k === 'rook') go(D4, 8); else if (k === 'bishop') go(X4, 8); else if (k === 'king') go([...D4, ...X4], 1); else if (k === 'knight') go([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], 1); else go([[0, -1]], 1); return o; }
const bits = x => { let n = 0; while (x) { n += x & 1; x >>= 1; } return n; };
/** 5×5 ışık izi. bit 0: "/", 1: "\". Döner: {pts:[[x,y]…], out:'R3'} */
export function trace(cells, m, src) { let x = -1, y = src, dx = 1, dy = 0; const pts = [[-1, src]]; for (let k = 0; k < 60; k++) { x += dx; y += dy; if (x < 0 || y < 0 || x > 4 || y > 4) { pts.push([x, y]); return { pts, out: x < 0 ? 'L' + y : x > 4 ? 'R' + y : y < 0 ? 'T' + x : 'B' + x }; } const i = cells.indexOf(y * 5 + x); if (i > -1) { pts.push([x, y]);[dx, dy] = m >> i & 1 ? [dy, dx] : [-dy, -dx]; } } return { pts, out: null }; }
/** 3×3 kayan bulmaca: A* */
export function solve8(g, goal) {
  const pos = []; goal.forEach((x, i) => pos[x] = i); const H = s => { let h = 0; for (let i = 0; i < 9; i++) if (s[i]) { const p = pos[s[i]]; h += Math.abs(i % 3 - p % 3) + Math.abs((i / 3 | 0) - (p / 3 | 0)); } return h; }, open = Array.from({ length: 90 }, () => []), seen = new Map(), key = s => s.join(''); open[Math.min(89, H(g))].push([g, 0, null]); let node;
  for (let f = 0; f < 90;) { const q = open[f]; if (!q.length) { f++; continue; } node = q.pop(); const [s, c] = node, k = key(s); if (seen.has(k) && seen.get(k) <= c) continue; seen.set(k, c); if (H(s) === 0) { const out = []; while (node[2]) { out.unshift(node[0]); node = node[2]; } return out; } const z = s.indexOf(0); for (const d of [z % 3 ? -1 : 0, z % 3 < 2 ? 1 : 0, z > 2 ? -3 : 0, z < 6 ? 3 : 0]) { if (!d) continue; const t = s.slice(); t[z] = t[z + d]; t[z + d] = 0; if (!seen.has(key(t))) { const nf = c + 1 + H(t) * 1.6 | 0; open[Math.min(89, Math.max(f, nf))].push([t, c + 1, node]); } } }
  return [];
}
export const alf = ALF, upTR = up;
