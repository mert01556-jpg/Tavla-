// Harf makinesi sahnesi: kara tahta, kol, dönen harf ve kural pencereleri. Bütün hareket ortak saatten hesaplanır, iki telefonda aynı görünür.
import { h, clamp } from '../../core/util.js';
import { icon, btn, avatar } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { upper, ALFABE } from '../../shared/sozluk.js';
import { GOREV, GOREVLER, T, karsi } from './kural.js';
import { KAT } from './kat.js';
import { kIkon } from './ikon.js';
import { ses } from './ses.js';

const HARF = [...ALFABE].map(upper), V = 17, ZOR = 'JIİÖÜVZŞÇLNOUFR', G = new URL('../../../assets/games/names/', import.meta.url).href;
const yumus = u => { u = clamp(u); const e = 1 - (1 - u) ** 3; return u >= 1 ? 1 : e + Math.sin(u * Math.PI) * .012 * u; };
/** p0'dan başlayıp n hücrelik şeritte hedefe en az `az` hücre dönerek varan yol */
const yol = (p0, hedef, n, az) => { let d = (hedef - p0) % n; if (d < 0) d += n; while (d < az) d += n; return d; };

export function createMakine(ctx, S, { at, fx, ipucu }) {
  const me = ctx.role, P = ctx.players, ad = r => P[r].name;
  const hucre = (s, c) => h('span.' + c, s), serit1 = [0, 1, 2].map(() => hucre('', 'nm-hf')), serit2 = [0, 1, 2].map(() => h('span.nm-gv')), p1 = h('div.nm-w1', serit1, h('i.nm-cam')), pen2 = h('div.nm-w2', serit2, h('i.nm-cam'));
  const topuz = h('img.nm-tz', { src: G + 'topuz.webp', alt: '', draggable: false }), sap = h('i.nm-sap'), el_ = h('i.nm-el', kIkon('hand', 30)), kol = h('button.nm-kol', { 'aria-label': 'Kolu çek' }, sap, topuz, el_), isik = h('i.nm-isik');
  const mak = h('div.nm-m', p1, pen2, h('img.nm-mg', { src: G + 'makine.webp', alt: '', draggable: false }), isik, kol), tahta = h('div.nm-tahta'), alt = h('div.nm-alt'), el = h('div.nm-mak', tahta, mak, alt);
  let f = null, son1 = -9, son2 = -9, tikT = 0, evre = '', kv = 0, kSur = null, kUzak = 0, yap = {}, sonK = '';

  // ---------- kol: çek ya da dokun ----------
  const kolBen = () => f && S.ceken(f.r) === me && S.mak(f.r).kol == null && ctx.running && ctx.time() >= f.t;
  const cek = () => { if (!kolBen()) return; S.yap.kol(f.r); ses.kol(); haptic([20, 40, 30]); };
  ctx.listen(kol, 'pointerdown', e => { if (!kolBen()) return; kSur = { y: e.clientY, h: mak.clientHeight * .46 }; try { kol.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); });
  ctx.listen(kol, 'pointermove', e => { if (!kSur) return; kv = clamp((e.clientY - kSur.y) / kSur.h); if (Math.abs(kv - (kSur.s || 0)) > .04) { kSur.s = kv; ctx.state('k', { v: +kv.toFixed(2) }); if (Math.random() < .5) audio.sfx('tick', { vol: .25, pitch: .7 + kv }); } if (kv > .82) { kSur = null; cek(); } });
  const birak = () => { if (!kSur) return; const d = kv < .1; kSur = null; ctx.state('k', { v: 0 }); if (d) cek(); }; ctx.listen(kol, 'pointerup', birak); ctx.listen(kol, 'pointercancel', birak);
  ctx.onState('k', o => { kUzak = clamp(+o?.v || 0); });

  // ---------- yazılar ----------
  function tahtaYaz(k, kur) { if (sonK === k) return; sonK = k; const kids = kur(); tahta.replaceChildren(h('small.nm-elno', `${f.r + 1}. el`, h('i'), `${S.a.tur} el üzerinden`), ...kids.filter(Boolean)); }
  const altYaz = (k, kur) => { if (evre === k) return; evre = k; alt.className = 'nm-alt ' + k; alt.replaceChildren(...[kur?.()].flat().filter(Boolean)); };
  const durum = (r, s) => h('div.nm-du', avatar(P[r], 38), h('span', s));
  const gAcik = el => { const g = S.gorev(el), k = S.ciftK(el), d = GOREV[g]; return g === 'cift' ? (k == null ? 'Bir sütun iki kat puan' : d.d.replace('{sutun}', KAT[S.a.kat[k]].ad).replace('{kac}', S.katsayi(el) > 2 ? 'üç' : 'iki')) : g === 'yasak' ? `İçinde ${S.yasak(el)} geçen cevap sayılmaz` : d.d; };

  function ac(yeni, t) { f = yeni; evre = sonK = ''; yap = {}; son1 = son2 = -9; kv = 0; kUzak = 0; const m = S.mak(f.r); yap.inis = m.son != null && t > m.son ? m.n + 1 : 0; yap.gorev = m.gorev != null && t > m.gorev; yap.ilk = f.r === 0 && m.kol == null; ses.muzik('makine'); if (f.r === S.a.tur - 1 && f.r) { if (m.kol == null) { at.duyur('SON EL', { ton: 'altin', alt: 'Bütün hesap burada kapanır', y: 24 }); at.an('sonel', { onem: true }); } } else if (yap.ilk) at.an('basla'); }

  function tik(t, dt) {
    if (!f) return; const r = f.r, m = S.mak(r), c = S.ceken(r), d = karsi(c), hedef = HARF.indexOf(m.harf), harf0 = HARF.indexOf(S.P.harf[r][0]);
    // --- şerit konumu ---
    let pos = hedef0(r), hiz = 0; const n = HARF.length;
    if (m.kol != null && t >= m.kol) { const u = t - m.kol, bas = hedef0(r), yp = x => bas + V * (x < .5 ? x * x : x - .25); pos = yp(u); hiz = V; if (m.hd != null && t >= m.hd) { const p0 = yp(m.hd - m.kol), D = yol(p0, harf0, n, 13), q = (t - m.hd) / T.donus; pos = p0 + D * yumus(q); hiz = V * (1 - clamp(q)) ** 2; let onc = harf0, poz = p0 + D; m.don.forEach((v, i) => { const he = HARF.indexOf(S.P.harf[r][Math.min(i + 1, 2)]), D2 = yol(onc, he, n, 20); if (t >= v.t) { const w = clamp((t - v.t) / T.vetoDonus); pos = poz + D2 * (w < .5 ? 2 * w * w : 1 - (2 - 2 * w) ** 2 / 2); hiz = w < 1 ? V * Math.sin(w * Math.PI) : 0; } onc = he; poz += D2; }); } }
    ciz1(pos, hiz); const k1 = Math.floor(pos + .5); if (k1 !== son1) { if (son1 !== -9 && t - tikT > .045) { tikT = t; audio.sfx('tick', { vol: .16 + .2 * (1 - hiz / V), pitch: .9 + (k1 % 3) * .08 }); if (hiz < V * .5) haptic(6); } son1 = k1; }
    // --- kural penceresi ---
    const gi = GOREVLER.indexOf(S.gorev(r)), gn = GOREVLER.length; let p2 = 0, h2 = 0; if (m.kol != null && t >= m.kol) { const v2 = 9, yp = x => v2 * x; if (m.gorev == null || t < m.gorev - 1.6) { p2 = yp(t - m.kol); h2 = v2; } else { const b = yp(m.gorev - 1.6 - m.kol), D = yol(b, gi, gn, 7), q = (t - m.gorev + 1.6) / 1.6; p2 = b + D * yumus(q); h2 = v2 * (1 - clamp(q)); } } ciz2(p2, h2);
    // --- kol ---
    const cekili = m.kol != null ? clamp(1 - (t - m.kol - .25) / .5) : 0, hv = m.kol != null ? (t < m.kol ? 0 : cekili) : c === me ? kv : kUzak; mak.style.setProperty('--kol', hv.toFixed(3)); if (!kSur && kv && m.kol == null) kv = Math.max(0, kv - dt * 4);
    const doner = m.kol != null && (m.son == null || t < m.son); mak.classList.toggle('don', doner); kol.classList.toggle('ben', kolBen());
    // --- evreler ---
    if (t < f.t) { tahtaYaz('bas', () => [h('b.nm-t1', r ? 'Sayfayı çevir' : 'Zil çaldı!'), h('p', `Kol ${ctx.ek && c !== me ? ctx.ek('de') : 'sende'}`)]); altYaz(''); }
    else if (m.kol == null) { tahtaYaz('kol', () => [h('b.nm-t1', 'Harf çekiliyor'), h('p', c === me ? 'Kolu aşağı indir, alfabe dönsün' : `Kol ${ctx.ek('de')}. Durdurmak sana kalıyor`)]); altYaz(c === me ? 'kolben' : 'kolo', () => c === me ? btn('Kolu çek', cek, { cls: 'gold block big', sfx: 'pop' }) : durum(c, `${ad(c)} kolu tutuyor…`)); }
    else if (m.hd == null) { if (yap.ip) { yap.ip = false; ipucu.kapat(); } tahtaYaz('don', () => [h('b.nm-t1', 'A, B, C, Ç, D…'), h('p', d === me ? 'Canın ne zaman isterse durdur' : `${ad(d)} “Dur!” diyecek`)]); altYaz(d === me ? 'durben' : 'duro', () => d === me ? h('button.nm-durb', { 'aria-label': 'Dur!', onclick: () => { if (S.yap.harfDur(f.r)) { ses.zil(.5); haptic.big?.(); } } }, h('img', { src: G + 'dur0.webp', alt: '' }), h('b', 'DUR!')) : durum(d, `${ad(d)} harfi durduracak`)); }
    else if (m.son != null && t < m.son) { const vt = m.don.findLast(x => t >= x.t); if (vt) { tahtaYaz('v' + m.n, () => [h('b.nm-t1', 'Bu harf olmaz!'), h('p', vt.r === me ? 'Vetonu kullandın, yenisi geliyor' : `${ad(vt.r)} harfi beğenmedi`)]); if (yap.veto !== m.n) { yap.veto = m.n; ses.kol(); at.an('veto', { kim: vt.r, onem: true }); } } else tahtaYaz('yav', () => [h('b.nm-t1', 'Geliyor…'), h('p', 'Nefesini tut')]); altYaz('bos'); }
    else if (m.son != null) {
      const g = S.gorev(r), gg = t >= m.gorev, kk = S.ciftK(r), sc = m.secen && kk == null;
      if (yap.inis !== m.n + 1) { yap.inis = m.n + 1; ses.indi(); haptic([20, 30, 50]); const b = kon(p1); fx.success(b.x, b.y, 1.1); mak.classList.remove('vur'); void mak.offsetWidth; mak.classList.add('vur'); const zor = ZOR.indexOf(m.harf) > -1 && ZOR.indexOf(m.harf) < 9; at.an(zor ? 'zor' : 'harf', { kim: m.n ? S.mak(r).don.at(-1).r : d }); }
      if (gg && !yap.gorev) { yap.gorev = true; if (g !== 'klasik') { ses.gorev(); haptic(20); const b = kon(pen2); fx.sparks(b.x, b.y, { count: 18, spread: b.w * .7 }); } }
      tahtaYaz(`h${m.harf}${gg}${kk}${sc}`, () => [h('div.nm-bh', h('b', m.harf), h('span', 'harfiyle')), gg && !sc && h('div.nm-ku.' + g, kIkon(GOREV[g].ic, 24), h('div', h('b', g === 'cift' && S.katsayi(r) > 2 ? 'Üç kat puan' : GOREV[g].ad), h('span', gAcik(r)))),
        gg && sc && (m.secen === me ? h('div.nm-ku.cift', kIkon('gem', 24), h('div', h('b', r && S.toplam(r - 1).A === S.toplam(r - 1).B ? 'Kozu sen seç' : 'Geridesin, kozu sen seç'), h('span', `Hangi sütun ${S.katsayi(r) > 2 ? 'ÜÇ KAT' : 'çift'} puan olsun?`))) : h('div.nm-ku.cift', kIkon('gem', 24), h('div', h('b', S.katsayi(r) > 2 ? 'Üç kat puan' : 'Çift puan'), h('span', `Sütunu ${ad(m.secen)} seçiyor…`))))]);
      const kal = m.hazir - t, vet = S.vetoHak(me) && !m.secen && kal > .8; if (gg && sc && m.secen === me) altYaz('sec', () => h('div.nm-se', { style: { '--s': Math.ceil(S.a.kat.length / 2) } }, S.a.kat.map((x, i) => h('button', { style: { '--k': KAT[x].renk }, onclick: () => { if (S.yap.sutun(f.r, i)) { audio.sfx('star'); haptic.ok(); } } }, kIkon(x, 17), KAT[x].ad.split(' ')[0])))); else altYaz(vet ? 'veto' : 'say' + (sc ? 's' : ''), () => [!sc && h('div.nm-say', h('i'), h('b', 'Kalemler hazır')), vet && h('button.nm-vet', { onclick: () => { if (S.yap.veto(f.r)) { audio.sfx('back'); haptic(20); } } }, icon('refresh-cw', 18), h('span', 'Bu harfi istemem'), h('small', 'maçta 1 hak'))]); alt.style.setProperty('--kal', clamp(kal / T.bak).toFixed(3));
    }
    if (yap.ilk && c === me && m.kol == null && t > f.t + 1.2) { yap.ilk = false; yap.ip = true; ipucu('kol', 'Kolu aşağı sürükle ya da dokun', mak); }
  }
  const hedef0 = r => r ? HARF.indexOf(S.mak(r - 1).harf) : 0;
  function ciz1(p, hiz) { const k = Math.floor(p + .5), u = p - k; for (let j = 0; j < 3; j++) { const s = serit1[j], y = (1 - j) + u, a = HARF[((k + j - 1) % HARF.length + HARF.length) % HARF.length]; if (s.textContent !== a) s.textContent = a; s.style.transform = `translateY(${(y * 86).toFixed(1)}%) rotateX(${(-y * 48).toFixed(1)}deg) scale(1,${(1 + hiz * .02).toFixed(2)})`; s.style.opacity = clamp(1.15 - Math.abs(y) * .62 - hiz * .012).toFixed(2); } }
  function ciz2(p, hiz) { const k = Math.floor(p + .5), u = p - k; for (let j = 0; j < 3; j++) { const s = serit2[j], y = (1 - j) + u, g = GOREVLER[((k + j - 1) % GOREVLER.length + GOREVLER.length) % GOREVLER.length]; if (s.dataset.g !== g) { s.dataset.g = g; s.replaceChildren(kIkon(GOREV[g].ic, 18), GOREV[g].ad); } s.style.transform = `translateY(${(y * 105).toFixed(1)}%)`; s.style.opacity = clamp(1.2 - Math.abs(y) * .9 - hiz * .02).toFixed(2); } }
  function kon(e) { const a = e.getBoundingClientRect(), b = ctx.root.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width }; }
  return { el, ac, tik, cek, topuz };
}
