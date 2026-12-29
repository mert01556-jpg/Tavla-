// Botun ve otomatik oyuncunun aklı. Cevaba bakmaz: panoda görünen harflere uyan sözleri, bir insan gibi “duymuşluğu” ölçüsünde hatırlar.
import { rng, clamp } from '../../core/util.js';
import { SESLI, SESSIZ, karsi, sesli, gizli, harfSayisi, cevirir, sesliAlir, hizAcik, uygun, harfMi, fiyat } from './motor.js';

const AY = { //  bilir: sözü tanıma olasılığı; esik: kaçta kaçı açılınca çözer; zilEsik; dusun: karar süresi; tus: harf yazma hızı
  // yanil: emin olmadan zile basıp dilinin sürçme olasılığı (blöf gibi görünür)
  kolay: { bilir: .5, esik: .80, zil: .8, zilIhtimal: .4, dusun: [2.4, 5.0], tus: [.5, .9], sasma: .35, hiz: .72, yanil: .2 },
  orta: { bilir: .74, esik: .66, zil: .58, zilIhtimal: .5, dusun: [1.7, 3.8], tus: [.32, .6], sasma: .16, hiz: .56, yanil: .12 },
  zor: { bilir: .93, esik: .54, zil: .46, zilIhtimal: .62, dusun: [1.1, 2.7], tus: [.2, .4], sasma: .05, hiz: .42, yanil: .06 },
};
const SIK = 'RLNKTMSDYBŞZGÇHPVCĞFJ', SIKS = 'AEİIUOÜÖ';

/** eyle: {surukle(a), cevir(v), harf(h), sesli(h), coz(), gec(), joker(b), kehanet(v), zil(), hizzil(), yaz(metin), cevap(metin)} */
export function createBeyin(ctx, { rol = ctx.role, zor = 'orta', durum, ay, banka, eyle }) {
  const Z = AY[zor] || AY.orta, S = () => durum(), r = rng('huy' + ctx.seed + rol); let plan = '', ip = [], acik = true, son = -1, zilTur = 0;
  const ara = ([a, b]) => a + Math.random() * (b - a), bekle = (sn, f) => ip.push(ctx.after(Math.max(0, sn) * 1000, () => { if (acik) f(); })), dur = () => { for (const f of ip) f(); ip = []; };
  const duymus = id => rng(`${ctx.seed}:${rol}:duy:${id}`)() < Z.bilir;
  /** Görünen harflere uyan sözler */
  function adaylar(s, acikS) { const yok = new Set(s.cagrilan), A = acikS || s.acik; return banka().filter(b => b.k === s.k && b.t.length === s.t.length && [...b.t].every((c, i) => !harfMi(s.t[i]) ? c === s.t[i] : harfMi(c) && (A.has(i) ? c === s.t[i] : !yok.has(c)))); }
  const oran = (s, A) => (A ? A.size : s.acik.size) / Math.max(1, harfSayisi(s));
  /** Aklına gelen söz; yoksa null */
  function hatirla(s, esik, A) { const o = oran(s, A); if (o < esik) return null; const l = adaylar(s, A).filter(b => duymus(b.id) || o > .86); return l.length === 1 || (l.length && o > esik + .15 && Math.random() < .5) ? l[Math.floor(Math.random() * l.length)] : null; }
  /** Doğru hatırlayamayan insan: söz aklında ama birkaç harfi başka */
  const surc = (s, t) => { const g = gizli(s), a = [...t], n = Math.max(1, Math.round(g.length * .3)); for (let i = 0; i < n && g.length; i++) { const k = g[Math.floor(Math.random() * g.length)]; a[k] = sec(sesli(a[k]) ? [...SESLI] : [...SESSIZ], sesli(a[k]) ? SIKS : SIK); } return a.join(''); };
  const sec = (l, sira) => { const x = [...sira].filter(h => l.includes(h)); if (!x.length) return l[0]; return x[Math.random() < Z.sasma ? Math.floor(Math.random() * x.length) : Math.min(x.length - 1, Math.floor(Math.random() * Math.random() * 4))]; };
  function harfSec(s, kume, sira) { const l = [...kume].filter(h => !s.cagrilan.includes(h)); const a = zor === 'kolay' ? [] : adaylar(s).filter(b => duymus(b.id)); if (a.length && a.length < 5) { const b = a[0], g = gizli(s).map(i => b.t[i]).filter(h => l.includes(h)); if (g.length) return g.sort((x, y) => g.filter(k => k === y).length - g.filter(k => k === x).length)[0]; } return sec(l, sira); }
  function yaz(cevap, l, basla, bitir) { let m = ''; const adim = () => { if (m.length >= l.length) return bekle(.3, () => bitir(m)); m += cevap ? cevap[l[m.length]] : SIK[Math.floor(Math.random() * 9)]; eyle.yaz(m); bekle(ara(Z.tus), adim); }; bekle(basla, adim); }

  function bak(t) {
    const s = S(); if (!acik || !s.t || s.faz === 'bitti') return; const an = s.hn + s.faz; if (an !== plan) { plan = an; dur(); planla(s, t); }
    if (s.faz === 'hiz') { const k = hizAcik(s, t); if (k !== son) { son = k; if (k >= s.hiz.kilit[rol]) { const A = new Set(s.hiz.sira.slice(0, k)), geri = Math.abs(s.top.A - s.top.B), sinir = s.hiz.no >= ay.hiz.length && s.hiz.v >= geri * 1.4 ? Math.min(Z.hiz, Math.max(.3, 1 - geri / s.hiz.v - .06)) : Z.hiz, c = hatirla(s, sinir, A); /* son söz: geride olan fark kapanabilirken risk alır, öndeki de bunu bilir */ if (c) bekle(.25 + Math.random() * 1.1, () => { eyle.hizzil(); aklim = Math.random() < Z.yanil ? surc({ ...s, acik: A }, c.t) : c.t; }); else if (oran(s, A) > .4 && Math.random() < Z.yanil * .16) { const b = adaylar(s, A), y = b[Math.floor(Math.random() * b.length)]; if (y) bekle(.4, () => { eyle.hizzil(); aklim = surc({ ...s, acik: A }, y.t); }); } } } } else son = -1;
  }
  let aklim = null;
  function planla(s, t) {
    const bas = Math.max(0, s.bas - t), benim = s.sira === rol;
    if (s.faz === 'yaz') { if (s.yaz.kim === rol) { const l = s.yaz.l, c = aklim || hatirla(s, 0)?.t || null; aklim = null; yaz(c, l, bas + .5, m => eyle.cevap(m)); } return; }
    aklim = null; if (s.faz === 'turson') { bekle(bas + 2.4 + Math.random() * 2, () => eyle.hazir()); return; }
    if (!['karar', 'harf', 'joker'].includes(s.faz)) return; const d = ara(Z.dusun);
    if (benim) {
      if (s.faz === 'joker') return bekle(bas + 1.2 + Math.random() * 1.6, () => eyle.joker(s.jneden === 'iflas' ? s.kasa[rol] >= 400 : s.joker[rol] > 1 || oran(s) > .4 || Math.random() < .4));
      if (s.faz === 'harf') return bekle(bas + d * .8, () => eyle.harf(harfSec(s, SESSIZ, SIK)));
      const c = hatirla(s, Z.esik); if (c && (s.kasa[rol] > 300 || oran(s) > .8 || !cevirir(s))) return bekle(bas + d, () => { aklim = c.t; eyle.coz(); });
      if (s.kasa[rol] >= fiyat(s) * 2 && sesliAlir(s) && oran(s) < .8 && Math.random() < .42) return bekle(bas + d, () => eyle.sesli(harfSec(s, SESLI, SIKS)));
      if (!cevirir(s)) return bekle(bas + d, () => { if (s.kasa[rol] >= fiyat(s) && sesliAlir(s)) eyle.sesli(harfSec(s, SESLI, SIKS)); else if (oran(s) > .8) { aklim = adaylar(s)[0]?.t; eyle.coz(); } else eyle.gec(); });
      return bekle(bas + d, () => { // çarkı parmağıyla biraz çekip bırakır
        const a0 = s.aci, geri = -.12 - Math.random() * .3; for (let i = 1; i <= 8; i++) bekle(i * .05, () => eyle.surukle(a0 + geri * Math.sin(i / 8 * Math.PI * .6))); bekle(.5, () => eyle.cevir(5 + Math.random() * 9)); });
    }
    // beklerken: kehanet ve zil
    if (s.faz === 'karar' && cevirir(s) && Math.random() < .8) bekle(.8 + Math.random() * 1.6, () => { const x = r(); eyle.kehanet(x < .34 ? 'dusuk' : x < .6 ? 'yuksek' : x < .84 ? 'surpriz' : 'batak'); });
    if (s.faz === 'harf' && !s.hkeh && Math.random() < .7) bekle(bas + .5 + Math.random() * 1.4, () => eyle.kehanet(Math.random() < .3 + oran(s) * .45 ? 'yok' : 'var'));
    if (s.zil[rol] && zilTur !== s.tur + '-' + s.zil[rol]) { const h = hatirla(s, Z.zil), odul = s.kasa[karsi(rol)] + s.kasa[rol], b = !h && oran(s) > Z.zil && Math.random() < Z.yanil * .5 ? adaylar(s) : []; const c = h && Math.random() >= Z.yanil ? h : (h || b.length) ? { t: surc(s, (h || b[Math.floor(Math.random() * b.length)]).t) } : null; if (c && odul >= 500 && Math.random() < Z.zilIhtimal) bekle(Math.max(bas, s.zilAt - t) + .6 + Math.random() * 1.8, () => { zilTur = s.tur + '-' + s.zil[rol]; aklim = c.t; eyle.zil(); }); }
  }
  const stop = ctx.every(120, () => ctx.running && bak(ctx.time()));
  return { destroy() { acik = false; dur(); stop?.(); } };
}
