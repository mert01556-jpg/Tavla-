// Çarkıfelek kuralları: saf, ekransız. Durum yalnızca kurucunun yazdığı olaylardan (`e/<n>`) kurulur; iki telefon aynı sırayla uygular, aynı sonuca varır.
import { rng, clamp } from '../../core/util.js';

export const TAU = Math.PI * 2, SESLI = 'AEIİOÖUÜ', SESSIZ = 'BCÇDFGĞHJKLMNPRSŞTVYZ', HARFLER = SESLI + SESSIZ;
export const karsi = r => r === 'A' ? 'B' : 'A';
export const sesli = c => SESLI.includes(c), harfMi = c => HARFLER.includes(c);
/** Dilimler: tepeden saat yönünde (assets/games/wheel/cark.webp ile aynı sıra) */
export const CARK = [{ t: 'buyuk', v: 3000 }, { t: 'puan', v: 200 }, { t: 'cal' }, { t: 'puan', v: 400 }, { t: 'kat' }, { t: 'puan', v: 300 }, { t: 'iflas' }, { t: 'puan', v: 500 }, { t: 'hediye' }, { t: 'puan', v: 250 }, { t: 'pas' }, { t: 'puan', v: 600 }, { t: 'joker' }, { t: 'puan', v: 800 }];
export const SEG = TAU / CARK.length, SESLI_FIYAT = 250, CEZA = 500, JOKER_EN = 2, HIZ_ADIM = 1.7, HAK = 3;
export const KEHANET = { dusuk: { t: 'Düşük', d: '200–400', p: 150 }, yuksek: { t: 'Yüksek', d: '500 ve üstü', p: 200 }, surpriz: { t: 'Sürpriz', d: 'Özel dilim', p: 150 }, batak: { t: 'Batar', d: 'İflas ya da pas', p: 300 } };
/** Çark durunca ikinci tahmin: söylenecek harf panoda çıkar mı */
export const HARFTAH = { var: { t: 'Tutar', d: 'Harf panoda var', p: 50 }, yok: { t: 'Iskalar', d: 'Harf panoda yok', p: 200 } };
export const SERI_EN = 3;
/** Üst üste tutan tahmin katlanır: ×1, ×2, ×3 */
export const seriKat = (S, r) => Math.min(SERI_EN, 1 + S.seri[r]);
/** Tur sürprizleri: olay `tur` ile gelir (`oz`), yalnız o tur geçerli */
export const OZEL = {
  altin: { t: 'Altın harf', d: 'Yıldızlı kareyi açana +1.000' },
  indirim: { t: 'Sesli indirimi', d: 'Sesli harf yalnız 100 puan' },
  zil: { t: 'Çifte zil', d: 'Bu tur iki kez zile basabilirsiniz' },
  soygun: { t: 'Büyük soygun', d: 'Çal dilimi bütün kasayı alır' },
  hak: { t: 'Dört hak', d: 'Her sırada dört çevirme' },
  dolu: { t: 'Dolu kasa', d: 'İki kasa da 500 puanla açılır' },
};
export const ALTIN_HARF = 1000;
/** Turun sesli harf fiyatı ve bir sıradaki çevirme hakkı */
export const fiyat = S => S.oz === 'indirim' ? 100 : SESLI_FIYAT, hakki = S => S.oz === 'hak' ? 4 : HAK;
export const kehanetTuttu = (v, d) => v === 'dusuk' ? d.t === 'puan' && d.v <= 400 : v === 'yuksek' ? d.t === 'buyuk' || (d.t === 'puan' && d.v >= 500) : v === 'surpriz' ? ['cal', 'kat', 'hediye', 'joker'].includes(d.t) : d.t === 'iflas' || d.t === 'pas';

const mod = (a, m) => ((a % m) + m) % m;
/** Verilen açıda ibrenin altındaki dilim. Büyük ödülün iki yanı iflastır. */
export function dilimAt(a) { const l = mod(-a, TAU) / SEG, i = Math.floor(l) % CARK.length, f = l - Math.floor(l), d = CARK[i]; return { i, f, d: d.t === 'buyuk' && (f < .25 || f > .75) ? { t: 'iflas' } : d }; }
/** Fiskenin hızından (rad/sn) ve ortak tohumdan dönüş. Aynı girdi iki telefonda aynı çarkı döndürür; hız gösteriyi, tohum sonucu belirler. */
export function donus(v, a0, seed, n) {
  const r = rng(`${seed}:cark:${n}`), yon = v < 0 ? -1 : 1, h = Math.abs(v), g = clamp((h - 3) / 15), D = 3.5 + g * 2 + r() * .4, T = TAU * (1.8 + g * 3.4 + r()); let a1 = a0 + yon * T; const x = dilimAt(a1); let f = clamp(x.f, .07, .93);
  if (CARK[x.i].t === 'buyuk') for (const k of [.25, .75]) if (Math.abs(f - k) < .05) f = k + (f < k ? -.05 : .05);
  a1 -= (f - x.f) * SEG; return { a0, a1, D, p: clamp(h * D / Math.abs(a1 - a0), 2.3, 3.7), ...dilimAt(a1) };
}
export const aci = (d, t) => t <= 0 ? d.a0 : t >= d.D ? d.a1 : d.a0 + (d.a1 - d.a0) * (1 - (1 - t / d.D) ** d.p);

/** Seçenekler */
export function ayarla(p = {}) { const tur = [1, 2, 3, 5].includes(+p.tur) ? +p.tur : 3, tempo = ['rahat', 'normal', 'hizli'].includes(p.tempo) ? p.tempo : 'normal'; return { tur, tempo, kat: ['karisik', 'romantik', 'klasik', 'gezi'].includes(p.kat) ? p.kat : 'karisik', karar: { rahat: 32, normal: 20, hizli: 12 }[tempo], harf: { rahat: 26, normal: 16, hizli: 9 }[tempo], yaz: { rahat: 1.5, normal: 1.15, hizli: .85 }[tempo], hiz: tur < 3 ? [2000, 3500] : [2000, 3000, 4500] }; }
export const KATLAR = { karisik: null, romantik: ['Romantik söz', 'Sevgili hâlleri', 'Şarkı'], klasik: ['Atasözü', 'Deyim', 'Günlük laf'], gezi: ['Yer', 'Yemek', 'Film'] };

export const yeni = () => ({ oz: null, altin: -1, seri: { A: 0, B: 0 }, once: null, n: 0, hn: 0, tur: 0, hak: HAK, faz: 'yok', sira: null, bas: 0, sure: 0, at: 0, kasa: { A: 0, B: 0 }, top: { A: 0, B: 0 }, joker: { A: 0, B: 0 }, zil: { A: 1, B: 1 }, cagrilan: [], acik: new Set(), t: '', k: '', turlar: [], keh: null, bosGec: 0, aci: 0, say: { A: { harf: 0, iflas: 0, coz: 0, enBuyuk: 0, keh: 0 }, B: { harf: 0, iflas: 0, coz: 0, enBuyuk: 0, keh: 0 } } });

const SIK = 'RLNKTMSDYBŞZGÇHPVCĞFJ';
/* ---------- sorgular ---------- */
export const gizli = S => { const l = []; for (let i = 0; i < S.t.length; i++) if (harfMi(S.t[i]) && !S.acik.has(i)) l.push(i); return l; };
export const harfSayisi = S => [...S.t].filter(harfMi).length;
export const sessizVar = S => gizli(S).some(i => !sesli(S.t[i])), sesliVar = S => gizli(S).some(i => sesli(S.t[i]));
/** Sıradaki oyuncu çarkı çevirebilir mi: bir sırada en çok üç çevirme, panoda sessiz harf kalmalı */
export const sesliAlir = S => sesliVar(S) && (cevirir(S) || !S.sonSes); // hak bitince tek sesli harf: partner uzun uzun beklemesin
export const cevirir = S => S.hak > 0 && sessizVar(S);
/** Son tur çift puan: yalnız 3 ve 5 turlukta (2 turlukta ikisi de birer kez başlar, turlar eşit değerde) */
export const sonTurCift = ay => ay.tur > 2;
export const carpan = (S, ay) => !S.hiz && sonTurCift(ay) && S.tur === ay.tur ? 2 : 1;
export const bonus = (S, ay) => (500 + 100 * gizli(S).length) * carpan(S, ay);
/** Hız finalinde t anında kaç harf açık */
export const hizAcik = (S, t) => S.faz !== 'hiz' ? S.hiz.k0 : clamp(S.hiz.k0 + Math.floor((t - S.hiz.t0) / HIZ_ADIM), S.hiz.k0, S.hiz.sira.length);
export const hizDeger = (S, k) => Math.max(200, Math.round(S.hiz.v * (1 - k / S.hiz.sira.length) / 50) * 50);

/** Hamle şu an geçerli mi? UI ve hakem aynı işlevi kullanır. */
export function uygun(S, ay, r, a, t) {
  const benim = S.sira === r, hn = a.hn == null || a.hn === S.hn;
  switch (a.t) {
    case 'cevir': return S.faz === 'karar' && benim && hn && cevirir(S);
    case 'harf': return S.faz === 'harf' && benim && hn && SESSIZ.includes(a.h) && !S.cagrilan.includes(a.h);
    case 'sesli': return S.faz === 'karar' && benim && hn && S.kasa[r] >= fiyat(S) && SESLI.includes(a.h) && !S.cagrilan.includes(a.h) && sesliAlir(S);
    case 'coz': return S.faz === 'karar' && benim && hn;
    case 'gec': return S.faz === 'karar' && benim && hn && !cevirir(S);
    case 'joker': return S.faz === 'joker' && benim && hn;
    case 'kehanet': if (S.hiz) return false; if (HARFTAH[a.v]) return !benim && hn && !S.hkeh && S.faz === 'harf' && t >= S.zilAt - .1; if (!KEHANET[a.v]) return false; if (S.donus?.hn === S.hn && t < S.donus.at + S.donus.D) return S.donus.r !== r && !S.donus.keh && t < S.donus.at + 1.3; return !benim && !S.keh && S.faz === 'karar' && t >= S.zilAt - .1 && cevirir(S);
    case 'zil': return !benim && !S.hiz && (S.faz === 'karar' || S.faz === 'harf') && a.tur === S.tur && S.zil[r] > 0 && t >= S.zilAt - .15;
    case 'hizzil': return S.faz === 'hiz' && a.tur === S.hiz.no && t >= S.hiz.t0 - .1 && hizAcik(S, t) >= S.hiz.kilit[r] && gizli({ ...S, acik: new Set(S.hiz.sira.slice(0, hizAcik(S, t))) }).length > 0;
    case 'cevap': return S.faz === 'yaz' && S.yaz.kim === r && hn;
  } return false;
}

/* ---------- olay uygulama ---------- */
const GERI = ['cevir', 'harf', 'sesli', 'coz', 'gec'];
/** o: { ay, seed, bulmaca:id→{k,t,y} }. Döner: ekranın göstereceği ayrıntı. */
export function uygula(S, e, o) {
  const { ay, seed } = o, d = { t: e.t, r: e.r, at: e.at }; if (e.geri && S.once) { const { n, hn } = S; Object.assign(S, S.once, { n, hn, once: null }); d.geri = true; } // zile, partnerin son hamlesinden önce basılmıştı: o hamle geri alınır
  if (GERI.includes(e.t)) { const { once, son, ...x } = S; S.once = structuredClone(x); S.once.sonAt = e.at; } else if (e.t !== 'kehanet') S.once = null;
  S.n++; if (e.t !== 'kehanet') S.hn++; const M = carpan(S, ay);
  const karar = (r, bas) => { if (S.sira !== r) { S.hak = hakki(S); S.sonSes = false; } S.sira = r; S.faz = 'karar'; S.bas = bas; S.sure = ay.karar; S.keh = S.hkeh = null; S.dilim = null; };
  const gecir = (bas) => { S.bosGec++; karar(karsi(S.sira), bas); d.gecti = S.sira; };
  const ac = h => { const l = []; for (let i = 0; i < S.t.length; i++) if (S.t[i] === h && !S.acik.has(i)) { S.acik.add(i); l.push(i); } if (l.length) S.bosGec = 0; return l; };
  const say = r => S.say[r];
  function tamamla(r, neden, bas) { // turu kazanan
    const z = karsi(r), b = (500 + 100 * d.kalan) * M, c = neden === 'zil' ? Math.floor(S.kasa[z] / 20) * 10 : 0, x = S.kasa[r] + b + c; S.turson = { kim: r, neden, kasa: S.kasa[r], bonus: b, calinan: c, toplam: x, kayip: S.kasa[z] - c }; S.top[r] += x; S.turlar.push({ A: r === 'A' ? x : 0, B: r === 'B' ? x : 0 }); say(r).coz++; say(r).enBuyuk = Math.max(say(r).enBuyuk, x); bitTur(bas); }
  function bitTur(bas) { for (let i = 0; i < S.t.length; i++) if (harfMi(S.t[i])) S.acik.add(i); S.kasa = { A: 0, B: 0 }; S.faz = 'turson'; S.bas = bas; S.sure = 0; S.keh = null; d.turson = S.turson; }
  const jokerli = (neden, bas) => { if (S.joker[S.sira] > 0 && (neden !== 'iflas' || S.kasa[S.sira] > 0)) { S.faz = 'joker'; S.jneden = neden; S.bas = bas; S.sure = 8; d.jokerSor = neden; return true; } return false; };
  const batir = (bas) => { d.giden = S.kasa[S.sira]; S.kasa[S.sira] = 0; gecir(bas); };
  const harfSonuc = (h, bas0) => { S.cagrilan.push(h); d.h = h; d.l = ac(h); if (d.l.includes(S.altin) && S.sira && e.t !== 'ikram') { S.kasa[S.sira] += d.altinHarf = ALTIN_HARF * M; S.altin = -1; } return bas0 + .5 + d.l.length * .32 + .5; };
  const bittiMi = (r, bas) => { if (gizli(S).length) return false; d.kalan = 0; tamamla(r, 'tamam', bas); return true; };

  switch (e.t) {
    case 'tur': { const b = o.bulmaca(e.p); S.oz = OZEL[e.oz] ? e.oz : null; S.altin = -1; Object.assign(S, { tur: e.no, p: e.p, t: b.t, k: b.k, y: b.y, acik: new Set(), cagrilan: [], kasa: { A: 0, B: 0 }, zil: { A: 1, B: 1 }, bosGec: 0, hiz: null, yaz: null, donus: null, turson: null, sira: null });
      if (S.oz === 'zil') S.zil = { A: 2, B: 2 }; if (S.oz === 'dolu') S.kasa = { A: 500, B: 500 }; if (S.oz === 'altin') { const l = gizli(S).filter(i => !sesli(S.t[i]) && !SIK.slice(0, 5).includes(S.t[i])), z = l.length ? l : gizli(S).filter(i => !sesli(S.t[i])); S.altin = z[Math.floor(rng(`${seed}:altin:${S.hn}`)() * z.length)] ?? -1; }
      karar(e.r, e.at + (S.oz ? 4.6 : 3.6)); S.zilAt = S.bas; break; }
    case 'cevir': {
      S.hak--; const r = S.sira, x = donus(e.v, e.a, seed, S.hn); S.donus = { ...x, at: e.at, hn: S.hn, r }; S.aci = x.a1; const son = e.at + x.D; S.zilAt = son; S.hkeh = null; d.donus = S.donus; d.dilim = x.d; S.dilim = x.d; const keh = S.keh, y = x.d; S.donus.keh = !!keh;
      if (keh) kehOde(keh, y); if (y.t === 'puan' || y.t === 'buyuk' || y.t === 'cal' || y.t === 'kat') { S.faz = 'harf'; S.bas = son + .7; S.sure = ay.harf; }
      else if (y.t === 'joker') { d.dolu = S.joker[r] >= JOKER_EN; if (d.dolu) { S.kasa[r] += 500 * M; } else S.joker[r]++; karar(r, son + 1.6); }
      else if (y.t === 'hediye') { const g = gizli(S), h = S.t[g[Math.floor(rng(`${seed}:hediye:${S.hn}`)() * g.length)]]; const b = harfSonuc(h, son + .9); if (!bittiMi(r, b + .4)) karar(r, b); }
      else if (y.t === 'pas') { if (!jokerli('pas', son + .8)) gecir(son + 1.7); }
      else { say(r).iflas++; if (!jokerli('iflas', son + .9)) batir(son + 2.3); } break; }
    case 'kehanet': d.v = e.v; if (HARFTAH[e.v]) S.hkeh = { r: e.r, v: e.v }; else if (S.donus?.hn === S.hn && e.at < S.donus.at + S.donus.D) { S.donus.keh = d.gec = true; S.donus.kehV = { r: e.r, v: e.v }; kehOde(S.donus.kehV, S.donus.d); } else S.keh = { r: e.r, v: e.v }; break;
    case 'harf': {
      const r = S.sira, y = S.dilim, hk = S.hkeh, b = harfSonuc(e.h, e.at), c = d.l.length; d.dilim = y; if (hk) { S.hkeh = null; kehOde(hk, y, c); }
      if (c) { say(r).harf += c; const z = karsi(r);
        if (y.t === 'puan') d.para = y.v * c * M; else if (y.t === 'buyuk') d.para = y.v * M; else if (y.t === 'cal') { d.calinan = S.oz === 'soygun' ? S.kasa[z] : Math.floor(S.kasa[z] / 20) * 10; if (d.calinan) { S.kasa[z] -= d.calinan; d.para = d.calinan; } else d.para = 300 * M; } else d.para = clamp(S.kasa[r], 500 * M, 4000 * M);
        S.kasa[r] += d.para; if (!bittiMi(r, b + .4)) karar(r, b); }
      else if (!jokerli('iska', e.at + 1.2)) gecir(e.at + 1.7); S.zilAt = e.at + .5; break; }
    case 'sesli': { const r = S.sira; if (!cevirir(S)) S.sonSes = true; S.kasa[r] -= d.fiyat = fiyat(S); const b = harfSonuc(e.h, e.at); S.zilAt = e.at + .5; if (d.l.length) { say(r).harf += d.l.length; if (!bittiMi(r, b + .4)) karar(r, b); } else if (!jokerli('iska', e.at + 1.2)) gecir(e.at + 1.7); break; }
    case 'joker': { const nd = S.jneden; d.neden = nd; d.k = e.k; S.zilAt = e.at + .5; if (e.k) { S.joker[S.sira]--; S.hak = Math.max(1, S.hak); S.sonSes = false; karar(S.sira, e.at + 1.2); } else if (nd === 'iflas') batir(e.at + 1.5); else gecir(e.at + .9); break; }
    case 'gec': gecir(e.at + .9); S.zilAt = e.at + .5; break;
    case 'ikram': { const g = gizli(S), fark = new Set(g.map(i => S.t[i])).size; if (fark <= 2) { S.top.A += d.a = Math.floor(S.kasa.A / 20) * 10; S.top.B += d.b = Math.floor(S.kasa.B / 20) * 10; S.turson = { kim: null, neden: 'kimse', A: d.a, B: d.b }; S.turlar.push({ A: d.a, B: d.b }); bitTur(e.at + 1); } else { const h = S.t[g[Math.floor(rng(`${seed}:ikram:${S.hn}`)() * g.length)]]; const b = harfSonuc(h, e.at + .4); karar(S.sira, b); S.zilAt = e.at; } S.bosGec = 0; break; }
    case 'coz': case 'zil': { const z = e.t === 'zil', g = gizli(S); d.onceki = S.faz; S.yaz = { kim: e.r, neden: e.t, l: g, faz: S.faz, sure0: S.sure }; if (z) S.zil[e.r]--; S.faz = 'yaz'; S.bas = e.at + (z ? 1.5 : .7); S.sure = clamp((z ? 6 : 8) + g.length * ay.yaz, 9, 45); break; }
    case 'cevap': {
      const w = S.yaz, r = w.kim, l = w.l; d.y = e.y; d.neden = w.neden; d.kalan = l.length; d.ok = l.every((i, j) => e.y?.[j] === S.t[i]); d.lh = l; S.yaz = null;
      if (S.hiz) { if (d.ok) { const p = hizDeger(S, S.hiz.k0); S.top[r] += p; S.turson = { kim: r, neden: 'hiz', toplam: p }; say(r).coz++; S.turlar[ay.tur][r] += p; bitTur(e.at + 1); } else { S.hiz.kilit[r] = S.hiz.k0 + 4; S.hiz.t0 = e.at + 1.5; S.faz = 'hiz'; S.bas = S.hiz.t0; S.sure = 0; d.kilit = r; } }
      else if (d.ok) tamamla(r, w.neden, e.at + 1.2); else if (w.neden === 'zil') { const z = karsi(r); let c = Math.min(CEZA, S.kasa[r] + S.top[r]); d.ceza = c; const kk = Math.min(c, S.kasa[r]); S.kasa[r] -= kk; S.top[r] -= c - kk; S.kasa[z] += c; S.faz = w.faz; S.bas = e.at + 2; S.sure = w.sure0; S.zilAt = S.bas; }
      else { gecir(e.at + 2); S.zilAt = e.at + 1.2; } break; }
    case 'hiz': { const b = o.bulmaca(e.p); S.oz = null; S.altin = -1; while (S.turlar.length < ay.tur + 1) S.turlar.push({ A: 0, B: 0 }); Object.assign(S, { t: b.t, k: b.k, y: b.y, p: e.p, acik: new Set(), cagrilan: [], yaz: null, donus: null, turson: null, sira: null, kasa: { A: 0, B: 0 }, dilim: null }); S.hiz = { no: e.no, v: e.v, sira: rng(`${seed}:hiz:${e.no}`).shuffle(gizli(S)), k0: 0, t0: e.at + (e.no === 1 ? 5.2 : 3.2), kilit: { A: 0, B: 0 } }; S.faz = 'hiz'; S.bas = S.hiz.t0; S.sure = 0; break; }
    case 'hizzil': { const k = hizAcik(S, e.at); S.hiz.k0 = k; S.acik = new Set(S.hiz.sira.slice(0, k)); const g = gizli(S); S.yaz = { kim: e.r, neden: 'hiz', l: g }; S.faz = 'yaz'; S.bas = e.at + 1; S.sure = clamp(5 + g.length * ay.yaz, 7, 26); d.deger = hizDeger(S, k); break; }
    case 'hizbos': S.turson = { kim: null, neden: 'hiz' }; bitTur(e.at + .6); break;
    case 'bitti': S.faz = 'bitti'; S.bas = e.at; S.kazanan = S.top.A === S.top.B ? null : S.top.A > S.top.B ? 'A' : 'B'; break;
  }
  function kehOde(k, y, c) { const hf = HARFTAH[k.v]; d.keh = { ...k, ok: hf ? (k.v === 'var') === (c > 0) : kehanetTuttu(k.v, y), p: (hf || KEHANET[k.v]).p * M * seriKat(S, k.r), kat: seriKat(S, k.r) }; if (d.keh.ok) { S.top[k.r] += d.keh.p; say(k.r).keh++; d.keh.seri = ++S.seri[k.r]; } else S.seri[k.r] = 0; }
  S.at = e.at; S.son = d; return d;
}

/* ---------- kurucunun kendiliğinden yaptıkları ---------- */
/** Son sözün değeri: fark ne kadar açılmış olursa olsun, erken basan geridekinin dönme umudu vardır */
export const sonDeger = (S, ay) => Math.max(ay.hiz.at(-1), Math.min(20000, Math.ceil(Math.abs(S.top.A - S.top.B) * 1.6 / 500) * 500));
/** Zaman aşımı ve geçişler. Döner: yazılacak olay ya da null. yazilan: yazan oyuncunun ekranda duran harfleri */
export function kendiliginden(S, ay, seed, t, { sec, ozel, yazilan, hazir, pay = .7 }) {
  const doldu = t > S.bas + S.sure + pay, r = rng(`${seed}:oto:${S.hn}`);
  switch (S.faz) {
    case 'yok': return t > .5 ? { t: 'tur', no: 1, r: rng(seed + ':kura').pick(['A', 'B']), p: sec('tur'), oz: ozel?.(1) } : null;
    case 'karar': if (S.bosGec >= 4 && t > S.bas) return { t: 'ikram' }; return !doldu ? null : cevirir(S) ? { t: 'cevir', r: S.sira, v: 7 + r() * 6, a: S.aci } : { t: 'gec', r: S.sira };
    case 'harf': return doldu ? { t: 'harf', r: S.sira, h: [...SIK].filter(h => !S.cagrilan.includes(h))[Math.floor(r() * 3)] || [...SIK].find(h => !S.cagrilan.includes(h)) } : null;
    case 'joker': return doldu ? { t: 'joker', r: S.sira, k: S.jneden === 'iflas' && S.kasa[S.sira] >= 500 } : null;
    case 'yaz': return t > S.bas + S.sure + pay + .6 ? { t: 'cevap', r: S.yaz.kim, y: yazilan || '' } : null;
    case 'hiz': return hizAcik(S, t) >= S.hiz.sira.length && t > S.hiz.t0 + (S.hiz.sira.length - S.hiz.k0) * HIZ_ADIM + 1 ? { t: 'hizbos' } : null;
    case 'turson': { const gec = hazir ? 2.2 : S.hiz ? 5 : 7.5; if (t < S.bas + gec) return null;
      if (!S.hiz && S.tur < ay.tur) { const k = rng(seed + ':kura').pick(['A', 'B']); return { t: 'tur', no: S.tur + 1, r: S.top.A !== S.top.B ? S.top.A < S.top.B ? 'A' : 'B' : S.tur % 2 ? karsi(k) : k, /* geride olan başlar */ p: sec('tur'), oz: ozel?.(S.tur + 1) }; }
      const no = (S.hiz?.no || 0) + 1; if (no <= ay.hiz.length) return { t: 'hiz', no, v: no === ay.hiz.length ? sonDeger(S, ay) : ay.hiz[no - 1], p: sec('hiz') }; if (S.top.A === S.top.B && no <= ay.hiz.length + 2) return { t: 'hiz', no, v: 1000, p: sec('hiz') }; return { t: 'bitti' }; }
  } return null;
}
