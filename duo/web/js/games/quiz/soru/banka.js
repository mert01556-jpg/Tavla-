// Soru bankası: metin dosyalarını okur, kimlik verir, sorulanları hatırlar ve sıradaki soruyu seçer.
// Kimlik = "<dosya>:<satır no>". Dosyalara yeni soru yalnız sona eklenir; aradan silinirse eski kayıtlar kayar.
import genel from './genel.js'; import turkiye from './turkiye.js'; import cografya from './cografya.js'; import tarih from './tarih.js'; import bilim from './bilim.js';
import sinema from './sinema.js'; import muzik from './muzik.js'; import spor from './spor.js'; import yemek from './yemek.js'; import doga from './doga.js';
import teknoloji from './teknoloji.js'; import edebiyat from './edebiyat.js'; import bunu from './bunu.js';
import dy from './dogruyanlis.js'; import sira from './sirala.js'; import once from './once.js'; import tahmin from './tahmin.js';
import { GORSEL } from './gorsel.js';
import { rng } from '../../../core/util.js';

/** Kategoriler: k → {ad, r: renk, ic: ikon adı (ikon.js)} */
export const KAT = {
  genel: { ad: 'Genel Kültür', r: '#a58bff', ic: 'kure' }, turkiye: { ad: 'Türkiye', r: '#ff6b6b', ic: 'ayyildiz' }, cografya: { ad: 'Coğrafya', r: '#46b6f2', ic: 'pusula' }, tarih: { ad: 'Tarih', r: '#e0a458', ic: 'sutun' },
  bilim: { ad: 'Bilim', r: '#5fe3c0', ic: 'atom' }, sinema: { ad: 'Sinema-Dizi', r: '#ff8a5c', ic: 'klaket' }, muzik: { ad: 'Müzik', r: '#ff7fd0', ic: 'nota' }, spor: { ad: 'Spor', r: '#7fe06a', ic: 'kupa' },
  yemek: { ad: 'Yemek', r: '#ffb03a', ic: 'tencere' }, doga: { ad: 'Doğa', r: '#4cc27a', ic: 'yaprak' }, teknoloji: { ad: 'Teknoloji', r: '#59c8f5', ic: 'cip' }, edebiyat: { ad: 'Edebiyat', r: '#d59bff', ic: 'tuy' },
  bunu: { ad: 'Bunu Biliyor muydun?', kisa: 'Biliyor muydun?', r: '#ffd23f', ic: 'ampul' },
};
export const KATLAR = Object.keys(KAT);
/** Soru biçimleri: kart üstündeki ad, süre (sn), kısa yönerge */
export const BICIM = {
  dort: { ad: '', sure: 13 }, dy: { ad: 'Doğru mu, yanlış mı?', sure: 9, ic: 'terazi' }, once: { ad: 'Hangisi önce?', sure: 11, ic: 'saat', yon: 'Zamanda daha geride olanı seç' },
  sira: { ad: 'Sıraya diz', sure: 24, ic: 'basamak', yon: 'Doğru sırayla dokun' }, tahmin: { ad: 'Kim yakın?', sure: 20, ic: 'hedef', yon: 'Çubuğu kaydır, en yakın tahmin kazanır' }, gorsel: { ad: 'Resimli bulmaca', sure: 15, ic: 'goz' },
};
export const OZEL = ['gorsel', 'once', 'sira', 'tahmin', 'dy'];

const satirlar = m => m.trim().split('\n').map(l => l.split('|'));
const B = {};
for (const [k, m] of Object.entries({ genel, turkiye, cografya, tarih, bilim, sinema, muzik, spor, yemek, doga, teknoloji, edebiyat, bunu })) B[k] = satirlar(m).map(([z, s, d, a, b, c, bilgi], i) => ({ id: k + ':' + i, k, f: 'dort', z: +z, s, o: [d, a, b, c], bilgi: bilgi || '' }));
B.dy = satirlar(dy).map(([z, s, d, bilgi], i) => ({ id: 'dy:' + i, f: 'dy', z: +z, s, o: ['Doğru', 'Yanlış'], d: d === 'D' ? 0 : 1, bilgi: bilgi || '' }));
B.sira = satirlar(sira).map(([z, s, a, b, c, d, bilgi], i) => ({ id: 'sira:' + i, f: 'sira', z: +z, s, o: [a, b, c, d], bilgi: bilgi || '' }));
B.once = satirlar(once).map(([z, a, b, bilgi], i) => ({ id: 'once:' + i, f: 'once', z: +z, s: 'Hangisi daha önce?', o: [a, b], bilgi: bilgi || '' }));
B.tahmin = satirlar(tahmin).map(([z, s, d, en, ust, adim, birim, bilgi], i) => ({ id: 'tahmin:' + i, f: 'tahmin', z: +z, s, d: +d, en: +en, ust: +ust, adim: +adim, birim: birim || '', bilgi: bilgi || '' }));
B.gorsel = GORSEL.map((g, i) => ({ id: 'gorsel:' + i, f: 'gorsel', z: g.z, tur: g.tur, s: g.s, o: [g.d, ...g.y], ciz: g.ciz, bilgi: g.bilgi || '' }));
export const BANKA = B;
/** Kimlikten soru. Doğru seçenek her zaman `dogru` (seçenek dizisindeki yeri) */
export function soru(id) { const [k, i] = String(id).split(':'), q = B[k]?.[+i]; return q ? { ...q, dogru: q.f === 'dy' ? q.d : 0 } : null; }
/** Ekrandaki yerleşim: seçeneklerin karışık sırası (iki telefonda aynı). ek: karıştırma jokeri gibi ek tohum */
export function dizilim(q, tohum, ek = '') { if (q.f === 'dy') return [0, 1]; const r = rng(tohum + '/' + q.id + '/' + ek), n = q.o ? q.o.map((_, i) => i) : []; let p = r.shuffle(n); if (q.f === 'sira') for (let j = 0; j < 9 && p.every((v, i) => v === i); j++) p = r.shuffle(n); return p; }

/* ---------- Sorulanlar: banka başına bit dizisi, "devir:onaltılık" ---------- */
const coz = s => { const m = /^(\d+):([0-9a-f]*)$/.exec(s || ''); return m ? { e: +m[1], b: m[2] } : { e: 0, b: '' }; };
const var_ = (b, i) => !!(parseInt(b[i >> 2] || '0', 16) & (1 << (i & 3)));
const koy = (b, i) => { const a = b.padEnd((i >> 2) + 1, '0').split(''); a[i >> 2] = (parseInt(a[i >> 2], 16) | (1 << (i & 3))).toString(16); return a.join(''); };
/** progress: {get(k), set(k,v)}; taraf: bu cihazın yazdığı anahtar (A/B). İki tarafın gördükleri birleşir, banka tükenince yeni devir başlar. */
export function hafiza(progress, taraf) {
  const oku = k => { const a = coz(progress.get('gor/A/' + k)), b = coz(progress.get('gor/B/' + k)), e = Math.max(a.e, b.e); return { e, l: [a, b].filter(x => x.e === e).map(x => x.b) }; };
  const gordu = (o, i) => o.l.some(b => var_(b, i));
  const yaz = (k, e, i) => { const kendi = coz(progress.get('gor/' + taraf + '/' + k)); progress.set('gor/' + taraf + '/' + k, e + ':' + koy(kendi.e === e ? kendi.b : '', i)); };
  return {
    /** Bankadan görülmemiş bir soru seçer ve işaretler. zor: [z1, z2, z3] ağırlıkları; sart: ek süzgeç */
    sec(k, agirlik = [1, 1, 1], r = Math.random, sart) {
      let o = oku(k), l = B[k].map((q, i) => i).filter(i => !sart || sart(B[k][i])), a = l.filter(i => !gordu(o, i));
      if (!a.length) { if (B[k].every((_, i) => gordu(o, i)) || !sart) o = { e: o.e + 1, l: [] }; a = l; }
      const z = [1, 2, 3].map((n, j) => a.some(i => B[k][i].z === n) ? agirlik[j] : 0), t = z[0] + z[1] + z[2]; let x = r() * t, n = 0; if (t > 0) { while (n < 2 && (x -= z[n]) >= 0) n++; while (!z[n]) n = (n + 1) % 3; a = a.filter(i => B[k][i].z === n + 1); }
      const i = a[Math.floor(r() * a.length)]; yaz(k, o.e, i); return B[k][i].id;
    },
    kalan: k => { const o = oku(k); return B[k].filter((_, i) => !gordu(o, i)).length; },
  };
}
