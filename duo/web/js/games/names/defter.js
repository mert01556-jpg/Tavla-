// Yazma sahnesi. Tek bir gerçek <input> hep odakta kalır; satır değişince yalnız değeri değişir. Böylece klavye hiç kapanıp açılmaz.
// Bütün önemli şeyler klavyenin üstünde kalan alana sığar ve klavye açılıp kapanınca YER DEĞİŞTİRMEZ (yerlesim()).
import { h, clamp } from '../../core/util.js';
import { icon, btn, avatar } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { GOREV, T, DUR, karsi, harfSay, ilkHarf, zincirHarf, yasakVar } from './kural.js';
import { KAT } from './kat.js';
import { kIkon } from './ikon.js';
import { ses } from './ses.js';
import { ilkAd } from '../../shared/ad.js';

const G = new URL('../../../assets/games/names/', import.meta.url).href;

export function createDefter(ctx, S, { at, fx, ipucu }) {
  const me = ctx.role, o = karsi(me), P = ctx.players, K = S.a.kat, N = K.length, root = ctx.root;
  let f = null, y = [], j = -1, akt = 0, acik = 0, sonH = 0, bitti = false, teslim = false, uz = { l: [], i: 0, z: 0 }, uzB = [], yap = {}, sonSn = 99, tm = 0;

  // ---------- parçalar ----------
  const harf = h('b.nm-hr'), sure = h('b.nm-sn'), sureB = h('i.nm-sb', h('i')), gorev = h('span.nm-gr'), ust = h('div.nm-ust', h('div.nm-ro', harf), h('div.nm-sa', h('div', icon('timer', 19), sure), sureB, gorev));
  const cub = K.map((k, i) => h('i', { style: { '--k': KAT[k].renk } }, h('u'), kIkon(k, 14))), oAd = h('b', ilkAd(P[o].name)), oDu = h('span'), oAv = avatar(P[o], 44), es = h('div.nm-es.' + o, oAv, h('div.nm-ey', h('div', oAd, oDu), h('div.nm-cb', cub)));
  const sat = K.map((k, i) => { const c = h('span.nm-ce'), e = h('button.nm-st', { style: { '--k': KAT[k].renk }, 'aria-label': KAT[k].ad }, h('i.nm-fs'), kIkon(k, 19), h('small', KAT[k].ad), c, h('em')); e.c = c; e.m = e.lastChild; return e; }), sayfa = h('div.nm-sy', h('i.nm-tel'), h('div.nm-sl', sat));
  const giris = h('input', { type: 'text', maxLength: 26, autocomplete: 'off', autocapitalize: 'words', spellcheck: false, enterKeyHint: 'next', inputMode: 'text', 'aria-label': 'Cevap' }); giris.setAttribute('autocorrect', 'off');
  const etiket = h('label.nm-et'), jk = h('button.nm-jk', { 'aria-label': 'Joker kullan' }, icon('star', 21)), ileri = h('button.nm-ile', { 'aria-label': 'Sıradaki sütun' }, icon('arrow-right', 25), h('b', 'DUR!')), serit = h('form.nm-sr', { autocomplete: 'off' }, etiket, giris, jk, ileri), uyari = h('div.nm-uy');
  const durB = h('button.nm-durb.nm-bd', { 'aria-label': 'Dur!' }, h('img', { src: G + 'dur0.webp', alt: '' }), h('b', 'DUR!')), klv = h('button.nm-kl', icon('keyboard', 22), h('span', 'Klavyeyi aç')), asagi = h('div.nm-as', durB, klv, h('p.nm-as2'));
  const el = h('div.nm-yaz', ust, es, sayfa, uyari, serit, asagi), nesne = asagi.lastChild;

  // ---------- yerleşim ----------
  /** Klavye kapalıyken ekran yüksekliği en büyüktür; açık klavye payını bilinen en büyük yükseklikten hesapla */
  function yerlesim() {
    const H = root.clientHeight, W = root.clientWidth, vv = window.visualViewport ? Math.round(visualViewport.height) : H, g = Math.min(H, vv); sonH = Math.max(sonH, H); if (W !== yerlesim.w) { yerlesim.w = W; sonH = H; }
    const kapali = sonH - g < 120; if (!kapali) { const kb = sonH - g; if (Math.abs(kb - (local.get('klavyeY') || 0)) > 6 && document.activeElement === giris) local.set('klavyeY', kb); }
    const kb = clamp(local.get('klavyeY') || sonH * .41, sonH * .3, sonH * .56), st = parseFloat(getComputedStyle(ust).getPropertyValue('--stpx')) || 0, is = (kapali ? sonH - kb : g) - 8, bas = ust.offsetTop, y0 = bas + 166, bos = is - y0 - 62; void st;
    const tek = bos / N >= 35, sr = tek ? N : Math.ceil(N / 2), rh = clamp(Math.floor(bos / sr), 30, tek ? 54 : 58); const k = `${W}/${sonH}/${rh}/${tek}`; el.classList.toggle('kapali', kapali); if (k === yerlesim.k) return; yerlesim.k = k;
    el.classList.toggle('cift', !tek); el.style.setProperty('--rh', rh + 'px'); el.style.setProperty('--y0', y0 + 'px'); el.style.setProperty('--sh', sr * rh + 'px'); root.style.setProperty('--tamH', sonH + 'px'); const gn = sat.map(s => s.c.clientWidth || 120); sat.forEach((_, i) => sigdir(i, gn[i]));
  }
  const sigdir = (i, w = sat[i].c.clientWidth || 120) => { const s = sat[i].c, m = parseFloat(el.style.getPropertyValue('--rh')) || 44, x = y[i] || ''; s.style.fontSize = clamp(Math.min(m * .66, w / Math.max(1, x.length) / .4), 13, 29).toFixed(1) + 'px'; };
  ctx.listen(window, 'resize', () => { yerlesim(); }); if (window.visualViewport) ctx.listen(visualViewport, 'resize', () => yerlesim());

  // ---------- yazma ----------
  const g = () => S.gorev(f.r), H = () => S.mak(f.r).harf, yazar = () => !!f && !teslim && ctx.running && ctx.time() >= f.t - .3 && ctx.time() < S.yazim(f.r, f.t).son, harfi = i => g() === 'zincir' ? zincirHarf(y, i, H()) : H(), uygun = i => harfSay(y[i]) > 1 && !hata(i), dolu = () => y.every((_, i) => uygun(i));
  /** Satırın kurala uymayan yanı: {k:'h'|'y'|'u', s:uyarı}; sözlükte olup olmadığı söylenmez, heyecan açılışa kalır. Sonuç metin değişene dek saklanır */
  const hs = []; function hata(i) { const x = (y[i] || '').trim(), hh = harfi(i), a = `${x}|${hh}|${i === j}|${g()}`; if (hs[i]?.a === a) return hs[i].v; let v = null; if (x) { const L = i === j ? null : ilkHarf(K[i], x, hh); if (L) v = { k: 'h', s: g() === 'joker' && j < 0 ? `${hh} ile başlamıyor. Yıldıza dokun, joker olsun` : 'ŞÇÖÜIİ'.includes(L) && L.normalize('NFD')[0] === hh.normalize('NFD')[0] ? `Bu ${L} ile başlıyor, ${hh} lazım` : `${hh} ile başlamalı` }; else if (yasakVar(x, S.yasak(f.r))) v = { k: 'y', s: `${S.yasak(f.r)} harfi bu el yasak` }; else if (g() === 'uzun' && harfSay(x) < 4) v = { k: 'u', s: 'En az 4 harf olmalı' }; } hs[i] = { a, v }; return v; }
  const gonder = z => ctx.state('p', { e: f.r, i: akt, l: y.map(s => s.replace(/ /g, '').length), z });
  let taslakT = 0, gecis = { x: '', t: 0 }; const taslak = () => { tm ||= setTimeout(() => { tm = 0; taslakT = performance.now(); if (f && !teslim) S.yap.taslak(f.r, { y: [...y], j }); }, Math.max(60, 700 - (performance.now() - taslakT))); }, taslakDur = () => { clearTimeout(tm); tm = 0; }; // durmadan yazarken de en geç 700 ms'de bir yazılır: uygulama kapanırsa en çok son birkaç harf gider
  function yazildi(yeni) { if (!f || !yazar()) return;
    if (!yap.oto && gecis.x && performance.now() - gecis.t < 160 && !y[akt] && yeni.trim() === gecis.x) { giris.value = ''; return; } // bazı klavyeler satır değişince bir önceki sözü yeniden basar
    const x = yeni.replace(/^\s+/, '').replace(/\s{2,}/g, ' '); if (x === y[akt]) return; const uzadi = x.length > (y[akt] || '').length; y[akt] = x; ciz1(akt); if (g() === 'zincir' && akt + 1 < N) ciz1(akt + 1); if (uzadi) ses.kalem(.34); gonder(1); taslak(); denet(); hazirMi(); }
  function ciz1(i) { const e = sat[i], x = y[i] || ''; e.c.textContent = x; e.classList.toggle('dolu', harfSay(x) > 1); e.classList.toggle('akt', i === akt); e.classList.toggle('kilit', kilitli(i)); e.m.replaceChildren(...[i === j && g() === 'joker' && icon('star', 16), g() === 'cift' && S.ciftK(f.r) === i && h('b', '×' + S.katsayi(f.r)), g() === 'zincir' && i && !x && harfSay(y[i - 1]) > 1 && h('b.zh', harfi(i))].filter(Boolean)); const ht = x && hata(i); e.classList.toggle('hata', !!ht && !(i === akt && ht.k === 'u')); e.classList.toggle('jok', i === j); sigdir(i); }
  const kilitli = i => g() === 'ters' && i < acik;
  /** Etkin satırın uyarısı ve (zincirde) sıradaki harf */
  function denet() {
    const v = hata(akt), k = v ? v.k + v.s : ''; if (uyari.dataset.k !== k) { uyari.dataset.k = k; if (v) uyari.replaceChildren(icon('info', 16), h('span', v.s)); uyari.classList.toggle('on', !!v); }
    const hh = akt === j ? '★' : harfi(akt); if (harf.textContent !== hh) { harf.textContent = hh; harf.parentNode.classList.remove('pat'); void harf.offsetWidth; harf.parentNode.classList.add('pat'); }
  }
  function sec(i, odak = true) {
    if (!f || i < 0 || i >= N) return; if (kilitli(i)) { audio.sfx('bad', { vol: .4 }); haptic(16); return ipucu('ters', 'Bu el sondan başa: önce alttakiler', sat[acik], true); }
    if (i !== akt) gecis = { x: (y[akt] || '').trim(), t: performance.now() }; akt = i; giris.value = y[i] || ''; const k = KAT[K[i]]; etiket.replaceChildren(kIkon(K[i], 19), h('span', k.ad)); serit.style.setProperty('--k', k.renk); giris.placeholder = i === j ? `Harf serbest, ${k.bir}` : `${harfi(i)} ile ${k.bir}`; sat.forEach((_, n) => ciz1(n)); jk.hidden = g() !== 'joker'; jk.classList.toggle('on', j === i); jk.classList.toggle('bitti', j >= 0 && j !== i); denet(); hazirMi(); gonder(0);
    if (odak && !yap.oto) { giris.focus({ preventScroll: true }); try { giris.setSelectionRange(giris.value.length, giris.value.length); } catch {} }
  }
  /** Sıradaki boş satır; hepsi doluysa −1 */
  const sonraki = () => { if (g() === 'ters') { for (let i = akt - 1; i >= 0; i--) if (harfSay(y[i]) < 2) { acik = Math.min(acik, i); return i; } acik = 0; for (let i = N - 1; i >= 0; i--) if (!uygun(i) && i !== akt) return i; return -1; } for (let k = 1; k <= N; k++) { const i = (akt + k) % N; if (harfSay(y[i]) < 2 && i !== akt) return i; } if (harfSay(y[akt]) > 1) for (let k = 1; k <= N; k++) { const i = (akt + k) % N; if (!uygun(i) && i !== akt) return i; } return -1; };
  function gec() { if (!yazar()) return; if (g() === 'ters') acik = Math.min(acik, Math.max(0, akt - 1)); const i = sonraki(); if (i >= 0) { audio.sfx('swoosh', { vol: .3, pitch: 1.5 }); haptic(8); sec(i); return; } if (dolu()) { if (ileri.classList.contains('dur')) durDe(); } else { haptic(14); serit.classList.remove('sal'); void serit.offsetWidth; serit.classList.add('sal'); giris.focus({ preventScroll: true }); } }
  function hazirMi() { const d = dolu() && !bitti && yazar(); ileri.classList.toggle('dur', d); durB.classList.toggle('hazir', d); serit.classList.toggle('hazir', d); if (d && !yap.dolu) { yap.dolu = true; audio.sfx('ok'); haptic([12, 30, 12]); ipucu('dur', 'Hepsi dolu! “DUR!” de, on saniye başlasın', es); } else if (!d && !bitti && yazar() && !yap.kirmizi && !hata(akt) && y.every(s => harfSay(s) > 1)) { yap.kirmizi = true; ipucu('kirmizi', 'Kırmızı cevap sayılmaz, düzelt', sat[y.findIndex((_, i) => !uygun(i))], true); } giris.enterKeyHint = d ? 'done' : 'next'; }
  function durDe() { if (!f || bitti || !yazar() || !dolu()) return; if (!S.yap.dur(f.r)) return; bitti = true; ses.zil(.9); haptic.big?.(); durB.classList.add('bas'); durB.firstChild.src = G + 'dur1.webp'; hazirMi(); S.yap.taslak(f.r, { y: [...y], j }); if (!yap.oto) giris.focus({ preventScroll: true }); }

  // Odağı kaybetmeden dokunma: basınca odak düğmeye geçmesin
  for (const b of [...sat, ileri, jk, durB]) for (const ev of ['mousedown', 'pointerdown']) b.addEventListener(ev, e => { if (document.activeElement === giris) e.preventDefault(); });
  sat.forEach((s, i) => s.addEventListener('click', () => { if (!yazar()) return; audio.sfx('tick', { vol: .5 }); sec(i); }));
  ileri.type = 'button'; jk.type = 'button'; ileri.addEventListener('click', () => ileri.classList.contains('dur') ? durDe() : gec()); durB.addEventListener('click', () => { if (dolu()) durDe(); else { audio.sfx('bad', { vol: .4 }); const n = y.filter(s => harfSay(s) < 2).length; ipucu('eksik', n ? `Önce ${n} boş sütunu doldur` : 'Kırmızı cevapları düzelt, sonra dur', es, true); } }); klv.addEventListener('click', () => { giris.blur(); giris.focus({ preventScroll: true }); });
  jk.addEventListener('click', () => { if (!yazar()) return; j = j === akt ? -1 : akt; audio.sfx(j < 0 ? 'back' : 'star', { vol: .7 }); haptic(14); sec(akt); taslak(); });
  serit.addEventListener('submit', e => { e.preventDefault(); gec(); }); giris.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); gec(); } }); giris.addEventListener('input', () => { yazildi(giris.value); }); giris.addEventListener('focus', () => ctx.root.scrollTo?.(0, 0));

  // ---------- partnerin canlı hâli ----------
  ctx.onState('p', d => { if (!d || !Array.isArray(d.l)) return; if (f && d.e === f.r) { const once = uz.l.filter(x => x > 1).length; uz = d; const s = d.l.filter(x => x > 1).length; if (s > once && yap.basladi) { audio.sfx('pop', { vol: .22, pitch: .8, pan: .5 }); if (s === N - 1 && !yap.az) { yap.az = true; oDu.classList.add('sicak'); } } esCiz(); } });
  function esCiz() { const d = f && S.oku(`b/${f.r}/${o}`) != null, l = uz.l || []; cub.forEach((c, i) => { const v = l[i] || 0; if (uzB[i] !== v) { c.style.setProperty('--v', clamp(v / 8, v ? .16 : 0, 1).toFixed(2)); if (v > 1 && !(uzB[i] > 1)) { c.classList.remove('pat'); void c.offsetWidth; c.classList.add('pat'); } uzB[i] = v; } c.classList.toggle('on', !d && i === uz.i); c.classList.toggle('dolu', v > 1); });
    const s = l.filter(x => x > 1).length, x = d ? 'Kalemi bıraktı' : s >= N - 1 && s < N ? 'Son sütunda!' : s === N ? 'Hepsi dolu!' : uz.z ? `${KAT[K[uz.i]]?.ad || ''} yazıyor` : `${KAT[K[uz.i]]?.ad || ''} düşünüyor`; if (oDu.textContent !== x) oDu.textContent = x; es.classList.toggle('yazar', !!uz.z && !d); }

  // ---------- akış ----------
  function ac(yeni, t) {
    f = yeni; const d = S.oku(`d/${f.r}/${me}`), kendi = S.oku(`c/${f.r}/${me}`) || d; y = Array.from({ length: N }, (_, i) => kendi?.y?.[i] || ''); j = kendi?.j ?? -1; bitti = S.oku(`b/${f.r}/${me}`) != null; teslim = S.oku(`c/${f.r}/${me}`) != null; yap = { oto: yap.oto }; uz = { l: [], i: S.gorev(f.r) === 'ters' ? N - 1 : 0, z: 0 }; const l = ctx.lastState('p'); if (l?.e === f.r) uz = l; uzB = []; sonSn = 99; oDu.classList.remove('sicak');
    acik = g() === 'ters' ? N - 1 : 0; if (g() === 'ters' && kendi) { const i = y.findIndex(Boolean); acik = i < 0 ? N - 1 : i; } hs.length = 0; harf.textContent = H(); const G2 = GOREV[g()]; gorev.className = 'nm-gr ' + g(); gorev.replaceChildren(kIkon(G2.ic, 16), h('span', g() === 'cift' ? `${KAT[K[S.ciftK(f.r) ?? 0]].ad} ×${S.katsayi(f.r)}` : g() === 'yasak' ? `${S.yasak(f.r)} yasak` : G2.ad)); durB.classList.remove('bas'); durB.firstChild.src = G + 'dur0.webp'; el.classList.remove('acil'); sayfa.classList.remove('gel'); void sayfa.offsetWidth; sayfa.classList.add('gel'); nesne.textContent = '';
    yerlesim(); sec(g() === 'ters' ? Math.max(0, acik) : Math.max(0, y.findIndex(s => harfSay(s) < 2)), t >= f.t - T.giris - .5 && !teslim); esCiz(); ses.muzik('yaz'); ses.sayfa();
  }
  function tik(t) {
    if (!f) return; const q = S.yazim(f.r, f.t), kal = q.son - t;
    if (t >= f.t && !yap.basladi) { yap.basladi = true; if (giris.value.trim() && giris.value !== y[akt]) yazildi(giris.value); if (t < f.t + 1) { at.duyur(`${H()} İLE BAŞLA!`, { ton: 'altin', sure: 800, y: 60, sessiz: true }); audio.sfx('go', { vol: .7 }); haptic(30); } if (g() === 'zincir') ipucu('zincir', 'Önceki cevabın son harfiyle devam et', es); else if (!f.r) ipucu('yaz', 'Yaz, okla ya da Enter ile sıradakine geç', es); }
    const sn = Math.max(0, Math.ceil(t < f.t ? q.S : kal)), top = q.dur != null ? DUR : q.S; if (sure.textContent !== String(sn)) sure.textContent = sn; sureB.style.setProperty('--v', clamp((t < f.t ? q.S : kal) / top).toFixed(3));
    const acil = t >= f.t && kal <= 10.2 && kal > 0; el.classList.toggle('acil', acil); if (acil) { if (!yap.acil) { yap.acil = true; ses.muzik('acil'); } if (sn !== sonSn && sn > 0 && sn <= 10) { ses.saniye(sn); haptic(sn <= 3 ? 26 : 10); } } sonSn = sn;
    if (q.dur != null && !yap.dur) { yap.dur = true; ipucu.kapat(); const d = q.kim; if (t < q.dur + 3) { if (d !== me) { ses.zil(.9); haptic([60, 40, 60]); fx.flash(d === 'A' ? '#6fdcf5' : '#ff8fc4', .55); if (!f.r) ipucu('on', 'On saniyen var, boşları kap!', es, true); } else { const r = root.getBoundingClientRect(), b = ileri.getBoundingClientRect(); fx.success(b.left - r.left + b.width / 2, b.top - r.top + 20, 1.2); } at.duyur('DUR!', { alt: '{kim} kalemi bıraktı', kim: d, sure: 1000, y: 60, sessiz: true }); if (d === me) { at.set({ alt: parseFloat(el.style.getPropertyValue('--y0')) || 166 }); at.an('dur', { kim: d, onem: true }); } } hazirMi(); esCiz(); }
    if (q[o] != null && !yap.oDur) { yap.oDur = true; esCiz(); }
    const dn = bitti ? 'Bitirdin. İstersen son bir göz at.' : ''; if (nesne.textContent !== dn) nesne.textContent = dn;
    if (t >= q.son && !teslim) { teslim = true; S.yap.teslim(f.r, { y: y.map(s => s.trim()), j }); taslakDur(); hazirMi(); giris.blur(); audio.sfx('door', { vol: .5 }); haptic.big?.(); at.duyur('KALEMLER MASAYA!', { ton: 'pembe', sure: 1100, y: 40, sessiz: true }); el.classList.add('bitti'); } else if (t < q.son) el.classList.remove('bitti');
    if (performance.now() - (tik.y || 0) > 400) { tik.y = performance.now(); yerlesim(); }
  }
  ctx.shared.on('*', k => { if (f && k.startsWith(`b/${f.r}/`)) { bitti = S.oku(`b/${f.r}/${me}`) != null; esCiz(); } });
  return { el, ac, tik, oAv, yerlesim, kapat() { f = null; giris.blur(); taslakDur(); }, giris, get y() { return y; },
    /** Otomatik oyuncu aynı yoldan yazar (gerçek giriş olayıyla) */
    oto: { ac: v => { yap.oto = v; }, git: i => { if (f && !kilitli(i)) sec(i, false); else if (f && g() === 'ters') { acik = i; sec(i, false); } }, yaz: (i, s) => { if (!f) return; if (akt !== i) { if (kilitli(i)) acik = i; sec(i, false); } giris.value = s; giris.dispatchEvent(new Event('input')); }, joker: i => { if (akt !== i) sec(i, false); if (j !== i) jk.click(); }, dur: () => durDe() } };
}
