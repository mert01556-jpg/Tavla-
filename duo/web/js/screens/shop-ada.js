// Mağazanın ada bölümü (yeni ada): ev kataloğu (games/ada/ev/katalog.js) sevgi puanıyla. Alınan eşya `ada/esya/h<kimlik>` = {t} olarak adadaki depoya düşer; adada aynı eşya ada parasıyla da alınır.
import { h } from '../core/util.js';
import { REYON, SIRA } from '../games/ada/ev/katalog.js';
import { simge } from '../games/ada/simge.js';
const TEZGAH = { otur: 'Keyif Köşesi', masa: 'Marangoz', uyku: 'Tatlı Rüyalar', mutfak: 'Bakırcı', isik: 'Fenerci', keyif: 'Meraklısına', sus: 'Kilimci', bitki: 'Çiçekçi', bahce: 'Bahçıvan', yol: 'Taş Ustası' };
const SOZ = { otur: 'Yan yana oturmalık.', masa: 'Her şeyin bir yeri olsun.', uyku: 'İyi geceler öpücüğü dahil.', mutfak: 'Yemek kokusu eve yakışır.', isik: 'Akşam olunca kendi yanar.', keyif: 'Dokun, başlasın.', sus: 'Küçük dokunuş, büyük sıcaklık.', bitki: 'Yeşillik eve neşe katar.', bahce: 'Bahçede akşam keyfi.', yol: 'Adım adım size çıkar.' };
export const ACATS = REYON.map(r => ({ id: r.id, name: r.ad, stall: TEZGAH[r.id], sim: r.ikon, c: r.c }));
export const AITEMS = SIRA.map(e => ({ id: e.id, name: e.ad, cat: e.ok, price: e.kalp, lv: 1, yeni: 1, d: SOZ[e.ok] }));
export const akic = (c, s) => h('i.sp-ic', { style: { display: 'inline-flex' }, html: simge(c.sim, s) });
/** Eşya küçük resmi (ev-kucuk.webp, 10 sütun) */ export const aresim = (id, s) => { const i = SIRA.findIndex(e => e.id === id); return h('i.sp-ev', { 'aria-hidden': 'true', style: { display: 'block', width: s + 'px', height: s + 'px', background: `url(assets/games/ada/ev-kucuk.webp) ${-(i % 10) * s}px ${-(i / 10 | 0) * s}px / ${s * 10}px auto no-repeat` } }); };
const L = S => S.list('ada/esya/').filter(({ v }) => v?.t);
export const asay = (S, t) => L(S).filter(({ v }) => v.t === t).length;
export const aal = (S, t, k) => S.set('ada/esya/h' + k, { t });
/** Yerleştirilecek kimlik: önce depodaki */ export const ayer = (S, t) => { const q = L(S).filter(({ v }) => v.t === t), e = q.find(({ v }) => v.x == null) || q[0]; return e && e.id.split('/').pop(); };
export const aad = t => AITEMS.find(i => i.id === t)?.name;
