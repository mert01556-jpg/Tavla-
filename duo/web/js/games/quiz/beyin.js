// Botun ve otomatik oyuncunun aklı. Kendi rolüyle, `eyle` üzerinden oynar; partnerin gizli cevabına bakmaz, yalnız “kilitledi mi” bilgisini kullanır.
import { rng, clamp } from '../../core/util.js';
import { KATLAR, soru } from './soru/banka.js';
import { sureler, jokerler, uyar, karsi, puan, tahtlar, JOKER } from './motor.js';

const BIL = { kolay: [.70, .46, .26], orta: [.88, .68, .45], zor: [.97, .87, .70] }, HIZ = { kolay: [4.2, 9.2], orta: [2.7, 7.2], zor: [1.5, 5.0] };
const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / .707; };
/** eyle: {goz(v), sec(v), joker(j), gec()} */
export function createBeyin(ctx, { rol = ctx.role, zor = 'orta', eyle }) {
  const oku = k => ctx.shared.get(k), o = karsi(rol), r = rng('huy' + ctx.seed + rol), kar = r.shuffle(KATLAR), sever = new Set(kar.slice(0, 4)), zayif = new Set(kar.slice(4, 7)), cesur = r.range(.6, 1.4); let plan = 0, gecti = 0, ip = [], acik = true, son = null;
  const bekle = (sn, f) => ip.push(ctx.after(Math.max(0, sn) * 1000, () => { if (acik) f(); }));
  const kat = q => q?.k, sans = q => clamp(BIL[zor][q.z - 1] + (sever.has(kat(q)) ? .10 : zayif.has(kat(q)) ? -.14 : 0), .08, .98);
  function gez(sn, liste, varis) { if (liste.length < 2) return; let t = sn * .35; const n = Math.random() < .5 ? 1 : 2; for (let i = 0; i < n; i++) { const v = liste[Math.random() * liste.length | 0]; bekle(t, () => eyle.goz(v)); t += sn * .2; } bekle(sn - .22, () => eyle.goz(varis)); }
  function dusun(n, a) {
    const q = a.q && soru(a.q), z = sureler(a, q), simdi = ctx.time() - a.at, bas = Math.max(0, z.ac - simdi), [h0, h1] = HIZ[zor];
    if (a.t === 'kat') { const th = tahtlar(n, oku), deg = k => sever.has(k) - zayif.has(k) + (th[k] === o ? .6 : 0), l = [...a.o].sort((x, y) => deg(y) - deg(x)), v = Math.random() < .75 ? l[0] : l[1 + (Math.random() * 3 | 0)], t = bas + 1.2 + Math.random() * 2.6; gez(t - bas, a.o, v); bekle(t, () => eyle.sec(v)); return; }
    if (a.t === 'bahis') { const p = puan(n - 1, oku), fark = p[rol].top - p[o].top, x = (sever.has(a.k) ? .25 : zayif.has(a.k) ? -.25 : 0) + cesur * .5 + (fark < 0 ? .3 : -.15) + (Math.random() - .5) * .5, v = fark < -400 || x > .85 ? 100 : x > .5 ? 50 : x > .18 ? 25 : 0, t = bas + 2.2 + Math.random() * 4; gez(t - bas, [0, 25, 50, 100], v); bekle(t, () => eyle.sec(v)); return; }
    const bilir = Math.random() < sans(q), kisa = q.f === 'dy' ? .62 : 1, S = z.sure; let t, v;
    if (q.f === 'tahmin') { const w = (q.ust - q.en) * { kolay: .17, orta: .095, zor: .045 }[zor]; v = clamp(Math.round((q.d + gauss() * w - q.en) / q.adim) * q.adim + q.en, q.en, q.ust); if (zor !== 'kolay' && Math.random() < .12) v = q.d; t = 4 + Math.random() * 6.5; const n0 = 5; let x = q.en + (q.ust - q.en) / 2; for (let i = 1; i <= n0; i++) { const y = x + (v - x) * i / n0 + gauss() * w * .3 * (1 - i / n0); bekle(bas + t * (.2 + .7 * i / n0), () => eyle.goz(Math.round(y))); } }
    else if (q.f === 'sira') { v = [0, 1, 2, 3]; if (!bilir) { const i = Math.random() * 3 | 0; [v[i], v[i + 1]] = [v[i + 1], v[i]]; if (Math.random() < .3) [v[0], v[3]] = [v[3], v[0]]; } t = 5 + Math.random() * 6 * ({ kolay: 1.5, orta: 1.1, zor: .8 }[zor]); for (let i = 1; i <= 4; i++) { const p = v.slice(0, i).join(''); bekle(bas + t * (.25 + .18 * i), () => eyle.goz(p)); } }
    else { const l = q.o.map((_, i) => i), yan = l.filter(i => i !== q.dogru); v = bilir ? q.dogru : yan[Math.random() * yan.length | 0]; t = (h0 + (h1 - h0) * Math.random() ** 1.5) * kisa * (bilir && q.z === 1 ? .7 : bilir ? 1 : 1.18) + q.o.join('').length * .008; gez(t, l, v); }
    if (Math.random() < { kolay: .05, orta: .02, zor: .006 }[zor]) { v = null; t = S + .1; }
    son = { n, t: Math.min(t, S - .5), v, bas, ek: 0 }; const git = () => { const j = oku(`${o}.j/${n}`), y = son.n === n ? ({ buz: 2.3, sis: 1.3, karistir: 1.2 }[j?.j] || 0) : 0; if (y && !son.ek && ctx.time() - a.at - z.ac < S - 1) { son.ek = y; return bekle(y, git); } if (son.v !== null) eyle.sec(son.v); }; bekle(bas + son.t, git);
    // joker: partner alevlendiyse ya da geride kaldıysa
    if (a.t !== 'soru' || !eyle.joker) return; const p = puan(n - 1, oku), jl = jokerler(rol, n, oku), el = JOKER.filter(x => jl.el.has(x) && uyar(x, q)); if (!el.length) return;
    const ist = { kolay: .16, orta: .30, zor: .42 }[zor] + (p[o].seri >= 2 ? .3 : 0) + (p[o].top > p[rol].top + 150 ? .15 : 0) + (a.cift ? .15 : 0); if (Math.random() > ist) return;
    if (!bilir && el.includes('yari') && Math.random() < .75) { bekle(bas + 1 + Math.random() * 1.5, () => { if (!oku(`${rol}.c/${n}`)) { eyle.joker('yari'); if (son.n === n && Math.random() < .5) son.v = q.dogru; } }); return; }
    const sal = el.filter(x => x !== 'yari'); if (!sal.length) return; const s = p[o].seri >= 3 && sal.includes('cal') ? 'cal' : sal[Math.random() * sal.length | 0]; bekle(bas + .5 + Math.random() * 1.8, () => { if (oku('r/' + n) || (s !== 'cal' && oku(`${o}.c/${n}`))) return; eyle.joker(s); });
  }
  const bak = () => { if (!acik || !ctx.running) return; const n = oku('n') || 0, a = n && oku('adim/' + n); if (!a) return; const R = oku('r/' + n); if (R) { if (gecti !== n && a.t !== 'kat' && a.t !== 'bahis') { gecti = n; bekle(2.6 + Math.random() * 1.6, () => eyle.gec?.()); } return; } if (plan === n || oku(`${rol}.c/${n}`)) return; plan = n; ip.forEach(f => f()); ip = []; dusun(n, a); };
  const dur = ctx.every(160, bak); return { ac(v) { acik = v; if (v) plan = 0; }, destroy() { acik = false; ip.forEach(f => f()); dur?.(); } };
}
