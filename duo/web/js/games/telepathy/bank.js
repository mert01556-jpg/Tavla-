// Soru bankası: metin dosyalarını ayrıştırır, adları doğru eklerle yerleştirir.
import { ek } from '../../core/util.js';
import gun from './q/gun.js'; import hayal from './q/hayal.js'; import yemek from './q/yemek.js'; import romantik from './q/romantik.js'; import komik from './q/komik.js';
import seyahat from './q/seyahat.js'; import cocuk from './q/cocuk.js'; import aliskan from './q/aliskan.js'; import neyapar from './q/neyapar.js'; import biz from './q/biz.js';
import derin from './q/derin.js'; import ikili from './q/ikili.js'; import kim from './q/kim.js';

export const CATS = {
  gun: { name: 'Günlük Hayat', ic: 'coffee' }, hayal: { name: 'Hayaller', ic: 'sparkles' }, yemek: { name: 'Yemek', ic: 'croissant' }, romantik: { name: 'Romantik', ic: 'rose' }, komik: { name: 'Komik Senaryolar', ic: 'laugh' },
  seyahat: { name: 'Seyahat', ic: 'luggage' }, cocuk: { name: 'Çocukluk', ic: 'balloon' }, aliskan: { name: 'Alışkanlıklar', ic: 'repeat' }, neyapar: { name: 'Ne Yapardı?', ic: 'circle-help' }, biz: { name: 'Biz', ic: 'heart-handshake' },
  derin: { name: 'Derin Bağ', ic: 'infinity' }, ikili: { name: 'Yıldırım', ic: 'zap' }, kim: { name: 'Kim Daha?', ic: 'users' }, c: { name: 'Bizim Sorularımız', ic: 'notebook-pen' },
};
/** 4 şıklı, öznesi olan kategoriler */
export const SOLO_CATS = ['gun', 'hayal', 'yemek', 'romantik', 'komik', 'seyahat', 'cocuk', 'aliskan', 'neyapar'];
const RAW = { gun, hayal, yemek, romantik, komik, seyahat, cocuk, aliskan, neyapar, biz, derin, ikili, kim }, cut = s => { const i = s.indexOf(' '); return [s.slice(0, i), s.slice(i + 1)]; };
const parse = (cat, line) => { if (cat === 'kim') { const [ic, q] = cut(line); return { q, ic, o: [] }; } const a = line.split('|'), r = { q: a[0], o: [] }; for (const x of a.slice(1)) if (x[0] === '>') r.talk = x.slice(1); else r.o.push(cut(x)); return r; };
export const BANK = Object.fromEntries(Object.entries(RAW).map(([k, t]) => [k, t.trim().split('\n').map(l => parse(k, l.trim()))]));
export const COUNT = Object.values(BANK).reduce((s, a) => s + a.length, 0);
/** 'gun:12' → soru */
export const byId = id => { const [c, n] = id.split(':'); return BANK[c]?.[+n]; };
/** {ad} {ad:in} {es:e} yer tutucuları; düz tırnakları tipografik yapar */
export const fill = (t, ad, es) => t.replace(/\{(ad|es)(?::(\w+))?\}/g, (_, w, k) => { const n = w === 'ad' ? ad : es; return k ? ek(n, k) : n; }).replace(/"([^"]*)"/g, '“$1”');
// --- çiftin yazdığı sorulara uygun çizim bul ---
let index; const norm = s => s.toLocaleLowerCase('tr-TR').replace(/["“”.,!?()’']/g, ' ').split(/\s+/).filter(w => w.length > 3).map(w => w.slice(0, 5));
export function guessIcons(opts) {
  if (!index) { index = new Map(); for (const c in BANK) for (const q of BANK[c]) for (const [ic, t] of q.o) for (const w of norm(t)) if (!index.has(w)) index.set(w, ic); for (const [w, ic] of [['kahve', 'coffee'], ['kedi', 'cat'], ['köpek', 'dog'], ['film', 'film'], ['yemek', 'utensils'], ['çay', 'coffee'], ['evde', 'house'], ['evet', 'check'], ['hayır', 'x'], ['müzik', 'music'], ['mavi', 'waves-horizontal'], ['kırmı', 'heart'], ['yeşil', 'leaf'], ['siyah', 'moon'], ['para', 'coins']]) index.set(w, ic); }
  const used = new Set(), rest = ['heart', 'star', 'sun', 'moon']; return opts.map(t => { let ic; for (const w of t.toLocaleLowerCase('tr-TR').split(/\s+/)) { ic = index.get(w.replace(/[^\p{L}]/gu, '').slice(0, 5)); if (ic && !used.has(ic)) break; ic = null; } ic ||= rest.find(x => !used.has(x)) || 'sparkles'; used.add(ic); return ic; });
}
export const iconUrl = n => `assets/games/telepathy/ic/${n}.webp`;
