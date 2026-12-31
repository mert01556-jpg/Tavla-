// Açılış sahnesi: sütun sütun cevaplar, oylama, damgalar, defter özeti ve el karnesi.
import { h, clamp, ek, rng } from '../../core/util.js';
import { icon, btn, avatar } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { T, SERTIFIKA, BOY, KALP, karsi, zincirHarf } from './kural.js';
import { KAT } from './kat.js';
import { kIkon } from './ikon.js';
import { SAVUN, NOTLAR } from './sozler.js';
import { ses } from './ses.js';
import { adOturt, ilkAd } from '../../shared/ad.js';

const RENK = { A: '#6fdcf5', B: '#ff8fc4' }, YOK = { bos: 'Boş', harf: 'Harf tutmadı', kisa: 'Çok kısa', yasak: 'Yasak harf', ayip: 'Bu olmaz', sor: 'Yok artık!' }, TUR = { tek: 'Tek başına!', fark: 'Farklı', ayni: 'Aynı kafa' };
const boy = (x, w) => clamp(w / Math.max(4, Math.max(...(x.length > 13 ? x.split(' ') : [x]).map(s => s.length), x.length > 13 && x.includes(' ') ? x.length * .55 : 0)) / .48, 17, 40);

export function createAcilis(ctx, S, { at, fx, ipucu }) {
  const me = ctx.role, o = karsi(me), P = ctx.players, K = S.a.kat, N = K.length, root = ctx.root; let f = null, yap = {}, c = null, fis = {}, shown = { A: 0, B: 0 }, hedef = { A: 0, B: 0 }, savS = [];
  const sk = r => { const n = h('b', '0'), e = h('div.nm-sk.' + r, avatar(P[r], 40), h('div', h('span', P[r].name), n)); e.n = n; e.ad = e.querySelector('span:not(.avatar)'); return e; }, skor = { A: sk('A'), B: sk('B') }, orta = h('div.nm-or'), bas = h('div.nm-sb2', skor.A, orta, skor.B);
  adOturt(ctx, ['A', 'B'].map(r => ({ el: skor[r].ad, ad: P[r].name })), 14);
  const kurdele = h('div.nm-ku2'), fisler = h('div.nm-fi'), alt2 = h('div.nm-al'), ozet = h('div.nm-oz'), oyla = h('div.nm-oy'), karne = h('div.nm-kr'), tah = h('div.nm-ta'); alt2.append(ozet, oyla);
  const el = h('div.nm-ac', bas, kurdele, fisler, alt2, tah, karne);
  const yer = (e, x = .5, y = .5) => { const a = e.getBoundingClientRect(), b = root.getBoundingClientRect(); return [a.left - b.left + a.width * x, a.top - b.top + a.height * y]; };
  const skorYaz = () => { for (const r of 'AB') skor[r].n.textContent = Math.round(shown[r]); skor.A.classList.toggle('on', hedef.A > hedef.B); skor.B.classList.toggle('on', hedef.B > hedef.A); };

  // ---------- defter özeti ----------
  const satirlar = [];
  function ozetKur() { satirlar.length = 0; ozet.replaceChildren(...K.map((k, i) => { const a = h('span.a'), b = h('span.b'), pa = h('b.a'), pb = h('b.b'), e = h('div.nm-os', { style: { '--k': KAT[k].renk } }, pa, a, h('i', kIkon(k, 17)), b, pb); satirlar.push({ e, A: [a, pa], B: [b, pb] }); return e; })); for (let i = 0; i < N; i++) ozetYaz(i); }
  function ozetYaz(i) { const p = S.oku(`p/${f.r}/${i}`), s = satirlar[i]; if (!s) return; const acik = p && (f.ad === 'ara' || i < f.k || yap.damga); s.e.classList.toggle('acik', !!acik); s.e.classList.toggle('akt', f.ad === 'ac' && i === f.k); for (const r of 'AB') { const x = c[r][i]; s[r][0].textContent = acik ? x.x ? x.n : '–' : ''; s[r][0].style.fontSize = clamp((root.clientWidth - 152) / 2 / Math.max(5, ...(x.n || '').split(' ').map(w => w.length)) / .48, 13, 21) + 'px'; s[r][0].classList.toggle('yok', !!acik && !p.ok[r]); s[r][1].textContent = acik ? p[r] || '0' : ''; s[r][1].className = (r === 'A' ? 'a' : 'b') + (acik ? ` p${p[r] >= 20 ? 20 : p[r] >= 10 ? 10 : p[r] ? 5 : 0}` : ''); } }

  // ---------- kalp kalbe: hangi sütunda aynı şeyi yazdık? ----------
  const kalp = (r, k) => S.oku(`ka/${f.r}/${r}`)?.k === k;
  let tahK = '';
  function tahKur() {
    tahK = ''; tah.replaceChildren(h('p', `${ek(P[o].name, 'le')} aynı şeyi yazdığın sütuna kalp koy`), h('small', `Tutarsa +${KALP} puan. Yanılmak serbest.`), h('div.nm-ts', c[me].map((x, i) => { const olur = x.x && !['harf', 'kisa', 'yasak', 'ayip'].includes(x.d); return h('button', { disabled: !olur, style: { '--k': KAT[K[i]].renk }, 'aria-label': `${KAT[K[i]].ad}: ${x.x || 'boş'}`, onclick: () => tahSec(i) }, h('i', kIkon(K[i], 18)), h('span', { class: x.x ? '' : 'yok' }, x.x ? x.x : 'boş'), kIkon('kalp', 25)); })), h('div.nm-tf'), h('i.nm-tk'));
  }
  function tahSec(k) { if (!S.yap.tahmin(f.r, k)) return; if (k >= 0) { audio.sfx('heart', { vol: .9 }); haptic([14, 60, 22]); const [x, y] = yer(tah.querySelectorAll('.nm-ts button')[k], .92); fx.hearts(x, y, { count: 7 }); } else { audio.sfx('back'); haptic(10); } tahCiz(); }
  function tahCiz(t) {
    if (t != null) tah.lastChild.style.setProperty('--kal', clamp((f.t + T.tahmin - t) / T.tahmin).toFixed(3)); const b = S.oku(`ka/${f.r}/${me}`), d = S.oku(`ka/${f.r}/${o}`) != null, bosum = c[me].every(x => x.d === 'bos'), key = `${b?.k}|${d}`; if (key === tahK) return; if (d && tahK && !tahK.endsWith('true')) audio.sfx('pop', { vol: .4 }); tahK = key;
    tah.classList.toggle('bitti', !!b); [...tah.querySelectorAll('.nm-ts button')].forEach((e, i) => { e.classList.toggle('sec', b?.k === i); if (b) e.disabled = true; });
    tah.querySelector('.nm-tf').replaceChildren(h('span', avatar(P[o], 30), d ? `${P[o].name} kalbini koydu` : `${P[o].name} seçiyor…`), ...(b || bosum ? [] : [h('button', { onclick: () => tahSec(-1) }, 'Bu el yok')]));
  }

  // ---------- fişler ----------
  function fisKur() {
    fis = {}; fisler.replaceChildren(...['A', 'B'].map(r => { const x = c[r][f.k], y = h('div.nm-ya'), n = h('small'), d = h('div.nm-dm'), e = h('div.nm-f1.' + r, h('div.nm-fb', avatar(P[r], 26), h('span', P[r].name.length > 13 ? ilkAd(P[r].name) : P[r].name)), n, y, d, h('div.nm-ort', h('b', '?')), kalp(r, f.k) && h('i.nm-kp', { 'aria-label': 'Aynı şeyi yazdık dedi' }, kIkon('kalp', 30))); fis[r] = { e, y, n, d, x }; return e; }));
  }
  function goster(r, hizli) {
    const q = fis[r], x = q.x; q.e.classList.add('acik'); if (x.d === 'bos') { q.y.replaceChildren(h('span.nm-bos', 'boş')); q.n.textContent = 'Kalem küsmüş'; if (!hizli) audio.sfx('back', { vol: .4 }); return; }
    const w = (q.e.clientWidth || 160) - 20, s = boy(x.n, w); let i = 0; q.y.style.fontSize = s.toFixed(1) + 'px'; q.y.replaceChildren(...x.n.split(' ').flatMap((k, n) => [n ? ' ' : null, h('span.w', [...k].map(ch => h('span', { style: { '--i': i++ } }, ch)))]).filter(Boolean)); q.y.classList.toggle('hizli', !!hizli);
    if (S.gorev(f.r) === 'joker' && S.oku('s/' + f.r).j?.[r] === f.k) q.n.replaceChildren(icon('star', 14), ' joker kullandı'); else if (S.gorev(f.r) === 'zincir' && f.k) q.n.replaceChildren(kIkon('link', 14), ` ${zincirHarf(c[r].map(z => z.x), f.k, S.mak(f.r).harf)} ile`); else if (x.b === 1) q.n.replaceChildren(icon('book-open', 14), ' sizin sözlükten'); else if (x.b === 2) q.n.textContent = 'ikiniz de yazdınız, demek ki var'; if (!hizli) { ses.kalem(.8, r === 'A' ? -.4 : .4); haptic(8); }
  }
  const damga = (sayi, yazi, tur, r) => { const e = h('div.nm-da.' + tur, { style: { '--rz': (r === 'A' ? -9 : 7) + 'deg' } }, h('b', sayi), h('span', yazi)); return e; };

  // ---------- oylama ----------
  let oyK = '';
  function oylaCiz(t) {
    const ov = S.oylama(f.r, f.k, c, f.t, t), p = S.oku(`p/${f.r}/${f.k}`), acik = !p && t >= f.t + T.karar && (ov.A.oy || ov.B.oy), ben = ov[me], on = ov[o], k = K[f.k], vb = acik && ben.oy && ben.ok == null, vo = acik && on.oy && on.ok == null, key = acik ? `${f.n}|${vb}|${vo}|${S.yeminHak(me)}|${ben.ok}|${on.ok}` : ''; if (key === oyK) { if (acik) oyla.style.setProperty('--kal', clamp((f.t + T.karar + T.oy - t) / T.oy).toFixed(3)); return; }
    const ilk = !oyK && key; oyK = key; oyla.classList.toggle('on', !!acik); if (!acik) return;
    if (ilk) { if (vb) at.kapat(); audio.sfx('magic', { pitch: .7, vol: .7 }); haptic([14, 40, 14]); for (const r of 'AB') if (ov[r].oy) { fis[r].n.textContent = c[r][f.k].i || ''; fis[r].e.classList.add('sorgu'); } savS = [...(SAVUN[k] || SAVUN.esya)].sort(() => Math.random() - .5).slice(0, 3); }
    const kids = [h('i.nm-osu')];
    if (vo) kids.push(h('div.nm-o1', h('h4', `“${c[o][f.k].n}” diye ${KAT[k].bir} var mı?`), h('p', `${P[o].name} çok emin görünüyor. Karar senin.`), h('div.nm-ob', h('button.evet', { onclick: () => oyVer(1) }, icon('check', 24), h('span', 'Var öyle bir şey')), h('button.hayir', { onclick: () => oyVer(0) }, icon('x', 24), h('span', 'Yok artık!')))));
    if (vb) { const sv = S.oku(`sv/${f.r}/${f.k}/${me}`); kids.push(h('div.nm-o2', { class: vo ? 'kisa' : '' }, h('h4', vo ? 'Senin cevabın da sorguda. Savun:' : `${P[o].name} “${c[me][f.k].n}” için karar veriyor`), !vo && h('p', 'Bir şey söyle, kalbini yumuşat:'), h('div.nm-sv', savS.slice(0, vo ? 2 : 3).map(s => h('button', { disabled: !!sv, onclick: e => { S.yap.savun(f.r, f.k, s); audio.sfx('swoosh', { vol: .6 }); haptic(10); for (const b of e.currentTarget.parentNode.children) b.disabled = true; e.currentTarget.classList.add('sec'); } }, s))), S.yeminHak(me) && h('button.nm-ye', { onclick: () => { if (S.yap.yemin(f.r, f.k)) { audio.sfx('unlock'); haptic.big?.(); } } }, kIkon('hand', 21), h('span', 'Yemin ederim!'), h('small', 'maçta 1 hak, kesin sayılır')))); }
    else if (ben.oy && ben.ok != null && !vo) kids.push(h('div.nm-o2', h('h4', 'Karar verildi…')));
    if (acik && !vb && !vo) kids.push(h('div.nm-o2', h('h4', 'Sonuç açıklanıyor…')));
    oyla.replaceChildren(...kids.filter(Boolean));
  }
  function oyVer(v) { if (!S.yap.oy(f.r, f.k, v)) return; audio.sfx(v ? 'ok' : 'thud'); haptic(v ? 20 : [30, 30, 40]); }

  // ---------- damga anı ----------
  function vur(p, hizli) {
    yap.damga = true; for (const r of 'AB') { const q = fis[r], x = q.x, ok = p.ok[r], n = p[r]; q.e.classList.remove('sorgu'); q.e.classList.add(ok ? 'gecti' : 'kaldi'); if (!q.e.classList.contains('acik')) goster(r, true); if (x.d === 'sor' || !ok) q.n.textContent = ok ? (p.y?.includes(r) ? 'yeminle kabul edildi' : 'partner onayladı') : x.d === 'bos' ? 'Kalem küsmüş' : ''; const tur = !ok ? 'k0' : p.tur === 'tek' ? 'k20' : p.tur === 'fark' ? 'k10' : p.kl?.includes(r) ? 'kk' : 'k5'; const kp = q.e.querySelector('.nm-kp'); if (kp) { const tut = p.kl?.includes(r); kp.classList.add(tut ? 'tuttu' : 'kirik'); if (!tut) kp.replaceChildren(kIkon('kirik', 26)); }
      const bas_ = () => { if (!f) return; q.d.replaceChildren(damga(n ? '+' + n : '0', ok ? (p.kl?.includes(r) ? 'Kalp kalbe!' : p.u === r ? 'Boy farkı +' + BOY : TUR[p.tur]) : YOK[x.d] || 'Olmadı', tur + (hizli ? ' an' : ''), r)); if (hizli) return; ses.damga(n >= 20, r === 'A' ? -.35 : .35); haptic(n >= 20 ? [30, 30, 30] : 18); fisler.classList.remove('sars'); void fisler.offsetWidth; fisler.classList.add('sars'); if (n) { const [ax, ay] = yer(q.d), [bx, by] = yer(skor[r].n); if (n >= 20) fx.sparks(ax, ay, { count: 20, color: RENK[r] }); for (let i = 0; i < Math.min(5, 1 + n / 8 | 0); i++) fx.fly(ax, ay, bx, by, { shape: 'star', color: '#ffd27a', size: 18, delay: .25 + i * .07, dur: .55, onEnd: i ? undefined : () => { hedef[r] = S.toplam(f?.r ?? 0, false)[r]; audio.sfx('coin', { vol: .5, pitch: r === 'A' ? 1 : 1.12 }); skor[r].classList.remove('pat'); void skor[r].offsetWidth; skor[r].classList.add('pat'); } }); } };
      if (hizli) bas_(); else ctx.after(r === 'A' ? 0 : 300, bas_); }
    ozetYaz(f.k); if (hizli) return; const x = c, k = f.k; if (p.tur === 'ayni') { const [a, b] = yer(fisler); ctx.after(480, () => { fx.hearts(a, b, { count: p.kl ? 26 : 12 }); audio.sfx('heart', { vol: .8 }); }); if (p.kl) { at.duyur('KALP KALBE!', { ton: 'altin', alt: p.kl.length > 1 ? `İkiniz de bildiniz: +${KALP}` : `{kim} bildi: +${KALP}`, kim: p.kl.length > 1 ? undefined : p.kl, y: 62 }); if (p.kl.length > 1) fx.confetti(); } else if (!yap2.ayni) at.duyur('AYNI KAFA!', { ton: 'pembe', alt: 'Kopya mı, telepati mi?', y: 62 }); yap2.ayni = true; }
    const oyl = [...'AB'].filter(r => x[r][k].d === 'sor'), oylu = oyl.find(r => !p.ok[r]) || oyl[0], iki = oyl.length > 1 && p.ok.A === p.ok.B; if (p.y) { const r = p.y[0]; at.duyur('YEMİN ETTİ!', { ton: 'altin', alt: `${P[r].name} sözünün arkasında`, y: 62 }); at.an('yemin', { kim: r, onem: true }); } else if (oylu) { const ok = p.ok[oylu]; if (!ok) at.duyur('YOK ARTIK!', { ton: 'kirmizi', alt: iki ? 'İki uydurma birden kovuldu' : `“${x[oylu][k].n}” sözlükten kovuldu`, y: 62 }); else { at.duyur('SÖZLÜĞE GİRDİ!', { ton: 'yesil', alt: iki ? 'İkisi de artık var' : `“${x[oylu][k].n}” artık var`, y: 62 }); } at.an(ok ? 'kabul' : 'red', { kim: oylu, onem: true }); }
    else if (p.kl) at.an('kalp', { kim: p.kl.length > 1 ? undefined : p.kl, onem: true }); else if (kalp('A', k) !== kalp('B', k)) at.an('kalpyok', { kim: kalp('A', k) ? 'A' : 'B' });
    else if (p.tur === 'tek') at.an('tek', { kim: p.A ? 'A' : 'B' }); else if (p.tur === 'ayni') at.an('ayni'); else if (x.A[k].d === 'bos' !== (x.B[k].d === 'bos')) at.an('bos', { kim: x.A[k].d === 'bos' ? 'A' : 'B' });
  }
  let yap2 = {};

  // ---------- karne ----------
  function karneKur(t) {
    const r = f.r, q = S.elPuan(r), top = S.toplam(r), onc = r ? S.toplam(r - 1) : { A: 0, B: 0 }, son = r === S.a.tur - 1, l = top.A === top.B ? null : top.A > top.B ? 'A' : 'B', el_ = q.A === q.B ? null : q.A > q.B ? 'A' : 'B', say = x => q.l.filter(p => p && p.tur === 'tek' && p[x]).length, buyuk = Math.max(top.A, top.B, 1), kl = x => q.l.filter(p => p?.kl?.includes(x)).length * KALP;
    const sat = (ad, a, b, cls = '') => h('div.nm-ks.' + (cls || 'n'), h('b.a', a), h('span', ad), h('b.b', b)), hz = h('div.nm-kh'), dal = h('div.nm-kd', ['A', 'B'].map(x => h('div.' + x, h('i', { style: { '--v0': (onc[x] / buyuk).toFixed(3), '--v': (top[x] / buyuk).toFixed(3) } }), h('b', String(top[x])))));
    karne.replaceChildren(h('i.nm-tel'), h('h3', son ? 'Son karne' : `${r + 1}. el karnesi`), h('div.nm-kb', ['A', 'B'].map(x => h('div.' + x + (el_ === x ? '.on' : ''), avatar(P[x], 58), h('span', P[x].name), h('strong', String(q[x])), el_ === x && h('i.nm-yil', icon('star', 26))))), h('div.nm-kl2', sat('Sütunlardan', q.A - (q.tz === 'A' ? SERTIFIKA : 0) - kl('A'), q.B - (q.tz === 'B' ? SERTIFIKA : 0) - kl('B')), kl('A') + kl('B') > 0 && sat('Kalp kalbe', kl('A') ? '+' + kl('A') : '', kl('B') ? '+' + kl('B') : '', 'kl'), sat('Tek başına bulunan', say('A'), say('B')), q.tz ? sat('Tertemiz defter', q.tz === 'A' ? '+' + SERTIFIKA : '', q.tz === 'B' ? '+' + SERTIFIKA : '', 'tz') : S.ilkDur(r) && sat('“Dur!” diyen', S.ilkDur(r) === 'A' ? '✓' : '', S.ilkDur(r) === 'B' ? '✓' : '')), dal, h('p.nm-not', h('small', 'Öğretmenin notu'), h('span', ogretmen(r, q, el_))), hz);
    yap.hz = hz; karne.classList.add('on'); hazirCiz(); if (t < f.t + 1.5) { audio.sfx('win', { vol: .55 }); if (q.tz) { at.duyur('TERTEMİZ!', { kim: q.tz, alt: '{kim} hem hızlı hem hatasız: +10', y: 24 }); at.an('tertemiz', { kim: q.tz, onem: true }); } else if (!son) { const od = onc.A === onc.B ? null : onc.A > onc.B ? 'A' : 'B'; if (el_ && od && el_ !== od && Math.abs(top.A - top.B) <= Math.abs(onc.A - onc.B) * .5) at.an('yakala', { kim: el_, onem: true }); else if (el_) at.an('elim', { kim: el_, onem: true }); } if (el_ === me) fx.confetti(); }
  }
  /** Karnenin altına, elde olanlara göre kırmızı kalemle bir not. İki telefonda aynıdır */
  function ogretmen(r, q, k) {
    const s = S.oku('s/' + r), z = rng(`${ctx.seed}/not/${r}`), uyd = [], say = { ayni: 0, bos: { A: 0, B: 0 } }; q.l.forEach((p, i) => { if (p?.tur === 'ayni') say.ayni++; for (const x of 'AB') { if (s[x][i].d === 'sor') uyd.push({ x, n: s[x][i].n, ok: p?.ok?.[x] }); if (s[x][i].d === 'bos') say.bos[x]++; } });
    const u = uyd.length && z.pick(uyd), cb = say.bos.A === say.bos.B ? null : say.bos.A > say.bos.B ? 'A' : 'B', f_ = Math.abs(q.A - q.B), l = []; if (u && u.n.length <= 18) l.push([u.ok ? 'uydurdu' : 'yakalandi', u.x]); if (say.ayni > 1) l.push(['ayni', 'A']); if (cb && say.bos[cb] > 1) l.push(['bos', cb]); if (!l.length) l.push([!k ? 'esit' : f_ >= 40 ? 'fark' : f_ <= 10 ? 'yakin' : 'genel', k || 'A']);
    const [a, x] = z.pick(l), dizi = rng(`${ctx.seed}/not/${a}`).shuffle(NOTLAR[a]); return dizi[r % dizi.length].replace(/\{(x|y|soz)(in|e|le)?\}/g, (_, w, e) => { if (w === 'soz') return u.n; const n = P[w === 'x' ? x : karsi(x)].name; return e ? ek(n, e) : n; });
  }
  function hazirCiz() { if (f?.ad !== 'ara' || !yap.hz) return; const son = f.r === S.a.tur - 1, a = S.oku(`hz/${f.r}/${me}`), b = S.oku(`hz/${f.r}/${o}`), k = `${!!a}${!!b}`; if (yap.hzk === k) return; yap.hzk = k; yap.hz.replaceChildren(son ? h('p', 'Sonuç yazılıyor…') : a ? h('p', b ? 'Yeni sayfa açılıyor…' : `${P[o].name} bekleniyor…`) : btn(b ? `${P[o].name} hazır, hadi!` : 'Sıradaki harf', () => { S.yap.hazir(f.r); hazirCiz(); }, { cls: 'primary block big', ic: 'arrow-right' })); }

  // ---------- akış ----------
  function ac(yeni, t) {
    const eskiEl = f?.r; f = yeni; c = S.oku('s/' + f.r); yap = {}; oyK = ''; oyla.classList.remove('on'); if (!c) return; if (eskiEl !== f.r) yap2 = {}; const m = S.mak(f.r);
    el.classList.toggle('tahli', f.ad === 'tah');
    if (f.ad === 'tah') { karne.classList.remove('on'); el.classList.remove('karneli'); ses.muzik('acilis'); satirlar.length = 0; hedef = S.toplam(f.r, false); shown = { ...hedef }; skorYaz(); orta.replaceChildren(h('b', m.harf), h('small', `${f.r + 1}. el`)); kurdele.style.setProperty('--k', '#d9438a'); kurdele.replaceChildren(kIkon('kalp', 24), h('b', 'Aynı kafa mı?')); kurdele.classList.remove('gel'); void kurdele.offsetWidth; kurdele.classList.add('gel'); tahKur(); }
    else if (f.ad === 'ac') { karne.classList.remove('on'); el.classList.remove('karneli'); ses.muzik('acilis'); if (!satirlar.length || eskiEl !== f.r) ozetKur(); const p = S.oku(`p/${f.r}/${f.k}`); hedef = S.toplam(f.r, false); if (p && t < p.t + .6) for (const r of 'AB') hedef[r] -= p[r]; shown = { ...hedef }; skorYaz(); orta.replaceChildren(h('b', m.harf), h('small', `${f.r + 1}. el`)); fisKur(); for (let i = 0; i < N; i++) ozetYaz(i); const k = K[f.k], iki = S.gorev(f.r) === 'cift' && S.ciftK(f.r) === f.k; kurdele.style.setProperty('--k', KAT[k].renk); kurdele.replaceChildren(kIkon(k, 24), h('b', KAT[k].ad), ...(iki ? [h('em', '×' + S.katsayi(f.r))] : [])); kurdele.classList.remove('gel'); void kurdele.offsetWidth; kurdele.classList.add('gel'); }
    else { ses.muzik('karne'); el.classList.add('karneli'); if (!satirlar.length) ozetKur(); hedef = S.toplam(f.r); shown = { ...hedef }; skorYaz(); karneKur(t); }
  }
  function tik(t, dt) {
    if (!f || !c) return; let d = 0; for (const r of 'AB') if (shown[r] !== hedef[r]) { const v = hedef[r] - shown[r]; shown[r] = Math.abs(v) < .5 ? hedef[r] : shown[r] + v * Math.min(1, dt * 9); d = 1; } if (d) skorYaz(); if (f.ad === 'ara') return hazirCiz(); if (f.ad === 'tah') return tahCiz(t);
    if (t < f.t) return; const ilk = f.k % 2 ? 'B' : 'A', p = S.oku(`p/${f.r}/${f.k}`), gec = t - f.t; if (!yap.ses) { yap.ses = true; if (gec < 1) audio.sfx('whoosh', { vol: .5 }); if (!f.r && !f.k && gec < 1) ipucu('puan', 'Tek başına 20 · Farklı 10 · Aynı cevap 5', kurdele); }
    if (gec > T.ilk && !yap.b1) { yap.b1 = true; goster(ilk, gec > T.ilk + 1); } if (gec > T.ikinci && !yap.b2) { yap.b2 = true; goster(karsi(ilk), gec > T.ikinci + 1); }
    if (gec > T.karar - .5 && !yap.tr) { yap.tr = true; if (c[o][f.k].d === 'sor' && c[me][f.k].d !== 'sor') at.an('sorgu', { kim: o }); } // savunanın önünde zaten kendi sözleri var
    oylaCiz(t); if (p && t >= p.t && !yap.vur) { yap.vur = true; vur(p, t > p.t + 1); if (t > p.t + 1) { hedef = S.toplam(f.r, false); } }
  }
  return { el, ac, tik, skor, kapat() { f = null; satirlar.length = 0; karne.classList.remove('on'); }, oyVer, get hedef() { return hedef; } };
}
