// Bot: kendi ctx'iyle oynar; yalnız kendi ıstakasını ve açık tahtayı kullanır (zeka.js). Mayının yerini bilmez.
import { kur } from './kayit.js';
import { AYAR, karar, mayinYeri } from './zeka.js';
import { IDDIA, oteki } from './motor.js';
import { sozleri, SN, GEC, ILKUZ } from './hizli.js';

export function createBot(ctx, view) {
  const zor = AYAR[ctx.params.bot] ? ctx.params.bot : 'orta', A = AYAR[zor], r = ctx.role; let olu = false, plan = '', mesgul = false; const R = (a, b) => a + Math.random() * (b - a), bekle = ms => new Promise(f => ctx.after(ms, f)); let durtuldu = false;
  ctx.on('durt', () => { durtuldu = true; });
  let idN = -1, son = null; // partnerinin ortalamasına bakıp iddiaya girer
  function iddia(s) { if (!s.surpriz || s.bekle || s.n < 1 || idN === s.n) return; idN = s.n; if (Math.random() < .45) return; ctx.after(R(1800, 5200), () => { if (olu || ctx.shared.get('q/' + s.n) != null || ctx.shared.get('m/' + s.n)) return; const l = s.kayit.filter(x => x.p === oteki(r) && x.t === 'k').map(x => x.puan), v = (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 14) + R(-9, 9); ctx.shared.set('q/' + s.n, Math.max(0, IDDIA.findIndex(x => v < x[1] + 1))); }); }
  async function tahta() {
    if (olu || mesgul || !ctx.running) return; const bas = ctx.shared.get('bas'); if (!bas) return; if (!son || ctx.shared.get('m/' + son.n)) son = kur(ctx, bas).s; const s = son; if (s.bitti) return; if (s.sira !== r) return iddia(s); if ( plan === String(s.n) || !view.hazir(s.n)) return; plan = String(s.n); mesgul = true;
    const yaz = m => { if (!olu && kur(ctx, bas).s.n === s.n) ctx.shared.set('m/' + s.n, { ...m, ...(m.t !== 'm' && ctx.shared.get('q/' + s.n) != null ? { q: ctx.shared.get('q/' + s.n) } : {}), z: Math.round(ctx.time() * 10) / 10 }); }, el = (c, t) => ctx.state('el', { n: s.n, c, t });
    try {
      if (s.bekle) { await bekle(R(1600, 3400)); yaz({ t: 'm', c: mayinYeri({ ...s, mayin: [] }) }); return; }
      const t0 = ctx.time(), k = await karar(s, r, zor, Math.random, () => olu); if (olu) return; durtuldu = false; let sure = R(...A.dusun) + (k.t === 'k' ? k.p.length * .3 : 2) + (s.n < 2 ? 1.5 : 0); if (+ctx.params.sure) sure = Math.min(sure, +ctx.params.sure * (s.yarim[r] ? .5 : 1) * .55);
      // insan gibi: ara sıra bir harfi kaldırır, bakar, vazgeçer
      const N = s.N, or = k.t === 'k' ? k.p[0][0] : N * N >> 1, gz = (c, d = 1.2) => [+((c % N) + .5 + R(-d, d)).toFixed(2), +((c / N | 0) + .5 + R(-d, d)).toFixed(2)]; const dizSn = k.t === 'k' ? k.p.length * .42 : 0; let once = Math.max(.6, sure - dizSn - (ctx.time() - t0));
      while (once > .5 && !durtuldu) { const d = Math.min(once, R(1.1, 2.6)); await bekle(d * 1000); once -= d; if (olu) return; if (Math.random() < .4 && once > 1.4) { for (let i = 0; i < 4; i++) { el([], gz(or, 2.4)); await bekle(170); } el([], null); once -= .7; } }
      if (k.t !== 'k') return void yaz(k); const c = []; for (const q of k.p) { el(c, gz(q[0], .5)); await bekle(R(130, 240)); c.push(q[0]); el(c.slice(), null); await bekle(R(120, 260)); if (olu) return; } await bekle(R(300, 800)); yaz({ t: 'k', p: k.p });
    } catch (e) { console.error(e); yaz({ t: 'p' }); } finally { mesgul = false; }
  }
  async function hizli() {
    if (olu || mesgul || !ctx.running) return; const t = ctx.shared.get('tur'); if (!t || ctx.time() < t.t0 || plan === 't' + t.r || ctx.shared.get('son/' + t.r)) return; plan = 't' + t.r; mesgul = true; const H = A.hizli, liste = () => sozleri(t, { yay: H.yay, uz: H.uz, gizli: t.k === 'gec' && ctx.time() < t.t0 + GEC }), acik = () => !olu && ctx.time() < t.t0 + SN - .5 && !ctx.shared.get('son/' + t.r);
    try {
      let en = 0, ilk = null; const hedef = zor === 'zor' ? [.45, .16, .03, 0] : zor === 'orta' ? [.75, .42, .18] : [.95, .7, .5]; let sr = R(3, 7);
      for (const q of hedef) { await bekle(sr * 1000); if (!acik()) return; const l = liste(), w = l[Math.min(l.length - 1, Math.floor(l.length * q + Math.random() * 3))]; if (!w || w.p <= en) { sr = R(...H.ara) * .5; continue; } for (let i = 1; i <= w.k.length; i++) { ctx.state('hz', { r: t.r, n: i }); await bekle(R(140, 330)); if (!acik()) return; } await bekle(300); if (!acik()) return; en = w.p; const an = +(ctx.time() - t.t0).toFixed(1); if (w.k.length >= ILKUZ) ilk ??= an; ctx.shared.set(r + '.k', { r: t.r, k: w.k, p: w.p, t: an, i: ilk }); ctx.state('hz', { r: t.r, n: 0 }); const f = ctx.shared.get(r + '.f') || 0; if (f < 2 && Math.random() < .22) { await bekle(R(900, 2600)); if (!acik()) return; ctx.shared.set(r + '.f', f + 1); ctx.send('firtina', t.r); } sr = R(...H.ara); }
      await bekle(R(3000, 8000)); if (acik() && en) ctx.shared.set(r + '.h', t.r);
    } finally { mesgul = false; }
  }
  ctx.every(250, ctx.params.mod === 'hizli' ? hizli : tahta); return { start() {}, pause() {}, resume() {}, destroy() { olu = true; } };
}
