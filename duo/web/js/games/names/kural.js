// İsim Şehir kuralları: harfler, el sürprizleri, denetim, puan. DOM ve ağ bilmez, Node'da sınanır.
import { rng } from '../../core/util.js';
import { sozluk, letters, upper, baslik } from '../../shared/sozluk.js';
import { kategoriler, KAT } from './kat.js';

export const karsi = r => r === 'A' ? 'B' : 'A';
export const HIZ = { rahat: 20, normal: 14, hizli: 9 };
export const DUR = 10, SERTIFIKA = 10, BOY = 5, KALP = 15, KOZ = 60;
/** Sürelerin hepsi saniye. mak: harf makinesi; ac: açılış */
export const T = { kolBekle: 9, durBekle: 7, donus: 1.9, gorevSon: .85, bak: 5.2, vetoDonus: 1.7, secBekle: 9, giris: 2.4, teslimPay: 3.5, tahmin: 11, ilk: .6, ikinci: 1.45, karar: 2.35, oy: 16, damga: 2.1, bosDamga: 1.5, ara: 14, son: 5.2 };

/* ---------- El sürprizleri ---------- */
export const GOREV = {
  klasik: { ad: 'Klasik', d: 'Süsü yok, kalem konuşur', ic: 'pencil' },
  uzun: { ad: 'En az 4 harf', d: 'Daha kısa cevaplar sayılmaz', ic: 'ruler' },
  ters: { ad: 'Ters sıra', d: 'Son sütundan başa doğru yazılır', ic: 'arrow-up' },
  cift: { ad: 'Çift puan', d: '{sutun} sütunu {kac} kat puan', ic: 'gem' },
  joker: { ad: 'Joker', d: 'Bir cevabın istediğin harfle başlar', ic: 'star' },
  simsek: { ad: 'Şimşek', d: 'Süre neredeyse yarıya indi', ic: 'zap' },
  boy: { ad: 'Boy ölçüsü', d: 'Sütunda uzun cevap veren +5', ic: 'yatay' },
  yasak: { ad: 'Yasak harf', d: 'İçinde {yasak} geçen cevap sayılmaz', ic: 'ban' },
  zincir: { ad: 'Zincir', d: 'Önceki cevabın son harfiyle başla', ic: 'link' },
};
export const GOREVLER = Object.keys(GOREV);

export function ayarla(p = {}) { const kat = kategoriler(p); return { kat, tur: p.tur === 5 ? 5 : 3, hiz: HIZ[p.hiz] ? p.hiz : 'normal', surpriz: p.surpriz !== 'kapali', dolu: p.surpriz === 'dolu' }; }
/** Maçın harfleri: el başına üç aday (asıl + iki veto). Zor harfler seyrek. */
export function plan(tohum, a) {
  const z = rng(tohum + '/harf'), N = a.kat.includes('ulke') || a.kat.includes('unlu') ? 3 : 4; let h = sozluk.harfler(a.kat, N); if (h.length < a.tur * 3) h = sozluk.harfler(a.kat, 2);
  const kolay = new Set('ABDEKMSTPHGÇFYC'), bol = z.shuffle(h.filter(x => kolay.has(x))), zor = z.shuffle(h.filter(x => !kolay.has(x))), l = []; while (l.length < a.tur * 3 && bol.length + zor.length) { const q = z.chance(.76) ? bol : zor; l.push((q.length ? q : bol.length ? bol : zor).pop()); }
  const el = Array.from({ length: a.tur }, (_, i) => [0, 1, 2].map(k => l[(i + k * a.tur) % l.length]));
  const g = z.shuffle(['uzun', 'ters', 'joker', 'simsek', 'boy', 'yasak', 'zincir']), gorev = []; for (let i = 0; i < a.tur; i++) gorev.push(!a.surpriz || !i && !a.dolu ? 'klasik' : i === a.tur - 1 ? 'cift' : g[i]);
  const yasak = Array.from({ length: a.tur }, (_, i) => gorev[i] === 'yasak' ? yasakSec(z, a.kat, el[i]) : null); gorev.forEach((x, i) => { if (x === 'yasak' && !yasak[i]) gorev[i] = 'boy'; });
  const cift = Array.from({ length: a.tur }, () => z.int(0, a.kat.length - 1)); return { harf: el, gorev, cift, yasak };
}
/** Yasak ünlü: elin üç aday harfinde de her sütuna en az iki cevap bırakmalı; harfin kendisi olamaz */
function yasakSec(z, kat, harfler) {
  const yeter = y => harfler.every(h => h !== y && kat.every(k => { const l = []; let n = 0; for (let i = 0; i < 14 && n < 2; i++) { const c = sozluk.ornek(k, h, { rng: z, zorluk: 'orta', haric: l }); if (!c) break; l.push(c); if (!letters(c).includes(y)) n++; } return n > 1; }));
  return z.shuffle(['A', 'E', 'İ', 'R', 'L']).find(yeter) || null;
}
export const sure = (a, g) => Math.round(HIZ[a.hiz] * a.kat.length * (g === 'simsek' ? .58 : g === 'zincir' ? 1.2 : 1));

/* ---------- Denetim ---------- */
const uz = (a, b) => { const o = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let k = o[0]; o[0] = i; for (let j = 1; j <= b.length; j++) { const v = Math.min(o[j] + 1, o[j - 1] + 1, k + (a[i - 1] === b[j - 1] ? 0 : 1)); k = o[j]; o[j] = v; } } return o[b.length]; };
const kat_ = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f ]/g, '').replace(/ı/g, 'i');
export const harfSay = s => letters(s || '').length;
/** soru eki: son ünlüye göre mı/mi/mu/mü */
const mi = s => { const u = [...s.toLocaleLowerCase('tr')].filter(c => 'aıoueiöü'.includes(c)).pop() || 'i'; return 'aı'.includes(u) ? 'mı' : 'ou'.includes(u) ? 'mu' : 'öü'.includes(u) ? 'mü' : 'mi'; };
/** Ortak listede olmayan ama herkesin yazdığı cevaplar (tatil yerleri, kısa ülke adları, yeni isimler) */
const EK = { sehir: 'side göreme göcek ağva alaçatı assos kalkan cunda olimpos kapadokya ölüdeniz sığacık çıralı', ulke: 'kore', isim: 'alya aden arya lavin', yemek: 'nachos oralet', meslek: 'influencer' }, EKK = Object.fromEntries(Object.entries(EK).map(([k, l]) => [k, new Map(l.split(' ').map(w => [kat_(w), w]))])); // noktasız yazım da aynı yer: “goreme” Görele olmasın
const CIFT = { S: 'Ş', Ş: 'S', C: 'Ç', Ç: 'C', O: 'Ö', Ö: 'O', U: 'Ü', Ü: 'U', G: 'Ğ', I: 'İ', İ: 'I' }, NOKTALI = 'ŞÇÖÜĞ';
/** Yazarken ilk harf denetimi: null uygun; değilse yanlış harf. Noktasız yazılan S, C, O, U sözlükten anlaşılır (“sahin” Ş ile başlar) */
export function ilkHarf(kat, x, H) {
  const l = letters(x)[0]; if (!l) return null; const L = upper(l); if (L === H || !L) return checkle(kat, x, H, L) ? null : CIFT[H]; if (CIFT[L] !== H) return L; if (NOKTALI.includes(L)) return L; return checkle(kat, x, H, L) ? null : L;
}
const checkle = (kat, x, H, L) => !CIFT[L] || NOKTALI.includes(L) || harfSay(x) < 3 || sozluk.check(kat, x, H).neden !== 'harf';
/** Zincirde sıradaki cevabın harfi: bir önceki cevabın son harfi; boşsa elin harfi. Ğ ile söz başlamaz, G sayılır */
export const zincirHarf = (y, i, H) => { const l = i ? letters(y[i - 1] || '') : []; if (l.length < 2) return H; const s = upper(l.at(-1)); return s === 'Ğ' ? 'G' : s; };
export const yasakVar = (x, y) => !!y && letters(x || '').some(c => upper(c) === y);
/** Söz, harfi harfine başka bir sütunun cevabı mı? */
const baskaSutun = (kat, x) => Object.keys(KAT).some(k => k !== kat && (c => c.ok && c.known && kat_(c.norm) === kat_(x))(sozluk.check(k, x)));
/** Tek cevap. d: 'bos' | 'harf' | 'kisa' | 'yasak' | 'ayip' | 'ok' | 'sor'; n: yazılışı düzgün hâli; a: eşitlik anahtarı; i: ipucu */
export function denetle(kat, metin, harf, { gorev, joker, kendi, yasak } = {}) {
  const x = String(metin || '').replace(/\s+/g, ' ').trim().slice(0, 32); if (!x) return { x: '', d: 'bos', n: '', a: '' };
  const H = joker ? undefined : harf, c = sozluk.check(kat, x, H), y = { x, n: /^[A-ZÇĞİÖŞÜ]{2,4}$/.test(x) && c.norm?.length === x.length || /^(abd|bae|kktc)$/i.test(x) ? x.toLocaleUpperCase('tr') : c.norm || x, a: c.ayni }; if (c.neden === 'bos') return { ...y, d: 'bos' };
  if (x.split(' ').some(t => { try { return sozluk.info(t)?.neden === 'ayip'; } catch { return false; } })) return { ...y, d: 'ayip', n: x };
  if (c.neden === 'harf') return { ...y, d: 'harf' };
  if (gorev === 'uzun' && harfSay(x) < 4) return { ...y, d: 'kisa' };
  if (yasak && yasakVar(x, yasak)) return { ...y, d: 'yasak' };
  const ek = (!c.known || c.duzeltildi) && EKK[kat]?.get(kat_(x)); if (ek) return { x, n: baslik(ek), a: kat_(x), d: 'ok' };
  if (kendi?.[c.ayni]) return { ...y, d: 'ok', b: 1 };
  if (c.ok && c.known) { // uzun metinlerde iki harflik düzeltme başka bir söze kayabilir, tek harf de başka sütunun cevabını buraya taşır (hayvana “Paris” → Pars): o zaman partnere sor
    if (c.duzeltildi && !/l[ae]r$/.test(kat_(x)) && kat_(x) !== kat_(c.norm) && (uz(kat_(x), kat_(c.norm)) > 1 || baskaSutun(kat, x))) return { x, n: x.split(' ').map(w => w[0].toLocaleUpperCase('tr') + w.slice(1)).join(' '), a: kat_(x), d: 'sor', i: `Yoksa ${c.norm} ${mi(c.norm)}?` }; return { ...y, d: 'ok' }; }
  return { ...y, d: 'sor', i: c.oneri ? `Yoksa ${c.oneri} ${mi(c.oneri)}?` : c.olasi ? 'Kulağa mantıklı geliyor' : kat === 'unlu' ? 'Listemizde yalnız tarihe geçenler var' : 'Sözlükte bulunamadı' };
}
/** Bir elin iki tarafını birden denetle → {A:[…], B:[…]}. kendi(kat) → çiftin sözlüğü */
export function denetleEl(a, harf, gorev, tes, kendi, yasak) {
  const o = {}; for (const r of 'AB') o[r] = a.kat.map((k, i) => denetle(k, tes[r]?.y?.[i], gorev === 'zincir' ? zincirHarf(tes[r]?.y || [], i, harf) : harf, { yasak: gorev === 'yasak' ? yasak : null, gorev, joker: gorev === 'joker' && tes[r]?.j === i, kendi: kendi?.(k) }));
  a.kat.forEach((k, i) => { const A = o.A[i], B = o.B[i]; if (A.a && A.a === B.a && A.d === 'sor' && B.d === 'sor') { A.d = B.d = 'ok'; A.b = B.b = 2; } else if (A.a && A.a === B.a && (A.d === 'ok' || B.d === 'ok') && [A.d, B.d].includes('sor')) A.d = B.d = 'ok'; });
  return o;
}

/* ---------- Puan ---------- */
/** ok: {A:bool,B:bool}; hücreler c: {A,B}; kalp: bu sütuna “aynı şeyi yazdık” diyenler → {A,B,tur:'tek'|'fark'|'ayni'|'yok', u:'A'|'B'|null, kl:'A'|'B'|'AB'|''} */
export function puanla(c, ok, { cift, boy, kalp } = {}) {
  const k = Number(cift) || 1, o = { A: 0, B: 0, tur: 'yok', u: null, kl: '' };
  if (ok.A && ok.B) { const es = c.A.a === c.B.a; o.tur = es ? 'ayni' : 'fark'; o.A = o.B = (es ? 5 : 10) * k; if (boy && !es) { const d = harfSay(c.A.x) - harfSay(c.B.x); if (d) { o.u = d > 0 ? 'A' : 'B'; o[o.u] += BOY; } } }
  else if (ok.A || ok.B) { o.tur = 'tek'; o[ok.A ? 'A' : 'B'] = 20 * k; }
  if (o.tur === 'ayni' && kalp) for (const r of 'AB') if (kalp[r]) { o[r] += KALP; o.kl += r; } return o;
}
/** Dur! diyenin bütün cevapları sayıldıysa ek puan. p: sütun puanları, d: ilk duran */
export const tertemiz = (p, d) => d && p.length && p.every(x => x && x[d] > 0) ? d : null;
export const KATAD = id => KAT[id]?.ad || id;
