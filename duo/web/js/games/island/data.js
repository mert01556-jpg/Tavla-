// Ada ekonomisinin bütün tabloları. Yeni ürün, kaynak, tarif, yapı parçası ya da bağış işi eklemek için ekle* işlevlerini kullan (docs/oyunlar/island.md → Eklenti noktaları).
export const DK = 60e3;
/** Eşyalar: ad, sat (altın), tur: ham|urun|islenmis|tohum|fidan. cog: çoğul/kısa ad yok; adlar tekil kalır */
export const ESYA = {
  odun: { ad: 'Odun', sat: 2, tur: 'ham' }, tas: { ad: 'Taş', sat: 2, tur: 'ham' }, kil: { ad: 'Kil', sat: 3, tur: 'ham' }, kum: { ad: 'Kum', sat: 2, tur: 'ham' }, lif: { ad: 'Lif', sat: 2, tur: 'ham' },
  komur: { ad: 'Kömür', sat: 4, tur: 'ham' }, demir: { ad: 'Demir Cevheri', sat: 7, tur: 'ham' }, kristal: { ad: 'Kristal', sat: 18, tur: 'ham' }, cicek: { ad: 'Kır Çiçeği', sat: 4, tur: 'ham' }, mantar: { ad: 'Mantar', sat: 6, tur: 'ham' }, bogurtlen: { ad: 'Böğürtlen', sat: 5, tur: 'ham' }, kabuk: { ad: 'Deniz Kabuğu', sat: 7, tur: 'ham' },
  tugla: { ad: 'Tuğla', sat: 5, tur: 'islenmis' }, cam: { ad: 'Cam', sat: 6, tur: 'islenmis' }, kulce: { ad: 'Demir Külçe', sat: 20, tur: 'islenmis' }, ip: { ad: 'İp', sat: 7, tur: 'islenmis' }, gubre: { ad: 'Gübre', sat: 6, tur: 'islenmis', al: 14 }, buket: { ad: 'Kır Buketi', sat: 22, tur: 'islenmis' },
};
/** Ekinler. dk: olgunlaşma (dakika, düzenli sulamayla), al: tohum fiyatı, sat: ürün fiyatı, ver: [en az, en çok], ev: mevsimler, tekrar: hasattan sonra kaldığı yerden sürer, lv: ortak seviye */
export const EKIN = {
  havuc: { ad: 'Havuç', dk: 6, al: 4, sat: 5, ver: [2, 3], ev: 'ilkbahar sonbahar kis', lv: 1, renk: '#ff8a2a' },
  marul: { ad: 'Marul', dk: 8, al: 5, sat: 9, ver: [1, 2], ev: 'ilkbahar sonbahar kis', lv: 1, renk: '#8ad04a' },
  bugday: { ad: 'Buğday', dk: 12, al: 4, sat: 6, ver: [2, 4], ev: 'ilkbahar yaz sonbahar', lv: 1, renk: '#f0be4c' },
  domates: { ad: 'Domates', dk: 20, al: 10, sat: 9, ver: [2, 4], ev: 'ilkbahar yaz', lv: 1, tekrar: 1, renk: '#e8412f' },
  cilek: { ad: 'Çilek', dk: 24, al: 14, sat: 11, ver: [2, 4], ev: 'ilkbahar yaz', lv: 2, tekrar: 1, renk: '#ee2838' },
  patates: { ad: 'Patates', dk: 28, al: 8, sat: 8, ver: [3, 5], ev: 'ilkbahar sonbahar kis', lv: 2, renk: '#d9a862' },
  sogan: { ad: 'Soğan', dk: 30, al: 7, sat: 8, ver: [3, 4], ev: 'ilkbahar sonbahar kis', lv: 3, renk: '#b8486a' },
  biber: { ad: 'Biber', dk: 36, al: 14, sat: 12, ver: [2, 4], ev: 'yaz', lv: 3, tekrar: 1, renk: '#e02a26' },
  misir: { ad: 'Mısır', dk: 45, al: 12, sat: 14, ver: [3, 4], ev: 'yaz sonbahar', lv: 4, renk: '#ffcf3a' },
  salatalik: { ad: 'Salatalık', dk: 40, al: 14, sat: 12, ver: [3, 5], ev: 'ilkbahar yaz', lv: 5, tekrar: 1, renk: '#54a044' },
  patlican: { ad: 'Patlıcan', dk: 55, al: 18, sat: 17, ver: [2, 4], ev: 'yaz', lv: 6, tekrar: 1, renk: '#5a2a7a' },
  aycicek: { ad: 'Ayçiçeği', dk: 70, al: 18, sat: 26, ver: [2, 3], ev: 'yaz', lv: 7, renk: '#ffc42e' },
  lahana: { ad: 'Lahana', dk: 80, al: 20, sat: 42, ver: [1, 2], ev: 'sonbahar kis', lv: 8, renk: '#9cd09a' },
  karpuz: { ad: 'Karpuz', dk: 120, al: 30, sat: 62, ver: [1, 3], ev: 'yaz', lv: 9, renk: '#f0404a' },
  cay: { ad: 'Çay', dk: 90, al: 40, sat: 18, ver: [3, 5], ev: 'ilkbahar yaz sonbahar', lv: 10, tekrar: 1, renk: '#4a9a48' },
  pamuk: { ad: 'Pamuk', dk: 150, al: 34, sat: 34, ver: [2, 4], ev: 'yaz sonbahar', lv: 11, renk: '#fffaf2' },
  balkabagi: { ad: 'Balkabağı', dk: 200, al: 42, sat: 95, ver: [1, 2], ev: 'sonbahar', lv: 12, renk: '#ee7a18' },
  uzum: { ad: 'Üzüm', dk: 180, al: 60, sat: 30, ver: [4, 6], ev: 'yaz sonbahar', lv: 13, tekrar: 1, renk: '#6a2f8e' },
};
/** Meyve ağaçları: fidan → ağaç (dk), sonra her `tek` dakikada meyve */
export const AGAC = {
  elma: { ad: 'Elma', dk: 180, tek: 90, al: 90, sat: 14, ver: [4, 6], ev: 'yaz sonbahar', lv: 3, renk: '#e03a34' }, portakal: { ad: 'Portakal', dk: 200, tek: 100, al: 110, sat: 16, ver: [4, 6], ev: 'kis ilkbahar', lv: 6, renk: '#ff9420' },
  seftali: { ad: 'Şeftali', dk: 220, tek: 110, al: 130, sat: 19, ver: [4, 6], ev: 'yaz', lv: 9, renk: '#ffa070' }, zeytin: { ad: 'Zeytin', dk: 260, tek: 120, al: 160, sat: 12, ver: [7, 10], ev: 'sonbahar kis', lv: 12, renk: '#4a5a34' },
};
const KAL = ['', ' (güzel)', ' (kusursuz)'];
for (const k in EKIN) urunEkle(k, EKIN[k], 'tohum'); for (const k in AGAC) urunEkle(k, AGAC[k], 'fidan');
function urunEkle(k, d, t) { for (let q = 1; q < 4; q++) ESYA[q > 1 ? `${k}.${q}` : k] = { ad: d.ad + KAL[q - 1], sat: Math.round(d.sat * [1, 1.5, 2.2][q - 1]), tur: 'urun', kok: k, kal: q }; ESYA[`${t}.${k}`] = { ad: `${d.ad} ${t === 'tohum' ? 'Tohumu' : 'Fidanı'}`, sat: Math.max(1, Math.round(d.al * .4)), al: d.al, tur: t, kok: k, lv: d.lv, renk: d.renk }; }

/** Toplanan kaynak düğümleri. can: gereken vuruş, alet: hızlandıran alet ('' elle), ver: {eşya:[en az, en çok]}, dk: yeniden çıkma, m: modeller, kal: tükenince kalan model, p: yalnız bu parça kaybolur */
export const KAYNAK = {
  agac: { ad: 'Meşe', fiil: 'Kes', alet: 'balta', can: 5, ver: { odun: [3, 5] }, dk: 24, m: ['mese', 'mese2'], kal: 'kutuk0', r: .36, ses: 'odun' }, dal: { ad: 'Kuru Dal', fiil: 'Topla', alet: '', can: 1, ver: { odun: [1, 2] }, dk: 9, m: ['n_dal'], r: 0, ses: 'yaprak' },
  tas: { ad: 'Kaya', fiil: 'Kır', alet: 'kazma', can: 5, ver: { tas: [3, 5] }, dk: 16, m: ['n_tas'], r: .55, ses: 'tas' }, komur: { ad: 'Kömür Damarı', fiil: 'Kır', alet: 'kazma', can: 6, ver: { komur: [2, 4], tas: [1, 2] }, dk: 20, m: ['n_komur'], r: .55, ses: 'tas' },
  demir: { ad: 'Demir Damarı', fiil: 'Kır', alet: 'kazma', can: 8, ver: { demir: [2, 3], tas: [1, 2] }, dk: 28, m: ['n_demir'], r: .55, ses: 'tas' }, kristal: { ad: 'Kristal', fiil: 'Kır', alet: 'kazma', can: 9, ver: { kristal: [1, 3] }, dk: 75, m: ['n_kristal'], r: .55, ses: 'kristal' },
  kil: { ad: 'Kil Yatağı', fiil: 'Kaz', alet: 'capa', can: 4, ver: { kil: [3, 5] }, dk: 13, m: ['n_kil'], r: 0, ses: 'toprak' }, kum: { ad: 'Kum Tepeciği', fiil: 'Kaz', alet: 'capa', can: 3, ver: { kum: [3, 5] }, dk: 9, m: ['n_kil'], tint: [1.35, 1.32, 1.18], r: 0, ses: 'toprak' },
  bogurtlen: { ad: 'Böğürtlen', fiil: 'Topla', alet: '', can: 1, ver: { bogurtlen: [3, 5] }, dk: 15, m: ['n_bogurtlen'], p: 1, r: .5, ses: 'yaprak' }, mantar: { ad: 'Mantar', fiil: 'Topla', alet: '', can: 1, ver: { mantar: [1, 3] }, dk: 18, m: ['n_mantar'], r: 0, ses: 'yaprak' },
  lif: { ad: 'Uzun Ot', fiil: 'Biç', alet: '', can: 1, ver: { lif: [2, 4], 'tohum.bugday': [0, 1] }, dk: 8, m: ['n_lif'], r: 0, ses: 'yaprak' }, cicek: { ad: 'Kır Çiçeği', fiil: 'Topla', alet: '', can: 1, ver: { cicek: [1, 3] }, dk: 10, m: ['n_cicek'], r: 0, ses: 'yaprak' }, kabuk: { ad: 'Deniz Kabuğu', fiil: 'Topla', alet: '', can: 1, ver: { kabuk: [1, 2] }, dk: 14, m: ['n_kabuk'], r: 0, ses: 'yaprak' },
};
/** Aletler: üç basamak. al: köydeki demircide yükseltme bedeli */
export const ALET = {
  capa: { ad: 'Çapa', m: 't_capa', d: ['Bir kareyi sürer', 'Yan yana üç kareyi sürer', '3×3 kareyi birden sürer'] }, sulama: { ad: 'Sulama Kabı', m: 't_sulama', d: ['Bir kareyi sular', 'Yan yana üç kareyi sular', '3×3 kareyi birden sular'] },
  balta: { ad: 'Balta', m: 't_balta', d: ['Ağacı beş vuruşta keser', 'Ağacı üç vuruşta keser', 'Ağacı iki vuruşta keser'] }, kazma: { ad: 'Kazma', m: 't_kazma', d: ['Kayayı beş vuruşta kırar', 'Kayayı üç vuruşta kırar', 'Kayayı iki vuruşta kırar'] },
};
export const ALET_BEDEL = [null, { altin: 160, es: { kulce: 2, odun: 8 } }, { altin: 520, es: { kulce: 5, kristal: 3 } }]; export const GUC = [1, 1.7, 2.6];
/** Üretim tezgâhı. ver: {eşya|parça: adet} */
export const TARIF = [
  { id: 'tugla', al: { kil: 3, komur: 1 }, ver: { tugla: 6 }, grup: 'Malzeme' }, { id: 'cam', al: { kum: 3, komur: 1 }, ver: { cam: 5 }, grup: 'Malzeme' }, { id: 'kulce', al: { demir: 3, komur: 1 }, ver: { kulce: 2 }, grup: 'Malzeme' }, { id: 'ip', al: { lif: 4 }, ver: { ip: 2 }, grup: 'Malzeme' },
  { id: 'gubre', al: { lif: 3, mantar: 1 }, ver: { gubre: 3 }, grup: 'Çiftlik' }, { id: 'gubre2', al: { odun: 2, bogurtlen: 2 }, ver: { gubre: 3 }, grup: 'Çiftlik' }, { id: 'buket', al: { cicek: 4, ip: 1 }, ver: { buket: 1 }, grup: 'Armağan' },
];
/** Yapı malzemeleri: lay doku katmanı, us doku sıklığı, renkler, bedel eşyası */
export const MALZ = {
  mese: { ad: 'Meşe', es: 'odun', lay: 2, us: .8, renk: ['#cda47c', '#b58a64', '#dcbf98', '#9a6e50'] }, tahta: { ad: 'Boyalı Tahta', es: 'odun', lay: 1, us: .9, renk: ['#f4ece0', '#ff9fb6', '#8fd0e0', '#ffd27a', '#a8d08a', '#c0a0e0', '#e8705a', '#5f7fae'] }, siva: { ad: 'Sıva', es: 'kil', lay: 5, us: .8, renk: ['#f6ead6', '#f2c9b8', '#cfe0e6', '#ffe0a0', '#d8e6c0', '#e0d0f0'] },
  tas: { ad: 'Taş', es: 'tas', lay: 4, us: .7, renk: ['#a9a39c', '#8a8680', '#c8bca8', '#7a7e90'] }, tugla: { ad: 'Tuğla', es: 'tugla', lay: 9, us: .55, renk: ['#cc6246', '#b04e3c', '#e09a6a', '#d8d0c4'] },
};
export const CATI = { kiremit: { ad: 'Kiremit', es: 'tugla', lay: 10, us: .55, renk: ['#c8644a', '#a84a4a', '#6f86b8', '#5a8a7a', '#8a6a9a'] }, saman: { ad: 'Saman', es: 'lif', lay: 11, us: .8, renk: ['#c4a062', '#a98a50', '#a39a7c'] }, tahta: { ad: 'Tahta', es: 'odun', lay: 1, us: .8, renk: ['#a8704a', '#c98a58', '#8a5a3c', '#f0e6d8'] } };
const DUV = ['mese', 'tahta', 'siva', 'tas', 'tugla'], AH = ['mese', 'tahta'];
/** Yapı parçaları. yer: duvar (kenar) | zemin | cati | govde. yuk: kapladığı kat birimi (1,25 m), n: bedel adedi, ek: ek bedel. gec: geçilebilir açıklık; ust: üstüne çıkılır */
export const PARCA = {
  duvar: { ad: 'Duvar', m: 'y_duvar', yer: 'duvar', yuk: 2, malz: DUV, n: 2, grup: 'duvar' }, pencere: { ad: 'Pencere', m: 'y_pencere', yer: 'duvar', yuk: 2, malz: DUV, n: 2, ek: { cam: 1 }, grup: 'duvar' }, pencerec: { ad: 'Çiçekli Pencere', m: 'y_pencerec', yer: 'duvar', yuk: 2, malz: DUV, n: 2, ek: { cam: 1, cicek: 1 }, grup: 'duvar' }, kapi: { ad: 'Kapı', m: 'y_kapi', yer: 'duvar', yuk: 2, malz: DUV, n: 2, gec: 1, kanat: 1, grup: 'duvar' },
  kisa: { ad: 'Kısa Duvar', m: 'y_kisa', yer: 'duvar', yuk: 1, malz: DUV, n: 1, grup: 'duvar' }, kemer: { ad: 'Kemer', m: 'y_kemer', yer: 'duvar', yuk: 2, malz: DUV, n: 2, gec: 1, grup: 'duvar' }, yarim: { ad: 'Yarım Duvar', m: 'y_yarim', yer: 'duvar', yuk: 1, malz: DUV, n: 1, grup: 'duvar' }, cam: { ad: 'Cam Duvar', m: 'y_cam', yer: 'duvar', yuk: 2, malz: AH, n: 1, ek: { cam: 1 }, cam: 1, grup: 'duvar' }, cit: { ad: 'Çit', m: 'y_cit', yer: 'duvar', yuk: 1, malz: AH, n: 1, grup: 'duvar' }, tirabzan: { ad: 'Tırabzan', m: 'y_tirabzan', yer: 'duvar', yuk: 1, malz: AH, n: 1, grup: 'duvar' },
  ucgen: { ad: 'Yarım Kalkan', m: 'y_ucgen', yer: 'duvar', yuk: 1, malz: DUV, n: 1, grup: 'duvar', yon: 1 }, ucgeno: { ad: 'Kalkan', m: 'y_ucgeno', yer: 'duvar', yuk: 1, malz: DUV, n: 1, grup: 'duvar' },
  zemin: { ad: 'Döşeme', m: 'y_zemin', yer: 'zemin', yuk: 0, malz: ['mese', 'tahta', 'tas', 'tugla'], n: 1, ust: 1, grup: 'zemin' }, yol: { ad: 'Taş Yol', m: 'y_yol', yer: 'zemin', yuk: 0, malz: ['tas', 'tugla'], n: 1, grup: 'zemin', yerde: 1 }, merdiven: { ad: 'Merdiven', m: 'y_merdiven', yer: 'govde', yuk: 1, malz: ['mese', 'tahta', 'tas', 'tugla'], n: 2, basamak: 1, grup: 'zemin', yon: 1 },
  blok: { ad: 'Blok', m: 'y_blok', yer: 'govde', yuk: 1, malz: DUV, n: 1, ust: 1, dolu: 1, grup: 'zemin' }, yblok: { ad: 'Yarım Blok', m: 'y_yblok', yer: 'govde', yuk: .5, malz: DUV, n: 1, ust: 1, dolu: 1, grup: 'zemin' }, sutun: { ad: 'Sütun', m: 'y_sutun', yer: 'govde', yuk: 2, malz: ['mese', 'tahta', 'tas'], n: 1, r: .16, grup: 'zemin' },
  cati: { ad: 'Eğimli Çatı', m: 'y_cati', yer: 'cati', yuk: 1, malz: ['kiremit', 'saman', 'tahta'], n: 1, grup: 'cati', yon: 1 }, catikose: { ad: 'Köşe Çatı', m: 'y_catikose', yer: 'cati', yuk: 1, malz: ['kiremit', 'saman', 'tahta'], n: 1, grup: 'cati', yon: 1 }, catisirt: { ad: 'Beşik Çatı', m: 'y_catisirt', yer: 'cati', yuk: .5, malz: ['kiremit', 'saman', 'tahta'], n: 1, grup: 'cati', yon: 1 }, camcati: { ad: 'Cam Çatı', m: 'y_camcati', yer: 'cati', yuk: 1, malz: AH, n: 1, ek: { cam: 1 }, cam: 1, grup: 'cati', yon: 1, sera: 1 },
  fener: { ad: 'Bahçe Feneri', m: 'y_fener', yer: 'govde', yuk: 1, malz: AH, n: 2, ek: { komur: 1 }, r: .14, grup: 'ciftlik', yon: 1 }, dfener: { ad: 'Duvar Feneri', m: 'y_dfener', yer: 'duvar', yuk: 0, ustune: 1, malz: AH, n: 1, ek: { komur: 1 }, grup: 'ciftlik' }, flama: { ad: 'Flama', m: 'y_flama', yer: 'duvar', yuk: 0, ustune: 1, malz: AH, n: 0, ek: { ip: 1 }, grup: 'ciftlik' },
  fiskiye: { ad: 'Fıskiye', m: 'fiskiye', yer: 'govde', yuk: 1, malz: AH, n: 0, ek: { kulce: 1, tas: 2 }, r: .14, grup: 'ciftlik', d: 'Çevresindeki 5×5 kareyi hep nemli tutar' }, korkuluk: { ad: 'Korkuluk', m: 'korkuluk', yer: 'govde', yuk: 1, malz: AH, n: 0, ek: { odun: 3, lif: 5 }, r: .2, grup: 'ciftlik', yon: 1, d: 'Çevresindeki ekinlerden bir ürün fazla çıkar' }, kompost: { ad: 'Kompost Kasası', m: 'kompost', yer: 'govde', yuk: 1, malz: AH, n: 0, ek: { odun: 6, lif: 4 }, r: .5, grup: 'ciftlik', yon: 1, d: 'Her yarım saatte bir gübre verir' },
};
export const GRUP = [['duvar', 'Duvar', 'brick-wall'], ['zemin', 'Zemin', 'layers'], ['cati', 'Çatı', 'house'], ['ciftlik', 'Çiftlik', 'lamp'], ['plan', 'Plan', 'scroll-text']];
/** Parça bedeli → {eşya: adet} */
export function bedel(p, m) { const d = PARCA[p], M = d.yer === 'cati' && !d.cam ? CATI[m] : MALZ[m], o = { ...(d.ek || {}) }; if (d.n && M) o[M.es] = (o[M.es] || 0) + d.n; return o; }
export const malzOf = (p, m) => (PARCA[p]?.yer === 'cati' && !PARCA[p].cam ? CATI : MALZ)[m];

/** Hazır planlar: [parça, i, j, kat, kenar('x' batı | 'z' kuzey), yön, malzeme, renk] dizisi üretir */
function kutu({ w, d, duv, kapi = [0, 'z1'], pen = [], cati, zem, rk = 0, sera, acik = [] }) {
  const L = []; if (zem) for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) L.push(['zemin', i, j, 0, 'f', 0, zem, 0]);
  const kenar = (k, n, f) => { for (let t = 0; t < n; t++) { if (acik.includes(k)) continue; const isK = kapi[1] === k && kapi[0] === t, isP = pen.some(q => q[1] === k && q[0] === t); f(t, isK ? 'kapi' : sera ? 'cam' : isP ? (k === 'z1' ? 'pencerec' : 'pencere') : 'duvar'); } }; const mD = p => sera && p === 'cam' ? ['tahta', 0] : [duv, rk];
  kenar('z0', w, (t, p) => L.push([p, t, 0, 0, 'z', 0, ...mD(p)])); kenar('z1', w, (t, p) => L.push([p, t, d, 0, 'z', 0, ...mD(p)])); kenar('x0', d, (t, p) => L.push([p, 0, t, 0, 'x', 0, ...mD(p)])); kenar('x1', d, (t, p) => L.push([p, w, t, 0, 'x', 0, ...mD(p)]));
  if (cati) { const [cm, cr] = cati, P = sera ? 'camcati' : 'cati', h = d / 2; for (let i = 0; i < w; i++) { for (let j = 0; j < Math.floor(h); j++) { L.push([P, i, j, 2 + j, 'r', 2, cm, cr], [P, i, d - 1 - j, 2 + j, 'r', 0, cm, cr]); } if (d % 2 && !sera) L.push(['catisirt', i, h | 0, 2 + (h | 0), 'r', 0, cm, cr]); }
    if (!acik.includes('x0')) for (const x of [0, w]) { for (let j = 0; j < Math.floor(h); j++) { L.push(['ucgen', x, j, 2 + j, 'x', 2, duv, rk], ['ucgen', x, d - 1 - j, 2 + j, 'x', 0, duv, rk]); for (let q = j + 1; q < d - 1 - j; q++) if (q >= j + 1 && q <= d - 2 - j) L.push(['kisa', x, q, 2 + j, 'x', 0, duv, rk]); } if (d % 2) L.push(['ucgeno', x, h | 0, 2 + (h | 0), 'x', 0, duv, rk]); } }
  return L;
}
const cardak = () => { const L = []; for (const i of [0, 2]) for (const j of [0, 2]) L.push(['sutun', i, j, 0, 'b', 0, 'mese', 1]); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) L.push(['zemin', i, j, 0, 'f', 0, 'mese', 0]); L.push(['catikose', 0, 0, 2, 'r', 2, 'saman', 0], ['catikose', 2, 0, 2, 'r', 1, 'saman', 0], ['catikose', 0, 2, 2, 'r', 3, 'saman', 0], ['catikose', 2, 2, 2, 'r', 0, 'saman', 0], ['cati', 1, 0, 2, 'r', 2, 'saman', 0], ['cati', 1, 2, 2, 'r', 0, 'saman', 0], ['cati', 0, 1, 2, 'r', 3, 'saman', 0], ['cati', 2, 1, 2, 'r', 1, 'saman', 0], ['zemin', 1, 1, 3, 'f', 0, 'tahta', 3], ['flama', 0, 3, 0, 'z', 0, 'mese', 0], ['flama', 1, 3, 0, 'z', 0, 'mese', 0], ['flama', 2, 3, 0, 'z', 0, 'mese', 0]); return L; };
export const PLAN = {
  kulube: { ad: 'Kulübe', d: 'İkinize yeten sıcacık bir oda', w: 3, h: 2, L: () => kutu({ w: 3, d: 2, duv: 'mese', zem: 'mese', kapi: [1, 'z1'], pen: [[0, 'z1'], [2, 'z1'], [1, 'z0'], [0, 'x0']], cati: ['kiremit', 0] }) },
  kumes: { ad: 'Kümes', d: 'Tavuklar için küçük bir yuva ve gezinme alanı', w: 4, h: 4, L: () => [...kutu({ w: 2, d: 2, duv: 'tahta', rk: 3, zem: 'mese', kapi: [0, 'z1'], pen: [[0, 'x0']], cati: ['saman', 0] }), ...[0, 1, 2, 3].map(i => ['cit', i, 4, 0, 'z', 0, 'tahta', 0]), ...[2, 3].flatMap(j => [['cit', 0, j, 0, 'x', 0, 'tahta', 0]]), ...[0, 1, 2, 3].map(j => ['cit', 4, j, 0, 'x', 0, 'tahta', 0]), ['cit', 2, 0, 0, 'z', 0, 'tahta', 0], ['kemer', 3, 0, 0, 'z', 0, 'tahta', 0]] },
  ahir: { ad: 'Ahır', d: 'Dört hayvana yer açan kırmızı ahır', w: 4, h: 4, L: () => kutu({ w: 4, d: 4, duv: 'tahta', rk: 6, zem: null, kapi: [1, 'z1'], pen: [[3, 'z1'], [0, 'z1'], [1, 'x0'], [2, 'x0'], [1, 'x1'], [2, 'x1']], cati: ['tahta', 2] }) },
  sera: { ad: 'Sera', d: 'İçinde her ekin her mevsim büyür', w: 4, h: 4, L: () => kutu({ w: 4, d: 4, duv: 'tahta', kapi: [1, 'z1'], cati: ['tahta', 0], sera: 1 }) },
  cardak: { ad: 'Çardak', d: 'Gölgesinde çay içmelik, flamalı çardak', w: 3, h: 3, L: cardak },
};
/** Ortak bağış işleri: gereken eşyalar dolunca iş kendiliğinden biter (sayaç tabanlı, çakışmaz) */
export const BAGIS = {
  'ev/1': { ad: 'İlk Yuvamız', d: 'Saman damlı, tek odalı ahşap ev', al: { odun: 20, tas: 10, lif: 8 } }, 'ev/2': { ad: 'Verandalı Ev', d: 'Taş temel, geniş veranda, büyük pencereler', al: { odun: 45, tas: 40, tugla: 24, cam: 10 }, lv: 4 }, 'ev/3': { ad: 'Rüya Konağı', d: 'İki katlı, balkonlu, cumbalı konak', al: { odun: 90, tas: 70, tugla: 70, cam: 26, kulce: 12, kristal: 6 }, lv: 9 },
};
/** Sipariş panosunda ürün isteyen adalılar */
export const KISI = [['Fırıncı Nermin', 'Bugün tezgâh boş kalmasın.'], ['Balıkçı Rıza', 'Denizden aç döndüm.'], ['Terzi Leyla', 'Düğün hazırlığı var, acele!'], ['Demirci Hasan', 'Çocuklar sofrada bekliyor.'], ['Kaptan Defne', 'Gemi akşama kalkıyor.'], ['Öğretmen Suna', 'Sınıfa sürpriz yapacağım.'], ['Çaycı Mümtaz', 'Kahvede misafir çok.'], ['Hekim Aylin', 'Hastalara iyi gelir.']];

// ── genişletme ──
export const esyaEkle = (id, o) => { ESYA[id] = o; }, tarifEkle = t => { TARIF.push(t); }, kaynakEkle = (id, o) => { KAYNAK[id] = o; }, parcaEkle = (id, o) => { PARCA[id] = o; }, planEkle = (id, o) => { PLAN[id] = o; }, bagisEkle = (id, o) => { BAGIS[id] = o; }, ekinEkle = (id, o) => { EKIN[id] = o; urunEkle(id, o, 'tohum'); };
