// Bütün oyuncu metinleri: bölüm dizeleri, bağlamsal ipuçları, bot sözleri.
import { other } from './logic.js';
/** Bölüm başında görünen ikişer dize; ikisi birlikte 40 parçalık tek bir hikâye anlatır */
export const STORY = [
  ['İki dünya aynı sabaha uyandı.', 'Birinde sen vardın, birinde o.'], ['Aramızda bir gökyüzü var,', 'ama adımların duyuluyor.'], ['Sen bir kapıyı itersin,', 'benim duvarım açılır.'], ['Anahtar sende, kilit bende.', 'Zaten hep böyleydik.'],
  ['Elimi boşluğa uzattım.', 'Boşluk, elinin sıcağıydı.'], ['Aynı anda nefes aldık,', 'taşlar bile bunu duydu.'], ['Önce sen, sonra ben.', 'Yol dediğin böyle uzar.'], ['Şafak iki kez söktü bugün:', 'bir sende, bir bende.'],
  ['Suyun içinde bir ışık buldum.', 'Senin rengindeydi.'], ['Avucumdakini sana yolladım.', 'Dünyalar arası en kısa mektup.'], ['Taşlar bile yer değiştirir,', 'yeter ki bekleyen biri olsun.'], ['Beni yukarı kaldıran rüzgâr değildi,', 'sendin.'],
  ['Elden ele geçti ışık,', 'hiç eksilmedi.'], ['Ben inerken sen çıktın.', 'Ortada bir yerde gülümsedik.'], ['Şelalenin ardında sesin vardı.', 'Suyu değil, onu dinledim.'], ['Bir kristalin iki yarısıyız,', 'aynı kalpte çatlamış.'],
  ['Gölgen düştü önüme,', 'üstünde yürüdüm, düşmedim.'], ['Güneş döner, gölge döner,', 'sen hep aynı yerdesin.'], ['Bazı yollar bir kez geçilir.', 'Seninle geçtim, yetti.'], ['Kum akıyor, acele etme.', 'Ben seni beklerim.'],
  ['Tek bir güneş vardı,', 'ikimize de yetti.'], ['Taş bir kalp bile uyanır,', 'biri ona ışığını verirse.'], ['Akşam erken indi bugün,', 'elini erken aradım.'], ['Gölgenin kalbine vardık.', 'İçinde ışık saklıymış.'],
  ['Küçücük bir ışın yeter,', 'yönünü sen verirsen.'], ['Benim ışığım sende renk oldu,', 'seninki bende gökkuşağı.'], ['Dünya döndü, başım döndü.', 'Sabit kalan tek şey sendin.'], ['Aynadan aynaya koştu ışık,', 'sonunda yüzünü buldu.'],
  ['Köprü döndükçe yaklaştık.', 'Bir tur daha, bir adım daha.'], ['İki rengimiz var,', 'birbirine karışınca akşam oluyor.'], ['Kapılar ışığı kesebilir,', 'sesini kesemez.'], ['Yıldızlara baktık aynı anda.', 'Bir tanesi göz kırptı.'],
  ['Dünkü ben hâlâ orada,', 'sana yol tutuyor.'], ['İki yankı, iki iz.', 'İkisi de “buradayım” diyor.'], ['Geçmişten gelen bir ışık', 'bugünün kapısını açtı.'], ['Zaman bir ada gibi döndü,', 'biz ortasında durduk.'],
  ['Son kum tanesi düşmeden', 'adını söyledim.'], ['Unutma beni, dedim.', 'Adımların cevap verdi.'], ['Bir kol boyu kaldı aramızda.', 'Uzat, tutarım.'], ['İki dünya sustu.', 'Tek bir kalp konuştu.'],
];
/** “da/de” bağlacı: Mustafa da, Elif de */
export const da = n => /[aıouâû][^aıoueiöüâû]*$/i.test(n.toLocaleLowerCase('tr-TR')) ? n + ' da' : n + ' de';
const THING = { bridge: ['köprüyü aktif et', 'köprünü aktif et'], gate: ['taş kapıyı aç', 'taş kapını aç'], door: ['kapının kilidini aç', 'kapının kilidini aç'], lift: ['asansörü çalıştır', 'asansörünü çalıştır'], plat: ['yüzen taşı çağır', 'yüzen taşını çağır'], rot: ['adayı döndür', 'adanı döndür'], caster: ['gölge köprüyü kur', 'gölge köprünü kur'], recv: ['ışığı yönlendir', 'ışığı yönlendir'] };
const ACT = { lever: 'Parlayan kola dokun.', dial: 'Çarkı çevir.', mir: 'Aynayı çevir.', sock: 'Elindeki kristali yuvaya yerleştir.', plate: 'Plakanın üstünde bekle.', spot: 'İşaretli noktada dur; gölgen uzansın.' };
/** Bir kaynağın (kol, plaka…) neyi açtığını bul: [{o, d}] */
export function targets(L, ch) { const r = [], seen = new Set(), q = [ch]; while (q.length) { const c = q.shift(); if (seen.has(c)) continue; seen.add(c); for (const o of Object.values(L.objs)) if (o.on?.srcs?.includes(c) || o.by?.includes(c)) { if (o.t === 'emit') { for (const z of Object.values(L.objs)) if (z.t === 'recv') { r.push({ o: z, d: z.d }); q.push(z.ch); } } else r.push({ o, d: o.t === 'caster' ? other(o.d) : o.d }); } if (L.objs[c]?.t === 'mir') for (const z of Object.values(L.objs)) if (z.t === 'recv') q.push(z.ch); } return r; }
const pick = (L, ch, me) => { const t = targets(L, ch).filter(x => THING[x.o.t]); return t.find(x => x.o.t !== 'recv' && x.d !== me) || t.find(x => x.o.t !== 'recv') || t[0]; };
/** Plan adımı → [başlık, açıklama]. ctx: me rolü, partner adı */
export function stepText(L, st, me, ad) {
  if (!st) return null; const mine = st.d === me || st.d === 'AB', o = L.objs[st.o];
  if (st.d === 'AB') return [`${ad} ile aynı anda bas!`, 'İkiniz de mühürdeyken düğmeye dokunun.'];
  if (!mine) { const f = L.objs[flat(L, st)]; return [`Sıra ${ad} tarafında`, st.k === 'use' ? 'Yerini koru, biraz bekle.' : f?.t === 'goal' ? 'Geçide yürümesini bekle.' : 'İlerlemesini bekle.']; }
  if (st.k === 'use') { switch (st.act) { case 'take': return [L.objs[st.o].t === 'altar' ? 'Taş halkadan geleni al' : 'Parlayan eşyayı al', 'Yanına git ve düğmeye dokun.']; case 'open': return ['Kilidi aç', 'Anahtarınla kapıya yaklaş.']; case 'echo': return ['Burada bir yankı bırak', 'Sen gidersin, izin kalır.']; case 'unecho': return ['Yankını geri çağır', 'Başka bir yerde işe yarayacak.']; case 'put': if (o.t === 'altar') return [`Onu ${ad} için taş halkaya bırak`, 'Öteki dünyada belirecek.']; }
    const t = pick(L, st.o, me); return [t ? (t.d === me ? cap(THING[t.o.t][1]) : `${ad} için ${THING[t.o.t][0]}`) + '!' : 'Mekanizmayı çalıştır!', ACT[o.t] || 'Yanına git ve düğmeye dokun.']; }
  const f = L.objs[flat(L, st)]; if (f) { if (f.t === 'goal') return ['Geçide yürü', `${ad} ile orada buluşacaksınız.`]; if (f.t === 'sync') return ['Mühre bas', `${da(ad)} gelince birlikte dokunun.`]; if (f.t === 'plate' || f.t === 'spot') { const t = pick(L, f.ch, me); return [t ? (t.d === me ? cap(THING[t.o.t][1]) : `${ad} için ${THING[t.o.t][0]}`) + '!' : 'Plakaya bas!', ACT[f.t]]; } }
  return ['Yol açık, ilerle', 'Işıklı noktaya yürü.'];
}
const flat = (L, st) => st.k === 'move' ? L.dims[st.d].ch[st.to] : null, cap = s => s[0].toLocaleUpperCase('tr-TR') + s.slice(1);
/** Eylem düğmesinin altındaki sözcük ve simge */
export const VERB = { flip: ['Çek', 'mouse-pointer-click'], unflip: ['Geri çek', 'undo-2'], turn: ['Çevir', 'rotate-ccw'], take: ['Al', 'hand'], put: ['Bırak', 'arrow-down'], open: ['Aç', 'key-round'], echo: ['Yankı', 'audio-lines'], unecho: ['Çağır', 'undo-2'], sync: ['Bas', 'heart-handshake'] };
/** Yeni mekaniğin ilk göründüğü bölümde bir kez anlatılan kısa ders */
export const LESSON = {
  1: ['Sol başparmağınla yürü', 'Kollar öteki dünyanın köprüsünü açar.'], 2: ['Plakaya basınca partnerinin yolu açılır', 'Üstünden inersen kapanır.'], 3: ['Taş kapıları partnerin açar', 'Senin kolun da onunkini.'], 4: ['Anahtarı al, kilitli kapıya götür', 'Tek elinde tek eşya taşıyabilirsin.'], 5: ['Bir kol iki köprüyü yönetebilir', 'Biri açılırken diğeri kapanır.'], 6: ['Mühürler ikinizi birden ister', 'Bir saniye içinde birlikte basın.'],
  9: ['Kristali yuvasına yerleştir', 'Yuva dolunca köprü uyanır.'], 10: ['Taş halka eşyayı taşır', 'Bıraktığın kristal öteki dünyada belirir.'], 11: ['Yüzen taşlar seni taşır', 'Boşluğun üstünde yanaşmasını bekle.'], 12: ['Asansör seni yukarı taşır', 'Partnerin plakada kalmalı.'],
  17: ['Gölgen öteki dünyada katılaşır', 'Işık noktasında dur, ona köprü ol.'], 18: ['Çark güneşi döndürür', 'Gölge nereye düşerse yol oradadır.'], 19: ['Çatlak taşlar bir an dayanır', 'Durmadan geç; birazdan yeniden belirirler.'], 20: ['Kum saati işliyor', 'Kol kısa süre açık kalır.'],
  25: ['Aynayı çevir, ışığı yakala', 'Işık alıcıya değince köprü açılır.'], 26: ['Prizma ışığı öteki dünyaya geçirir', 'Yolu birlikte çizin.'], 27: ['Çark, partnerinin adasını döndürür', 'Üstündeyken bile dönebilir.'], 30: ['Kristal kendi rengindeki yuvaya girer', 'Camgöbeği ve pembe karışmaz.'],
  33: ['Yankı, bıraktığın yerde durur', 'Aynı anda iki yerde olabilirsin.'],
};
export const NEARLOSS = ['Enerjiniz azalıyor', 'Partnerin yoldayken yerini koru; yıldız parçaları enerji verir.'];
export const BOTSAY = { sync: ['Hazırım, birlikte basalım!', 'Üç deyince… hadi!'], done: ['Köprü açıldı, geçiyorum!', 'Teşekkürler, geliyorum!'], open: ['Yolun açık!', 'Bak, senin için açtım.'], fall: ['Ay, düştüm!', 'Bir daha deniyorum.'], goal: ['Geçitteyim, seni bekliyorum.', 'Buradayım, gel hadi!'], start: ['Yanındayım, başlayalım.', 'Ben hazırım.'] };
