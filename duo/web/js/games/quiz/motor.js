// Bilgi Düellosu kuralları: maçın akışı, puanlar, jokerler. DOM ve ağ bilmez, Node'da sınanır.
import { rng, clamp } from '../../core/util.js';
import { KATLAR, BICIM, OZEL, soru } from './soru/banka.js';

export const UZUN = { kisa: { raunt: 2, soru: 3 }, normal: { raunt: 3, soru: 4 }, uzun: { raunt: 5, soru: 4 } };
export const JOKER = ['buz', 'karistir', 'sis', 'cal', 'yari'];
export const SALDIRI = { buz: 1, karistir: 1, sis: 1, cal: 1 };
export const ayarla = (p = {}) => ({ ...(UZUN[p.uzunluk] || UZUN.normal), duello: p.kat !== 'karisik', joker: p.joker !== 'kapali', sev: ['kolay', 'karma', 'zor'].includes(p.seviye) ? p.seviye : 'karma' });
export const toplamSoru = a => a.raunt * a.soru + 1;
export const karsi = r => r === 'A' ? 'B' : 'A';

/* ---------- Süreler (adımın başladığı andan saniye) ---------- */
export const T = { kat: 9, katGoster: 2.6, hizli: 8, bahis: 16, bahisGoster: 3.4, final: 22, altin: 10, gec: 1.6 };
export function sureler(a, q) {
  if (a.t === 'kat') return { ac: 1.0, sure: T.kat }; if (a.t === 'bahis') return { ac: 1.2, sure: T.bahis };
  const giris = a.t === 'final' || a.t === 'altin' ? 2.0 : a.t === 'hizli' ? 1.5 : a.oz ? 1.8 : 1.15, oku = clamp(.55 + q.s.length * .024 + (q.f === 'gorsel' ? .5 : 0), .9, 2.8);
  return { giris, ac: giris + oku, sure: a.t === 'final' ? T.final : a.t === 'altin' ? T.altin : a.t === 'hizli' ? T.hizli : BICIM[q.f].sure };
}
/** Sonucun ekranda kalma süresi. R: sonuç kaydı (taht el değiştirdiyse uzar) */
export const gosterim = (a, q, R) => (R?.taht ? 2.6 : 0) + (a.t === 'kat' ? T.katGoster : a.t === 'bahis' ? T.bahisGoster : a.t === 'hizli' ? 3.0 : a.t === 'final' ? 7.4 : a.t === 'altin' ? 4.6 : q?.bilgi ? 5.6 : 4.4);

/* ---------- Puan ---------- */
export const katsayi = s => s >= 4 ? 2 : s === 3 ? 1.5 : s === 2 ? 1.2 : 1;
/** Final kasası: bir oyuncunun ortaya koyabileceği en yüksek puan. Geride olana kasa destek verir ki son soru hep önemli kalsın; destek kendi puanının bir buçuk katını geçmez. */
export const kasa = (top, rakip = 0) => Math.round(Math.max(200, top, Math.min((rakip - top) * 1.1, Math.max(top, 300) * 1.5)) / 10) * 10;
export const bahisMiktar = (top, b, rakip) => b === 100 && top >= rakip && top >= 200 ? top : Math.round(kasa(top, rakip) * (b || 0) / 100 / 5) * 5;
export const TAHT = 100, BOZ = 50; // taht devirme ve seri bozma ödülleri
/** Sıralamada doğru komşuluk sayısı (0-3) */
export const komsu = d => { let n = 0; for (let i = 0; i < 3; i++) if (d[i + 1] === d[i] + 1) n++; return n; };
export const tahminHata = (q, v) => v == null ? Infinity : Math.abs(v - q.d);
/**
 * Bir sorunun sonucu. c: {A:{i,t}|null, B}, j: {A:{j,t}|null, B}, on: önceki sonuç {A:{top,seri},B}
 * i: seçenek no | dizilim dizisi (sira) | sayı (tahmin) | null (boş)
 */
export function hesap(a, q, c, j, on, S) {
  const R = {}, ok = {}, et = r => { const m = j?.[r], k = c[karsi(r)]; return m && !(SALDIRI[m.j] && m.j !== 'cal' && k && k.t <= m.t) ? m.j : ''; };
  if (q.f === 'tahmin') { const e = { A: tahminHata(q, c.A?.i), B: tahminHata(q, c.B?.i) }; ok.A = e.A < Infinity && e.A <= e.B; ok.B = e.B < Infinity && e.B <= e.A; R.hata = { A: isFinite(e.A) ? e.A : null, B: isFinite(e.B) ? e.B : null }; }
  else for (const r of 'AB') { const i = c[r]?.i; ok[r] = q.f === 'sira' ? Array.isArray(i) && komsu(i) === 3 && i[0] === 0 : i === q.dogru; }
  let once = null; if (q.f !== 'tahmin') { if (ok.A && ok.B) { const d = c.A.t - c.B.t; once = Math.abs(d) < .03 ? null : d < 0 ? 'A' : 'B'; } else once = ok.A ? 'A' : ok.B ? 'B' : null; }
  for (const r of 'AB') {
    const s = ok[r] ? (on[r].seri || 0) + 1 : 0, t = clamp((c[r]?.t ?? S) / S), k = katsayi(s); let p = 0;
    if (a.t === 'soru') {
      if (q.f === 'tahmin') { const g = (q.ust - q.en) || 1, e = R.hata[r], tam = e != null && e <= Math.max(q.adim * .5, Math.abs(q.d) * .015); if (ok[r]) p = (150 + (tam ? 100 : 0)) * k; else if (e != null) p = 80 * Math.max(0, 1 - e / (g * .2)); R.tam ||= {}; R.tam[r] = tam; }
      else if (ok[r]) p = (100 + 100 * (1 - t)) * k + (once === r && ok[karsi(r)] ? 30 : 0);
      else if (q.f === 'sira' && Array.isArray(c[r]?.i)) p = komsu(c[r].i) * 15;
      if (a.cift && ok[r]) p *= (k + 1) / k; else if (a.cift) p *= 2; // son raunt: tabanın iki katı, seri payı bir kez eklenir (kartopu olmasın)
      if (ok[r] && !ok[karsi(r)] && (on[karsi(r)].seri || 0) >= 3) { p += BOZ; R.boz = r; }
      p = Math.round(p / 5) * 5;
    }
    R[r] = { ok: ok[r], p, seri: a.t === 'soru' ? s : on[r].seri || 0, k: a.t === 'soru' && ok[r] ? k : 1, cal: 0 };
  }
  for (const r of 'AB') if (a.t === 'soru' && et(r) === 'cal' && R[karsi(r)].p > 0 && ok[karsi(r)]) { const x = Math.round(R[karsi(r)].p / 2 / 5) * 5; R[karsi(r)].cal -= x; R[r].cal += x; }
  for (const r of 'AB') {
    if (a.t === 'final') { const b = bahisMiktar(on[r].top, a.b?.[r], on[karsi(r)].top); R[r].p = ok[r] ? b : -Math.min(b, on[r].top); R[r].top = Math.max(0, on[r].top + R[r].p); }
    else if (a.t === 'altin') { R[r].p = once === r ? 50 : 0; R[r].top = on[r].top + R[r].p; }
    else R[r].top = on[r].top + R[r].p + R[r].cal;
  }
  R.once = once; return R;
}
/** Şu anki taht sahipleri {konu: 'A'|'B'}: maç başındaki kayıt + bu maçta el değiştirenler */
export function tahtlar(n, oku) { const t = { ...(oku('taht0') || {}) }; for (let i = 1; i <= n; i++) { const x = oku('r/' + i)?.taht; if (x) t[x.k] = x.w; } return t; }
/** Raunt bitti mi, kim aldı? Rauntta daha çok puan toplayan o konunun tahtına oturur. n: rauntun son sorusu, R: onun sonucu */
function tahtBak(n, a, oku, ayar, R) {
  if (!ayar?.duello || a.t !== 'soru' || a.si !== ayar.soru) return; let i = n, k = null; while (i > 1 && oku('adim/' + i)?.t === 'soru') { k = oku('adim/' + i).k || k; i--; } if (!k) return;
  const b = puan(i, oku), fA = R.A.top - b.A.top, fB = R.B.top - b.B.top; if (fA === fB) return; const w = fA > fB ? 'A' : 'B', eski = tahtlar(n - 1, oku)[k] || null;
  R.taht = { k, w, eski }; if (eski && eski !== w) { R[w].top += TAHT; R[w].odul = TAHT; }
}

/* ---------- Jokerler ---------- */
/** Elde kalanlar + bu soruda kullanılan. oku: anahtar okuyucu (shared.get); n: şimdiki adım */
export function jokerler(rol, n, oku) {
  const el = new Set(JOKER), giden = []; let dolan = null, destek = null;
  for (let i = 1; i <= n; i++) {
    const m = oku(`${rol}.j/${i}`), r = oku('r/' + i); if (oku('adim/' + i)?.des === rol) { const g = giden.shift(); if (g) { el.add(g); if (i === n) destek = g; } } if (m) { const k = oku(`${karsi(rol)}.c/${i}`), iade = SALDIRI[m.j] && m.j !== 'cal' && k && k.t <= m.t; if (!iade) { el.delete(m.j); giden.push(m.j); } }
    if (r?.[rol]?.ok && r[rol].seri > 0 && r[rol].seri % 3 === 0 && oku('adim/' + i)?.t === 'soru') { const g = giden.shift(); if (g) { el.add(g); if (i === n) dolan = g; } }
  }
  return { el, bu: oku(`${rol}.j/${n}`)?.j || null, dolan, destek };
}
export const uyar = (j, q) => !q ? false : j === 'yari' ? q.f === 'dort' || q.f === 'gorsel' : j === 'karistir' ? ['dort', 'gorsel', 'sira', 'once'].includes(q.f) : j === 'sis' || j === 'cal' || j === 'buz';
/** Yarı yarıya: silinecek iki yanlış seçenek */
export const yariSil = (tohum, n, rol, q) => rng(tohum + '/yari/' + n + rol).shuffle([1, 2, 3]).slice(0, 2);

/* ---------- Akış: kurucu sıradaki adımı üretir ---------- */
const agirlik = (sev, si, S, son) => son ? [0, 1, 3] : sev === 'kolay' ? [3, 1.4, 0] : sev === 'zor' ? [0, 2, 3] : si === 1 ? [2.2, 3, .5] : si >= S - 1 ? [.4, 2.6, 2.4] : [1, 3, 1.4];
/** oku: shared.get, sec: hafiza.sec, tohum: ctx.seed, ayar. → sıradaki adım (at'siz) ya da null */
export function sonraki(n, oku, ayar, tohum, sec) {
  const a = n ? oku('adim/' + n) : null, r = n ? oku('r/' + n) : null, zar = rng(tohum + '/adim/' + (n + 1)), adimlar = []; for (let i = 1; i <= n; i++) adimlar.push(oku('adim/' + i));
  const soruAdimi = (ra, si, k) => { const oz = si === ayar.soru, no = (ra - 1) * ayar.soru + si, cift = ra === ayar.raunt && ayar.raunt > 1; let f = null, id;
    if (oz) { const eski = adimlar.filter(x => x?.oz).map(x => x.oz), kal = OZEL.filter(x => !eski.includes(x)); f = zar.pick(kal.length ? kal : OZEL); id = sec(f, agirlik(ayar.sev, si, ayar.soru), zar); }
    else { if (!k) { const son = adimlar.filter(x => x?.k && x.t === 'soru').slice(-5).map(x => x.k); k = zar.pick(KATLAR.filter(x => !son.includes(x))); } id = sec(k, agirlik(ayar.sev, si, ayar.soru), zar); }
    const p = puan(n, oku), des = ayar.joker && cift && si === 1 && Math.abs(p.A.top - p.B.top) >= 250 ? p.A.top < p.B.top ? 'A' : 'B' : undefined; // son raunda belirgin geride giren bir jokerini geri alır
    return { t: 'soru', ra, si, no, des, q: id, k: oz ? undefined : k, oz: f || undefined, cift: cift || undefined }; };
  const raunt = ra => { if (!ayar.duello) return soruAdimi(ra, 1); const cikan = new Set(adimlar.filter(x => x?.t === 'soru' && x.k).map(x => x.k)), gor = new Set(adimlar.filter(x => x?.t === 'kat').flatMap(x => x.o)), l = zar.shuffle(KATLAR.filter(k => !cikan.has(k))); l.sort((x, y) => gor.has(x) - gor.has(y)); return { t: 'kat', ra, o: l.slice(0, 4) }; };
  if (!a) return raunt(1);
  if (a.t === 'kat') return r.kat ? soruAdimi(a.ra, 1, r.kat) : { t: 'hizli', ra: a.ra, q: sec('dy', [3, 2, 0], zar), ka: r.A, kb: r.B };
  if (a.t === 'hizli') return soruAdimi(a.ra, 1, r.kat);
  if (a.t === 'soru') { if (a.si < ayar.soru) return soruAdimi(a.ra, a.si + 1, a.k); if (a.ra < ayar.raunt) return raunt(a.ra + 1); const son = adimlar.filter(x => x?.k).map(x => x.k); return { t: 'bahis', k: zar.pick(KATLAR.filter(k => !son.includes(k)).length ? KATLAR.filter(k => !son.includes(k)) : KATLAR) }; }
  if (a.t === 'bahis') return { t: 'final', k: a.k, no: toplamSoru(ayar), q: sec(a.k, agirlik(ayar.sev, 0, 0, ayar.sev !== 'kolay'), zar), b: { A: r.A, B: r.B } };
  const esit = r.A.top === r.B.top, altin = adimlar.filter(x => x?.t === 'altin').length;
  if (esit && altin < 3) return { t: 'altin', no: altin + 1, q: sec('dy', [1, 3, 2], zar) };
  return null;
}
/** Adım tamam mı, sonucu ne? s: ortak saat. → sonuç kaydı ya da null */
export function kapat(n, a, oku, tohum, s, ayar) {
  const c = { A: oku('A.c/' + n) || null, B: oku('B.c/' + n) || null }, q = a.q ? soru(a.q) : null, z = sureler(a, q), gecti = s - a.at > z.ac + z.sure + T.gec; if ((!c.A || !c.B) && !gecti) return null;
  const zar = rng(tohum + '/kapat/' + n), on = puan(n - 1, oku);
  if (a.t === 'kat') { const A = a.o.includes(c.A?.i) ? c.A.i : zar.pick(a.o), B = a.o.includes(c.B?.i) ? c.B.i : zar.pick(a.o); return { A, B, kat: A === B ? A : null }; }
  if (a.t === 'bahis') { const g = x => [0, 25, 50, 100].includes(x?.i) ? x.i : 25; return { A: g(c.A), B: g(c.B) }; }
  const j = { A: oku('A.j/' + n) || null, B: oku('B.j/' + n) || null }, R = hesap(a, q, c, j, on, z.sure);
  if (a.t === 'hizli') { const w = R.once; R.kat = w ? a[w === 'A' ? 'ka' : 'kb'] : zar.pick([a.ka, a.kb]); }
  tahtBak(n, a, oku, ayar, R);
  return R;
}
/** n. adımın sonunda puan ve seri */
export function puan(n, oku) { for (let i = n; i > 0; i--) { const r = oku('r/' + i); if (r?.A?.top != null) return { A: { top: r.A.top, seri: r.A.seri }, B: { top: r.B.top, seri: r.B.seri } }; } return { A: { top: 0, seri: 0 }, B: { top: 0, seri: 0 } }; }
/** Maç özeti: sonuç ekranı için sayılar */
export function ozet(n, oku) {
  const o = { A: { d: 0, enSeri: 0, hiz: null, cal: 0, jok: 0 }, B: { d: 0, enSeri: 0, hiz: null, cal: 0, jok: 0 }, soru: 0, raunt: [] }; let ra = 0, bas = { A: 0, B: 0 }, son = { A: 0, B: 0 };
  for (let i = 1; i <= n; i++) { const a = oku('adim/' + i), r = oku('r/' + i); if (!a || !r || !a.q || a.t === 'hizli') continue; const b = a.t === 'soru' ? a.ra : 99; if (b !== ra) { if (ra) o.raunt.push({ A: son.A - bas.A, B: son.B - bas.B }); bas = { ...son }; ra = b; } o.soru++; for (const k of 'AB') { son[k] = r[k].top; if (r[k].ok) { o[k].d++; const t = oku(`${k}.c/${i}`)?.t; if (t != null && a.t !== 'altin' && !a.oz) o[k].hiz = Math.min(o[k].hiz ?? 99, t); } o[k].enSeri = Math.max(o[k].enSeri, r[k].seri || 0); o[k].cal += Math.max(0, r[k].cal || 0); if (oku(`${k}.j/${i}`)) o[k].jok++; } }
  if (ra) o.raunt.push({ A: son.A - bas.A, B: son.B - bas.B }); return o;
}
