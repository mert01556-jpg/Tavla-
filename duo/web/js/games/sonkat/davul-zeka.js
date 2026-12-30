// Davul Zurna'nın botları: insan gibi geç fark eden koşucu ve ayak sesini dinleyen davulcu. İkisi de yalnız kendi ekranında görüneni bilir.
import { AYAR, YALAN } from './davul-kural.js';
const N = (o, s, r) => o + s * (r() + r() + r() - 1.5) * 1.15;
const TEP = { kolay: [.36, .09], orta: [.31, .06], zor: [.265, .045] }, DALGIN = { kolay: .2, orta: .11, zor: .05 };
/** Koşucu. gor(ad, t): 'don' | 'yalan' | 'arka' ekranda belirdi. bas(t): şimdi parmağı basılı mı */
export function kosucu(zeka, bas, r = Math.random) {
  const [o, s] = TEP[zeka] || TEP.orta, a = AYAR[bas], dik = { kolay: .1, orta: .35, zor: .6 }[zeka] ?? .35; let ac = 0, ac2 = Infinity, kap = Infinity, mola = 0, mb = 0;
  const molaKur = t => { mola = a.kay > .4 || r() < dik * .5 ? t + .9 + r() * 1.6 : Infinity; mb = mola + .25 + a.kay * .7 + r() * .3; };
  return {
    gor(ad, t) { const tp = Math.max(.17, N(o, s, r)) + (r() < (DALGIN[zeka] ?? .1) ? .18 + r() * .2 : 0); if (ad === 'don') { kap = Math.min(kap, t + tp); ac2 = Infinity; } else if (ad === 'yalan') { kap = Math.min(kap, t + tp); ac2 = t + .5 + tp * 1.1; } else { ac = Math.max(ac, t + tp * (1.05 + r() * .5)); if (t > kap) ac = t + tp * (1.05 + r() * .5); kap = ac2 = Infinity; molaKur(ac); } },
    bas(t) { if (t >= kap) { if (t < ac2) return false; ac = ac2; kap = ac2 = Infinity; molaKur(t); } if (t < ac) return false; if (t > mb) molaKur(t); return !(t > mola && t < mb); },
  };
}
/** Davulcu. Her çağrıda ne yapsın: null | 'don' | 'yalan' | 'arka'. ses: koşucunun ayak sesi (0..1, ekrana geldiği kadar) */
export function davulcu(zeka, bas, r = Math.random) {
  const a = AYAR[bas]; let faz = 'cal', t0 = 0, plan = 0, kos = 0, hak = YALAN, yt = Infinity, bk = 0, son = null;
  const kur = t => { faz = 'cal'; t0 = t; kos = 0; const u = r(); plan = a.cal + (zeka === 'kolay' ? .9 + r() * 2.2 : zeka === 'orta' ? (u < .35 ? r() * .4 : .3 + r() * 1.4) : (u < .4 ? r() * .25 : .2 + r() * 1.3)); yt = hak > 0 && r() < (zeka === 'kolay' ? .12 : .24) ? t + a.cal * .6 + r() * .5 : Infinity; };
  return {
    basla: kur, hak: () => hak,
    dusun(t, ses, yakaladi) {
      const dt = son == null ? 0 : Math.max(0, t - son); son = t; if (faz === 'cal') { if (ses > .3) kos += dt; if (t > yt && t - t0 < plan - .7) { yt = Infinity; hak--; plan += .75; return 'yalan'; }
        if (t - t0 >= plan || (zeka === 'zor' && t - t0 > a.cal && kos > .55 && r() < dt * 1.5)) { faz = 'bak'; t0 = t; bk = zeka === 'kolay' ? 1.2 + r() * .5 : .75 + r() * (a.bak - .8); return 'don'; } }
      else if (t - t0 > a.don + (yakaladi ? 1.2 : bk)) { kur(t); return 'arka'; } return null;
    },
  };
}
