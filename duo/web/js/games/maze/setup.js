// Bölüm + tohum → harita, kelime, süreler ve öğretici metinler. İki telefonda birebir aynı sonucu verir.
import { rng, ek } from '../../core/util.js';
import { MAPS } from './data.js';
import { info, chapters } from './levels.js';
import { pool, splitWord, ALPHABET } from './words.js';

const flat = chapters.flatMap(c => c.levels), mechs = lv => { const [, , m, , x = {}] = lv.r, o = Object.keys(m).filter(k => m[k]); if (x.lg) o.push('lg'); for (const k of ['dec', 'hid', 'mir', 'fog', 'gh']) if (x[k]) o.push(k); return o; };
export function setup(level, seed) {
  const n = Math.max(1, Math.min(flat.length, level | 0 || 1)), inf = info(n), ex = inf.lv.r[4] || {}, maps = MAPS[n - 1], r = rng(`kelime:${n}:${seed}`), L = maps[r.int(0, maps.length - 1)], strict = !!ex.hid || !!ex.mir, W = r.pick(pool(L.pat, L.f, strict)), e = n === 1 && L.pat === '3-2' ? pool('3-2', 'A').find(w => w.w === 'SEVGİ') : W;
  const chars = splitWord(e, L.f), k = { A: 0, B: 0 }; for (const c of chars) c.k = k[c.r]++; const word = { w: e.w, syl: e.syl, clue: e.clue, L: chars, A: chars.filter(c => c.r === 'A').map(c => c.ch), B: chars.filter(c => c.r === 'B').map(c => c.ch), hidden: !!ex.hid, mirror: !!ex.mir, dec: { A: [], B: [] }, holder: n % 2 ? 'A' : 'B' };
  if (L.d) { const bag = r.shuffle(ALPHABET.filter(c => !word.w.includes(c) && !'ĞJ'.includes(c))); for (const q of ['A', 'B']) word.dec[q] = L.d[q].map(() => bag.pop()); }
  const mv = L.mv, base = Math.round((38 + mv * 1.15 + (ex.hid ? 30 : 0) + (ex.mir ? 25 : 0) + (ex.fog ? 25 : 0) + (ex.dec ? 10 : 0) + (ex.gh || 0) * 8 + (inf.lv.r[2].br || 0) * 5) / 5) * 5, t3 = Math.round(base * (n < 4 ? 1 : .78) / 5) * 5, t2 = Math.round(base * 1.5 / 5) * 5, limit = Math.max(150, Math.round(base * (n <= 20 ? 3 : n <= 40 ? 2.6 : n <= 60 ? 2.2 : 1.9) / 10) * 10); // 3 yıldız: iki kişinin konuşarak ama oyalanmadan oynadığı süre
 
  const seenBefore = new Set(flat.slice(0, n - 1).flatMap(mechs)), fresh = mechs(inf.lv).filter(m => !seenBefore.has(m)); return { n, info: inf, L, word, t3, t2, limit, fog: ex.fog || null, fresh: fresh.length ? fresh : [], mechs: mechs(inf.lv) };
}
/** Yeni mekaniğin iki satırlık anlatımı. me/you: roller, ad: {A,B} */
export function lesson(m, { me, you, ad, word }) {
  const Y = [you, ad[you]]; return {
    col: [[['A', 'Camgöbeği'], ' perdeden yalnız ', ['A', ad.A], ' geçer,'], [['B', 'pembe'], ' perdeden yalnız ', ['B', ad.B], '.']], pl: [['Plakada durdukça aynı işaretli kapı açık kalır.'], [Y, ' geçene kadar bekle!']], syl: [['Hece kapısı, üstündeki hece'], ['tamamlanınca kendiliğinden açılır.']], lv: [['Kolun yanına git ve çek:'], ['aynı işaretli kapı açılır ya da kapanır.']], dbl: [['Bu kol bir kapıyı açarken'], ['diğerini kapatır. Sırayı konuşun!']], por: [['Kemere gir, aynı renkli eşinden çık.']], one: [['Oklar tek yönü gösterir.'], ['Dönüş için başka bir yol bul.']], br: [['Işık köprüsü belli aralıklarla yanar.'], ['Yanıp sönerken acele etme!']], sl: [['Kayan taşa doğru yürü:'], ['okları yönünde bir adım kayar.']], rot: [['Kol çekilince oda çeyrek tur döner,'], ['geçitler yer değiştirir.']], lg: [['Kum saati: plakadan ayrılınca'], ['kapı 5 saniye daha açık kalır.']],
    dec: [['Kelimede olmayan harfler sahtedir!'], ['Her biri 5 saniye götürür.']], hid: me === word.holder ? [[['G', '“' + word.clue + '”']], ['Bu ipucu yalnız sende. ', Y, ' ile çözün!']] : [['Bu kez kelime gizli! İpucu'], [[you, ek(ad[you], 'in')], ' ekranında: sor, tahmin et!']], mir: [['Harflerini sen göremezsin, ', Y, ' görür.'], ['Birbirinize ipucu bırakın!']], fog: null, gh: [['Hayalete değme! ', Y, ' için “Işık tut”'], ['düğmesine bas, hayalet donsun.']] }[m];
}
