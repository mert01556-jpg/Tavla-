// Maçın akışı: ortak kayıttan “şu an ne oluyor” çıkarımı ve kurucunun hakemliği. DOM yok. Belge: docs/oyunlar/names.md
import { rng } from '../../core/util.js';
import { T, DUR, KOZ, SERTIFIKA, sure, karsi, denetleEl, puanla, tertemiz } from './kural.js';

const enAz = (...l) => { l = l.filter(x => x != null); return l.length ? Math.min(...l) : null; };

export function createAkis(ctx, a, P) {
  const oku = k => ctx.shared.get(k), yaz = (k, v) => ctx.shared.set(k, v), hakem = (ctx.isHost || ctx.solo) && !ctx.isBot;
  const ceken = el => (el + rng(ctx.seed + '/kol').int(0, 1)) % 2 ? 'B' : 'A';
  const elPuan = (el, bonus = true) => { const o = { A: 0, B: 0 }, l = []; for (let k = 0; k < a.kat.length; k++) { const p = oku(`p/${el}/${k}`); l.push(p); if (p) { o.A += p.A; o.B += p.B; } } const tz = bonus && l.every(Boolean) ? tertemiz(l, ilkDur(el)) : null; if (tz) o[tz] += SERTIFIKA; return { ...o, tz, l }; };
  const toplam = (son, bonus = true) => { const o = { A: 0, B: 0 }; for (let i = 0; i <= son; i++) { const p = elPuan(i, i < son || bonus); o.A += p.A; o.B += p.B; } return o; };
  const ilkDur = el => { const A = oku(`b/${el}/A`), B = oku(`b/${el}/B`); return A == null && B == null ? null : B == null || A != null && A <= B ? 'A' : 'B'; };
  /** Son elin çift sütununu geride olan seçer; eşitlikte kolu çekmeyen */
  const secen = el => { if (P.gorev[el] !== 'cift' || el !== a.tur - 1 || !el) return null; const t = toplam(el - 1); return t.A === t.B ? karsi(ceken(el)) : t.A < t.B ? 'A' : 'B'; };
  /** Çift sütunun katsayısı: son elde fark KOZ ve üstüyse geride kalanın kozu üç kat */
  const katsayi = el => { if (!secen(el)) return 2; const t = toplam(el - 1); return Math.abs(t.A - t.B) >= KOZ ? 3 : 2; };
  const ciftK = el => { const s = secen(el), c = s && oku('cs/' + el); return s ? (c ? c.k : null) : P.cift[el]; };
  const vetoHak = r => { for (let i = 0; i < a.tur; i++) if (oku(`vt/${i}/${r}`) != null) return false; return true; };

  /** Harf makinesi: kol, durdurma, vetolar ve bunlardan çıkan iniş anları */
  function mak(el) {
    const kol = enAz(oku(`kol/${el}/A`), oku(`kol/${el}/B`)); let hd = enAz(oku(`hd/${el}/A`), oku(`hd/${el}/B`)); if (kol == null) hd = null; if (hd != null) hd = Math.max(hd, kol + .7);
    const inis = hd == null ? null : hd + T.donus, v = inis == null ? [] : ['A', 'B'].map(r => ({ r, t: oku(`vt/${el}/${r}`) })).filter(x => x.t != null).sort((x, y) => x.t - y.t), don = []; let son = inis;
    for (const x of v) { const b = Math.max(son, x.t); don.push({ r: x.r, t: b }); son = b + T.vetoDonus; }
    const gorev = inis == null ? null : inis + T.gorevSon, s = secen(el), cs = oku('cs/' + el); let hazir = null;
    if (son != null) { hazir = Math.max(gorev, son) + T.bak; if (s) hazir = cs ? Math.max(hazir - 2, cs.t + 2.2) : gorev + T.secBekle + 2; }
    return { kol, hd, inis, don, son, gorev, hazir, secen: s, harf: P.harf[el][Math.min(v.length, 2)], n: v.length };
  }
  /** Yazma: başlangıç, bitiş, Dur! diyenler */
  function yazim(el, t0) { const S = sure(a, P.gorev[el]), A = oku(`b/${el}/A`), B = oku(`b/${el}/B`), d = enAz(A, B); let son = t0 + S; if (d != null) son = Math.min(son, d + DUR); if (A != null && B != null) son = Math.min(son, Math.max(A, B) + .8); return { S, dur: d, kim: ilkDur(el), son, A, B }; }
  /** Bir sütunun oylama durumu. x: cevap sahibi */
  function oylama(el, k, c, t0, t) {
    const o = {}; let bekle = false; for (const x of 'AB') { const d = c[x][k].d; if (d === 'ok') o[x] = { ok: true }; else if (d !== 'sor') o[x] = { ok: false }; else { const v = oku(`o/${el}/${k}/${karsi(x)}`), y = oku(`y/${el}/${k}/${x}`); o[x] = y != null ? { ok: true, yemin: 1, oy: 1 } : v ? { ok: !!v.v, oy: 1 } : t > t0 + T.karar + T.oy ? { ok: true, oy: 1, sus: 1 } : { ok: null, oy: 1 }; if (o[x].ok == null) bekle = true; } } return { ...o, bekle };
  }

  /** Kurucu: zamanı gelen adımı yazar. kendi(kat) → çiftin sözlüğü; onKabul(kat, hücre, sahibi) */
  function hakemlik({ kendi, onKabul, bitir }) {
    if (!hakem || !ctx.running) return; const f = oku('f'), t = ctx.time(), ileri = o => yaz('f', { ...o, n: (f?.n || 0) + 1 });
    if (!f) return ileri({ ad: 'mak', r: 0, t: t + .3 }); const el = f.r;
    if (f.ad === 'mak') { const m = mak(el); if (m.kol == null) { if (t > f.t + T.kolBekle) yaz(`kol/${el}/${ctx.role}`, t); } else if (m.hd == null) { if (t > m.kol + T.durBekle) yaz(`hd/${el}/${ctx.role}`, t); } else { if (m.secen && !oku('cs/' + el) && t > m.gorev + T.secBekle) yaz('cs/' + el, { k: P.cift[el], t }); if (t > m.hazir) ileri({ ad: 'yaz', r: el, t: t + T.giris }); } }
    else if (f.ad === 'yaz') { const y = yazim(el, f.t); if (t < y.son + .05) return; const A = oku(`c/${el}/A`), B = oku(`c/${el}/B`); if ((!A || !B) && t < y.son + T.teslimPay) return;
      const tes = { A: A || oku(`d/${el}/A`) || { y: [], j: -1 }, B: B || oku(`d/${el}/B`) || { y: [], j: -1 } }; if (!oku('s/' + el)) yaz('s/' + el, { ...denetleEl(a, mak(el).harf, P.gorev[el], tes, kendi, P.yasak[el]), j: { A: tes.A.j ?? -1, B: tes.B.j ?? -1 } }); ileri({ ad: 'tah', r: el, t: t + 1.2 }); }
    else if (f.ad === 'tah') { const c = oku('s/' + el); if (t > f.t + T.tahmin || t > f.t + 1.5 && 'AB'.split('').every(x => oku(`ka/${el}/${x}`) != null || c[x].every(h => h.d === 'bos'))) ileri({ ad: 'ac', r: el, k: 0, t: t + 1 }); }
    else if (f.ad === 'ac') { const c = oku('s/' + el), k = f.k, p = oku(`p/${el}/${k}`), bos = c.A[k].d === 'bos' && c.B[k].d === 'bos';
      if (!p) { if (t < f.t + (bos ? T.ikinci : T.karar)) return; const o = oylama(el, k, c, f.t, t); if (o.bekle) return; const ok = { A: o.A.ok, B: o.B.ok }, q = puanla({ A: c.A[k], B: c.B[k] }, ok, { cift: P.gorev[el] === 'cift' && ciftK(el) === k && katsayi(el), boy: P.gorev[el] === 'boy', kalp: { A: oku(`ka/${el}/A`)?.k === k, B: oku(`ka/${el}/B`)?.k === k } });
        yaz(`p/${el}/${k}`, { ...q, ok, y: (o.A.yemin ? 'A' : '') + (o.B.yemin ? 'B' : ''), t: t + (o.A.oy || o.B.oy ? .5 : .1) }); for (const x of 'AB') if (o[x].oy && ok[x] && !o[x].sus && !o[x].yemin) onKabul?.(a.kat[k], c[x][k], x); }
      else if (t > p.t + (bos ? T.bosDamga : T.damga)) ileri(k + 1 < a.kat.length ? { ad: 'ac', r: el, k: k + 1, t: t + .1 } : { ad: 'ara', r: el, t }); }
    else if (f.ad === 'ara') { const bitti = el === a.tur - 1; if (bitti) { if (t > f.t + T.son) bitir?.(); } else if (t > f.t + T.ara || t > f.t + 2 && oku(`hz/${el}/A`) && oku(`hz/${el}/B`)) ileri({ ad: 'mak', r: el + 1, t: t + .3 }); }
  }

  /** Bu tarafın yazabildikleri; insan da bot da aynı kapıdan geçer */
  const r = ctx.role, bir = (k, v) => oku(k) == null ? (yaz(k, v), true) : false;
  const yap = {
    kol: el => ceken(el) === r && mak(el).kol == null && bir(`kol/${el}/${r}`, ctx.time()), harfDur: el => ceken(el) !== r && mak(el).kol != null && mak(el).hd == null && bir(`hd/${el}/${r}`, ctx.time()),
    veto: el => { const m = mak(el), t = ctx.time(); return !!(m.son != null && t > m.son && t < m.hazir - .6 && vetoHak(r) && bir(`vt/${el}/${r}`, t)); }, sutun: (el, k) => secen(el) === r && bir('cs/' + el, { k, t: ctx.time() }),
    taslak: (el, o) => yaz(`d/${el}/${r}`, o), dur: el => bir(`b/${el}/${r}`, +ctx.time().toFixed(2)), teslim: (el, o) => bir(`c/${el}/${r}`, o),
    oy: (el, k, v) => bir(`o/${el}/${k}/${r}`, { v: v ? 1 : 0 }), yemin: (el, k) => yeminHak(r) && bir(`y/${el}/${k}/${r}`, 1), savun: (el, k, x) => { ctx.send('#at', { x, n: 'tatli', d: 2 }); return bir(`sv/${el}/${k}/${r}`, 1); }, hazir: el => bir(`hz/${el}/${r}`, 1), tahmin: (el, k) => bir(`ka/${el}/${r}`, { k }),
  };
  const yeminHak = x => { for (let i = 0; i < a.tur; i++) for (let k = 0; k < a.kat.length; k++) if (oku(`y/${i}/${k}/${x}`) != null) return false; return true; };
  return { a, P, oku, hakem, ceken, elPuan, toplam, ilkDur, secen, ciftK, katsayi, vetoHak, yeminHak, mak, yazim, oylama, hakemlik, yap, gorev: el => P.gorev[el], yasak: el => P.gorev[el] === 'yasak' ? P.yasak[el] : null };
}
