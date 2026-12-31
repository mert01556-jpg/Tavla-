// Yapay oyuncu: hem bot partner hem otomatik test aynı beyni kullanır. Yalnız kendi rolünün kayıtlarını yazar.
// Çizerken elle yapılmış eskizleri insan hızında çizer. Tahmin ederken mürekkebe, renge ve şekle bakarak yanılır; resim yeterince belirince “bildi” der (kelimeyi okur, ama erken ötmez).
import { eskiz, ESKIZ } from './eskiz.js';
import { ac, paket, etkin } from './tuval.js';
import { cizen, karsi, sabotaj, jeton, SAB } from './kural.js';
import { BOT_CEVAP } from './sozler.js';
import { bul, kumedasi, degerlendir, tumu, upper } from './kelime.js';
const ZOR = { kolay: { el: .62, hiz: 430, tmin: 27, sans: .34, yanlis: 5.4, sab: .2 }, orta: { el: .36, hiz: 640, tmin: 17, sans: .5, yanlis: 4.6, sab: .4 }, zor: { el: .16, hiz: 900, tmin: 9.5, sans: .72, yanlis: 4, sab: .55 } };
const r_ = (a, b) => a + Math.random() * (b - a), sec_ = l => l[Math.random() * l.length | 0];
const SACMA = ['patates', 'uzaylı', 'dinozor', 'mantı', 'ütü', 'kokoreç', 'semaver', 'yumurta', 'turşu', 'gözleme'];

export function createBeyin(ctx, { zor = 'orta', secenek, ay, yerel } = {}) {
  const Z = ZOR[zor] || ZOR.orta, ben = ctx.role, o_ = karsi(ben), oku = k => ctx.shared.get(k), yaz = (k, v) => ctx.shared.set(k, v); let n = -1, faz = '', D = {}, dur = false, sonCevap = -99;
  const t = () => ctx.time(), yolla = m => { ctx.send('c', m); yerel?.(m); };
  function gir(f) { n = f.n; faz = f.p; const c = cizen(n, ctx.seed) === ben, s = t(); D = { c, f, s }; if (faz === 'sec') { D.sec = s + r_(1.6, 3.6); D.sab = ay.sabotaj && !c && jeton(oku, ben, n, ctx.seed) > 0 && Math.random() < Z.sab ? s + r_(1.4, 3) : 0; }
    if (faz === 'ciz' && c) { D.ops = eskiz(f.w, Math.random, Z.el) || karalama(); D.i = 0; D.k = 0; D.bekle = f.at + r_(.5, 1.2); D.no = 0; while (oku(`c/${n}/${D.no}`) !== undefined) D.no++; if (D.no) { D.i = Math.min(D.ops.length, D.no); } D.sab = ay.sabotaj && jeton(oku, ben, n, ctx.seed) > 0 && Math.random() < Z.sab * .6 ? f.at + r_(7, 16) : 0; }
    if (faz === 'ciz' && !c) { const kel = bul(f.w); D.kel = kel; D.tmin = f.at + Z.tmin * r_(.75, 1.3) * (ay.sure / 80) + (f.s === 'orta' ? 5 : f.s === 'zor' ? 11 : 0); D.son = f.at + r_(4.5, 7); D.say = 0; }
    if (faz === 'son') { D.dam = s + r_(1.4, 2.6); D.hz = s + r_(3.6, 5.2); } if (faz === 'galeri') D.oy = s + 1.2 + r_(2, 5) + ay.tur * 2 * 2.2; }
  const karalama = () => [...(eskiz(sec_(ESKIZ), Math.random, .9) || [])];
  // ---- partnerin işaretleri: alev/kar tahmini yönlendirir; “burası ne?” sorusuna bot laf yetiştirir ----
  ctx.on('isi', v => { if (dur || faz !== 'ciz' || D.c || D.bitti) return; const s = t(); if (v) { D.sicak_ = s; D.son = Math.min(D.son, s + r_(.8, 1.8)); D.tmin -= 2.5; } else { D.soguk_ = s; if (D.yaz) { D.yaz = null; ctx.state('yaz', { n, w: '' }); } D.son = s + r_(1.2, 2.2); } });
  ctx.on('sor', () => { if (!ctx.isBot || dur || faz !== 'ciz' || !D.c || t() - sonCevap < 5) return; sonCevap = t(); ctx.after(r_(700, 1500), () => faz === 'ciz' && ctx.say(sec_(BOT_CEVAP))); });
  /** Çizerken partnerin yanlış tahminine alev ya da kar yollar */
  function yonVer() { const l = oku(`${o_}.t/${n}`), s = t(); if (l && l.length > (D.tn || 0)) { D.tn = l.length; const x = l.at(-1).s; if (x !== 'bildi' && Math.random() < (x === 'soguk' ? .4 : .8)) D.isi_ = [s + r_(.7, 1.6), x === 'soguk' ? 0 : 1]; } if (D.isi_ && s > D.isi_[0]) { ctx.send('isi', D.isi_[1]); D.isi_ = null; } }
  // ---- çizim ----
  function ciz(dt) {
    const f = D.f, s = t(), sab = sabotaj(oku, o_, n, f.at), g = s - f.at, etkili = sab && g >= sab.t0 && g < sab.t1 ? sab.k : null; if (sab?.k === 'hizli' && g > sab.t1) return; if (s < D.bekle || D.i >= D.ops.length) { if (D.i >= D.ops.length && !D.sus) { D.sus = 1; D.sicak = s + 3; } return; }
    const op = D.ops[D.i]; if (!D.p) { let p = ac(op.p); D.meta = { k: op.k, c: op.c, s: op.s, z: op.z }; if (etkili === 'dev' && op.k !== 'kova') { D.meta.s = 2; if (op.k === 'kalem') D.meta.k = 'firca'; } if (etkili === 'ters') p = p.map(([x, y, w]) => [1000 - x, y, w]); if (etkili === 'kor') { const a = r_(-80, 80), b = r_(-80, 80); p = p.map(([x, y, w]) => [x + a, y + b, w]); } if (etkili === 'tek' && D.uc && op.k !== 'kova') p = [...Array(8)].map((_, i) => [D.uc[0] + (p[0][0] - D.uc[0]) * i / 8, D.uc[1] + (p[0][1] - D.uc[1]) * i / 8, .8]).concat(p); D.p = p; D.k = 0; D.sent = 0; D.pay = 0;
      if (op.k === 'kova') { const v = { ...D.meta, p: paket(D.p) }; yaz(`c/${n}/${D.no++}`, v); D.p = null; D.i++; D.bekle = s + r_(.35, .7); return; } }
    D.pay += dt * Z.hiz * (D.p.length > 60 ? 1.35 : 1); const yeni = []; while (D.k < D.p.length) { const a = D.p[Math.max(0, D.k - 1)], b = D.p[D.k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > D.pay && D.k) break; D.pay -= l; const q = etkili === 'deprem' ? [b[0] + Math.sin(s * 7) * 26, b[1] + Math.cos(s * 6) * 22, b[2]] : b; D.p[D.k] = q; yeni.push(q); D.k++; }
    if (yeni.length) { yolla([n, D.no, D.sent ? 0 : D.meta, paket(yeni)]); D.sent += yeni.length; D.uc = yeni.at(-1); }
    if (D.k >= D.p.length) { yaz(`c/${n}/${D.no++}`, { ...D.meta, p: paket(D.p) }); D.p = null; D.i++; D.bekle = s + r_(.22, .6) + (Math.random() < .12 ? r_(.4, 1.1) : 0); }
  }
  // ---- tahmin ----
  function gorunum() { const ops = []; for (let i = 0; ; i++) { const o = oku(`c/${n}/${i}`); if (!o) break; ops.push(o); } let ink = 0, x0 = 1e4, y0 = 1e4, x1 = 0, y1 = 0; const ren = {}, g = etkin(ops); for (const o of g) { if (o.k === 'silgi') continue; const p = ac(o.p); ren[o.c] = (ren[o.c] || 0) + (o.k === 'kova' ? 900 : p.length * 7); for (let i = 0; i < p.length; i++) { const [x, y] = p[i]; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); if (i) ink += Math.hypot(x - p[i - 1][0], y - p[i - 1][1]); } } const w = x1 - x0, h = y1 - y0; return { n: g.length, ink, or: w > 0 && h > 0 ? w / h : 1, son: g.length ? ac(g.at(-1).p)[0]?.slice(0, 2) : null, yuv: g.length <= 3 && w > 120 && w / h > .7 && w / h < 1.4, renk: +Object.entries(ren).filter(([c]) => +c > 0).sort((a, b) => b[1] - a[1])[0]?.[0] || 0 }; }
  function bakis(v) { // resme bakıp akla gelen ilk şey
    if (v.yuv) return sec_({ 5: ['güneş', 'limon', 'gülen yüz', 'yumurta'], 3: ['elma', 'domates', 'top', 'kiraz'], 4: ['portakal', 'top', 'güneş'], 9: ['dünya', 'nazar boncuğu', 'düğme'], 7: ['karpuz', 'biber', 'zeytin'] }[v.renk] || ['top', 'saat', 'tabak', 'zar', 'pizza', 'tekerlek']);
    if (v.or > 2.2) return sec_(['yılan', 'tren', 'balık', 'timsah', 'cetvel', 'köprü']); if (v.or < .45) return sec_(['kalem', 'mum', 'zürafa', 'şişe', 'merdiven', 'kaşık']);
    if (v.n > 12) return sec_(['kirpi', 'örümcek', 'lunapark', 'orman', 'şemsiye', 'ahtapot']); return sec_({ 7: ['kurbağa', 'ağaç', 'kaktüs'], 6: ['kurbağa', 'yaprak'], 3: ['kalp', 'araba', 'çilek'], 5: ['muz', 'ördek', 'yıldız'], 12: ['ayı', 'patates', 'köpek'], 11: ['domuz', 'dondurma', 'çiçek'], 9: ['balina', 'deniz', 'bulut'], 2: ['fil', 'fare', 'robot'] }[v.renk] || ['kedi', 'ev', 'balık', 'kuş', 'ördek', 'hayalet', ...SACMA]);
  }
  const yazar = w => { D.yaz = { w: upper(w), i: 0, t: t() + r_(.2, .7) }; };
  function tahmin() {
    const s = t(), f = D.f; if (!D.kap && s > f.at + ay.sure + .3) { D.kap = 1; yaz(`${ben}.kap/${n}`, 1); } const le = sabotaj(oku, o_, n, f.at); if (le?.k === 'leke') { D.lt ||= Math.max(s, f.at) + r_(3.5, 7); if (s < D.lt) return; if (!oku(`${ben}.lk/${n}`)) yaz(`${ben}.lk/${n}`, 1); } if (D.bitti || s > f.at + ay.sure) return;
    if (D.sor == null) D.sor = Math.random() < .45 ? f.at + r_(9, 20) : 0; if (D.sor && s > D.sor && !D.yaz) { D.sor = 0; const v = gorunum(); if (v.son) ctx.send('sor', v.son.map(Math.round)); }
    if (D.yaz) { if (s >= D.yaz.t) { D.yaz.i++; D.yaz.t = s + r_(.07, .2); ctx.state('yaz', { n, w: D.yaz.w.slice(0, D.yaz.i) }); if (D.yaz.i >= D.yaz.w.length) { const w = D.yaz.w, e = degerlendir(w, D.kel), l = oku(`${ben}.t/${n}`) || []; D.yaz = null; ctx.state('yaz', { n, w: '' }); yaz(`${ben}.t/${n}`, [...l, { w, s: e.s, m: e.m, t: +s.toFixed(2) }]); if (e.s === 'bildi') D.bitti = 1; D.son = s + r_(.7, 1.3) * Z.yanlis; } } return; }
    if (s < D.son) return; const v = gorunum(); if (v.n < 1) { D.son = s + 1; return; }
    const u = Math.min(1, v.ink / 2400) * .55 + Math.min(1, v.n / 5) * .45, sab = sabotaj(oku, o_, n, f.at), zorla = sab && s - f.at < sab.t1 && s - f.at > sab.t0 ? .5 : 1; if (s > D.tmin && u > .42 && Math.random() < Z.sans * zorla * (.6 + u * .6) * (s - (D.sicak_ ?? -99) < 6 ? 1.5 : 1)) return yazar(D.kel.t);
    D.say++; let w; if (s > D.tmin * .6 + f.at * .4 && Math.random() < .55 || s - (D.sicak_ ?? -99) < 6) w = kumedasi(D.kel.h, Math.random)?.t; w ||= bakis(v); if ((oku(`${ben}.t/${n}`) || []).some(x => x.w === upper(w))) w = sec_(tumu().filter(x => x.s === 'kolay')).t; if (degerlendir(w, D.kel).s === 'bildi') { D.son = s + 2; return; } yazar(w);
  }
  let ts = null; const saat = ctx.every(50, () => {
    if (dur) return; const f = oku('f'), s = t(), dt = ts == null ? .05 : Math.min(.25, Math.max(0, s - ts)); ts = s; if (!f) return; if (f.n !== n || f.p !== faz) gir(f);
    if (faz === 'sec') { if (D.sab && s > D.sab) { D.sab = 0; yaz(`${ben}.sab/${n}`, { k: sec_(Object.keys(SAB).filter(k => SAB[k].kime === 'c')), t: +s.toFixed(2) }); } if (D.c && s > D.sec && !oku(`${ben}.sec/${n}`)) { const l = secenek(n); let i = zor === 'kolay' ? 0 : zor === 'zor' ? sec_([1, 2, 2]) : sec_([0, 1, 1]); if (!ESKIZ.includes(l[i].t)) { const j = l.findIndex(x => ESKIZ.includes(x.t)); if (j >= 0) i = j; } yaz(`kg/${n}`, sec_(['resim', 'resim', 'kareli', 'kraft', 'gul'])); yaz(`${ben}.sec/${n}`, { i }); } }
    else if (faz === 'ciz') { if (s < f.at || oku('s/' + n)) return; if (D.sab && s > D.sab) { D.sab = 0; yaz(`${ben}.sab/${n}`, { k: sec_(Object.keys(SAB).filter(k => SAB[k].kime === (D.c ? 't' : 'c'))), t: +s.toFixed(2) }); } if (D.c) { ciz(dt); yonVer(); } else tahmin(); }
    else if (faz === 'son') { if (!D.c && D.dam && s > D.dam) { D.dam = 0; if (!oku(`${ben}.dam/${n}`)) yaz(`${ben}.dam/${n}`, sec_(['saheser', 'idare', 'idare', 'bune', 'dolap'])); } if (D.hz && s > D.hz) { D.hz = 0; yaz(ben + '.hz', n); } }
    else if (faz === 'galeri') { if (D.oy && s > D.oy && !oku(ben + '.oy')) { D.oy = 0; const l = [...Array(ay.tur * 2).keys()].filter(i => cizen(i, ctx.seed) !== ben); yaz(ben + '.oy', { n: sec_(l) }); } }
  });
  return { dur(v) { dur = v; }, destroy() { dur = true; saat(); } };
}
