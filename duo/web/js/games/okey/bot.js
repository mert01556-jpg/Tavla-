// Bot ve otomatik oyuncu. Masayı yalnız ortak kayıttan kurar; kendi elinden ve açık taşlardan başkasına bakmaz.
import * as M from './motor.js';
import { yerdenAl, atilacak, diz, katlaMi, kabulMu } from './zeka.js';
import { uydur, bosRaf, taslari, cikar, yerAc, yuvasi } from './istaka.js';

const HUY = { kolay: { cek: [900, 2300], at: [1500, 3800], kar: .5 }, orta: { cek: [750, 1900], at: [1300, 3400], kar: .35 }, zor: { cek: [550, 1400], at: [900, 2600], kar: .2 } };
export function createBot(ctx, view) {
  const sev = HUY[ctx.params?.bot] ? ctx.params.bot : 'orta', tavan = M.katTavan(ctx.params?.hedef ?? 6, ctx.params?.kat), S = HUY[sev], R = (a, b) => a + Math.random() * (b - a), ben = ctx.role, o = ctx.partnerRole; let s = null, raf = bosRaf(2, 15), mesgul = false, olu = false, sonDz = 0, cagri = 0;
  const yolla = (sur = null) => ctx.state('rk', { r: raf, s: sur });
  const oku = () => { const no = ctx.shared.get('no', -1); if (no < 0) return false; if (!s || s.no !== no) { s = M.yeniEl(ctx.seed, no, tavan); raf = diz([...s.el[ben]].sort(() => Math.random() - .5), s.ok); if (Math.random() < S.kar) { const l = taslari([raf[0]]).sort(() => Math.random() - .5); raf[0] = raf[0].map(i => i < 0 ? i : l.pop()); } yolla(); mesgul = false; } for (let m; (m = ctx.shared.get(`h/${no}/${s.n}`)) && M.gecerli(s, s.sira, m);) M.uygula(s, s.sira, m); return true; };
  const yaz = m => { ctx.shared.set(`h/${s.no}/${s.n}`, { ...m, z: Math.round(ctx.time() * 100) / 100 }); oku(); raf = uydur(raf, s.el[ben], s.ok, false); yolla(); };
  const sonra = (ms, f) => { const c = ++cagri; ctx.after(ms, () => { if (!olu && c === cagri) f(); }); };
  /** Taşı ıstakadan masaya parmakla götürür gibi: partner canlı izler */
  const surukle = (i, bitis, f) => { let k = 0; const N = 7, x0 = R(.25, .75); const adim = () => { if (olu) return; k++; yolla([i, x0 + ((bitis ? .5 : .84) - x0) * k / N, k / N * .8]); if (k < N) ctx.after(55, adim); else f(); }; adim(); };
  function dusun() {
    if (olu || mesgul || !ctx.running || !oku()) return; if (s.bitti) { const k = `${ben}.d`; if (ctx.shared.get(k, 0) <= s.no) { mesgul = true; sonra(R(5200, 7000), () => { mesgul = false; if (s?.bitti) ctx.shared.set(k, s.no + 1); }); } return; }
    const z = ctx.shared.get('e/' + s.no)?.z ?? 0, t = ctx.time(); if (t < z + 4.1) return;
    if (s.sira !== ben) { if (t - sonDz > 5 && Math.random() < .02) { sonDz = t; const l = taslari(raf), i = l[Math.random() * l.length | 0], bos = cikar(raf, [i]), r = Math.random() * 2 | 0, y = yerAc(bos[r], [i], Math.random() * 14), x0 = (yuvasi(raf, i)[1] + .5) / 15; if (y) { mesgul = true; let k = 0; const f = () => { if (olu) return; if (k++ < 7) { yolla([i, x0 + ((y.k + .5) / 15 - x0) * k / 7, .08]); ctx.after(60, f); } else { bos[r] = y.l; raf = bos; yolla(); mesgul = false; } }; f(); } } return; }
    mesgul = true; const n = s.n, gec = f => () => { mesgul = false; if (s && s.n === n && s.sira === ben && !s.bitti) f(); };
    if (M.gosterebilir(s, ben) && Math.random() < (sev === 'kolay' ? .6 : 1)) return sonra(R(900, 1700), gec(() => yaz({ t: 'g' })));
    if (s.faz === 'kat') return sonra(R(1900, 4200), gec(() => yaz({ t: 'v', k: kabulMu(s, ben, sev, view?.skor?.()[ben]) ? 1 : 0 })));
    if (M.katlayabilir(s, ben) && katlaMi(s, ben, sev)) return sonra(R(1300, 2600), gec(() => yaz({ t: 'k' })));
    if (s.faz === 'cek') { const al = yerdenAl(s, ben, sev); return sonra(R(...S.cek) * (al ? 1.15 : 1), gec(() => yaz({ t: 'c', k: al ? 'y' : 'd' }))); }
    const a = atilacak(s, ben, sev), zor = (a.sira?.length || 1) > 2 ? 1.25 : 1; if (Math.random() < .4) { raf = diz(s.el[ben], s.ok); yolla(); }
    sonra(a.bit ? R(900, 1500) : R(...S.at) * zor, gec(() => { mesgul = true; surukle(a.i, a.bit, gec(() => yaz({ t: a.bit ? 'b' : 'a', i: a.i }))); }));
  }
  ctx.every(120, dusun); return { start() { oku(); }, pause() {}, resume() { mesgul = false; cagri++; }, destroy() { olu = true; }, get durum() { return s; } };
}
