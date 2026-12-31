// Okey: masadaki akış. Kural motor.js’te, akıl zeka.js’te, çizim masa.js’te, arayüz hud.js’te. Belge: docs/oyunlar/okey.md
import { h, clamp, damp, ease } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { createFx } from '../../shared/fx.js';
import { createAtisma } from '../../shared/atisma.js';
import * as M from './motor.js';
import { diz, beklenen, gorulen, yerdenAl, atilacak, uzaklik, katlaMi, kabulMu } from './zeka.js';
import { createMasa, poz, EGIM, KAL, BOY, IST, istBoy, TAKIMLAR } from './masa.js';
import { gruplari, yarimlar, parcalar, yerAc, uydur, ekle, boyla, dose, bosRaf, cikar, yuvasi, elinde, taslari } from './istaka.js';
import { createHud } from './hud.js';
import { kisaAd } from '../../shared/adsig.js';
import { createBot } from './bot.js';
import { SOZLER, YELPAZE } from './sozler.js';

const V = 'assets/games/okey/', PI = Math.PI, SESLER = 'koy1 koy2 koy3 koy4 at1 at2 at3 cek1 cek2 kay dagit karistir diz bit okey grup goster yanlis cay kalp'.split(' ');
const DAGITIM = 4.1, RENK = { A: '#6fdcf5', B: '#ff8fc4' }, BITIS = ['Kaybeden çayları tazeler.', 'Kaybeden taşları dizer, kazanan kanepeye.', 'Taşlar sustu, sıra lafta.', 'Bu masada küsmek yasak.', 'Kazanan bir öpücük borçlu.'], KARSI = { A: 'B', B: 'A' };
const ADI = { normal: 'Düz bitiş', okey: 'Okey atarak', cifte: 'Yedi çift', cifteokey: 'Çift + okey', cekil: 'Çekilme' }, BLOF = 3;

function create(ctx) {
  if (!document.querySelector('link[data-okey]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { okey: 1 } }));
  const P = ctx.params || {}, hedef = P.hedef ?? 6, yardim = P.yardim !== 'kapali', SURE = P.sure || 30, tavan = M.katTavan(hedef, P.kat), ben = ctx.role, o = ctx.partnerRole, yargic = ctx.isHost || ctx.solo, taslar = TAKIMLAR[P.taslar] ? P.taslar : 'kemik';
  const masa = createMasa(ctx, { taslar, cuha: P.cuha }), T = masa.tas, fx = createFx(ctx, { zIndex: 8 }), Y = {};
  const hud = createHud(ctx, { hedef, taslar, katli: tavan > 0, on: { seri: () => dizle(false), cift: () => dizle(true), bitir: () => siram('cek') ? cek('d', false) : bitirTikla(), goster: () => gosterTikla(), kup: () => { if (!siram('cek') || !M.katlayabilir(s, ben)) return hud.uyar(s?.kat > 1 ? `Bu el ×${s.kat} değerinde` : 'Sıra sendeyken, taş çekmeden önce katlanır', 'info', true); onay = !onay; hudTaze(); }, katla: () => { onay = false; hamle({ t: 'k' }) || hudTaze(); }, vazgec: () => { onay = false; hudTaze(); }, cevap: k => { if (siram('kat')) hamle({ t: 'v', k: k ? 1 : 0 }); }, devam: () => { if (s) ctx.shared.set(ben + '.d', s.no + 1); } } });
  const at = createAtisma(ctx, { sozler: SOZLER, capa: () => hud.avatar, capaYon: 'alt', y: 34, ...(ctx.yatay && { yer: 'ust' }) }); ctx.phrases(YELPAZE);
  let s = null, puan = M.basPuan(hedef), eller = [], raf = bosRaf(2, 15), ciftli = false, oraf = bosRaf(2, 15), osur = null, sur = null, sec = null, taban = null, gor = null, bitl = [], bek = [];
  let uz = null, uzOnce = 99, onay = false, mesgul = false, sahne = false, basladi = false, olu = false, oto = false, otoAt = 0, sonZ = 0, tikSn = 0, uyari = 0, sonCay = -9, acik = null, sonPanel = false, calisiyor = false, otoTm = false, macBitti = false, dipPuan = { A: hedef, B: hedef };
  const buf = {}, ogr = local.get('okeyIpucu', {}) || {}, oku = (no, n) => ctx.shared.get(`h/${no}/${n}`), simdi = () => ctx.time();
  const ses = (ad, { vol = 1, pitch = 1, pan = 0 } = {}) => { const b = buf[ad], c = audio.ctx; if (!b || !c || c.state !== 'running') return; const x = c.createBufferSource(), v = c.createGain(), p = c.createStereoPanner?.(); x.buffer = b; x.playbackRate.value = pitch * (1 + (Math.random() - .5) * .06); v.gain.value = vol; x.connect(v); if (p) { p.pan.value = clamp(pan, -1, 1); v.connect(p).connect(audio.sfxBus); } else v.connect(audio.sfxBus); x.start(); };
  const kon = (vol = 1, pan = 0) => ses('koy' + (1 + Math.random() * 4 | 0), { vol, pan });
  const panX = px => (px / Y.W - .5) * 1.2;

  // ---------- yerleşim ----------
  // R: benim ıstakam, O: partnerinki → {x, y, w, h: çerçeve, u: taş eni, slot: yuva aralığı, cap: sıradaki yuva, sira, x0: ilk yuvanın solu} (px). Yön yalnız bu telefonundur, ortak kayda girmez.
  const R = { sira: 2, cap: 15 }, O = { sira: 2, cap: 15 }; let olcuImza = '', donusEs = null;
  const cerceve = (K, x, y, w, u, cap, sira) => Object.assign(K, { x, y, w, u, cap, sira, h: istBoy(sira) * u, slot: (w - .6 * u) / cap, x0: x + .3 * u });
  function olc(W, H) {
    const z = ctx.size, yan = !!z.yatay, { st, sb } = z, yp = Math.max(z.sl, z.sr), imza = [W, H, yan, st, sb, yp].join(); if (imza === olcuImza) return; olcuImza = imza; if (sur) birak(null, true); if (Y.W && Y.yan !== yan) at.kapat(); /* açık söz şeridi eski yönün yerinde kalmasın */ Object.assign(Y, { W, H, st, sb, yp, yan });
    if (yan) { // iki uzun sıra: taş eni boyun sekizde biri, yuva sayısı ene göre 13–16
      const en = W - 2 * yp, ust = H * .122, cap = clamp(Math.floor((en - .6 * ust) / (ust * 1.12)), 13, 16), u = Math.min(ust, en / (cap / .92 + .6)), ob = Math.min(H * .15 / istBoy(2), W * .36 / 16.73), ow = ob * 16.73;
      cerceve(R, yp, H - sb - istBoy(2) * u, en, u, cap, 2); cerceve(O, (W - ow) / 2, st + 2, ow, ob, 15, 2); masa.istaka('ben', R); masa.istaka('o', O);
      const g = { x: 2.05, z: -2.2 }, dw = { x: -1.42, z: -2.2 }, ga = masa.ekran(4.55, 0, -2.1), oa = masa.ekran(-4.2, 0, -2.75); Object.assign(Y, { g, dw, sg: 1.02, sp: .98, sd: .61, kac: 2, dk: [5, 8], at_: { [ben]: { x: 4.55, z: -2.1 }, [o]: { x: -4.2, z: -2.75 } }, px: W - ga.x, py: ga.y, ox_: oa.x, oy_: oa.y, kisa: true });
      Y.zAt = { x0: ga.x - 54, x1: Math.min(ga.x + 84, W - yp - 4), y0: st + 2, y1: R.y - 8 }; Y.uy = R.y - 74;
    } else { // dikte üç kısa sıra: taş büyük kalır, aralar açılır
      const u = W / 8.38, ow = Math.min(W - 192, 214); cerceve(R, 0, H - sb - 60 - istBoy(3) * u, W, u, 7, 3); cerceve(O, 122, st + 6, ow, ow / 10.28, 9, 2); masa.istaka('ben', R); masa.istaka('o', O);
      const f0 = O.y + O.h + 6, f = R.y - 4 - f0, kisa = f < 380, gy = f0 + f * (kisa ? .55 : .52), py = f0 + f * (kisa ? .83 : .755), wy = f0 + f * (kisa ? .225 : .21), g = masa.masada(W / 2, gy), dw = masa.masada(W / 2, wy), px = W * .135, m1 = masa.masada(W - px, py), m2 = masa.masada(px, py), sp = 48 * W / 390 / masa.ekran(m1.x, 0, m1.z).k;
      Object.assign(Y, { g, dw, sg: sp * 1.06, sp, at_: { [ben]: m1, [o]: m2 }, px, py, ox_: px, oy_: py, kisa, sd: kisa ? .84 : .98, kac: kisa ? 1 : 3, dk: [8, 5] }); Y.zAt = { x0: W * .68, x1: W - 6, y0: Math.max(py - W * .21, gy - 40), y1: R.y - 8 }; Y.uy = Math.min(py + 4, R.y - 62);
    }
    const ek = masa.ekran(Y.g.x, KAL * Y.sg, Y.g.z), gw = Y.sg * ek.k, gh = gw * BOY * .92, m = masa.ekran(Y.at_[ben].x, 0, Y.at_[ben].z), dg = Y.dk[0] * .535 * Y.sd, de = masa.ekran(Y.dw.x, 0, Y.dw.z + (yan ? 1.62 : 1.75) * Y.sd);
    Y.at = { x: m.x, y: m.y - 2, w: m.k * Y.sp * 1.2, h: m.k * Y.sp * 1.54 }; Y.go = { x: ek.x, y: ek.y, w: gw, h: gh }; Y.de = { x: de.x, y: de.y - (yan ? 12 : Y.kisa ? 16 : -10) }; Y.ok = { x: ek.x + gw * .5 + (yan ? 10 : 18), y: ek.y }; Y.kup = { x: ek.x - gw * .5 - (yan ? 9 : 18), y: ek.y }; Y.deB = [masa.ekran(Y.dw.x - dg, Y.dk[1] * KAL * Y.sd, Y.dw.z - 1.6 * Y.sd), masa.ekran(Y.dw.x + dg, 0, Y.dw.z + 1.6 * Y.sd)];
    const cy = yan ? masa.ekran(5.5, .5, -4.35) : null; Y.cay = yan ? [[cy.x, cy.y]] : [[W * .885, W * .66], [W * .03, W * 1.45]].filter(q => q[1] < R.y - 10);
    hud.yerlestir(Y, R); at.set(yan ? { yer: 'ust', alt: 0, y: 38 } : { yer: 'alt', alt: H - R.y - sb - 4, y: clamp(Y.go.y / H * 100 + 1, 30, 46) });
    // dizilim yeni yuvalara taşınır; ekran geri dönerse ve taşlara dokunulmadıysa eski düzen aynen gelir
    const once = raf, k = R.sira + 'x' + R.cap; if (raf.length !== R.sira || raf[0].length !== R.cap) { raf = donusEs?.k === k && JSON.stringify(donusEs.son) === JSON.stringify(raf) ? donusEs.once : boyla(raf, R.sira, R.cap); donusEs = { k: once.length + 'x' + once[0].length, once, son: raf }; } oraf = boyla(oraf, 2, O.cap); gor = null;
    if (!s) return yiginKoy(); if (s.bitti && sonPanel) { hud.sonBoy(sonBoy()); elleriYerles(true); } else if (!sahne) { yerles(true); if (basladi) hudTaze(); } else yenidenDiz = true;
  }
  let yenidenDiz = false; // sahne sürerken ekran döndü: sahne bitince taşlar yerine konur
  const rafX = k => R.x0 + (k + .5) * R.slot, ayakY = r => R.y + (IST.ayak + r * IST.ara) * R.u, ortaY = r => ayakY(r) - R.u * BOY * .5;
  /** Benim ıstakamda yuva; kalk: px yükselme */
  const yBen = (r, k, kalk = 0) => { const p = masa.nokta(rafX(k), ortaY(r) - kalk, masa.uzak(R.u) - kalk * .004); return poz(p.x, p.y, p.z, { eg: EGIM }); };
  /** Partnerin ıstakası: karşıdan bakıldığı için sağı solu ters */
  const yO = (r, k) => { const p = masa.nokta(O.x + O.w - (O.x0 - O.x) - (k + .5) * O.slot, O.y + (IST.ayak + r * IST.ara) * O.u - O.u * BOY * .5, masa.uzak(O.u)); return poz(p.x, p.y, p.z, { eg: EGIM, rul: acik === o ? 0 : PI }); };
  /** İstif: iki sıra, dk = [sütun, kat] */
  const yDeste = j => { const [sut, kat] = Y.dk, st = j / kat | 0, lv = j % kat, k = Y.sd; return poz(Y.dw.x + ((st >> 1) - (sut - 1) / 2) * 1.07 * k, KAL * k * (.5 + lv * 1.01), Y.dw.z + (st & 1 ? .74 : -.74) * k, { rul: PI, s: k }); };
  /** Karıştırılan yığın: iki ıstakanın arasında kalır, kısa ekranda toplanır */
  const yYigin = (k, a, q, d) => { if (Y.yan) return poz(Math.cos(a) * q * 5.4, KAL * .5 + (k % 3) * .32, -2.3 + Math.sin(a) * q * 2, { rul: PI, yaw: d * 6, s: .86 }); const b = Y.kisa ? .7 : 1, z = Y.kisa ? Y.g.z - .5 : -2.6; return poz(Math.cos(a) * q * (Y.kisa ? 4 : 4.6), KAL * .5 + (k % 3) * .32, z + Math.sin(a) * q * 4.4 * b, { rul: PI, yaw: d * 6, s: .92 * (Y.kisa ? .9 : 1) }); };
  const yiginKoy = () => T.forEach((t, i) => masa.koy(t, yYigin(i, i * 2.4, Math.sqrt(i / 106), t.j[2])));
  const yGos = () => poz(Y.g.x, KAL * Y.sg * .5, Y.g.z, { s: Y.sg });
  /** Atılan taş: en yeni en önde, eskiler geriye doğru basamaklanır */
  const yAt = (r, k, n, i) => { const c = Y.at_[r], t = T[i], geri = n - 1 - k, bas = Math.min(geri, Y.kac), ust = Math.max(0, k - Math.max(0, n - 1 - Y.kac)); return poz(c.x + t.j[0] * .13, KAL * Y.sp * (.5 + ust * .30 + (geri > Y.kac ? 0 : .02)) , c.z - bas * .62 * Y.sp + t.j[1] * .1, { yaw: t.j[2] * .16, s: Y.sp }); };

  // ---------- ıstaka ----------
  const yolla = () => { if (!s) return; const q = sur?.kay && sur.i != null && !sur.blok ? [sur.i, +(sur.x / Y.W).toFixed(3), +clamp((R.y + 20 - sur.y) / (R.y - O.y - O.h), 0, 1).toFixed(3)] : null; ctx.state('rk', { r: raf, s: q }); };
  const rafAd = () => `${ctx.seed}:${s.no}`;
  const kaydet = () => { local.set('okeyRaf', { k: rafAd(), r: raf, c: ciftli }); yolla(); };
  function rafKur() { const k = local.get('okeyRaf'); if (k?.k === rafAd() && Array.isArray(k.r) && k.r.every(Array.isArray)) { ciftli = !!k.c; raf = uydur(boyla(k.r, R.sira, R.cap), s.el[ben], s.ok, ciftli, yardim); } else { ciftli = false; raf = karisik(s.el[ben], R); } hud.mod(ciftli); }
  /** Dağıtıldığı sırayla, ortalı */
  const karisik = (el, K) => { const l = bosRaf(K.sira, K.cap), n = Math.ceil(el.length / K.sira), b = (K.cap - n) >> 1; el.forEach((i, k) => { l[k / n | 0][b + k % n] = i; }); return l; };
  function dizle(c) { if (!s || s.bitti || sahne) return; if (sur) birak(null, true); ciftli = c; hud.mod(c); raf = diz(s.el[ben], s.ok, c, R.sira, R.cap); ses('diz', { vol: .8 }); haptic([6, 24, 6, 24, 6]); sec = null; kaydet(); yerles(); degerlendir(); ogr.diz = 1; }
  const elimde = i => elinde(raf, i);

  /** Her taşın yerini kural durumundan belirle */
  function yerles(ani) {
    if (!s || !Y.W || sahne) return; const f = (i, p, el) => { const c = T[i]; c.el = !!el; if (c.tw && !ani) { Object.assign(c.h, p); return; } if (ani) masa.koy(c, p); else { while (p.yaw - c.p.yaw > PI) c.p.yaw += 2 * PI; Object.assign(c.h, p); } };
    for (let k = s.p; k < 105; k++) { const i = s.d[k], c = T[i], j = 104 - k; if (sur?.i === i) continue; f(i, yDeste(j)); c.isiH = 0; c.karH = 0; c.okyH = 0; c.golge = j % Y.dk[1] ? 0 : 1; c.hiz = 15; } f(s.gos, yGos()); T[s.gos].golge = 1; T[s.gos].isiH = 0; T[s.gos].okyH = 0;
    for (const r of ['A', 'B']) { const n = s.at[r].length; s.at[r].forEach((i, k) => { const c = T[i]; f(i, yAt(r, k, n, i)); c.karH = k === n - 1 ? 0 : .3; c.golge = n - 1 - k <= Y.kac ? 1 : 0; c.okyH = 0; c.zemin = 0; c.hiz = 14; }); }
    rafYerles(ani); oYerles(ani);
  }
  /** Sıradaki gruplar; yardım açıkken bir taş bekleyen ikililer de */
  const grupList = l => { if (!yardim) return []; const g = gruplari(l, s.ok, ciftli); return ciftli ? g : [...g, ...yarimlar(l, g, s.ok)]; };
  /** Istakamı yerleştir. Taş parmaktayken `gor` (yer açılmış hâl) gösterilir: grup tamamlanacaksa çıtası daha bırakmadan yanar */
  function rafYerles(ani) {
    const gl = [], l_ = gor || (sur?.kay && taban) || raf, el = sur?.kay ? sur.ids : null, bt = yardim && bitl.length ? bitl.filter(b => b.okey === bitl[0].okey && b.cift === bitl[0].cift).map(b => b.i) : null;
    for (let r = 0; r < R.sira; r++) { const l = l_[r];
      for (let k = 0; k < R.cap; k++) { const i = l[k]; if (i < 0 || el?.includes(i)) continue; const c = T[i], bitir = bt?.includes(i), p = yBen(r, k, sec === i ? R.u * .3 : bitir ? R.u * .16 : 0); c.el = true; c.hiz = 20; c.karH = 0; c.golge = 1; c.isiH = sec === i ? .5 : bitir ? .95 : 0; c.okyH = M.tur(i, s.ok) < 0 ? 1 : 0; if (ani && !c.tw) masa.koy(c, p); else Object.assign(c.h, p); }
      for (const g of grupList(l)) { const x0 = rafX(g.a) - R.u * .46, x1 = rafX(g.b - 1) + R.u * .46; gl.push({ x: x0, y: ayakY(r) + 2, w: x1 - x0, cift: g.cift, yarim: g.yarim }); } }
    hud.gruplar(gl); return gl;
  }
  function oYerles(ani) { oraf = uydur(oraf, s.el[o], s.ok, false, false); oraf.forEach((l, r) => l.forEach((i, k) => { if (i < 0) return; const c = T[i]; c.el = true; c.hiz = 13; c.karH = 0; c.golge = 1; c.isiH = 0; c.okyH = 0; let p = yO(r, k); if (osur?.[0] === i && !acik) p = yOsur(osur, p); if (ani && !c.tw) masa.koy(c, p); else Object.assign(c.h, p); })); }
  /** Partner taşını sürüklüyor: sırtı dönük, elinin gittiği yerde süzülür. e: [taş, enine 0–1, ıstakadan masaya 0–1]; onun ekranı dik ya da yan olabilir */
  function yOsur(e, p) { const t = clamp(e[2], 0, 1); if (t < .1) { const m = masa.nokta(O.x + O.w * (1 - e[1]), O.y + O.h * .3, masa.uzak(O.u * 1.15)); return { ...p, x: m.x, y: m.y, z: m.z }; } const x0 = Y.yan ? O.x - 60 : 0, px = x0 + (Y.W - 2 * x0) * (1 - e[1]), py = O.y + O.h + t * (Y.oy_ - O.y - O.h) * (Y.yan ? 1.2 : 1), m = masa.masada(px, py, 1.6); return poz(m.x, 1.6, m.z, { rul: PI, s: Y.sp * .95 }); }

  // ---------- değerlendirme ----------
  /** Elim ne durumda: bitiyor mu, tek taş mı bekliyor? */
  function degerlendir() { const el = s.el[ben]; bitl = !s.bitti && s.sira === ben && s.faz === 'at' && el.length === 15 ? M.bitisler(el, s.ok) : []; bek = yardim && !s.bitti && el.length === 14 ? beklenen(el, s.ok, gorulen(s, ben)) : []; uz = yardim && !s.bitti && !bitl.length ? uzaklik(el, s.ok) : null; const yakl = uz && uz.en < uzOnce && uzOnce < 99 && !sahne; if (uz) uzOnce = uz.en; hudTaze(); if (yakl) { hud.yaklas(); haptic([8, 40, 12]); } rafYerles(); }
  function hudTaze() {
    if (!s) return; const bende = s.sira === ben && !s.bitti && !mesgul && !sahne; hud.deste(M.destede(s)); hud.bekler(sahne ? [] : bek, sahne ? null : uz); if (!(bende && s.faz === 'cek')) onay = false; hud.kup(s.faz === 'kat' ? s.kat * 2 : s.kat, bende && M.katlayabilir(s, ben)); hud.kart(bende && s.faz === 'kat' ? 'cevap' : onay ? 'onay' : null, M.PUAN.cekil * s.kat, s.kat * 2, puan[ben]); hud.dugme({ cek: bende && s.faz === 'cek' && basladi, sessiz: !yardim, bitir: bende && s.faz === 'at' && (yardim ? bitl.length : sec != null && s.attigi[ben] > 0), goster: bende && M.gosterebilir(s, ben) && basladi, sirala: !s.bitti && !sahne }); hud.bilgi(hedef > 1 ? `${s.no + 1}. el · ${hedef}${hedef === 20 ? '’den' : '’dan'} geri` : 'Tek el');
    hud.dolu(s.at[ben].length); hud.hedef(bende && s.faz === 'at' && !!(sur?.kay && !sur.blok || sec != null), (sur?.kay && !sur.blok || sec != null) && bende && s.faz === 'at' && (yardim ? bitl.some(b => b.i === (sur?.i ?? sec)) : s.attigi[ben] > 0), sur?.yer);
    if (s.bitti || sahne || !basladi) { hud.ipucu(null); hud.ok(); return; } const cok = M.destede(s) > 10; let t, op = {};
    if (mesgul) return; if (!bende) { t = s.faz === 'kat' ? `${kisaAd(ctx.partner.name)}: kabul mü, çekil mi?` : `${kisaAd(ctx.partner.name)} ${s.faz === 'cek' ? 'taş çekiyor' : 'düşünüyor'}`; op = { ton: 'o' }; hud.ok(); }
    else if (s.faz === 'kat' || onay) { t = null; hud.ok(); }
    else if (s.faz === 'cek') { const y = s.at[o].length; t = (ogr.cek || 0) < 3 ? (y ? 'İstiften ya da soldan çek' : 'İstiften bir taş çek') : 'Taş çek'; op = { ton: 'ben', ic: 'hand' }; if ((ogr.cek || 0) < 2) { const q = ucTas(); hud.ok(q.x, q.y - 14); } else hud.ok(); }
    else { t = bitl.length && yardim ? 'Bitebilirsin! Ortaya bırak' : (ogr.at || 0) < 3 ? 'Yaramayan taşı sağa at' : 'Taş at'; op = { ton: 'ben', ic: bitl.length && yardim ? 'sparkles' : 'hand' }; if (bitl.length && yardim) ogr.bit ? hud.ok() : hud.ok(Y.go.x, Y.go.y - Y.go.h * .5); else if ((ogr.at || 0) < 2) hud.ok(Y.at.x, Y.at.y - Y.at.h * .5); else hud.ok(); }
    if (!cok && !bende) op.ton = 'son'; hud.ipucu(t, op);
  }
  const ucTas = () => { const c = T[s.d[Math.min(104, s.p)]].h; return masa.ekran(c.x, c.y, c.z); };
  /** Sıra bendeyken alınabilecek taşlar parlar */
  function isikla() { if (!s || sahne) return; const cek = s.sira === ben && s.faz === 'cek' && !s.bitti && !mesgul && basladi, nb = .45 + .3 * Math.sin(masa.saat * 4); if (s.p < 105) { T[s.d[s.p]].isiH = cek ? nb : 0; } const y = s.at[o]; y.forEach((i, k) => { T[i].isiH = cek && k === y.length - 1 ? nb * (yardim ? 1 : .8) : 0; }); masa.kenar('ben', s.sira === ben && !s.bitti ? 1 : .25); masa.kenar('o', s.sira === o && !s.bitti ? 1 : .25); }

  // ---------- hamleler (benim) ----------
  const hamle = m => { if (!s || s.bitti || s.sira !== ben || !M.gecerli(s, ben, m)) return false; ctx.shared.set(`h/${s.no}/${s.n}`, { ...m, z: Math.round(simdi() * 100) / 100 }); return true; };
  const siram = faz => s && !s.bitti && !mesgul && !sahne && basladi && s.sira === ben && s.faz === faz && ctx.running;
  function cek(k, elde) { if (!siram('cek')) return false; if (k === 'y' && !s.at[o].length) return false; if (k === 'd' && !M.destede(s)) return false; cekElde = elde; const r = hamle({ t: 'c', k }); cekElde = false; if (r) { ogr.cek = (ogr.cek || 0) + 1; local.set('okeyIpucu', ogr); } return r; } let cekElde = false;
  function atTas(i) { if (!siram('at')) return false; if (i === s.yerden) { hud.uyar('Yerden aldığın taşı hemen atamazsın', 'hand'); return false; } ogr.at = (ogr.at || 0) + 1; local.set('okeyIpucu', ogr); return hamle({ t: 'a', i }); }
  function bitirTas(i) { if (!siram('at')) return false; const b = bitl.find(x => M.tur(x.i, s.ok) === M.tur(i, s.ok)); if (b) { ogr.bit = 1; local.set('okeyIpucu', ogr); return hamle({ t: 'b', i }); } if (s.ceza[ben] >= 3) { hud.uyar('Bu elde üç kez denedin; önce bir taş at', 'info'); return false; } return hamle({ t: 'y', i }); }
  function bitirTikla() { if (!siram('at')) return; if (!yardim) { if (sec != null) { const i = sec; sec = null; if (!bitirTas(i)) yerles(); } } else if (bitl.length) bitirTas(bitl[0].i); }
  function gosterTikla() { if (s && !mesgul && !sahne && basladi && ctx.running) hamle({ t: 'g' }); }
  /** Süre doldu: makul bir hamle */
  function suresiDoldu() { if (otoTm) return; otoTm = true; if (sur) birak(null, true); if (siram('kat')) { otoTm = false; hud.uyar('Süre doldu, kararı masa verdi', 'timer'); return void hamle({ t: 'v', k: kabulMu(s, ben, 'orta', puan[ben]) ? 1 : 0 }); } if (siram('cek')) { hud.uyar('Süre doldu, taşını masa çekti', 'timer'); cek(M.destede(s) ? 'd' : 'y'); } ctx.after(900, () => { otoTm = false; if (!siram('at')) return; const a = atilacak(s, ben, 'orta'); if (a.bit && yardim) bitirTas(a.i); else if (a.bit) { const i = a.i !== s.yerden && M.tur(a.i, s.ok) >= 0 ? a.i : s.el[ben].find(x => x !== s.yerden && M.tur(x, s.ok) >= 0); atTas(i); } else atTas(a.i); }); }

  // ---------- kayıt → kural → sunum ----------
  async function ilerle() {
    if (!s || olu || calisiyor || sahne || !basladi) return; calisiyor = true;
    try { for (;;) { const m = oku(s.no, s.n); if (!m || s.bitti) break; const r = s.sira; if (!M.gecerli(s, r, m)) { console.warn('okey: geçersiz hamle', m); break; } let bekl = 0; while (oku(s.no, s.n + 1 + bekl)) bekl++; masa.hiz = 1 + Math.min(3, bekl * .6); const ev = M.uygula(s, r, m); sonZ = m.z ?? simdi(); uyari = 0; for (const e of ev) { mesgul = r === o || (e.e !== 'cek' && e.e !== 'at'); if (mesgul) hudTaze(); await SUN[e.e](e, m); if (olu) return; } mesgul = false; } } catch (x) { console.error(x); sahne = false; mesgul = false; if (s) yerles(true); } finally { calisiyor = false; masa.hiz = 1; }
    if (!olu) dinlen();
  }
  function dinlen() { mesgul = false; if (!s) return; osur = osur && s.el[o].includes(osur[0]) ? osur : null; if (!s.bitti) { yerles(); degerlendir(); const bende = s.sira === ben; masa.isik(0, bende ? 1 : -6, 1); if (uz?.en === 1 && M.katlayabilir(s, ben) && (ogr.kat || 0) < 2 && !s.katIp) { s.katIp = 1; ogr.kat = (ogr.kat || 0) + 1; local.set('okeyIpucu', ogr); hud.uyar('Bir taş kaldı: güveniyorsan ×2 iste', 'flame', true); } if (M.destede(s) === 10 && s.faz === 'cek' && !s.son10) { s.son10 = 1; ses('kalp', { vol: .8 }); at.an('son', { kim: s.sira }); } } else elSonu(); }

  const SUN = {
    async cek({ r, i, yer }) {
      const c = T[i]; c.isiH = 0; c.golge = 1; c.zemin = 0; if (r === ben) { if (cekElde) { ses('cek' + (1 + Math.random() * 2 | 0)); haptic(8); raf = uydur(raf, s.el[ben].filter(x => x !== i), s.ok, ciftli, yardim); masa.git(c, { ...c.p, rul: 0, eg: EGIM }, { dur: .16 }); degerlendir(); okeyGeldi(i, 160); return; } ekle(raf, i, s.ok, ciftli, yardim); ses('cek' + (1 + Math.random() * 2 | 0)); haptic(8); kaydet(); let p; rafYerles(); p = { ...T[i].h }; const yv = yuvasi(raf, i); degerlendir(); masa.git(c, p, { dur: .38, yay: 1.5, ez: ease.inOut }).then(() => { kon(.8, panX(rafX(yv ? yv[1] : 4))); haptic(6); T[i].parla = .7; }); okeyGeldi(i, 430); if (yer) at.an('yerden', { kim: r }); return; }
      ses('cek1', { vol: .7, pan: 0 }); oraf = uydur(oraf, s.el[o], s.ok, false, false); const [q, k] = yuvasi(oraf, i); if (yer) { T[i].parla = .8; at.an('yerden', { kim: r }); } const g = masa.git(c, yO(q, k), { dur: .46, yay: 1.6 }); oYerles(); await g; kon(.4);
    },
    async at({ r, i }) {
      const n = s.at[r].length, c = T[i], h0 = yAt(r, n - 1, n, i), jk = M.tur(i, s.ok) < 0; if (r === ben) { raf = uydur(raf, s.el[ben], s.ok, ciftli, yardim); sec = null; kaydet(); } else osur = null; const uz = Math.hypot(c.p.x - h0.x, c.p.z - h0.z);
      const g = masa.git(c, h0, { dur: r === ben ? clamp(.1 + uz * .025, .13, .34) : .34, yay: r === ben ? .5 : 1.4, ez: ease.inCubic }); c.okyH = 0; yerles(); if (r === ben) degerlendir(); const vur = () => { ses('at' + (1 + Math.random() * 3 | 0), { vol: r === ben ? 1 : .85, pan: r === ben ? .5 : -.5 }); haptic(r === ben ? 14 : 8); masa.dalga(h0.x, h0.z, .35, RENK[r]); masa.sar(.12, .16); c.parla = .5; if (jk) { at.duyur('OKEYİ ATTI!', { ton: 'kirmizi', alt: r === ben ? 'Joker masada kaldı' : 'Joker masada, al hemen!' }); at.an('jokerat', { kim: r, onem: true }); } };
      if (r === ben) { g.then(vur); return; } await g; vur(); await masa.bekle(.08);
    },
    async katla({ r }) {
      const q = hud.kupYer(); hud.kup(s.kat * 2, false, true); ses('goster', { pitch: .8 }); haptic([20, 40, 30, 40, 50]); masa.sar(.2, .25); masa.dalga(Y.g.x, Y.g.z, .8, RENK[r]); fx.sparks(q.x, q.y, { count: 20 }); at.kapat?.(); at.duyur('KATLIYOR!', { kim: r, alt: r === ben ? `${kisaAd(ctx.partner.name)} kabul edecek mi?` : `${kisaAd(ctx.partner.name)} eline çok güveniyor` }); if (r === ben) at.an('katla', { kim: r, onem: true }); await masa.bekle(1.25);
    },
    async kabul({ r }) {
      const q = hud.kupYer(); hud.kup(s.kat, false, true); ses('at1', { vol: 1.1, pitch: .85 }); ses('okey', { vol: .5 }); haptic([14, 30, 40]); masa.vurus(.3); masa.sar(.3, .3); masa.dalga(Y.g.x, Y.g.z, 1.1, '#ff9a5a'); fx.success(q.x, q.y, .7); at.duyur('KABUL!', { kim: r, alt: `Bu el artık ×${s.kat}` }); at.an('kabul', { kim: r, onem: true }); await masa.bekle(1.1);
    },
    async cekil({ r, b }) {
      sahne = true; sur = sec = gor = taban = null; hud.yuva(); const kac = uzaklik(s.el[b.kim], s.ok).en, blof = kac >= BLOF, ad = kisaAd(ctx.players[b.kim].name); hud.kok.classList.add('sahne'); hudTaze(); hud.gruplar([]); ses('kalp'); haptic([30, 50, 20]); at.duyur('ÇEKİLDİ', { kim: r, alt: `${kisaAd(ctx.players[r].name)}: −${b.puan}` }); await masa.bekle(1.2); await elleriAc(b); if (olu) return;
      if (blof) { ses('okey'); masa.sar(.4, .4); haptic([20, 30, 20, 30, 60]); at.duyur('BLÖFMÜŞ!', { ton: 'altin', alt: `${ad}: ${kac} taş eksikti` }); if (b.kim === ben) fx.confetti(); } at.an(blof ? 'blof' : 'cekil', { kim: blof ? b.kim : r, onem: true }); await masa.bekle(blof ? 1.7 : .7);
    },
    async goster({ r, i }) {
      sahne = false; hud.kok.classList.add('gost'); const c = T[i], don = { ...c.p }, g = Y.g; ses('goster'); await masa.git(c, poz(g.x - Y.sg * 1.25, 1.1, g.z, { s: Y.sg * 1.12 }), { dur: .42, yay: 1.2, ez: ease.outCubic }); masa.git(c, poz(g.x - Y.sg * 1.1, KAL * Y.sg * .5, g.z, { s: Y.sg }), { dur: .16, ez: ease.inCubic }); T[s.gos].parla = 1.2; c.parla = 1.2; const q = masa.ekran(g.x - .5, .4, g.z); fx.sparks(q.x, q.y, { count: 22 }); haptic([10, 30, 16]); masa.dalga(g.x, g.z, .7);
      puan = M.eksilt(puan, KARSI[r], 1, hedef); hud.puan(KARSI[r], puan[KARSI[r]], true); at.duyur('GÖSTERGE!', { kim: r, alt: hedef > 1 ? `${kisaAd(ctx.players[KARSI[r]].name)} 1 puan verdi` : 'Eşi elinde çıktı' }); at.an('goster', { kim: r }); await masa.bekle(1.15); await masa.git(c, r === ben ? { ...c.h, ...don } : don, { dur: .4, yay: 1 }); hud.kok.classList.remove('gost'); kon(.6);
    },
    async yanlis({ r, i }) {
      const c = T[i], don = { ...c.h }, g = Y.g, u = poz(g.x, KAL * Y.sg * 1.55, g.z, { rul: PI, s: Y.sg }); if (r === ben && !elimde(i)) raf = uydur(raf, s.el[ben], s.ok, ciftli, yardim); await masa.git(c, { ...u, y: 2.2 }, { dur: .3, yay: .6 }); await masa.git(c, u, { dur: .12, ez: ease.inCubic }); ses('yanlis'); haptic([30, 40, 30]); c.titre = 1; masa.sar(.3, .3);
      if (!yardim && hedef > 1) { puan = M.eksilt(puan, r, 1, hedef); hud.puan(r, puan[r], true); } at.duyur('BİTMEDİ!', { ton: 'kirmizi', alt: r === ben ? (yardim || hedef < 2 ? 'Bir daha bak ıstakana' : 'Yanlış bitiş, 1 puan gitti') : `${kisaAd(ctx.partner.name)} bitti sandı` }); at.an('yanlis', { kim: r, onem: true }); await masa.bekle(.55); c.titre = 0; await masa.git(c, r === ben ? don : yO(0, 1), { dur: .34, yay: 1 }); kon(.7);
    },
    async berabere() { sahne = true; hud.kok.classList.add('sahne'); hudTaze(); hud.gruplar([]); ses('kalp'); at.duyur('TAŞ BİTTİ', { ton: 'mavi', alt: 'Bu elin kazananı yok' }); at.an('berabere', { onem: true }); await masa.bekle(1.3); await elleriAc(null); },
    async bitir({ r, i, b }, m) {
      sahne = true; sur = sec = gor = taban = null; hud.yuva(); hud.kok.classList.add('sahne'); hudTaze(); hud.gruplar([]); hud.gruplar([]); masa.hiz = 1; const c = T[i], g = Y.g, jk = b.tur.endsWith('okey'), verdi = s.aldi[r][s.aldi[r].length - 1] === s.cekti && s.cekti != null, hizli = s.attigi[r] <= 5; T.forEach(t => { t.isiH = 0; t.okyH = 0; }); c.karH = 0; c.golge = 1; c.isiH = .9;
      audio.duck(.5); await masa.git(c, poz(g.x, 4.6, g.z + .4, { rul: jk ? 0 : PI, s: Y.sg * 1.35, yat: .25 }), { dur: .42, yay: .6, ez: ease.outCubic }); masa.yaklas(1); await masa.bekle(jk ? .5 : .16); if (jk) { ses('okey'); await masa.bekle(.25); } await masa.git(c, poz(g.x, KAL * Y.sg * 1.52, g.z, { rul: jk ? 2 * PI : PI, s: Y.sg, yaw: .05 }), { dur: .13, ez: ease.inCubic });
      ses('bit', { vol: 1.1 }); haptic(jk ? [40, 30, 60, 30, 90] : [40, 30, 70]); masa.sar(.75, .5); masa.vurus(.8); masa.dalga(g.x, g.z, 1.6); masa.isik(0, -2, 1.12); c.isiH = 0; c.parla = 1; const q = masa.ekran(g.x, .3, g.z); fx.success(q.x, q.y, 1.5); fx.flash(r === ben ? '#ffd27a' : RENK[r], .4); if (r === ben) fx.confetti(); [...s.d.slice(s.p, 105)].forEach(x => { const t = T[x]; if (!t.tw) masa.git(t, { ...t.h }, { dur: .32, yay: .25 + t.j[0] * .3 + .15, ez: ease.outCubic }); });
      const metin = { normal: 'BİTTİ!', okey: 'OKEY ATTI!', cifte: 'YEDİ ÇİFT!', cifteokey: 'ÇİFTE OKEY!' }[b.tur], carp = b.kat > 1 ? ` (×${b.kat})` : ''; await masa.bekle(.28); at.duyur(metin, { ...(b.tur === 'normal' ? { kim: r } : { ton: 'altin' }), alt: hedef > 1 ? `${kisaAd(ctx.players[KARSI[r]].name)}: −${b.puan}${carp}` : ctx.players[r].name }); const kac = uzaklik(s.el[KARSI[r]], s.ok).en;
      at.an(b.tur === 'okey' || b.tur === 'cifteokey' ? 'okeybitti' : b.tur === 'cifte' ? 'cifte' : b.kat > 1 ? 'katli' : verdi ? 'verdi' : hizli ? 'hizli' : kac === 1 ? 'kilpayi' : 'bitti', { kim: r, onem: true }); await masa.bekle(1.25); masa.yaklas(0); audio.duck(1);
      await elleriAc(b); if (olu) return; if (r === ben && b.tur !== 'normal') try { ctx.memory({ title: { okey: 'Okeyle bitti!', cifte: 'Yedi çift!', cifteokey: 'Çifte okey!' }[b.tur], text: `${ctx.me.name}, ${kisaAd(ctx.partner.name)} ile oynarken okeyi ${{ okey: 'okey atarak', cifte: 'yedi çiftle', cifteokey: 'yedi çift yapıp okeyi atarak' }[b.tur]} bitirdi.`, key: 'bitis', image: masa.stage.snapshot(720) }); } catch {}
    },
  };
  /** Kazananın eli masaya gruplar hâlinde serilir; kaybedeninki kendi ıstakasında açılır */
  async function elleriAc(b) {
    const kalk = [...s.d.slice(s.p, 105), ...s.at.A, ...s.at.B, s.gos, ...(b?.tas != null ? [b.tas] : [])]; kalk.forEach((i, k) => { const t = T[i]; masa.git(t, { ...t.p, x: t.p.x - 16, z: t.p.z + t.j[1] * 3, yaw: t.p.yaw + t.j[2] }, { dur: .5, delay: k * .004, yay: .2, ez: ease.inCubic }); }); ses('karistir', { vol: .5, pitch: 1.15 });
    acik = o; if (b?.kim !== o || !b.gruplar) { const u = uzaklik(s.el[o], s.ok); oraf = diz(s.el[o], s.ok, u.cift < u.seri, 2, O.cap); oYerles(); } await masa.bekle(.45); if (!b?.gruplar) return; await elleriYerles();
    await masa.bekle(1.1);
  }
  /** Bitiren elin gruplarını ıstakalar arasına ser; ani: ekran döndüğünde yerinde yeniden diz */
  function elleriYerles(ani) {
    const b = s?.bitti; if (ani) { oYerles(true); for (const i of [...s.d.slice(s.p, 105), ...s.at.A, ...s.at.B, s.gos, ...(b?.tas != null ? [b.tas] : [])]) masa.sakla(T[i]); if (b?.kim !== ben) rafYerles(true); hud.gruplar([]); } if (!b?.gruplar) return;
    const yA = O.y + O.h + (Y.yan ? 8 : 14), yB = Y.H - sonBoy() - (Y.yan ? 8 : 14), en = Y.yan ? Y.W - 2 * Y.yp - 92 : Y.W * .95, ox = Y.W / 2 - (Y.yan ? 24 : 0), sat = [], tek = Y.yan ? 16 : 8; let l = [], n = 0; const gr = b.gruplar; for (const g of gr) { if (n + g.length > tek) { sat.push(l); l = []; n = 0; } l.push(g); n += g.length; } if (l.length) sat.push(l);
    const dy = Math.min((yB - yA) / sat.length, 92), y0 = (yA + yB) / 2 - dy * (sat.length - 1) / 2; let no = 0; for (let q = 0; q < sat.length; q++) { const st = sat[q], m = st.reduce((a, g) => a + g.length, 0), gen = Math.min((en) / (m + (st.length - 1) * .35), Y.yan ? 48 : 50 * Y.W / 390, dy / 1.42), py = Y.yan && sat.length < 2 ? Math.min(y0, yA + gen * .68) : y0 + q * dy; /* yatayda benim künyem ortada durur: tek sıra onun üstünde kalsın */ let x = ox - (m + (st.length - 1) * .35) * gen / 2 + gen / 2;
      for (const g of st) { const son = []; for (const i of g) { const c = T[i], w = masa.masada(x, py), s1 = gen / masa.ekran(w.x, 0, w.z).k * .97; c.golge = 1; c.karH = 0; c.okyH = M.tur(i, s.ok) < 0 ? 1 : 0; const yp_ = poz(w.x, KAL * s1 * .5, w.z, { s: s1 }); if (ani) masa.koy(c, yp_); else son.push(masa.git(c, yp_, { dur: .32, delay: no * .035, yay: 1.6 }).then(() => kon(.55, panX(x)))); x += gen; no++; } x += gen * .35; if (!ani) Promise.all(son).then(() => { if (olu) return; for (const i of g) T[i].parla = .9; ses('grup', { vol: .7, pitch: 1 + q * .06 }); haptic(8); }); } }
  }

  // ---------- el sonu ----------
  /** Kaybedenin beklediği taşlar (bir taş kalmışsa) ve istifte sıradakinin onlardan biri olup olmadığı */
  function kilPayi() { const b = s?.bitti; if (!b?.gruplar) return null; const k = KARSI[b.kim]; if (uzaklik(s.el[k], s.ok).en !== 1) return null; const l = beklenen(s.el[k], s.ok, gorulen(s, k)).sort((x, y) => y.kalan - x.kalan), t = s.p < 105 ? M.tur(s.d[s.p], s.ok) : -2; return l.length ? { k, l, tam: t === -1 || l.some(x => x.t === t) } : null; }
  const sonBoy = () => Y.yan ? Math.max(Y.H - R.y + 6, 158) : Math.max(Math.min(Y.H - R.y + 6, Y.H * .37), 214) + (kilPayi() ? 30 : 0);
  /** Okey çektim: yalnız benim ekranımda sevinç; sesi yok, yan yanaysak ele vermesin */
  function okeyGeldi(i, ms) { if (M.tur(i, s.ok) >= 0) return; ctx.after(ms, () => { if (olu || !elimde(i)) return; const c = T[i], q = masa.ekran(c.p.x, c.p.y, c.p.z); c.parla = 1.6; fx.sparks(q.x, q.y, { count: 18 }); haptic([10, 40, 10, 40, 24]); hud.uyar('Okey geldi!', 'sparkles', true); }); }
  function elSonu() {
    if (sonPanel || !s?.bitti) return; sonPanel = true; const b = s.bitti, once = { ...puan }; puan = M.elPuani(puan, b, hedef); eller.push(b); const kaz = M.macSonu(puan, eller, hedef); for (const r of ['A', 'B']) hud.puan(r, puan[r], true);
    const kac = b.kim ? uzaklik(s.el[KARSI[b.kim]], s.ok).en : 0, bn = b.kim === ben, kr = b.kim && ctx.players[KARSI[b.kim]].name; macBitti = !!kaz; const kp = kilPayi(), cek_ = b.tur === 'cekil', eks = cek_ ? uzaklik(s.el[b.kim], s.ok).en : 0; hud.sonBoy(sonBoy());
    hud.son({ kim: b.kim, ton: b.kim ? (bn ? 'kazanc' : 'kayip') : '', baslik: !b.kim ? 'Taşlar tükendi' : cek_ ? (bn ? (eks >= BLOF ? 'Blöfün tuttu!' : `${kisaAd(ctx.partner.name)} çekildi`) : (eks >= BLOF ? 'Blöfe geldin!' : 'Zamanında çekildin')) : bn ? ['Eline sağlık!', 'Bu el senin!', 'Masayı kapattın!'][s.no % 3] : `${kisaAd(ctx.partner.name)} bu eli aldı`, alt: !b.kim ? 'Kimse bitiremedi, puanlar yerinde' : cek_ ? (bn ? `Bitişine ${eks} taş vardı, ${b.puan} puanı kaptın` : `${ctx.ek('in')} bitişine ${eks} taş vardı, ${b.puan} puan gitti`) : `${ADI[b.tur]}${b.kat > 1 ? ' ×' + b.kat : ''}, ${b.puan} puan. ${kac <= 1 ? (bn ? `${kr} bir taş bekliyordu!` : 'Sana bir taş kalmıştı!') : bn ? `${kr} ${kac} taş uzaktaydı` : `Sana ${kac} taş kalmıştı`}`, once, sonra: puan, macBitti: !!kaz, bekl: kp && { ad: kp.k === ben ? 'Beklediğin' : 'Beklediği', l: kp.l.map(x => x.t), tam: kp.tam } }); if (kp?.tam) ctx.after(1500, () => { ses('kalp', { vol: .7 }); haptic([20, 60, 40]); }); if (b.kim) audio.sfx(bn ? 'win' : 'lose', { vol: .6 });
    if (b.kim && !kaz && hedef > 1) { const son3 = eller.slice(-3).filter(x => x.kim === b.kim).length, k = KARSI[b.kim]; ctx.after(3400, () => { if (puan[k] <= 2) at.an('az', { kim: b.kim }); else if (son3 >= 3) at.an('ustuste', { kim: b.kim }); else if (dipPuan[b.kim] <= 2 && puan[b.kim] >= puan[k]) at.an('geri', { kim: b.kim }); }); } dipPuan = { ...puan }; hazirBak();
    if (kaz && yargic) ctx.after(4300, () => bitirMac(kaz)); else if (yargic && !kaz) { const no = s.no; ctx.after(24000, () => { if (s?.no === no && s.bitti && sonPanel) yeniElYaz(no + 1); }); }
  }
  function hazirBak() { if (!s?.bitti || macBitti) return; const a = ctx.shared.get(ben + '.d', 0) > s.no, b = ctx.shared.get(o + '.d', 0) > s.no; hud.bekle(a, b); if (a && b && yargic) yeniElYaz(s.no + 1); }
  function yeniElYaz(no) { if (ctx.shared.get('no', -1) >= no) return; ctx.shared.set('e/' + no, { z: Math.round(simdi() * 100) / 100 + .4 }); ctx.shared.set('no', no); }
  function bitirMac(kaz) {
    const kz = r => eller.filter(x => x.kim === r).length, ad = r => kisaAd(ctx.players[r].name), en = eller.filter(x => x.kim && x.tur !== 'cekil').sort((a, b) => b.puan - a.puan)[0], tk = M.basPuan(hedef);
    ctx.finish({ winner: kaz, points: { A: puan.A, B: puan.B }, rounds: hedef > 1 ? eller.filter(x => x.kim).map(x => ({ A: x.kim === 'A' ? x.puan : 0, B: x.kim === 'B' ? x.puan : 0 })) : undefined, stats: [{ label: 'Kazanılan el', value: `${kz('A')} – ${kz('B')}` }, { label: 'Oynanan el', value: String(eller.length) }, en && { label: 'En iyi bitiş', value: `${ad(en.kim)}, ${ADI[en.tur].toLocaleLowerCase('tr-TR')}` }].filter(Boolean), text: BITIS[(ctx.seed >>> 3) % BITIS.length] });
  }

  // ---------- el başı ----------
  /** İlk elin ilk taşında süre geç başlar: yeni oyuncu eline bakabilsin */
  const basSure = no => DAGITIM + (no ? 1 : 9);
  let nesil = 0; // yeniden kurulursa süren dağıtım kendini bırakır
  async function elBaslat(no, canliMi) {
    const ns = ++nesil, dur = () => olu || ns !== nesil;
    const z = ctx.shared.get('e/' + no)?.z ?? simdi(); hud.son(null); sonPanel = false; hud.kok.classList.remove('sahne'); s = M.yeniEl(ctx.seed, no, tavan); acik = null; onay = false; uzOnce = 99; uz = null; osur = sur = sec = gor = taban = null; hud.yuva(); bitl = []; bek = []; oraf = karisik(s.el[o], O); sonZ = z + basSure(no); T.forEach(t => { t.tw?.bit?.(); t.karH = t.isiH = t.okyH = 0; t.titre = 0; }); for (const r of ['A', 'B']) hud.puan(r, puan[r]);
    rafKur(); if (!canliMi || simdi() - z > 2.5) { sahne = false; yerles(true); hud.okey(s.ok); dinlen(); ilerle(); return; }
    sahne = true; mesgul = true; hud.okey(null); hud.kok.classList.add('karma'); hudTaze(); hud.ipucu(null); hud.gruplar([]); masa.isik(0, -3, 1.05); ses('karistir', { vol: .8 }); // taşlar ortada karışır, istife girer
    s.d.forEach((i, k) => { const t = T[i], a = k * 2.4, q = Math.sqrt(k / 106); masa.koy(t, yYigin(k, a, q, t.j[2])); masa.git(t, yYigin(k, a + 1.5, q * .96, t.j[0]), { dur: .75, delay: 0 }); t.golge = 1; });
    await masa.bekle(.78); if (dur()) return; const duzen = [...s.el[s.bas], ...s.el[KARSI[s.bas]], ...s.d.slice(29, 105)]; // önce hepsi istife
    duzen.forEach((i, k) => { const t = T[i]; if (k < 29) return; masa.git(t, yDeste(104 - k), { dur: .4, delay: (k - 29) * .004, yay: .8 }); }); masa.git(T[s.gos], poz(Y.g.x, KAL * Y.sg * .5, Y.g.z, { rul: PI, s: Y.sg }), { dur: .4, yay: .8 }); await masa.bekle(.3); if (dur()) return; ses('dagit', { vol: .8 });
    const son = [], duzB = taslari(raf), duzO = taslari(oraf); for (let k = 0; k < 15; k++) for (const r of [s.bas, KARSI[s.bas]]) { const i = (r === ben ? duzB : duzO)[k]; if (i == null) continue; const q = yuvasi(r === ben ? raf : oraf, i); son.push(masa.git(T[i], r === ben ? yBen(...q) : yO(...q), { dur: .36, delay: k * .062, yay: 1.2 })); if (r === ben) ctx.after((k * .062 + .34) * 1000, () => haptic(4)); }
    if ((ogr.amac || 0) < 2) { ogr.amac = (ogr.amac || 0) + 1; local.set('okeyIpucu', ogr); ctx.after(900, () => !olu && hud.amac(s.ok)); amacAcik = simdi(); }
    await Promise.all(son); if (dur()) return; await masa.git(T[s.gos], { ...yGos(), y: 1.9, rul: PI * .5 }, { dur: .2 }); await masa.git(T[s.gos], yGos(), { dur: .18, ez: ease.inCubic }); ses('at2'); T[s.gos].parla = 1; haptic(12); hud.okey(s.ok); if (dur()) return; const q = masa.ekran(Y.g.x, .3, Y.g.z); fx.sparks(q.x, q.y, { count: 12 }); hud.kok.classList.remove('karma'); sahne = false; mesgul = false; yerles(yenidenDiz); yenidenDiz = false; if (no) hud.bilgi(`${no + 1}. el`); if (!no) { if (amacAcik > -99) baslaBekler = true; else at.an('basla'); } dinlen(); ilerle();
  } let amacAcik = -99, baslaBekler = false;
  const amacBitir = () => { if (amacAcik < -98) return; amacAcik = -99; hud.amacKapat(); if (baslaBekler) { baslaBekler = false; at.an('basla'); } };

  /** Kayıttan baştan kur: önceki eller hızla oynatılır */
  function yenidenKur() {
    const no = ctx.shared.get('no', -1); if (no < 0) return false; nesil++; sahne = false; hud.kok.classList.remove('sahne', 'gost'); hud.son(null); sonPanel = false; puan = M.basPuan(hedef); eller = []; hud.kok.classList.remove('karma'); uzOnce = 99; for (let k = 0; k <= no; k++) { const x = M.yeniEl(ctx.seed, k, tavan); let z = ctx.shared.get('e/' + k)?.z ?? 0; z += basSure(k); for (let m; (m = oku(k, x.n)) && M.gecerli(x, x.sira, m);) { const r = x.sira; for (const e of M.uygula(x, r, m)) { if (e.e === 'goster') puan = M.eksilt(puan, KARSI[r], 1, hedef); if (e.e === 'yanlis' && !yardim) puan = M.eksilt(puan, r, 1, hedef); } z = m.z ?? z; } if (k < no) { puan = M.elPuani(puan, x.bitti, hedef); eller.push(x.bitti || { kim: null }); } else { s = x; sonZ = z; } }
    dipPuan = { ...puan }; for (const r of ['A', 'B']) hud.puan(r, puan[r]); oraf = karisik(s.el[o], O); const l = ctx.lastState('rk'); if (l) oRaf(l); rafKur(); hud.okey(s.ok); if (s.bitti) { sahne = true; hud.kok.classList.add('sahne'); acik = o; yerlesSon(); } else yerles(true); return true;
  }
  function yerlesSon() { sahne = false; yenidenDiz = false; yerles(true); sahne = true; hud.gruplar([]); elleriAc(s.bitti.kim ? s.bitti : null).then(() => !olu && dinlen()); }

  // ---------- dokunma ----------
  const el = masa.stage.canvas, konum = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  /** Ekrandaki noktadaki taşım → {i, r, k, cita: grubun altındaki çıtaya mı dokundu} | null */
  const sirasi = y => clamp(Math.floor((y - ayakY(0) + (BOY + .12) * R.u) / (IST.ara * R.u)), 0, R.sira - 1);
  function rafta(x, y) { if (y < ortaY(0) - R.u * .95 || y > ayakY(R.sira - 1) + R.u * .5) return null; const r = sirasi(y), q = (x - R.x0) / R.slot, k = Math.floor(q), l = raf[r]; let j = l[k] >= 0 ? k : -1; if (j < 0) for (const d of [Math.floor(q - .22), Math.floor(q + .22)]) if (l[d] >= 0) j = d; return j < 0 ? null : { i: l[j], r, k: j, cita: y > ayakY(r) - 2 }; }
  const icinde = (z, x, y) => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1, atYeri = (x, y) => icinde(Y.zAt, x, y);
  const destede = (x, y) => x > Y.deB[0].x - 8 && x < Y.deB[1].x + 8 && y > Y.deB[0].y - 10 && y < Y.deB[1].y + 12, oYerde = (x, y) => Math.abs(x - Y.ox_) < 42 && y > Y.oy_ - 62 && y < Y.oy_ + 44, gosde = (x, y) => Math.abs(x - Y.go.x) < Math.max(Y.go.w * 1.15, 40) && Math.abs(y - Y.go.y) < Math.max(Y.go.h * .95, 42);
  /** Taşın birlikte taşınacağı küme: yardımlıda tanınan grup (tanınmayan taş tek başına kalkar), yardımsızda aralıksız duran taşlar; ipucu vermez */
  function kumesi(r, k) { const l = raf[r]; if (yardim) { const g = grupList(l).find(g => k >= g.a && k < g.b); return g ? l.slice(g.a, g.b) : null; } const p = parcalar(l).find(q => k >= q[0] && k < q[1]); return p && p[1] - p[0] > 1 ? l.slice(p[0], p[1]) : null; }
  ctx.listen(el, 'pointerdown', e => {
    if (sur || !s || !ctx.running) return; const [x, y] = konum(e); if (amacAcik > -99 && !sahne) amacBitir(); if (sahne || s.bitti) return; const v = rafta(x, y); try { el.setPointerCapture(e.pointerId); } catch {}
    if (v) { const q = sur = { i: v.i, id: e.pointerId, x, y, x0: x, y0: y, t: e.timeStamp, t0: e.timeStamp, kay: false, vx: 0, vy: 0, v }; q.zam = ctx.after(340, () => { if (sur !== q || q.kay || bitl.some(b => b.i === v.i)) return; const b = kumesi(v.r, v.k); if (b) { q.uzun = true; ogr.grup = 9; tut(b); suruk(); } }); return; }
    if (destede(x, y)) { sur = { kay_: 'd', id: e.pointerId, x, y, x0: x, y0: y }; return; } if (oYerde(x, y)) { sur = { kay_: 'y', id: e.pointerId, x, y, x0: x, y0: y }; return; }
    if (sec != null && siram('at')) { const i2 = sec; if (gosde(x, y)) { sec = null; if (!bitirTas(i2)) yerles(); return; } if (atYeri(x, y)) { sec = null; if (!atTas(i2)) yerles(); return; } }
    if (y > R.y || sec != null) { if (sec != null) { sec = null; yerles(); hudTaze(); } return; } if (Y.cay.some(([a, b]) => Math.hypot(a - x, b - y) < 38)) return cayVur(); if (gosde(x, y)) { T[s.gos].parla = 1; ses('kay'); hud.uyar(`Gösterge ${M.tasAdi(s.gos)}, okey ${M.turAdi(s.ok)}`, 'info', true); }
  });
  /** Taşı (ya da kümeyi) kaldır: ıstakada yeri boşalır, parmağın altındaki kare o anki yerinden yumuşakça parmağa gelir */
  function tut(ids) {
    const c = T[sur.i], e = masa.ekran(c.p.x, c.p.y, c.p.z); sur.zam?.(); Object.assign(sur, { kay: true, ids, blok: ids.length > 1, ana: ids.indexOf(sur.i), q: 0, gx: e.x - sur.x, gy: e.y - sur.y, k0: e.k, q4: null }); sec = null; taban = cikar(raf, ids); gor = null; for (const i of ids) { T[i].tw?.bit?.(); T[i].hiz = 20; T[i].golge = 1; }
    ses('kay', { vol: .8, pan: panX(sur.x) }); haptic(ids.length > 1 ? [10, 24, 10] : 6); hud.kok.classList.add('suruk'); rafYerles(); hudTaze();
  }
  ctx.listen(el, 'pointermove', e => {
    if (!sur || sur.id !== e.pointerId) return; const [x, y] = konum(e), dt = Math.max(1, e.timeStamp - (sur.t || 0)); sur.vx = sur.vx * .6 + (x - sur.x) / dt * .4 || 0; sur.vy = sur.vy * .6 + (y - sur.y) / dt * .4 || 0; sur.t = e.timeStamp; sur.x = x; sur.y = y;
    if (sur.kay_) { if (Math.hypot(x - sur.x0, y - sur.y0) < 9) return; const k = sur.kay_; if (!siram('cek')) { if (!sur.soy) { sur.soy = 1; neden('cek'); } return; } const id = e.pointerId; if (!cek(k, true)) { sur = null; return; } sur = { i: s.cekti, id, x, y, x0: x, y0: y, t: e.timeStamp, kay: false, yeni: true, yer_: k, vx: 0, vy: 0 }; tut([sur.i]); }
    else if (!sur.kay && Math.hypot(x - sur.x0, y - sur.y0) > 6) tut(sur.v.cita && kumesi(sur.v.r, sur.v.k) || [sur.i]);
    else if (sur.uzun) { sur.uzun = false; if (e.timeStamp - sur.t0 < 320 && Math.hypot(x - sur.x0, y - sur.y0) > 6) tut([sur.i]); } if (sur.kay) suruk();
  });
  /** Özel taşa dokununca ne işe yaradığını söyler (ilk birkaç kez) */
  function tanit(i) { const jk = M.tur(i, s.ok) < 0; if (!jk && !M.sahte(i)) return; const k = jk ? 'jok' : 'sah'; if ((ogr[k] || 0) >= 3) return; ogr[k] = (ogr[k] || 0) + 1; local.set('okeyIpucu', ogr); hud.uyar(jk ? 'Okey: her taşın yerine geçer' : `Sahte okey: bu el ${M.turAdi(s.ok)} sayılır`, 'info', true); }
  const neden = f => { if (!s || s.bitti || mesgul) return; if (s.sira !== ben) hud.uyar(`Sırayı bekle, ${kisaAd(ctx.partner.name)} oynuyor`, 'timer'); else if (f === 'cek') hud.uyar('Taşını çektin, şimdi bir taş at', 'hand'); else hud.uyar('Önce taş çek', 'hand'); };
  /** Parmak kıpırdadı: altındaki yuva ya da bölge değiştiyse komşular yer açar. Değişmediyse hiçbir şey hesaplanmaz */
  function suruk() {
    const { x, y } = sur, r = y > R.y - R.u * .3 ? sirasi(y - R.u * .15) : -1, sol = (x - R.x0) / R.slot - .5 - sur.ana, q4 = r < 0 ? -1 : r * 1000 + Math.round(sol * 4) + 400, yer = r >= 0 || sur.blok ? null : gosde(x, y) ? 'bit' : atYeri(x, y) ? 'at' : null;
    if (q4 !== sur.q4) { sur.q4 = q4; const a = r < 0 ? null : yerAc(taban[r], sur.ids, sol), k = a ? r * 100 + a.k : -1; if (k !== sur.k || a && gor && a.l.some((i, j) => i !== gor[r][j])) { sur.k = k; sur.r = a ? r : -1; gor = a && taban.map((l, j) => j === r ? a.l : l); if (a) { haptic(3); ses('kay', { vol: .26, pitch: 1.3 }); hud.yuva(rafX(a.k) - R.u * .5, ayakY(r) - R.u * BOY, (sur.ids.length - 1) * R.slot + R.u, R.u * BOY); } else hud.yuva(); rafYerles(); } }
    if (yer !== sur.yer) { sur.yer = yer; if (yer) haptic(5); hudTaze(); }
  }
  const birak = (e, iptal) => {
    if (!sur || (e && sur.id !== e.pointerId)) return; const q = sur, g0 = gor; q.zam?.(); sur = gor = taban = null; hud.yuva(); hud.kok.classList.remove('suruk'); if (q.kay_) { if (!iptal && Math.hypot(q.x - q.x0, q.y - q.y0) < 9) { if (siram('cek')) { if (!cek(q.kay_, false)) neden('cek'); } else neden('cek'); } return; }
    if (q.uzun && !iptal && e && e.timeStamp - q.t0 < 320 && Math.hypot(q.x - q.x0, q.y - q.y0) < 7) q.kay = false; // kısa dokunuştu, sayfa takıldığı için “basılı tut” sanıldı
    if (!q.kay) { if (!iptal) { sec = sec === q.i ? null : q.i; ses('kay', { vol: .6, pitch: 1.15 }); haptic(6); if (sec != null) tanit(sec); rafYerles(); hudTaze(); } return; }
    if (!s || s.bitti) return; const geri = () => { if (!elimde(q.i) && s.el[ben].includes(q.i)) ekle(raf, q.i, s.ok, ciftli, yardim); kaydet(); yerles(); degerlendir(); };
    if (g0 && !iptal) {
      const dolu = l => yardim ? l.reduce((a, x) => a + gruplari(x, s.ok, ciftli).reduce((b, z) => b + z.b - z.a, 0), 0) : 0, onceki = dolu(raf); raf = uydur(g0, s.el[ben], s.ok, ciftli, yardim); kaydet(); yerles();
      q.ids.forEach((i, j) => { const c = T[i], g = masa.git(c, { ...c.h }, { dur: .12, ez: ease.outCubic }); if (j === q.ana) g.then(() => { kon(.9, panX(q.x)); haptic(8); }); }); if (q.yeni && q.yer_ === 'y') at.an('yerden', { kim: ben });
      const l = raf[q.r], g = yardim && gruplari(l, s.ok, ciftli).find(z => l.slice(z.a, z.b).includes(q.i)); if (g && dolu(raf) > onceki) { l.slice(g.a, g.b).forEach((i, k) => ctx.after(110 + k * 40, () => { T[i].parla = .9; })); ses('grup', { vol: .55 }); haptic([6, 30, 10]); } degerlendir();
      if (!q.blok && (ogr.grup || 0) < 2 && raf.some(x => parcalar(x).some(z => z[1] - z[0] > 2)) && Math.random() < .5) { ogr.grup = (ogr.grup || 0) + 1; local.set('okeyIpucu', ogr); hud.uyar('Basılı tut: grup birlikte taşınır', 'hand', true); } return;
    }
    if (iptal || q.blok) { geri(); if (!iptal && siram('at') && atYeri(q.x, q.y)) hud.uyar('Tek taş atılır: basılı tutmadan sürükle', 'hand', true); return; } // savurarak atma: parmak hedefe varmadan bıraksa da taş oraya gidiyorsa sayılır
    const yer = q.yer || (Math.hypot(q.vx, q.vy) > .7 && q.vy < 0 && atYeri(clamp(q.x + q.vx * 170, Y.zAt.x0 - 30, Y.zAt.x1 - 1), clamp(q.y + q.vy * 170, Y.zAt.y0 + 1, Y.zAt.y1 - 1)) ? 'at' : null);
    if (!yer) { geri(); if (siram('at') && !q.yeni) hud.uyar('Atmak için taşı sağdaki yere bırak', 'hand', true); else if (!q.yeni && q.y < R.y - R.u * 1.5) neden('at'); return; }
    if (q.yeni && s.yerden === q.i) { geri(); return hud.uyar('Yerden aldığın taş ıstakada kalsın', 'hand'); } if (!siram('at')) { geri(); return neden('at'); } if (yer === 'bit' && (!yardim || bitl.some(b => M.tur(b.i, s.ok) === M.tur(q.i, s.ok)))) { if (!elimde(q.i)) ekle(raf, q.i, s.ok, ciftli, false); if (!bitirTas(q.i)) geri(); return; } if (yer === 'bit') { geri(); return hud.uyar('Elin henüz bitmedi', 'info'); } if (!atTas(q.i)) geri();
  };
  ctx.listen(el, 'pointerup', e => birak(e)); ctx.listen(el, 'pointercancel', e => birak(e, true));
  function cayVur() { if (simdi() - sonCay < 2.5) return; sonCay = simdi(); ctx.send('cay', 1); cay(ben); } function cay(r) { ses('cay'); haptic([6, 60, 6]); const y = Y.cay[r === ben ? Y.cay.length - 1 : 0]; if (!y) return; fx.stardust(...y); fx.hearts(y[0], y[1] - 10, { count: 4 }); at.an('cay', { kim: r }); }
  ctx.on('cay', () => cay(o));

  // ---------- ağ ----------
  function oRaf(v) { if (!Array.isArray(v?.r) || !s) return; const l = v.r.filter(Array.isArray).map(a => a.map(i => s.el[o].includes(i) ? i : -1)); if (taslari(l).length < 5) return; const eski = JSON.stringify(oraf); oraf = uydur(boyla(l, 2, O.cap), s.el[o], s.ok, false, false); if (!mesgul && !sahne && JSON.stringify(oraf) !== eski && masa.saat - oSes > .25) { oSes = masa.saat; kon(.2, 0); } osur = Array.isArray(v.s) ? v.s : null; if (!sahne && !s.bitti) oYerles(); } let oSes = 0;
  ctx.onState('rk', oRaf); ctx.shared.on('*', k => { if (!basladi || olu) return; if (k === 'no') { const no = ctx.shared.get('no', -1); if (!s || no > s.no) { if (s && !s.bitti) { yenidenKur(); dinlen(); } else { if (s?.bitti && !sonPanel) elSonu(); elBaslat(no, true); } } } else if (k.startsWith('h/')) ilerle(); else if (k.endsWith('.d')) hazirBak(); });

  // ---------- döngü ----------
  ctx.loop(dt => {
    if (s && Y.W && !sahne) {
      isikla(); if (sur?.kay) tasi(dt);
      yolS += dt; if (yolS > (sur?.kay ? .033 : 2)) { yolS = 0; yolla(); }
    } masa.kare(dt);
  }, { always: true }); let yolS = 0; const tp = {};
  /** Parmaktaki taş her karede parmağın tam altındadır (yetişme gecikmesi yok); yalnız kalkış ve boy yumuşar */
  function tasi(dt) {
    sur.q = damp(sur.q, 1, 24, dt); const q = sur.q, a = 1 - q, gen = sur.k0 * a + R.u * 1.14 * q, d = masa.uzak(gen), yaw = clamp(-sur.vx * .16, -.3, .3), kalk = R.u * .5; sur.vx *= Math.exp(-dt * 9);
    for (let j = 0; j < sur.ids.length; j++) { const c = T[sur.ids[j]]; if (c.tw) c.tw.bit(); masa.nokta(sur.x + (j - sur.ana) * R.slot * (.96 + .04 * a) + sur.gx * a, sur.y - kalk * q + sur.gy * a, d - j * .004, tp); const p = c.p; p.x = tp.x; p.y = tp.y; p.z = tp.z; p.s = 1; p.eg = damp(p.eg, EGIM, 26, dt); p.rul = damp(p.rul, 0, 20, dt); p.yat = 0; p.yaw = damp(p.yaw, yaw, 18, dt); Object.assign(c.h, p); c.h.eg = EGIM; c.h.rul = 0; c.isiH = sur.yer ? .85 : .28; }
  }
  ctx.every(100, () => {
    if (!basladi || !s || olu) return; const t = simdi(), kal = SURE - (t - sonZ); if (s.bitti || sahne || t < sonZ) hud.sure(null); else hud.sure(s.sira, kal / SURE, kal);
    if (t - amacAcik > 9 && !sahne) amacBitir(); if (s.bitti || sahne || mesgul) return;
    if (s.sira === ben) { const sn = Math.ceil(kal); if (sn <= 5 && sn > 0 && sn !== tikSn) { tikSn = sn; audio.sfx('tick', { pitch: 1.15, vol: .8 }); haptic(6); } if (kal <= 0 && ctx.running && !(sur && kal > -1.5)) suresiDoldu(); } else tikSn = 0; if (!uyari && t - sonZ > Math.min(14, SURE * .5) && Math.random() < .03) { uyari = 1; at.an('bekle', { kim: s.sira }); }
    if (oto && !otoTm && t > otoAt) otoOyna();
  });
  let otoN = -1;
  function otoOyna() { otoAt = simdi() + .45; if (s.bitti) return; if (s.sira !== ben) return; if (s.faz === 'kat') return void hamle({ t: 'v', k: kabulMu(s, ben, 'zor', puan[ben]) ? 1 : 0 }); if (M.gosterebilir(s, ben)) return gosterTikla(); if (M.katlayabilir(s, ben) && s.n !== otoN && (otoN = s.n, katlaMi(s, ben, 'zor'))) return void hamle({ t: 'k' }); if (s.faz === 'cek') return void cek(yerdenAl(s, ben, 'zor') ? 'y' : 'd'); const a = atilacak(s, ben, 'zor'); if (a.bit) bitirTas(a.i); else atTas(a.i); if (Math.random() < .2) dizle(false); }
  ctx.every(700, () => { if (oto && s?.bitti && sonPanel && !macBitti && ctx.shared.get(ben + '.d', 0) <= s.no) ctx.shared.set(ben + '.d', s.no + 1); });

  masa.onOlcu(olc); ctx.onResize(async () => { await masa.don(); if (!olu) olc(masa.stage.width, masa.stage.height); });
  return {
    async preload() { audio.music(V + 'muzik.ogg', { vol: .5 }); await Promise.all([masa.preload(), ...SESLER.map(n => audio.loadBuffer(V + n + '.ogg').then(b => { buf[n] = b; }, () => {}))]); if (!s) yiginKoy(); for (const r of ['A', 'B']) hud.puan(r, puan[r]); },
    start() { basladi = true; if (yenidenKur()) { if (!s.bitti) { const z = ctx.shared.get('e/' + s.no)?.z ?? 0; if (!s.n && simdi() - z < 2) return elBaslat(s.no, true); dinlen(); ilerle(); } return; } if (yargic) { yeniElYaz(0); if (!s) elBaslat(0, true); } },
    pause() { if (sur) birak(null, true); }, resume() { ilerle(); }, destroy() { olu = true; audio.duck(1); masa.dispose(); fx.destroy?.(); },
    /** Pes edilirse kabuk sorar */ skor: () => ({ ...puan }),
    test: { autoplay(v) { oto = v !== false; otoAt = 0; }, durum: () => s && { no: s.no, n: s.n, sira: s.sira, faz: s.faz, deste: M.destede(s), puan: { ...puan }, bitti: s.bitti && { kim: s.bitti.kim, tur: s.bitti.tur }, el: s.el[ben].length, elo: s.el[o].length, raf: raf.map(r => r.map(i => i < 0 ? '·' : M.tasAdi(i))), oraf: oraf.map(r => r.filter(i => i >= 0).length), yan: Y.yan, cap: R.cap, mesgul, sahne, saat: +masa.saat.toFixed(1), bek: bek.length, bitl: bitl.length, kat: s.kat, uz: uz && uz.en, onay, eller: eller.map(e => [e.kim, e.tur, e.puan]) }, yer: i => { const c = T[i].p; return masa.ekran(c.x, c.y, c.z); }, Y, get s() { return s; }, R, O, masa, hud, M, raf: () => raf, koy: r => { raf = r; kaydet(); yerles(); degerlendir(); }, hiz: v => { masa.hiz = v; },
      /** Eli, `dur(s)` doğru olana dek anında oynat (geliştirici testi) */ atla(kos) { calisiyor = true; const x = M.yeniEl(ctx.seed, s.no, tavan); for (let m; (m = oku(s.no, x.n)) && M.gecerli(x, x.sira, m);) M.uygula(x, x.sira, m); while (!x.bitti && !kos(x)) { const r = x.sira, a = x.faz === 'at' && atilacak(x, r, 'zor'), m = x.faz === 'cek' ? { t: 'c', k: yerdenAl(x, r, 'zor') ? 'y' : 'd' } : a.bit ? { t: 'a', i: x.el[r].find(i => i !== x.yerden && M.tur(i, x.ok) >= 0) } : { t: 'a', i: a.i }; ctx.shared.set(`h/${s.no}/${x.n}`, { ...m, z: Math.round(simdi() * 100) / 100 }); M.uygula(x, r, m); } yenidenKur(); calisiyor = false; dinlen(); return x.n; } },
  };
}
export default { create, createBot };
