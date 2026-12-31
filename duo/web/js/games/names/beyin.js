// İnsan gibi yazan oyuncu: düşünür, harf harf yazar, takılır, uydurur. Bot da otomatik test oyuncusu da bunu kullanır.
// Yalnız kendi bildiğini kullanır: partnerin cevaplarına bakmaz.
import { sozluk } from '../../shared/sozluk.js';
import { harfSay, karsi, T, zincirHarf, yasakVar } from './kural.js';
import { SAVUN } from './sozler.js';

const Z = {
  kolay: { dus: [5, 13], hiz: 3.4, bos: .24, uydur: .2, harf: 'kolay', oy: .82, veto: .4, yemin: .1, hata: .12 },
  orta: { dus: [3.2, 9.2], hiz: 4.6, bos: .11, uydur: .1, harf: 'orta', oy: .64, veto: .28, yemin: .22, hata: .05 },
  zor: { dus: [2.2, 6.2], hiz: 6.2, bos: .04, uydur: .05, harf: 'zor', oy: .44, veto: .15, yemin: .35, hata: .02 },
};
const EK = { hayvan: [' kuşu', ' balığı', ' böceği'], bitki: [' otu', ' çiçeği', ' dikeni'], yemek: [' çorbası', ' kebabı', ' ezmesi'], esya: [' tutacağı', ' askısı', ' kutusu'], isim: ['han', 'nur', 'cem'], sehir: ['köy', 'hisar', 'pınar'], ulke: ['istan', 'ya Cumhuriyeti', ' Adaları'], meslek: [' ustası', ' danışmanı', ' eğitmeni'], unlu: [' Yıldız', ' Demirkaya', ' Altınses'], film: [' Günlükleri', ' Geceleri', ' Sokağı'] };
const KOK = { isim: 'isim', unlu: 'isim', sehir: 'esya', ulke: 'yemek', esya: 'hayvan', meslek: 'esya', yemek: 'bitki', film: 'sehir' };
const R = (a, b) => a + Math.random() * (b - a), sec = l => l[Math.random() * l.length | 0], sans = p => Math.random() < p;
const ZOR_HARF = 'JIİÖÜVZŞÇLNOUFR';

export function createBeyin(ctx, S, { zor = 'orta', eyle }) {
  const z = Z[zor] || Z.orta, me = ctx.role, o = karsi(me); let n = -1, m = {}, olu = false; const eski = {};
  const cevap = (kat, H, g) => { const l = [], at = []; for (let i = 0; i < 6; i++) { const c = sozluk.ornek(kat, H, { zorluk: z.harf, haric: [...(eski[kat] || []), ...l, ...at] }); if (!c) break; ((g !== 'uzun' || harfSay(c) >= 4) && !yasakVar(c, S.yasak(m.el)) ? l : at).push(c); } if (!l.length) return null; const c = g === 'boy' && zor !== 'kolay' ? l.sort((a, b) => harfSay(b) - harfSay(a))[0] : l[0]; (eski[kat] ||= []).push(c); return c; };
  const uydur = (kat, H) => { const k = sozluk.ornek(KOK[kat] || 'esya', H, { zorluk: 'kolay' }); return k ? k.split(' ')[0] + sec(EK[kat]) : null; };
  const boz = s => { const i = 1 + (Math.random() * (s.length - 2) | 0); return s.length < 5 ? s : sans(.5) ? s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2) : s.slice(0, i) + s.slice(i + 1); };

  function yazmaPlani(f) {
    const { a } = S, el = f.r; m.el = el; const H = S.mak(el).harf, g = S.gorev(el), N = a.kat.length, sira = [...a.kat.keys()]; if (g === 'ters') sira.reverse(); else if (g !== 'zincir' && sans(.35)) { const i = Math.random() * (N - 1) | 0; [sira[i], sira[i + 1]] = [sira[i + 1], sira[i]]; }
    const jk = g === 'joker' ? (a.kat.includes('ulke') ? a.kat.indexOf('ulke') : N - 1) : -1, hiz = 6 / Math.max(6, N) * ({ rahat: 1.15, normal: 1, hizli: .72 }[a.hiz] || 1) * (g === 'simsek' ? .75 : g === 'zincir' ? 1.25 : g === 'yasak' ? 1.15 : 1);
    const zn = []; const is = sira.map(i => { const kat = a.kat[i], h = i === jk ? sec([...'KASMB']) : g === 'zincir' ? zincirHarf(zn, i, H) : H; let c = sans(z.bos) ? null : sans(z.uydur) ? uydur(kat, h) : cevap(kat, h, g); if (c && yasakVar(c, S.yasak(el))) c = null; if (c && g !== 'yasak' && sans(z.hata)) c = boz(c); zn[i] = c || ''; return { i, c, d: R(...z.dus) * hiz, j: i === jk }; });
    for (const x of is.filter(x => !x.c)) if (g !== 'ters' && g !== 'zincir' && sans(.65)) is.push({ i: x.i, c: sans(.35) ? uydur(a.kat[x.i], H) : cevap(a.kat[x.i], H, g), d: R(...z.dus) * 1.3 * hiz, j: false });
    m = { el, is, k: 0, bas: 0, yazi: 0, hazirT: 0 }; if (is[0]) eyle.git?.(is[0].i);
  }
  function yazma(f, t) {
    if (t < f.t) return; if (!m.is) { yazmaPlani(f); m.bas = Math.max(f.t, t - .1) + R(.3, 1.1); } const y = S.yazim(f.r, f.t); if (t > y.son || S.oku(`b/${f.r}/${me}`) != null) return;
    const ac = y.dur != null ? 1.7 : 1, dt = Math.min(.5, t - (m.once ?? t)) * ac; m.once = t; m.gec = (m.gec || 0) + dt; const x = m.is[m.k];
    if (!x) { if (!m.hazirT) m.hazirT = t + R(.5, 1.4); else if (t > m.hazirT) eyle.dur(f.r); return; }
    if (m.gec < x.d) return; if (!x.c) { ileri(); return; } if (x.j && !m.jok) { m.jok = 1; eyle.joker?.(x.i); }
    const l = Math.min(x.c.length, Math.floor((m.gec - x.d) * z.hiz * m.tempo || 0) + 1); if (l !== m.yazi) { m.yazi = l; eyle.yaz(x.i, x.c.slice(0, l)); m.tempo = R(.8, 1.25); } if (l >= x.c.length) ileri();
    function ileri() { m.k++; m.gec = 0; m.yazi = 0; m.tempo = 1; const s = m.is[m.k]; if (s) eyle.git?.(s.i); }
  }
  /** Aynı kafa tahmini: herkesin aklına ilk gelecek cevabı yazdığı sütun. Partnerin kâğıdına bakmaz */
  function tahmin(el) {
    const c = S.oku('s/' + el)?.[me], H = S.mak(el).harf; if (!c) return -1; const l = c.map((x, i) => [x, i]).filter(([x]) => x.d === 'ok'); if (!l.length) return -1;
    const puan = ([x, i]) => { const kat = S.a.kat[i], b = []; for (let n = 0; n < 5; n++) { const o_ = sozluk.ornek(kat, H, { zorluk: 'kolay', haric: b }); if (!o_) break; b.push(o_); } return (b.includes(x.n) ? 1 : 0) + ({ ulke: .5, sehir: .35, hayvan: .3 }[kat] || 0) + Math.random() * (zor === 'kolay' ? 2 : .6); };
    return l.map(x => [puan(x), x[1]]).sort((x, y) => y[0] - x[0])[0][1];
  }
  const bir = (ad, t, a, b, f) => { m[ad] ??= t + R(a, b); if (t > m[ad] && !m[ad + '_']) { m[ad + '_'] = 1; f(); } };
  function tik() {
    if (olu || !ctx.running) return; const f = S.oku('f'), t = ctx.time(); if (!f || t < f.t - 3) return; if (f.n !== n) { n = f.n; m = { tempo: 1 }; }
    if (f.ad === 'mak') { const k = S.mak(f.r); if (k.kol == null) { if (S.ceken(f.r) === me && t > f.t) bir('kol', t, 1.4, 3, () => eyle.kol(f.r)); } else if (k.hd == null) { if (S.ceken(f.r) !== me) bir('hd', t, 1.2, 3.4, () => eyle.harfDur(f.r)); }
      else if (k.secen === me && t > k.gorev) bir('cs', t, 1.6, 4, () => eyle.sutun(f.r, Math.random() * S.a.kat.length | 0)); else if (!k.secen && t > k.son && S.vetoHak(me) && !m['vt' + k.n]) { m['vt' + k.n] = 1; if (ZOR_HARF.includes(k.harf) && sans(z.veto)) ctx.after(R(900, 2300), () => !olu && S.oku('f')?.n === f.n && eyle.veto(f.r)); } }
    else if (f.ad === 'yaz') yazma(f, t);
    else if (f.ad === 'tah') { if (S.oku(`ka/${f.r}/${me}`) == null) bir('ka', t, 1.8, 5, () => eyle.tahmin(f.r, tahmin(f.r))); }
    else if (f.ad === 'ac') { const c = S.oku('s/' + f.r); if (!c || t < f.t + T.karar || S.oku(`p/${f.r}/${f.k}`)) return; const ben = c[me][f.k], onun = c[o][f.k];
      if (ben.d === 'sor') { if (S.oku(`sv/${f.r}/${f.k}/${me}`) == null) bir('sv', t, 1.2, 2.6, () => sans(.85) && eyle.savun(f.r, f.k, sec(SAVUN[S.a.kat[f.k]] || SAVUN.esya))); if (S.oku(`o/${f.r}/${f.k}/${o}`) == null && S.yeminHak(me)) bir('ym', t, 3.4, 6, () => sans(z.yemin) && eyle.yemin(f.r, f.k)); }
      if (onun.d === 'sor' && S.oku(`o/${f.r}/${f.k}/${me}`) == null) bir('oy', t, 2.6, 5.4, () => { let p = z.oy; if (onun.x.split(' ').every(w => sozluk.has(w))) p += .16; if (/mantıklı|Yoksa/.test(onun.i || '')) p += .14; if (S.oku(`sv/${f.r}/${f.k}/${o}`)) p += .14; eyle.oy(f.r, f.k, sans(p)); }); }
    else if (f.ad === 'ara' && f.r < S.a.tur - 1) bir('hz', t, 2.4, 5, () => eyle.hazir(f.r));
  }
  const kapat = ctx.every(90, tik); return { destroy() { olu = true; kapat(); } };
}
