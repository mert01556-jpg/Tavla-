// Ada ekonomisi: ortak kiler, altın, aletler, bağış işleri, siparişler. Her şey ortak kasada; sayaçlar yalnız artar (cihaz başına), bu yüzden çevrimdışı işler toplanarak birleşir.
import { rng, clamp, dayKey } from '../../core/util.js';
import { coupleSeed } from '../../core/session.js';
import { ESYA, EKIN, AGAC, ALET_BEDEL, BAGIS, TARIF, KISI, PARCA, bedel, DK } from './data.js';
import { KOPRU } from './geo.js';
for (const id in KOPRU) if (KOPRU[id].bagis) BAGIS['kopru/' + id] = { ad: KOPRU[id].ad, d: 'Karşıya geçmek için birlikte onarın', al: KOPRU[id].bagis };

/**
 * Anahtarlar: isl/n/<eşya> (giren), isl/u/<eşya> (çıkan), isl/gold + isl/goldspent, isl/tool/<alet> (max), isl/bg/<iş>/<eşya> (bağış), isl/or/<dilim>/<i> (teslim), isl/prod/<gün> (siparişten gelen sevgi)
 */
export function createEcon(S, ctx) {
  // Hoş geldin kiti sayaca yazılmaz: iki telefon adayı çevrimdışıyken ayrı ayrı açsa da kit bir kez sayılır. Eski kayıtta (isl/kitv) sayaçtadır
  const KIT = { 'tohum.havuc': 6, 'tohum.marul': 4, 'tohum.domates': 4, odun: 6, tas: 4 }, kit = id => KIT[id] && S.get('isl/kit', 0) === 2 && !S.getMax('isl/kitv', 0) ? KIT[id] : 0;
  const BAS = 150, dinle = new Set();
  // İki telefon aynı ortak malı çevrimdışıyken ayrı ayrı harcadıysa kasa eksiye iner. Açık, sıradaki kazançta silinir (isl/af/<eşya>, en büyük değer: iki telefonda aynı); yoksa yeni alınan mal görünmeden kaybolurdu
  const ham = id => (id === 'altin' ? BAS + S.count('isl/gold') - S.count('isl/goldspent') : kit(id) + S.count('isl/n/' + id) - S.count('isl/u/' + id)) + S.getMax('isl/af/' + id, 0), kac = id => Math.max(0, ham(id)), gir = (id, n) => { const h = ham(id); if (h < 0) S.max('isl/af/' + id, S.getMax('isl/af/' + id, 0) - h); S.inc(id === 'altin' ? 'isl/gold' : 'isl/n/' + id, n); };
  const E = {
    kac, get altin() { return kac('altin'); }, get sevgi() { return S.hearts; }, get lv() { return S.level.level; },
    /** Bir eşya kazan: uçan yazı için dinleyicilere haber verir */ onKazan(f) { dinle.add(f); return () => dinle.delete(f); },
    ver(id, n = 1, sessiz) { n = Math.round(n); if (!n || !ESYA[id]) return; gir(id, n); if (!sessiz) for (const f of dinle) f(id, n); }, al(id, n = 1) { if (kac(id) < n) return false; S.inc('isl/u/' + id, n); return true; },
    altinVer(n, sessiz) { gir('altin', Math.round(n)); if (!sessiz) for (const f of dinle) f('altin', n); }, altinAl(n) { if (E.altin < n) return false; S.inc('isl/goldspent', Math.round(n)); return true; }, yeter: o => Object.entries(o || {}).every(([k, n]) => kac(k) >= n), eksik: o => Object.entries(o || {}).filter(([k, n]) => kac(k) < n).map(([k, n]) => [k, n - kac(k)]),
    ode(o) { if (!E.yeter(o)) return false; for (const k in o) S.inc('isl/u/' + k, o[k]); return true; }, iade(o) { for (const k in o) if (o[k]) gir(k, o[k]); },
    // aletler: 1..3
    alet: id => Math.max(1, S.getMax('isl/tool/' + id, 1)), aletYukselt(id) { const l = E.alet(id), b = ALET_BEDEL[l]; if (!b || E.altin < b.altin || !E.yeter(b.es)) return false; E.altinAl(b.altin); E.ode(b.es); S.max('isl/tool/' + id, l + 1); return true; },
    // bağış işleri
    bagis: id => { const al = BAGIS[id]?.al || {}, o = {}; for (const k in al) o[k] = Math.min(al[k], S.count(`isl/bg/${id}/${k}`)); return o; }, bitti: id => { const al = BAGIS[id]?.al; if (!al) return true; for (const k in al) if (S.count(`isl/bg/${id}/${k}`) < al[k]) return false; return true; }, oran: id => { const al = BAGIS[id].al, b = E.bagis(id); let a = 0, t = 0; for (const k in al) { a += b[k]; t += al[k]; } return a / t; },
    /** Eldekinden gerekeni bağışla → verilen toplam */ bagisla(id) { const al = BAGIS[id].al, b = E.bagis(id); let n = 0; for (const k in al) { const q = Math.min(al[k] - b[k], kac(k)); if (q > 0) { S.inc('isl/u/' + k, q); S.inc(`isl/bg/${id}/${k}`, q); n += q; } } return n; },
    get evAsama() { return E.bitti('ev/3') && E.bitti('ev/2') && E.bitti('ev/1') ? 3 : E.bitti('ev/2') && E.bitti('ev/1') ? 2 : E.bitti('ev/1') ? 1 : 0; },
    // üretim
    uret(t, n = 1) { const al = {}; for (const k in t.al) al[k] = t.al[k] * n; if (!E.ode(al)) return false; for (const k in t.ver) E.ver(k, t.ver[k] * n); return true; }, uretMax: t => Math.min(...Object.entries(t.al).map(([k, n]) => Math.floor(kac(k) / n))),
    parcaOde: (p, m) => E.ode(bedel(p, m)), parcaYeter: (p, m) => E.yeter(bedel(p, m)),
    /** Pazar fiyatı: her gün üç ürün gözde (×1,6) */ gozde() { const r = rng('gozde' + coupleSeed() + Math.floor(Date.now() / 864e5)), L = [...Object.keys(EKIN).filter(k => EKIN[k].lv <= E.lv + 1), ...Object.keys(AGAC).filter(k => AGAC[k].lv <= E.lv)]; const o = new Set(); while (o.size < Math.min(3, L.length)) o.add(r.pick(L)); return o; }, fiyat(id) { const e = ESYA[id]; return Math.round(e.sat * (e.kok && E.gozde().has(e.kok) && e.tur === 'urun' ? 1.6 : 1)); }, sat(id, n) { n = Math.min(n, kac(id)); if (n < 1) return 0; const f = E.fiyat(id) * n; S.inc('isl/u/' + id, n); E.altinVer(f); return f; },
    // siparişler: 4 saatlik dilimde üç sipariş, ikiniz için aynı
    get dilim() { return Math.floor(Date.now() / (4 * 60 * DK)); }, kalan: () => 4 * 60 * DK - Date.now() % (4 * 60 * DK),
    siparisler() { const d = E.dilim, r = rng(`sip${coupleSeed()}/${d}`), lv = E.lv, U = Object.keys(EKIN).filter(k => EKIN[k].lv <= lv), H = ['cicek', 'mantar', 'bogurtlen', 'odun', 'tas', 'lif', ...(lv > 1 ? ['buket'] : []), ...(lv > 2 ? ['kabuk', 'kil'] : [])], who = [...KISI.keys()], out = []; for (let i = 0; i < 3; i++) { const w = KISI[who.splice(Math.floor(r() * who.length), 1)[0]], es = {}; const n = 1 + (r() < .35 + lv * .03 ? 1 : 0) + (i === 2 ? 1 : 0); while (Object.keys(es).length < n) { const k = r() < .68 ? U[Math.floor(r() ** .8 * U.length)] : H[Math.floor(r() * H.length)]; if (es[k]) continue; const e = ESYA[k], hedef = 26 + lv * 7 + r() * 30; es[k] = clamp(Math.round(hedef / e.sat), 1, k === 'buket' ? 2 : 12); } let f = 0; for (const k in es) f += ESYA[k].sat * es[k]; out.push({ id: `${d}/${i}`, kim: w[0], soz: w[1], es, altin: Math.round(f * 1.75 + 12), sevgi: Math.round(clamp(f * .28, 12, 45)), bitti: S.get(`isl/or/${d}/${i}`, 0) }); } return out; },
    /** Ürünün her kalitesinden say (önce sıradanı verilir) */ kacHer: k => kac(k) + (ESYA[k]?.tur === 'urun' ? kac(k + '.2') + kac(k + '.3') : 0), sipYeter: s => Object.entries(s.es).every(([k, n]) => E.kacHer(k) >= n),
    teslim(s) { if (S.get('isl/or/' + s.id, 0) || !E.sipYeter(s)) return null; let ek = 0; for (const k in s.es) { let n = s.es[k]; for (const [q, b] of [['', 0], ['.2', .5], ['.3', 1.2]]) { const c = Math.min(n, kac(k + q)); if (c) { S.inc('isl/u/' + k + q, c); n -= c; ek += c * ESYA[k].sat * b; } } } S.set('isl/or/' + s.id, ctx.role); const g = 'isl/prod/' + dayKey(), kal = Math.max(0, 150 - S.count(g)), sv = Math.min(kal, s.sevgi), al = Math.round(s.altin + ek); E.altinVer(al); if (sv) { S.inc(g, sv); S.earn(sv); } S.inc('isl/teslim'); return { altin: al, sevgi: sv }; },
    // yapı kiti: baştan gelen hoş geldin sandığı (bir kez, kim önce girerse)
    baslangic() { if (S.get('isl/kit', 0)) return false; S.set('isl/kit', 2); return true; }, TARIF, PARCA,
  }; return E;
}
