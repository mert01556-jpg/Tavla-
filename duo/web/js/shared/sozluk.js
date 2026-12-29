// Ortak Türkçe sözlük: Kelime Kapışması, İsim Şehir, Çarkıfelek, Çiz Bakalım. Belge: duo/docs/SOZLUK.md
// Kelimeler: Zemberek/Zeyrek sözlüğünden üretilmiş çekimli biçimler, sıkıştırılmış harf ağı (DAWG). Tümü yerel ve çevrimdışı.
const TABAN = new URL('../../assets/shared/sozluk/', import.meta.url);
export const ALFABE = 'abcçdefgğhıijklmnoöprsştuüvyz';
const SIRA = Object.fromEntries([...ALFABE].map((c, i) => [c, i]));
const SAPKA = { â: 'a', î: 'i', û: 'u', Â: 'A', Î: 'İ', Û: 'U' };
const sapkasiz = s => String(s ?? '').normalize('NFC').replace(/[âîûÂÎÛ]/g, c => SAPKA[c]);

/** Türkçe büyük/küçük harf: i→İ, ı→I (telefonun dilinden bağımsız) */
export const upper = s => String(s ?? '').replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
export const lower = s => String(s ?? '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
/** Taş/kutu dizisi: yalnızca 29 harf, büyük, şapkasız. letters('Kâğıt') → ['K','A','Ğ','I','T'] */
export const letters = s => [...upper(sapkasiz(s))].filter(c => SIRA[lower(c)] !== undefined);
const KISALTMA = new Set(['abd', 'kktc', 'bae', 'tv', 'dvd', 'cd', 'dj', 'led', 'usb']);
/** 'taş sansarı' → 'Taş Sansarı', 'abd' → 'ABD' */
export const baslik = s => String(s ?? '').replace(/(^|\s)(\S)(\S*)/g, (_, a, b, c) => a + (KISALTMA.has(lower(b + c)) ? upper(b + c) : upper(b) + c));
const sade = s => lower(sapkasiz(s)).trim();
const duz = s => sade(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zı0-9]/g, '').replace(/ı/g, 'i');
const ilk = s => sade(s)[0] || '';

async function oku(ad, tur) {
  const u = new URL(ad, TABAN);
  if (u.protocol === 'file:' && typeof process !== 'undefined' && process.versions?.node) { // birim testleri
    const b = await (await import('node:fs/promises')).readFile(u); return tur === 'json' ? JSON.parse(b.toString('utf8')) : new Uint8Array(b);
  }
  const r = await fetch(u); if (!r.ok) throw new Error('Sözlük dosyası açılamadı: ' + ad);
  return tur === 'json' ? r.json() : new Uint8Array(await r.arrayBuffer());
}
const kez = {}; // her dosya bir kez yüklenir; hata olursa sonraki çağrı yeniden dener
const birKez = (k, f) => kez[k] ||= f().catch(e => { delete kez[k]; throw e; });

/* ───────────── Harf ağı ───────────── */
let W = null; // { bas, harf, bayrak, hedef, say, kok, yay }
function cozAg(b) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), nd = dv.getUint32(4, true), nm = dv.getUint32(8, true), n = dv.getUint32(12, true);
  if (String.fromCharCode(b[0], b[1], b[2], b[3]) !== 'SZL1') throw new Error('Sözlük dosyası bozuk');
  const bas = new Uint32Array(n + 1), say = new Uint32Array(n), harf = [], bayrak = [], hedef = [];
  let p = 16; const son = 12 + nd;
  for (let i = 0; i < n; i++) {
    bas[i] = harf.length; let c, s = 0;
    do {
      c = b[p++]; let d = 0, k = 0, x; do { x = b[p++]; d |= (x & 127) << k; k += 7; } while (x & 128);
      const t = d ? i - d : -1; harf.push(c & 31); bayrak.push(c >> 6); hedef.push(t); s += (c >> 7) + (t < 0 ? 0 : say[t]);
    } while (!(c & 32));
    say[i] = s;
  }
  bas[n] = harf.length;
  if (p !== son) throw new Error('Sözlük dosyası eksik');
  return { bas, say, harf: Uint8Array.from(harf), bayrak: Uint8Array.from(bayrak), hedef: Int32Array.from(hedef), kok: n - 1, yay: b.subarray(son), madde: nm };
}
const gerek = () => { if (!W) throw new Error('Önce await sozluk.load() çağır'); };
/** 0 yok, 1 çekimli biçim, 3 sözlük maddesi; sıra = maddenin sıra numarası */
function yuru(w) {
  let n = W.kok, sira = 0, f = 0;
  for (let i = 0; i < w.length; i++) {
    if (n < 0) return { f: 0, sira };
    const h = SIRA[w[i]]; if (h === undefined) return { f: 0, sira };
    let e = W.bas[n]; const s = W.bas[n + 1];
    for (; e < s && W.harf[e] !== h; e++) { sira += (W.bayrak[e] >> 1) + (W.hedef[e] < 0 ? 0 : W.say[W.hedef[e]]); }
    if (e === s) return { f: 0, sira };
    f = W.bayrak[e]; if (i < w.length - 1) sira += f >> 1; n = W.hedef[e];
  }
  return { f, sira };
}
const maddeMi = w => yuru(w).f === 3;
const yaygin = w => { const r = yuru(w); return r.f === 3 ? (W.yay[r.sira >> 1] >> (r.sira & 1) * 4 & 15) / 15 : 0; };

// Kaba, aşağılayıcı sözler: listede zaten yok; oyuncuya kibarca söyleyebilmek için ayrıca tanınır.
const AYIP = new Set('am amcık göt götveren götlek bok boktan sik sikik sikiş sikmek siktir sıçmak yarak yarrak taşak çük dalyarak deyyus ibne kaltak kavat gavat kerhane orospu pezevenk puşt sürtük şıllık yavşak dürzü kahpe fahişe kancık piç gavur zenci abaza çingene'.split(' '));
// Geçerli ama botun ağzına yakışmayan sözler: anagram/ornek önermez, oyuncu yazarsa kabul edilir.
const AGIR = /^(tecavüz|intihar|terör|kokain|eroin|esrar(cı|keş)?$|fuhuş|pornogra|seks(?!en)|erotik|ceset|cesed|kanser|tümör|cinayet|cellat|idam(?!e)|işkence|katil|homoseks|travesti|transseks|lezbiyen|spastik|moron|özürlü|sakat|kambura?$|geber|leş$|döl|sperm|testis|anüs|makat|osur|dışkı|sidik|irin|kusmuk|yosma|azgın|sapık|sevişmek$|striptiz|konsomatris|pavyon|şehvet|kıro(?!m)|maganda|gerzek|salak$|aptal|dangalak|hödük|kıç$|meme$|memecik|işemek$|cenabet|namussuz|şerefsiz|pislik$|kaka$|fahiş|genelev|randevuevi|metres$|cariye|kondom|prezervatif|çocuksuz|kısır$|yetim|öksüz|ölü$|ölüm|mezar|tabut|kefen)/;

const AGIR_ON = new RegExp(AGIR.source.replace(/(m[ae]k)?\$/g, '').replace('pislik', 'pisli').replace('salak', 'sala')); // ucuz ön eleme: kök aramayı yalnız şüphelide yap
const KALIN = 'aıou', UNLU = 'aeıioöuü', SERT = { b: 'p', c: 'ç', d: 't', ğ: 'k', g: 'k' };
const HAL = '(y?A|n?A|y?I|n?I|n?DA|n?DAn|n?In|y?lA)?', IYE = '(Im|m|In|n|sI|I|ImIz|mIz|InIz|nIz)?', EKF = '(y?DI(m|n|k|nIz|lAr)?|y?mIş(Im|sIn|Iz|lAr)?|y?sA(m|n|k|nIz|lAr)?|DIr|y?kAn|y?Im|sIn|y?Iz|sInIz|lAr)?';
const AD_EK = new RegExp(`^(lAr)?${IYE}${HAL}((n?DA)?kI(lAr)?)?${EKF}$`);
const KIP = '(DI|mIş|Iyor|yor|[AI]?r|z|y?AcAk|y?AcAğ|sA|mAlI)', SIFAT = `(y?An|DIk|DIğ|y?AcAk|y?AcAğ|mA|y?Iş)(lAr)?${IYE}${HAL}`, ZARF = '(y?Ip|y?ArAk|y?IncA|DIkçA|mADAn|DAn|y?AlI|mAksIzIn|mAk(DA|DAn)?)';
const FI_EK = new RegExp(`^(y?AmA|mA|m|y?AmI|y?AbIl|y?Am)?(${KIP}(m|n|k|nIz)?${EKF}|${SIFAT}|${ZARF}|sIn(lAr)?|y?In(Iz)?|y?AyIm|y?AlIm|y?A(sIn|lAr|sInIz)?)?$`);
const EKFIIL = /(^|[AI]|Iz|[mnr])(y?DI|y?mIş|y?sA|DIr|y?kAn)(m|n|k|nIz|lAr|Im|sIn|Iz)?$|(sIn|sInIz)$|(^|[^mn])y?Iz$/; // güzelse, kuleyiz: geçerli ama bot pek kullanmaz
const arke = s => s.replace(/[ae]/g, 'A').replace(/[ıiuü]/g, 'I').replace(/[dt]/g, 'D');
const kokBel = new Map();
const ZAMIR = { bana: 'ben', sana: 'sen', bene: 'ben' };
function kokBul(w) {
  if (maddeMi(w)) return w; if (ZAMIR[w]) return ZAMIR[w];
  let r = kokBel.get(w); if (r !== undefined) return r; r = null; let en = -1;
  const dene = (k, sert, g) => { if (k.length > 1 && maddeMi(k)) { const p = g + yaygin(k) * 2.2; if (p > en) { en = p; r = k; } } };
  for (let p = w.length; p >= 1; p--) {
    const g = w.slice(0, p), s = g[p - 1], ek = arke(w.slice(p)), ad = AD_EK.test(ek), fi = FI_EK.test(ek), uz = p * .5;
    if (ad) {
      dene(g, 0, uz + .4); if (SERT[s]) dene(g.slice(0, -1) + SERT[s], 1, uz - (s === 'd' ? .6 : -.3));
      if (/^[AIn]/.test(ek)) { if (s === g[p - 2]) dene(g.slice(0, -1), 1, uz - .4); if (p > 2 && !UNLU.includes(s) && !UNLU.includes(g[p - 2])) { for (const v of 'ıiuü') dene(g.slice(0, -1) + v + (s === 'b' ? 'p' : s === 'd' ? 't' : s), 1, uz + .2); } }
    }
    if (fi) {
      const m = ([...g].filter(c => UNLU.includes(c)).pop() || 'e'), mk = KALIN.includes(m) ? 'mak' : 'mek';
      dene(g + mk, 0, uz + .5); if (s === 'd') dene(g.slice(0, -1) + 't' + mk, 1, uz + .3);
      if ('ıiuü'.includes(s) && ek.startsWith('yor')) for (const v of 'ae') dene(g.slice(0, -1) + v + (v === 'a' ? 'mak' : 'mek'), 1, uz + .4);
      if (g === 'di' || g === 'yi') dene(g[0] + 'emek', 1, uz + .5);
    }
  }
  if (kokBel.size > 20000) kokBel.clear();
  kokBel.set(w, r); return r;
}

const uygunMu = (w, f, o) => (!o.temel || f === 3) && (o.agir || !AGIR_ON.test(w) || !AGIR.test(kokBul(w) || w)) && (!o.common || sozluk.common(w) >= o.common);

/* ───────────── İsim Şehir ───────────── */
const KATEGORI = [['isim', 'İsim'], ['sehir', 'Şehir'], ['hayvan', 'Hayvan'], ['bitki', 'Bitki'], ['esya', 'Eşya'], ['ulke', 'Ülke'], ['yemek', 'Yemek'], ['meslek', 'Meslek'], ['unlu', 'Ünlü'], ['film', 'Film / Dizi']];
let K = null;
function kurKat(ham) {
  K = {};
  for (const [id] of KATEGORI) {
    const g = [], ix = new Map(), ilkH = new Map();
    for (const l of ham[id].split('\n')) {
      let s = l.slice(1), cins, bilgi; if (id === 'isim') { cins = s[0]; s = s.slice(1); } if (id === 'sehir') [s, bilgi] = s.split('|');
      const ad = s.split('='), e = { r: +l[0], ad, cins, bilgi, n: g.length }; g.push(e);
      for (const a of ad) {
        const k = duz(a); let q = ix.get(k); if (!q) ix.set(k, q = []); q.push([e, a]);
        let t = ilkH.get(k[0]); if (!t) ilkH.set(k[0], t = []); t.push([k, e, a]);
      }
    }
    K[id] = { g, ix, ilkH };
  }
}
/** Damerau–Levenshtein, sınırı aşınca erken biter */
function fark(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9;
  let o2 = [], o = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const s = [i]; let en = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(o[j] + 1, s[j - 1] + 1, o[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, o2[j - 2] + 1);
      s[j] = v; if (v < en) en = v;
    }
    if (en > max) return 9; o2 = o; o = s;
  }
  return o[b.length];
}
/** Yazım kayması mı, yoksa başka bir ad mı? Öbekte her kelime kendi payıyla sınırlıdır ve değişen kelime kendi başına gerçek bir kelimeyse düzeltilmez: “kova çiçeği” kına çiçeği değildir. */
function kayma(s, a, d) {
  const x = s.split(' '), y = sade(a).split(' '); if (x.length === 1 && y.length === 1) return true; if (x.length !== y.length) return d < 2;
  return x.every((w, i) => { const f = fark(duz(w), duz(y[i]), 2); return !f || f <= (w.length >= 10 ? 2 : 1) && !(W && yuru(w).f > 0); });
}
const KUYRUK = {
  hayvan: /(kuşu|balığı|böceği|kedisi|köpeği|maymunu|yılanı|faresi|ayısı|tilkisi|ördeği|kartalı|baykuşu|kelebeği|keçisi|koyunu|geyiği|kaplumbağası|timsahı|karıncası|arısı|sineği|örümceği|güvercini|papağanı|sincabı|tavuğu|horozu|ineği|kertenkelesi|kurbağası|tavşanı|balinası|köpek balığı|atı|kurdu)$/,
  bitki: /(ağacı|çiçeği|otu|gülü|üzümü|biberi|mantarı|menekşesi|lalesi|fasulyesi|kabağı|elması|armudu|eriği|dikeni|çamı|meşesi|sarmaşığı|yosunu|kaktüsü|zambağı|orkidesi|sümbülü|nanesi|kekiği|marulu|domatesi|patlıcanı|çileği|kirazı|mersini)$/,
  yemek: /(çorbası|kebabı|kebap|köftesi|köfte|salatası|salata|böreği|börek|tatlısı|dolması|dolma|sarması|sarma|pilavı|pilav|ekmeği|ekmek|kek|keki|pasta|pastası|reçeli|yemeği|kavurması|kavurma|güveci|güveç|tava|ızgara|pide|pizza|makarna|makarnası|mantısı|turşusu|helvası|çöreği|çörek|kurabiyesi|kurabiye|dondurması|sosu|püresi|peyniri|omlet|haşlama|sote|tost|tostu|sandviç|dürüm|pilaki|ezmesi|ezme|lokumu|şekeri|poğaça|muhallebisi|kızartması|graten|yahnisi|gözleme)$/,
  meslek: /([cç][ıiuü]|uzmanı|mühendisi|öğretmeni|ustası|doktoru|teknisyeni|görevlisi|memuru|operatörü|müdürü|sanatçısı|tasarımcısı|yazarı|şoförü|hocası|antrenörü|danışmanı|yöneticisi|işçisi|bakıcısı|pilotu|kaptanı|editörü|eğitmeni|satıcısı|tamircisi|cerrahı|polisi|muhabiri|çalışanı|elemanı|bilimci|log|ist)$/,
  esya: /(makinesi|makinası|takımı|masası|lambası|kutusu|çantası|kabı|tahtası|örtüsü|kalemi|bardağı|tabağı|dolabı|rafı|aleti|cihazı|seti|sepeti|kılıfı|havlusu|topu|kaşığı|bıçağı|fırçası|askısı|şişesi|perdesi|halısı|ayakkabısı|aynası|saati|sandalyesi|koltuğu|anahtarı|bandı|ipi|bezi|teli|kablosu|kremi|tepsisi|kapağı|torbası|yastığı|minderi|lik|lık|luk|lük)$/,
};

export const sozluk = {
  /** 'kelime' | 'isim' | verilmezse ikisi birden */
  async load(tur) {
    const is = [];
    if (!tur || tur === 'kelime' || tur === 'hepsi') is.push(birKez('kelime', async () => { W = cozAg(await oku('kelime.bin')); }));
    if (!tur || tur === 'isim' || tur === 'hepsi') is.push(birKez('isim', async () => { kurKat(await oku('isim.json', 'json')); }));
    if (tur === 'hepsi') is.push(this.cark(), this.cizim());
    await Promise.all(is); return this;
  },
  get hazir() { return !!W; },
  has(kelime, { temel = false } = {}) { gerek(); const w = sade(kelime); if (w.length < 2 || w.length > 15) return false; const f = yuru(w).f; return temel ? f === 3 : f > 0; },
  info(kelime) {
    gerek(); const w = sade(kelime), y = neden => ({ ok: false, temel: false, kok: null, neden });
    if (w.length < 2) return y('kisa'); if (w.length > 15) return y('uzun'); if ([...w].some(c => SIRA[c] === undefined)) return y('harf'); if (AYIP.has(w)) return y('ayip');
    const f = yuru(w).f; return f ? { ok: true, temel: f === 3, kok: kokBul(w), neden: null } : y('yok');
  },
  common(kelime) { gerek(); const w = sade(kelime), f = yuru(w).f; if (!f) return 0; if (f === 3) return yaygin(w); const k = kokBul(w); if (!k) return .05; return yaygin(k) * (!/m[ae]k$/.test(k) && EKFIIL.test(arke(w.slice(k.length))) ? .4 : .9); },

  /** Harflerden kelimeler. harfler: 'KTİAPE?' ya da dizi ('?' joker). pattern: '..a..' (tam uzunluk; '.' eldeki harfle dolar, harf tahtada duruyor). */
  anagram(harfler, { min = 2, max = 15, pattern = null, limit = 0, temel = false, common = 0, agir = false, sirala = 'uzun' } = {}) {
    gerek(); const el = new Int8Array(29); let joker = 0;
    for (const c of harfler) { if (c === '?' || c === '*') joker++; else { const h = SIRA[sade(c)]; if (h !== undefined) el[h]++; } }
    const kal = pattern ? [...sade(pattern)].map(c => c === '.' || c === '?' || c === '_' || c === ' ' ? -1 : SIRA[c]) : null;
    if (kal) min = max = kal.length;
    const o = { temel, common, agir }, bul = new Set(), yol = [];
    const gez = n => {
      const d = yol.length;
      for (let e = W.bas[n], s = W.bas[n + 1]; e < s; e++) {
        const h = W.harf[e], sabit = kal ? kal[d] : -1; let geri = 0;
        if (sabit >= 0) { if (h !== sabit) continue; } else if (el[h]) { el[h]--; geri = 1; } else if (joker) { joker--; geri = 2; } else continue;
        yol.push(ALFABE[h]); const f = W.bayrak[e];
        if (f && d + 1 >= min) bul.add(yol.join('') + (f === 3 ? '*' : ''));
        if (d + 1 < max && W.hedef[e] >= 0) gez(W.hedef[e]);
        yol.pop(); if (geri === 1) el[h]++; else if (geri === 2) joker++;
      }
    };
    gez(W.kok);
    let r = []; for (const x of bul) { const m = x.endsWith('*'), w = m ? x.slice(0, -1) : x; if (uygunMu(w, m ? 3 : 1, o)) r.push(w); }
    if (sirala === 'uzun') r.sort((a, b) => b.length - a.length || (a < b ? -1 : 1)); else if (sirala === 'yaygin') { const c = new Map(r.map(w => [w, this.common(w)])); r.sort((a, b) => c.get(b) - c.get(a) || b.length - a.length); }
    return limit ? r.slice(0, limit) : r;
  },

  /** Tahtanın tek satırı/sütunu için bütün yerleşimler (bot ve ipucu).
   *  satir: ['', '', 'k', …] boş ya da harf; izin?: hücre başına dikey uyum süzgeci (çapraz() çıktısı ya da null = serbest); capa?: en az birine değmek gereken hücreler (bool[]).
   *  Döner: [{ bas, kelime, yeni:[{ i, h, joker }] }] — kelimenin iki ucunda taş kalmaz, en az bir taş elden çıkar. */
  yerlestir(satir, harfler, { izin = null, capa = null, min = 2, temel = false, common = 0, agir = false, enCokYeni = 7 } = {}) {
    gerek(); const L = satir.length, S = satir.map(c => c ? SIRA[sade(c)] : -1), el = new Int8Array(29), sonuc = [], o = { temel, common, agir }; let joker = 0;
    for (const c of harfler) { if (c === '?' || c === '*') joker++; else { const h = SIRA[sade(c)]; if (h !== undefined) el[h]++; } }
    for (let bas = 0; bas < L - 1; bas++) {
      if (bas && S[bas - 1] >= 0) continue;
      const yol = [], yeni = [];
      const gez = (n, i, degdi) => {
        if (i >= L) return;
        for (let e = W.bas[n], s = W.bas[n + 1]; e < s; e++) {
          const h = W.harf[e]; let geri = 0;
          if (S[i] >= 0) { if (S[i] !== h) continue; } else {
            if (izin && izin[i] != null && !(izin[i] >>> h & 1)) continue;
            if (yeni.length >= enCokYeni) return;
            if (el[h]) { el[h]--; geri = 1; } else if (joker) { joker--; geri = 2; } else continue;
            yeni.push({ i, h: ALFABE[h], joker: geri === 2 });
          }
          yol.push(ALFABE[h]); const f = W.bayrak[e], dg = degdi || !capa || capa[i];
          if (f && dg && yeni.length && yol.length >= min && (i + 1 === L || S[i + 1] < 0)) { const w = yol.join(''); if (uygunMu(w, f, o)) sonuc.push({ bas, kelime: w, yeni: yeni.slice() }); }
          if (W.hedef[e] >= 0) gez(W.hedef[e], i + 1, dg);
          yol.pop(); if (geri) { yeni.pop(); if (geri === 1) el[h]++; else joker++; }
        }
      };
      gez(W.kok, bas, false);
    }
    return sonuc;
  },
  /** Bir hücrenin üstündeki ve altındaki harflerle hangi harfler kelime kurar? İkisi de boşsa null (serbest). Çıktı yerlestir({izin}) maskesidir. */
  capraz(once, sonra) {
    gerek(); once = sade(once); sonra = sade(sonra); if (!once && !sonra) return null; let m = 0;
    for (let h = 0; h < 29; h++) { const w = once + ALFABE[h] + sonra; if (w.length <= 15 && yuru(w).f) m |= 1 << h; }
    return m;
  },

  /* ── İsim Şehir ── */
  kategoriler: KATEGORI.map(([id, ad]) => ({ id, ad })),
  /** Cevabı denetle. ok: bu harf için kabul edilebilir; known: listemizde var; olasi: listede yok ama kalıba uyuyor (partnere sorulabilir). ayni: iki cevap aynı mı diye bunu karşılaştır. */
  check(kategori, metin, harf) {
    if (!K) throw new Error('Önce await sozluk.load() çağır'); const kt = K[kategori]; if (!kt) throw new Error('Kategori yok: ' + kategori);
    const s = sade(metin).replace(/[’'`´]/g, '').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/ +/g, ' ').trim(), k = duz(s), H = harf ? ilk(harf) : '';
    const son = (ok, known, norm, ek) => ({ ok, known, olasi: false, norm: baslik(norm), ayni: duz(norm), neden: null, oneri: null, ...ek });
    if (k.length < 2) return son(false, false, s, { neden: 'bos' });
    const harfTut = a => !H || a[0] === H, sec = q => q && (q.find(([, a]) => a === s && harfTut(a)) || q.filter(([, a]) => harfTut(a)).sort((x, y) => y[0].r - x[0].r)[0]);
    const tamam = ([e, a], duzeltildi) => son(true, true, a, { ayni: duz(e.ad[0]), duzeltildi: !!duzeltildi, cins: e.cins, bilgi: bilgiYaz(e.bilgi) });
    let q = kt.ix.get(k), m = sec(q); if (m) return tamam(m, m[1] !== s);
    if (q) return son(false, true, q[0][1], { neden: 'harf' });
    const cog = kategori !== 'isim' && kategori !== 'film' && kategori !== 'unlu' && /l[ae]r$/.test(k) && k.length > 5 ? k.slice(0, -3) : null; // kediler → kedi
    if (cog && (q = kt.ix.get(cog))) { m = sec(q); return m ? tamam(m, true) : son(false, true, q[0][1], { neden: 'harf' }); }
    const gercek = !!W && !s.includes(' ') && yuru(s).f > 0, max = k.length >= 10 ? 2 : k.length >= 5 ? 1 : 0; let yakin = null;
    if (max && !gercek) { // yazım kayması
      let en = max + 1, iyi = null, uzak = null; // uzak: harfçe yakın ama başka anlama gelebilir → yalnız öneri
      for (const c of new Set([k[0], duz(H) || k[0]])) for (const [kk, e, a] of kt.ilkH.get(c) || []) if (harfTut(a)) { const d = fark(k, kk, max); if (d > max || !(d < en || d === en && iyi && e.r > iyi[0].r)) continue; if (kayma(s, a, d)) { en = d; iyi = [e, a]; } else if (!uzak || d < uzak[1]) uzak = [a, d]; }
      if (iyi) { if (kategori === 'isim') return son(true, false, s, { olasi: true, oneri: baslik(iyi[1]) }); return tamam(iyi, true); }
      if (uzak) yakin = baslik(uzak[0]);
    }
    const h1 = s[0], uyar = H && h1 !== H && duz(h1) !== duz(H); if (uyar || H && h1 !== H && h1 !== duz(H)) return son(false, false, s, { neden: 'harf' });
    const kr = KUYRUK[kategori], tek = s.split(' '), bilinen = !W || tek.every(t => yuru(t).f > 0);
    const olasi = !!kr && s.length > 4 && bilinen && kr.test(s) && (tek.length > 1 || kategori === 'meslek' || kategori === 'esya' && maddeMi(s));
    return son(olasi, false, s, { olasi, neden: olasi ? null : 'bilinmiyor', oneri: yakin });
  },
  /** Bot cevabı ya da ipucu. zorluk 'kolay' | 'orta' | 'zor'; haric: kullanılmış cevaplar */
  ornek(kategori, harf, { rng = Math.random, zorluk = 'orta', haric = [] } = {}) {
    if (!K) throw new Error('Önce await sozluk.load() çağır'); const H = ilk(harf), yok = new Set(haric.map(duz)), a = K[kategori].g.filter(e => e.ad[0][0] === H && !yok.has(duz(e.ad[0])) && !e.ad[0].split(' ').some(t => AGIR.test(t) || AYIP.has(t)));
    if (!a.length) return null; a.sort((x, y) => y.r - x.r || x.n - y.n);
    const en = a[0].r, alt = kategori === 'isim' ? en : { kolay: en - 1, orta: en - 3, zor: 2 }[zorluk] ?? en - 3; const c = a.filter(e => e.r >= Math.max(2, alt)); const e = (c.length ? c : a)[Math.floor(rng() * (c.length || a.length))];
    return baslik(e.ad[0]);
  },
  /** Seçili kategorilerin hepsinde en az `enAz` bilinen cevabı olan harfler (büyük). Ğ hiç gelmez. */
  harfler(kategoriler = ['isim', 'sehir', 'hayvan', 'bitki', 'esya'], enAz = 6) {
    if (!K) throw new Error('Önce await sozluk.load() çağır'); return [...ALFABE].filter(h => h !== 'ğ' && kategoriler.every(k => { let n = 0; for (const e of K[k].g) if (e.r > 1 && e.ad[0][0] === h && ++n >= enAz) return true; return false; })).map(upper);
  },

  /* ── Çarkıfelek ve Çiz Bakalım ── */
  cark() { return birKez('cark', () => oku('cark.json', 'json')); },
  cizim() { return birKez('cizim', () => oku('cizim.json', 'json')); },
};
const bilgiYaz = b => !b ? undefined : b === 'il' ? 'İl' : b === 'dünya' ? 'Dünya şehri' : b.startsWith('yer:') ? 'Tatil yeri · ' + baslik(b.slice(4)) : b.startsWith('ilçe:') ? 'İlçe · ' + b.slice(5).split(',').slice(0, 2).map(baslik).join(', ') : undefined;
export default sozluk;
