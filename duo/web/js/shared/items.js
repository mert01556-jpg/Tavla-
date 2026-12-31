// Giyim ve araba boyası kataloğu: mağaza, ada ve oyunlar buradan okur. price: sevgi puanı (0 = armağan), lv: ortak seviye kilidi.
// Ada eşyası ayrı katalogda: games/ada/ev/katalog.js. Anahtarlar (isl/own, isl/look, g/race/own, g/race/skin) eski sürümlerle ortaktır, değiştirme.
import { OUTFITS, ACCESSORIES, HAIR_STYLES, HAIRS, lookFor } from './looks.js';
import { SKINS as CARS, DEFAULT as CAR0 } from '../games/race/skins.js';

/** Terzi: kombin, aksesuar, saç. id: 'o/boy/dj' */
export const WEAR = ['boy', 'girl'].flatMap(k => [
  ...OUTFITS[k].map((o, i) => ({ id: `o/${k}/${o.id}`, slot: 'outfit', kind: k, ref: o.id, name: o.name, price: o.price, lv: o.price >= 1500 ? 15 : o.price >= 600 ? 7 : o.price >= 400 ? 3 : 1, cat: 'kiyafet', d: 'Kombin', i })),
  ...ACCESSORIES[k].map((o, i) => ({ id: `a/${k}/${o.id}`, slot: 'acc', kind: k, ref: o.id, name: o.name, price: o.price, lv: o.price >= 900 ? 12 : o.price >= 300 ? 4 : 1, cat: 'kiyafet', d: 'Aksesuar', i })),
  ...HAIR_STYLES[k].map((o, i) => ({ id: `h/${k}/${o.id}`, slot: 'hairStyle', kind: k, ref: o.id, name: o.name, price: o.price || 0, lv: 1, cat: 'kiyafet', d: 'Saç modeli', i })),
  ...HAIRS.map((o, i) => ({ id: `c/${k}/${o.id}`, slot: 'hair', kind: k, ref: o.id, color: o.color, name: o.name, price: o.price || 0, lv: 1, cat: 'kiyafet', d: 'Saç rengi', i })),
]);
export const CARSKINS = CARS.map(c => ({ ...c, cat: 'araba', lv: c.price >= 600 ? 8 : c.price >= 300 ? 4 : 1, d: 'Araba boyası' }));

/** Eşya sahipliği ve görünüm: hepsi ortak kasada, çevrimdışı da birleşir. S: store */
export const wearOwned = (S, w) => !w.price || !!S.get('isl/own/' + w.id, 0);
export const carOwned = (S, id) => !CARS.find(c => c.id === id)?.price || !!S.get('g/race/own/' + id, 0);
export const carOf = (S, role) => CARS.find(c => c.id === S.get('g/race/skin' + role, CAR0[role])) || CARS[0];
const GIRL = ['elif', 'mira'], BOY = ['can', 'deniz'];
/** Oyuncunun kayıtlı seçimi {kind, outfit, hairStyle, hair, skin, eyes, acc}. Hiç giyinmemişse açılış sahnesindeki kalpli kapüşon; kombin seçmeden yalnız saçını değiştirmiş eski kayıt olduğu gibi (günlük) kalır */
export function lookData(S, role, avatar) { const v = S.get('isl/look/' + role, null); return { kind: GIRL.includes(avatar) ? 'girl' : BOY.includes(avatar) ? 'boy' : role === 'B' ? 'girl' : 'boy', outfit: v ? 'gunluk' : 'kapuson', acc: '', ...v }; }
/** createChibi'ye verilecek görünüm */
export function lookOf(S, role, avatar, over) {
  const v = { ...lookData(S, role, avatar), ...over }, o = {}; for (const k of ['hairStyle', 'hair', 'skin', 'eyes']) if (v[k]) o[k] = v[k]; const l = lookFor(v.kind, v.outfit, o); if (v.acc && ACCESSORIES[v.kind].some(a => a.id === v.acc)) l.accessory = [...(l.accessory || []).filter(a => (a.type || a) !== v.acc), v.acc]; return l;
}
