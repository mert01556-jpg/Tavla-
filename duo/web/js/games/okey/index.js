// Okey: masadaki akış. Kural motor.js’te, akıl zeka.js’te, çizim masa.js’te, arayüz hud.js’te. Belge: docs/oyunlar/okey.md
import { h, clamp, ease } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { createFx } from '../../shared/fx.js';
import { createAtisma } from '../../shared/atisma.js';
import * as M from './motor.js';
import { diz, beklenen, gorulen, yerdenAl, atilacak, uzaklik, katlaMi, kabulMu } from './zeka.js';
import { createMasa, poz, EGIM, KAL, BOY, IST, TAKIMLAR } from './masa.js';
import { gruplari, yarimlar, yerler, araya, uydur, ekle, COK } from './istaka.js';
import { createHud } from './hud.js';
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
  const at = createAtisma(ctx, { sozler: SOZLER, capa: () => hud.avatar, capaYon: 'alt', y: 34 }); ctx.phrases(YELPAZE);
  let s = null, puan = M.basPuan(hedef), eller = [], raf = [[], []], ciftli = false, oraf = [[], []], osur = null, sur = null, sec = null, delik = null, bitl = [], bek = [];
  let uz = null, uzOnce = 99, onay = false, mesgul = false, sahne = false, basladi = false, olu = false, oto = false, otoAt = 0, sonZ = 0, tikSn = 0, uyari = 0, sonCay = -9, acik = null, sonPanel = false, calisiyor = false, otoTm = false, macBitti = false, dipPuan = { A: hedef, B: hedef };
  const buf = {}, ogr = local.get('okeyIpucu', {}) || {}, oku = (no, n) => ctx.shared.get(`h/${no}/${n}`), simdi = () => ctx.time();
  const ses = (ad, { vol = 1, pitch = 1, pan = 0 } = {}) => { const b = buf[ad], c = audio.ctx; if (!b || !c || c.state !== 'running') return; const x = c.createBufferSource(), v = c.createGain(), p = c.createStereoPanner?.(); x.buffer = b; x.playbackRate.value = pitch * (1 + (Math.random() - .5) * .06); v.gain.value = vol; x.connect(v); if (p) { p.pan.value = clamp(pan, -1, 1); v.connect(p).connect(audio.sfxBus); } else v.connect(audio.sfxBus); x.start(); };
  const kon = (vol = 1, pan = 0) => ses('koy' + (1 + Math.random() * 4 | 0), { vol, pan });
  const panX = px => (px / Y.W - .5) * 1.2;

  // ---------- yerleşim ----------
  const olcEk = v => { const d = h('div', { style: { position: 'absolute', height: `var(${v})`, visibility: 'hidden' } }); ctx.root.append(d); const r = d.offsetHeight; d.remove(); return r; };
  function olc(W, H) {
    const st = olcEk('--st'), sb = olcEk('--sb'), w = W / IST.birim, ih = W / IST.oran, iy = H - sb - 60 - ih; Object.assign(Y, { W, H, st, sb, w, ih, iy, kap: .24, en: IST.birim - .48 });
    const ox = 122, ow = Math.min(W - 70 - ox, 214), ob = ow / IST.birim, oh = ow / IST.oran, oy = st + 6; Object.assign(Y, { ox, ow, ob, oh, oy }); masa.istaka('ben', 0, iy, W, w); masa.istaka('o', ox, oy, ow, ob);
    const f0 = oy + oh + 6, f1 = iy - 4, f = f1 - f0, kisa = f < 380, gy = f0 + f * (kisa ? .55 : .52), py = f0 + f * (kisa ? .83 : .755), wy = f0 + f * (kisa ? .225 : .21); Y.kisa = kisa;
    const g = masa.masada(W / 2, gy), dw = masa.masada(W / 2, wy), px = W * .135, m1 = masa.masada(W - px, py), m2 = masa.masada(px, py), sp = 48 * W / 390 / masa.ekran(m1.x, 0, m1.z).k; Object.assign(Y, { g, dw, sg: sp * 1.06, sp, at_: { [ben]: m1, [o]: m2 }, px, py, gy, wy, sd: kisa ? .84 : .98, kac: kisa ? 1 : 3 });
    const ek = masa.ekran(g.x, KAL * Y.sg, g.z), gw = Y.sg * ek.k, gh = gw * BOY * .92; Y.at = { x: W - px, y: py - 2, w: 58 * W / 390, h: 74 * W / 390 }; Y.go = { x: ek.x, y: ek.y, w: gw, h: gh }; Y.ip = Math.min(py + 4, iy - 62); const de = masa.ekran(dw.x, 0, dw.z + 1.75 * Y.sd); Y.de = { x: W / 2, y: de.y + 10 }; Y.ok = { x: W / 2 + gw * .5 + 18, y: gy }; Y.deB = [masa.ekran(dw.x - 4.4, 1.6, dw.z - 1.7), masa.ekran(dw.x + 4.4, 0, dw.z + 1.6)];
    hud.yerlestir(Y); at.set({ alt: H - iy - sb - 4, y: clamp(gy / H * 100 + 1, 30, 46) }); if (s) yerles(true);
  }
  const rafX = x => (Y.kap + x) * Y.w, ayakY = r => Y.iy + Y.ih * IST.ayak[r], ortaY = r => ayakY(r) - Y.w * BOY * .5;
  /** Benim ıstakamda yuva; kalk: px yükselme */
  const yBen = (r, x, kalk = 0, buyu = 1) => { const p = masa.nokta(rafX(x), ortaY(r) - kalk, masa.uzak(Y.w * buyu) - kalk * .004); return poz(p.x, p.y, p.z, { eg: EGIM }); };
  /** Partnerin ıstakası: karşıdan bakıldığı için sağı solu ters */
  const yO = (r, x, kalk = 0) => { const p = masa.nokta(Y.ox + Y.ow - (Y.kap + x) * Y.ob, Y.oy + Y.oh * IST.ayak[r] - Y.ob * BOY * .5 - kalk, masa.uzak(Y.ob)); return poz(p.x, p.y, p.z, { eg: EGIM, rul: acik === o ? 0 : PI }); };
  const yDeste = j => { const st = j / 5 | 0, lv = j % 5, sut = st >> 1, sr = st & 1, k = Y.sd; return poz(Y.dw.x + (sut - 3.5) * 1.07 * k, KAL * k * (.5 + lv * 1.01), Y.dw.z + (sr ? .74 : -.74) * k * 1.0 * BOY / 1.4, { rul: PI, s: k }); };
  /** Karıştırılan yığın: iki ıstakanın arasında kalır, kısa ekranda toplanır */
  const yYigin = (k, a, q, d) => { const b = Y.kisa ? .7 : 1, z = Y.kisa ? Y.g.z - .5 : -2.6; return poz(Math.cos(a) * q * (Y.kisa ? 4 : 4.6), KAL * .5 + (k % 3) * .32, z + Math.sin(a) * q * 4.4 * b, { rul: PI, yaw: d * 6, s: .92 * (Y.kisa ? .9 : 1) }); };
  const yGos = () => poz(Y.g.x, KAL * Y.sg * .5, Y.g.z, { s: Y.sg });
  /** Atılan taş: en yeni en önde, eskiler geriye doğru basamaklanır */
  const yAt = (r, k, n, i) => { const c = Y.at_[r], t = T[i], geri = n - 1 - k, bas = Math.min(geri, Y.kac), ust = Math.max(0, k - Math.max(0, n - 1 - Y.kac)); return poz(c.x + t.j[0] * .13, KAL * Y.sp * (.5 + ust * .30 + (geri > Y.kac ? 0 : .02)) , c.z - bas * .62 * Y.sp + t.j[1] * .1, { yaw: t.j[2] * .16, s: Y.sp }); };

  // ---------- ıstaka ----------
  const yolla = () => { if (!s) return; ctx.state('rk', { r: raf, s: sur?.i != null && sur.kay ? [sur.i, +(sur.x / Y.W).toFixed(3), +clamp((Y.iy + 30 - sur.y) / (Y.iy - Y.oy - Y.oh), 0, 1).toFixed(3)] : null }); };
  const rafAd = () => `${ctx.seed}:${s.no}`;
  const kaydet = () => { local.set('okeyRaf', { k: rafAd(), r: raf, c: ciftli }); yolla(); };
  function rafKur() { const k = local.get('okeyRaf'); if (k?.k === rafAd() && Array.isArray(k.r)) { ciftli = !!k.c; raf = uydur(k.r, s.el[ben], s.ok, ciftli, yardim); } else { ciftli = false; raf = karisik(s.el[ben]); } hud.mod(ciftli); }
  const karisik = el => { const n = Math.ceil(el.length / 2); return [el.slice(0, n), el.slice(n)]; };
  function dizle(c) { if (!s || s.bitti || sahne) return; ciftli = c; hud.mod(c); raf = diz(s.el[ben], s.ok, c); ses('diz', { vol: .8 }); haptic([6, 24, 6, 24, 6]); sec = null; kaydet(); yerles(); degerlendir(); ogr.diz = 1; }
  const elimde = i => raf[0].includes(i) || raf[1].includes(i);

  /** Her taşın yerini kural durumundan belirle */
  function yerles(ani) {
    if (!s || !Y.W || sahne) return; const f = (i, p, el) => { const c = T[i]; c.el = !!el; if (c.tw && !ani) { Object.assign(c.h, p); return; } if (ani) masa.koy(c, p); else { while (p.yaw - c.p.yaw > PI) c.p.yaw += 2 * PI; Object.assign(c.h, p); } };
    for (let k = s.p; k < 105; k++) { const i = s.d[k], c = T[i], j = 104 - k; f(i, yDeste(j)); c.isiH = 0; c.karH = 0; c.okyH = 0; c.golge = j % 5 ? 0 : 1; c.hiz = 15; } f(s.gos, yGos()); T[s.gos].golge = 1; T[s.gos].isiH = 0; T[s.gos].okyH = 0;
    for (const r of ['A', 'B']) { const n = s.at[r].length; s.at[r].forEach((i, k) => { const c = T[i]; f(i, yAt(r, k, n, i)); c.karH = k === n - 1 ? 0 : .3; c.golge = n - 1 - k <= Y.kac ? 1 : 0; c.okyH = 0; c.zemin = 0; c.hiz = 14; }); }
    rafYerles(ani); oYerles(ani);
  }
  /** Sıradaki gruplar; yardım açıkken bir taş bekleyen ikililer de */
  const grupList = l => { if (!yardim) return []; const g = gruplari(l, s.ok, ciftli); return ciftli ? g : [...g, ...yarimlar(l, g, s.ok)].sort((a, b) => a.a - b.a); };
  function rafYerles(ani) {
    const gl = []; for (let r = 0; r < 2; r++) { const l = raf[r].filter(i => i !== sur?.i), gr = grupList(l), xs = yerler(l.length, Y.en, gr, delik?.r === r ? delik.k : -1);
      l.forEach((i, k) => { const c = T[i], bitir = yardim && bitl.some(b => b.i === i && b.okey === bitl[0].okey && b.cift === bitl[0].cift), p = yBen(r, xs[k], sec === i ? Y.w * .3 : bitir ? Y.w * .16 : 0); c.el = true; c.hiz = 17; c.karH = 0; c.golge = 1; c.isiH = sec === i ? .5 : bitir ? .95 : 0; c.okyH = M.tur(i, s.ok) < 0 ? 1 : 0; if (c.tw && !ani) Object.assign(c.h, p); else if (ani) masa.koy(c, p); else Object.assign(c.h, p); });
      if (delik?.r !== r) for (const g of gr) { const x0 = rafX(xs[g.a] - .44), x1 = rafX(xs[g.b - 1] + .44); gl.push({ x: x0, y: ayakY(r) + 1, w: x1 - x0, cift: g.cift, yarim: g.yarim }); } }
    hud.gruplar(gl); return gl;
  }
  function oYerles(ani) { oraf = uydur(oraf, s.el[o], s.ok, false, false); for (let r = 0; r < 2; r++) { const l = oraf[r], xs = yerler(l.length, Y.en); l.forEach((i, k) => { const c = T[i]; c.el = true; c.hiz = 13; c.karH = 0; c.golge = 1; c.isiH = 0; c.okyH = 0; let p = yO(r, xs[k]); if (osur?.[0] === i && !acik) p = yOsur(osur, p); if (c.tw && !ani) Object.assign(c.h, p); else if (ani) masa.koy(c, p); else Object.assign(c.h, p); }); } }
  /** Partner taşını sürüklüyor: sırtı dönük, elinin gittiği yerde süzülür */
  function yOsur(e, p) { const t = clamp(e[2], 0, 1); if (t < .1) { const q = { ...p }, m = masa.nokta(Y.ox + Y.ow * (1 - e[1]), Y.oy + Y.oh * .3, masa.uzak(Y.ob * 1.15)); q.x = m.x; q.y = m.y; q.z = m.z; return q; } const px = Y.W * (1 - e[1]), py = Y.oy + Y.oh + t * (Y.py - Y.oy - Y.oh), m = masa.masada(px, py, 1.6); return poz(m.x, 1.6, m.z, { rul: PI, s: Y.sp * .95 }); }

  // ---------- değerlendirme ----------
  /** Elim ne durumda: bitiyor mu, tek taş mı bekliyor? */
  function degerlendir() { const el = s.el[ben]; bitl = !s.bitti && s.sira === ben && s.faz === 'at' && el.length === 15 ? M.bitisler(el, s.ok) : []; bek = yardim && !s.bitti && el.length === 14 ? beklenen(el, s.ok, gorulen(s, ben)) : []; uz = yardim && !s.bitti && !bitl.length ? uzaklik(el, s.ok) : null; const yakl = uz && uz.en < uzOnce && uzOnce < 99 && !sahne; if (uz) uzOnce = uz.en; hudTaze(); if (yakl) { hud.yaklas(); haptic([8, 40, 12]); } rafYerles(); }
  function hudTaze() {
    if (!s) return; const bende = s.sira === ben && !s.bitti && !mesgul && !sahne; hud.deste(M.destede(s)); hud.bekler(sahne ? [] : bek, sahne ? null : uz); if (!(bende && s.faz === 'cek')) onay = false; hud.kup(s.faz === 'kat' ? s.kat * 2 : s.kat, bende && M.katlayabilir(s, ben)); hud.kart(bende && s.faz === 'kat' ? 'cevap' : onay ? 'onay' : null, M.PUAN.cekil * s.kat, s.kat * 2, puan[ben]); hud.dugme({ cek: bende && s.faz === 'cek' && basladi, sessiz: !yardim, bitir: bende && s.faz === 'at' && (yardim ? bitl.length : sec != null && s.attigi[ben] > 0), goster: bende && M.gosterebilir(s, ben) && basladi, sirala: !s.bitti && !sahne }); hud.bilgi(hedef > 1 ? `${s.no + 1}. el · ${hedef}${hedef === 20 ? '’den' : '’dan'} geri` : 'Tek el');
    hud.dolu(s.at[ben].length); hud.hedef(bende && s.faz === 'at' && !!(sur?.kay || sec != null), (sur?.i != null || sec != null) && bende && s.faz === 'at' && (yardim ? bitl.some(b => b.i === (sur?.i ?? sec)) : s.attigi[ben] > 0), sur?.yer);
    if (s.bitti || sahne || !basladi) { hud.ipucu(null); hud.ok(); return; } const cok = M.destede(s) > 10; let t, op = {};
    if (mesgul) return; if (!bende) { t = s.faz === 'kat' ? `${ctx.partner.name}: kabul mü, çekil mi?` : `${ctx.partner.name} ${s.faz === 'cek' ? 'taş çekiyor' : 'düşünüyor'}`; op = { ton: 'o' }; hud.ok(); }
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
  function suresiDoldu() { if (otoTm) return; otoTm = true; sur = null; delik = null; if (siram('kat')) { otoTm = false; hud.uyar('Süre doldu, kararı masa verdi', 'timer'); return void hamle({ t: 'v', k: kabulMu(s, ben, 'orta', puan[ben]) ? 1 : 0 }); } if (siram('cek')) { hud.uyar('Süre doldu, taşını masa çekti', 'timer'); cek(M.destede(s) ? 'd' : 'y'); } ctx.after(900, () => { otoTm = false; if (!siram('at')) return; const a = atilacak(s, ben, 'orta'); if (a.bit && yardim) bitirTas(a.i); else if (a.bit) { const i = a.i !== s.yerden && M.tur(a.i, s.ok) >= 0 ? a.i : s.el[ben].find(x => x !== s.yerden && M.tur(x, s.ok) >= 0); atTas(i); } else atTas(a.i); }); }

  // ---------- kayıt → kural → sunum ----------
  async function ilerle() {
    if (!s || olu || calisiyor || sahne || !basladi) return; calisiyor = true;
    try { for (;;) { const m = oku(s.no, s.n); if (!m || s.bitti) break; const r = s.sira; if (!M.gecerli(s, r, m)) { console.warn('okey: geçersiz hamle', m); break; } let bekl = 0; while (oku(s.no, s.n + 1 + bekl)) bekl++; masa.hiz = 1 + Math.min(3, bekl * .6); const ev = M.uygula(s, r, m); sonZ = m.z ?? simdi(); uyari = 0; for (const e of ev) { mesgul = r === o || (e.e !== 'cek' && e.e !== 'at'); if (mesgul) hudTaze(); await SUN[e.e](e, m); if (olu) return; } mesgul = false; } } catch (x) { console.error(x); sahne = false; mesgul = false; if (s) yerles(true); } finally { calisiyor = false; masa.hiz = 1; }
    if (!olu) dinlen();
  }
  function dinlen() { mesgul = false; if (!s) return; osur = osur && s.el[o].includes(osur[0]) ? osur : null; if (!s.bitti) { yerles(); degerlendir(); const bende = s.sira === ben; masa.isik(0, bende ? 1 : -6, 1); if (uz?.en === 1 && M.katlayabilir(s, ben) && (ogr.kat || 0) < 2 && !s.katIp) { s.katIp = 1; ogr.kat = (ogr.kat || 0) + 1; local.set('okeyIpucu', ogr); hud.uyar('Bir taş kaldı: güveniyorsan ×2 iste', 'flame', true); } if (M.destede(s) === 10 && s.faz === 'cek' && !s.son10) { s.son10 = 1; ses('kalp', { vol: .8 }); at.an('son', { kim: s.sira }); } } else elSonu(); }

  const SUN = {
    async cek({ r, i, yer }) {
      const c = T[i]; c.isiH = 0; c.golge = 1; c.zemin = 0; if (r === ben) { if (cekElde) { ses('cek' + (1 + Math.random() * 2 | 0)); haptic(8); raf = uydur(raf, s.el[ben].filter(x => x !== i), s.ok, ciftli, yardim); masa.git(c, { ...c.p, rul: 0, eg: EGIM }, { dur: .16 }); degerlendir(); okeyGeldi(i, 160); return; } ekle(raf, i, s.ok, ciftli, yardim); ses('cek' + (1 + Math.random() * 2 | 0)); haptic(8); kaydet(); let p; rafYerles(); p = { ...T[i].h }; degerlendir(); masa.git(c, p, { dur: .38, yay: 1.5, ez: ease.inOut }).then(() => { kon(.8, panX(rafX(4))); haptic(6); T[i].parla = .7; }); okeyGeldi(i, 430); if (yer) at.an('yerden', { kim: r }); return; }
      ses('cek1', { vol: .7, pan: 0 }); oraf = uydur(oraf, s.el[o], s.ok, false, false); const [q, k] = oraf[0].includes(i) ? [0, oraf[0].indexOf(i)] : [1, oraf[1].indexOf(i)], xs = yerler(oraf[q].length, Y.en); if (yer) { T[i].parla = .8; at.an('yerden', { kim: r }); } const g = masa.git(c, yO(q, xs[k]), { dur: .46, yay: 1.6 }); oYerles(); await g; kon(.4);
    },
    async at({ r, i }) {
      const n = s.at[r].length, c = T[i], h0 = yAt(r, n - 1, n, i), jk = M.tur(i, s.ok) < 0; if (r === ben) { raf = uydur(raf, s.el[ben], s.ok, ciftli, yardim); sec = null; kaydet(); } else osur = null; const uz = Math.hypot(c.p.x - h0.x, c.p.z - h0.z);
      const g = masa.git(c, h0, { dur: r === ben ? clamp(.1 + uz * .025, .13, .34) : .34, yay: r === ben ? .5 : 1.4, ez: ease.inCubic }); c.okyH = 0; yerles(); if (r === ben) degerlendir(); const vur = () => { ses('at' + (1 + Math.random() * 3 | 0), { vol: r === ben ? 1 : .85, pan: r === ben ? .5 : -.5 }); haptic(r === ben ? 14 : 8); masa.dalga(h0.x, h0.z, .35, RENK[r]); masa.sar(.12, .16); c.parla = .5; if (jk) { at.duyur('OKEYİ ATTI!', { ton: 'kirmizi', alt: r === ben ? 'Joker masada kaldı' : 'Joker masada, al hemen!' }); at.an('jokerat', { kim: r, onem: true }); } };
      if (r === ben) { g.then(vur); return; } await g; vur(); await masa.bekle(.08);
    },
    async katla({ r }) {
      const q = hud.kupYer(); hud.kup(s.kat * 2, false, true); ses('goster', { pitch: .8 }); haptic([20, 40, 30, 40, 50]); masa.sar(.2, .25); masa.dalga(Y.g.x, Y.g.z, .8, RENK[r]); fx.sparks(q.x, q.y, { count: 20 }); at.kapat?.(); at.duyur('KATLIYOR!', { kim: r, alt: r === ben ? `${ctx.partner.name} kabul edecek mi?` : `${ctx.partner.name} eline çok güveniyor` }); if (r === ben) at.an('katla', { kim: r, onem: true }); await masa.bekle(1.25);
    },
    async kabul({ r }) {
      const q = hud.kupYer(); hud.kup(s.kat, false, true); ses('at1', { vol: 1.1, pitch: .85 }); ses('okey', { vol: .5 }); haptic([14, 30, 40]); masa.vurus(.3); masa.sar(.3, .3); masa.dalga(Y.g.x, Y.g.z, 1.1, '#ff9a5a'); fx.success(q.x, q.y, .7); at.duyur('KABUL!', { kim: r, alt: `Bu el artık ×${s.kat}` }); at.an('kabul', { kim: r, onem: true }); await masa.bekle(1.1);
    },
    async cekil({ r, b }) {
      sahne = true; sur = sec = delik = null; const kac = uzaklik(s.el[b.kim], s.ok).en, blof = kac >= BLOF, ad = ctx.players[b.kim].name; hud.kok.classList.add('sahne'); hudTaze(); hud.gruplar([]); ses('kalp'); haptic([30, 50, 20]); at.duyur('ÇEKİLDİ', { kim: r, alt: `${ctx.players[r].name}: −${b.puan}` }); await masa.bekle(1.2); await elleriAc(b); if (olu) return;
      if (blof) { ses('okey'); masa.sar(.4, .4); haptic([20, 30, 20, 30, 60]); at.duyur('BLÖFMÜŞ!', { ton: 'altin', alt: `${ad}: ${kac} taş eksikti` }); if (b.kim === ben) fx.confetti(); } at.an(blof ? 'blof' : 'cekil', { kim: blof ? b.kim : r, onem: true }); await masa.bekle(blof ? 1.7 : .7);
    },
    async goster({ r, i }) {
      sahne = false; hud.kok.classList.add('gost'); const c = T[i], don = { ...c.p }, g = Y.g; ses('goster'); await masa.git(c, poz(g.x - Y.sg * 1.25, 1.1, g.z, { s: Y.sg * 1.12 }), { dur: .42, yay: 1.2, ez: ease.outCubic }); masa.git(c, poz(g.x - Y.sg * 1.1, KAL * Y.sg * .5, g.z, { s: Y.sg }), { dur: .16, ez: ease.inCubic }); T[s.gos].parla = 1.2; c.parla = 1.2; const q = masa.ekran(g.x - .5, .4, g.z); fx.sparks(q.x, q.y, { count: 22 }); haptic([10, 30, 16]); masa.dalga(g.x, g.z, .7);
      puan = M.eksilt(puan, KARSI[r], 1, hedef); hud.puan(KARSI[r], puan[KARSI[r]], true); at.duyur('GÖSTERGE!', { kim: r, alt: hedef > 1 ? `${ctx.players[KARSI[r]].name} 1 puan verdi` : 'Eşi elinde çıktı' }); at.an('goster', { kim: r }); await masa.bekle(1.15); await masa.git(c, r === ben ? { ...c.h, ...don } : don, { dur: .4, yay: 1 }); hud.kok.classList.remove('gost'); kon(.6);
    },
    async yanlis({ r, i }) {
      const c = T[i], don = { ...c.h }, g = Y.g, u = poz(g.x, KAL * Y.sg * 1.55, g.z, { rul: PI, s: Y.sg }); if (r === ben && !elimde(i)) raf = uydur(raf, s.el[ben], s.ok, ciftli, yardim); await masa.git(c, { ...u, y: 2.2 }, { dur: .3, yay: .6 }); await masa.git(c, u, { dur: .12, ez: ease.inCubic }); ses('yanlis'); haptic([30, 40, 30]); c.titre = 1; masa.sar(.3, .3);
      if (!yardim && hedef > 1) { puan = M.eksilt(puan, r, 1, hedef); hud.puan(r, puan[r], true); } at.duyur('BİTMEDİ!', { ton: 'kirmizi', alt: r === ben ? (yardim || hedef < 2 ? 'Bir daha bak ıstakana' : 'Yanlış bitiş, 1 puan gitti') : `${ctx.partner.name} bitti sandı` }); at.an('yanlis', { kim: r, onem: true }); await masa.bekle(.55); c.titre = 0; await masa.git(c, r === ben ? don : yO(0, 1), { dur: .34, yay: 1 }); kon(.7);
    },
    async berabere() { sahne = true; hud.kok.classList.add('sahne'); hudTaze(); hud.gruplar([]); ses('kalp'); at.duyur('TAŞ BİTTİ', { ton: 'mavi', alt: 'Bu elin kazananı yok' }); at.an('berabere', { onem: true }); await masa.bekle(1.3); await elleriAc(null); },
    async bitir({ r, i, b }, m) {
      sahne = true; sur = sec = delik = null; hud.kok.classList.add('sahne'); hudTaze(); hud.gruplar([]); hud.gruplar([]); masa.hiz = 1; const c = T[i], g = Y.g, jk = b.tur.endsWith('okey'), verdi = s.aldi[r][s.aldi[r].length - 1] === s.cekti && s.cekti != null, hizli = s.attigi[r] <= 5; T.forEach(t => { t.isiH = 0; t.okyH = 0; }); c.karH = 0; c.golge = 1; c.isiH = .9;
      audio.duck(.5); await masa.git(c, poz(g.x, 4.6, g.z + .4, { rul: jk ? 0 : PI, s: Y.sg * 1.35, yat: .25 }), { dur: .42, yay: .6, ez: ease.outCubic }); masa.yaklas(1); await masa.bekle(jk ? .5 : .16); if (jk) { ses('okey'); await masa.bekle(.25); } await masa.git(c, poz(g.x, KAL * Y.sg * 1.52, g.z, { rul: jk ? 2 * PI : PI, s: Y.sg, yaw: .05 }), { dur: .13, ez: ease.inCubic });
      ses('bit', { vol: 1.1 }); haptic(jk ? [40, 30, 60, 30, 90] : [40, 30, 70]); masa.sar(.75, .5); masa.vurus(.8); masa.dalga(g.x, g.z, 1.6); masa.isik(0, -2, 1.12); c.isiH = 0; c.parla = 1; const q = masa.ekran(g.x, .3, g.z); fx.success(q.x, q.y, 1.5); fx.flash(r === ben ? '#ffd27a' : RENK[r], .4); if (r === ben) fx.confetti(); [...s.d.slice(s.p, 105)].forEach(x => { const t = T[x]; if (!t.tw) masa.git(t, { ...t.h }, { dur: .32, yay: .25 + t.j[0] * .3 + .15, ez: ease.outCubic }); });
      const metin = { normal: 'BİTTİ!', okey: 'OKEY ATTI!', cifte: 'YEDİ ÇİFT!', cifteokey: 'ÇİFTE OKEY!' }[b.tur], carp = b.kat > 1 ? ` (×${b.kat})` : ''; await masa.bekle(.28); at.duyur(metin, { ...(b.tur === 'normal' ? { kim: r } : { ton: 'altin' }), alt: hedef > 1 ? `${ctx.players[KARSI[r]].name}: −${b.puan}${carp}` : ctx.players[r].name }); const kac = uzaklik(s.el[KARSI[r]], s.ok).en;
      at.an(b.tur === 'okey' || b.tur === 'cifteokey' ? 'okeybitti' : b.tur === 'cifte' ? 'cifte' : b.kat > 1 ? 'katli' : verdi ? 'verdi' : hizli ? 'hizli' : kac === 1 ? 'kilpayi' : 'bitti', { kim: r, onem: true }); await masa.bekle(1.25); masa.yaklas(0); audio.duck(1);
      await elleriAc(b); if (olu) return; if (r === ben && b.tur !== 'normal') try { ctx.memory({ title: { okey: 'Okeyle bitti!', cifte: 'Yedi çift!', cifteokey: 'Çifte okey!' }[b.tur], text: `${ctx.me.name}, ${ctx.partner.name} ile oynarken okeyi ${{ okey: 'okey atarak', cifte: 'yedi çiftle', cifteokey: 'yedi çift yapıp okeyi atarak' }[b.tur]} bitirdi.`, key: 'bitis', image: masa.stage.snapshot(720) }); } catch {}
    },
  };
  /** Kazananın eli masaya gruplar hâlinde serilir; kaybedeninki kendi ıstakasında açılır */
  async function elleriAc(b) {
    const kalk = [...s.d.slice(s.p, 105), ...s.at.A, ...s.at.B, s.gos, ...(b?.tas != null ? [b.tas] : [])]; kalk.forEach((i, k) => { const t = T[i]; masa.git(t, { ...t.p, x: t.p.x - 16, z: t.p.z + t.j[1] * 3, yaw: t.p.yaw + t.j[2] }, { dur: .5, delay: k * .004, yay: .2, ez: ease.inCubic }); }); ses('karistir', { vol: .5, pitch: 1.15 });
    acik = o; if (b?.kim !== o || !b.gruplar) { oraf = diz(s.el[o], s.ok, uzaklik(s.el[o], s.ok).cift < uzaklik(s.el[o], s.ok).seri); oYerles(); } await masa.bekle(.45); if (!b?.gruplar) return; const yA = Y.oy + Y.oh + 14, yB = Y.H - sonBoy() - 14, en = Y.W * .95, sat = []; let l = [], n = 0; const gr = b.gruplar; for (const g of gr) { if (n + g.length > 8) { sat.push(l); l = []; n = 0; } l.push(g); n += g.length; } if (l.length) sat.push(l);
    const dy = Math.min((yB - yA) / sat.length, 92), y0 = (yA + yB) / 2 - dy * (sat.length - 1) / 2; let no = 0; for (let q = 0; q < sat.length; q++) { const st = sat[q], m = st.reduce((a, g) => a + g.length, 0), gen = Math.min((en) / (m + (st.length - 1) * .35), 50 * Y.W / 390, dy / 1.42), py = y0 + q * dy; let x = Y.W / 2 - (m + (st.length - 1) * .35) * gen / 2 + gen / 2;
      for (const g of st) { const son = []; for (const i of g) { const c = T[i], w = masa.masada(x, py), s1 = gen / masa.ekran(w.x, 0, w.z).k * .97; c.golge = 1; c.karH = 0; c.okyH = M.tur(i, s.ok) < 0 ? 1 : 0; son.push(masa.git(c, poz(w.x, KAL * s1 * .5, w.z, { s: s1 }), { dur: .32, delay: no * .035, yay: 1.6 }).then(() => kon(.55, panX(x)))); x += gen; no++; } x += gen * .35; Promise.all(son).then(() => { if (olu) return; for (const i of g) T[i].parla = .9; ses('grup', { vol: .7, pitch: 1 + q * .06 }); haptic(8); }); } }
    await masa.bekle(1.1);
  }

  // ---------- el sonu ----------
  /** Kaybedenin beklediği taşlar (bir taş kalmışsa) ve istifte sıradakinin onlardan biri olup olmadığı */
  function kilPayi() { const b = s?.bitti; if (!b?.gruplar) return null; const k = KARSI[b.kim]; if (uzaklik(s.el[k], s.ok).en !== 1) return null; const l = beklenen(s.el[k], s.ok, gorulen(s, k)).sort((x, y) => y.kalan - x.kalan), t = s.p < 105 ? M.tur(s.d[s.p], s.ok) : -2; return l.length ? { k, l, tam: t === -1 || l.some(x => x.t === t) } : null; }
  const sonBoy = () => Math.max(Y.H - Y.iy + 34, 214) + (kilPayi() ? 30 : 0);
  /** Okey çektim: yalnız benim ekranımda sevinç; sesi yok, yan yanaysak ele vermesin */
  function okeyGeldi(i, ms) { if (M.tur(i, s.ok) >= 0) return; ctx.after(ms, () => { if (olu || !elimde(i)) return; const c = T[i], q = masa.ekran(c.p.x, c.p.y, c.p.z); c.parla = 1.6; fx.sparks(q.x, q.y, { count: 18 }); haptic([10, 40, 10, 40, 24]); hud.uyar('Okey geldi!', 'sparkles', true); }); }
  function elSonu() {
    if (sonPanel || !s?.bitti) return; sonPanel = true; const b = s.bitti, once = { ...puan }; puan = M.elPuani(puan, b, hedef); eller.push(b); const kaz = M.macSonu(puan, eller, hedef); for (const r of ['A', 'B']) hud.puan(r, puan[r], true);
    const kac = b.kim ? uzaklik(s.el[KARSI[b.kim]], s.ok).en : 0, bn = b.kim === ben, kr = b.kim && ctx.players[KARSI[b.kim]].name; macBitti = !!kaz; const kp = kilPayi(), cek_ = b.tur === 'cekil', eks = cek_ ? uzaklik(s.el[b.kim], s.ok).en : 0; hud.sonBoy(sonBoy());
    hud.son({ kim: b.kim, ton: b.kim ? (bn ? 'kazanc' : 'kayip') : '', baslik: !b.kim ? 'Taşlar tükendi' : cek_ ? (bn ? (eks >= BLOF ? 'Blöfün tuttu!' : `${ctx.partner.name} çekildi`) : (eks >= BLOF ? 'Blöfe geldin!' : 'Zamanında çekildin')) : bn ? ['Eline sağlık!', 'Bu el senin!', 'Masayı kapattın!'][s.no % 3] : `${ctx.partner.name} bu eli aldı`, alt: !b.kim ? 'Kimse bitiremedi, puanlar yerinde' : cek_ ? (bn ? `Bitişine ${eks} taş vardı, ${b.puan} puanı kaptın` : `${ctx.ek('in')} bitişine ${eks} taş vardı, ${b.puan} puan gitti`) : `${ADI[b.tur]}${b.kat > 1 ? ' ×' + b.kat : ''}, ${b.puan} puan. ${kac <= 1 ? (bn ? `${kr} bir taş bekliyordu!` : 'Sana bir taş kalmıştı!') : bn ? `${kr} ${kac} taş uzaktaydı` : `Sana ${kac} taş kalmıştı`}`, once, sonra: puan, macBitti: !!kaz, bekl: kp && { ad: kp.k === ben ? 'Beklediğin' : 'Beklediği', l: kp.l.map(x => x.t), tam: kp.tam } }); if (kp?.tam) ctx.after(1500, () => { ses('kalp', { vol: .7 }); haptic([20, 60, 40]); }); if (b.kim) audio.sfx(bn ? 'win' : 'lose', { vol: .6 });
    if (b.kim && !kaz && hedef > 1) { const son3 = eller.slice(-3).filter(x => x.kim === b.kim).length, k = KARSI[b.kim]; ctx.after(3400, () => { if (puan[k] <= 2) at.an('az', { kim: b.kim }); else if (son3 >= 3) at.an('ustuste', { kim: b.kim }); else if (dipPuan[b.kim] <= 2 && puan[b.kim] >= puan[k]) at.an('geri', { kim: b.kim }); }); } dipPuan = { ...puan }; hazirBak();
    if (kaz && yargic) ctx.after(4300, () => bitirMac(kaz)); else if (yargic && !kaz) { const no = s.no; ctx.after(24000, () => { if (s?.no === no && s.bitti && sonPanel) yeniElYaz(no + 1); }); }
  }
  function hazirBak() { if (!s?.bitti || macBitti) return; const a = ctx.shared.get(ben + '.d', 0) > s.no, b = ctx.shared.get(o + '.d', 0) > s.no; hud.bekle(a, b); if (a && b && yargic) yeniElYaz(s.no + 1); }
  function yeniElYaz(no) { if (ctx.shared.get('no', -1) >= no) return; ctx.shared.set('e/' + no, { z: Math.round(simdi() * 100) / 100 + .4 }); ctx.shared.set('no', no); }
  function bitirMac(kaz) {
    const kz = r => eller.filter(x => x.kim === r).length, ad = r => ctx.players[r].name, en = eller.filter(x => x.kim && x.tur !== 'cekil').sort((a, b) => b.puan - a.puan)[0], tk = M.basPuan(hedef);
    ctx.finish({ winner: kaz, points: { A: puan.A, B: puan.B }, rounds: hedef > 1 ? eller.filter(x => x.kim).map(x => ({ A: x.kim === 'A' ? x.puan : 0, B: x.kim === 'B' ? x.puan : 0 })) : undefined, stats: [{ label: 'Kazanılan el', value: `${kz('A')} – ${kz('B')}` }, { label: 'Oynanan el', value: String(eller.length) }, en && { label: 'En iyi bitiş', value: `${ad(en.kim)}, ${ADI[en.tur].toLocaleLowerCase('tr-TR')}` }].filter(Boolean), text: BITIS[(ctx.seed >>> 3) % BITIS.length] });
  }

  // ---------- el başı ----------
  /** İlk elin ilk taşında süre geç başlar: yeni oyuncu eline bakabilsin */
  const basSure = no => DAGITIM + (no ? 1 : 9);
  let nesil = 0; // yeniden kurulursa süren dağıtım kendini bırakır
  async function elBaslat(no, canliMi) {
    const ns = ++nesil, dur = () => olu || ns !== nesil;
    const z = ctx.shared.get('e/' + no)?.z ?? simdi(); hud.son(null); sonPanel = false; hud.kok.classList.remove('sahne'); s = M.yeniEl(ctx.seed, no, tavan); acik = null; onay = false; uzOnce = 99; uz = null; osur = sur = sec = delik = null; bitl = []; bek = []; oraf = karisik(s.el[o]); sonZ = z + basSure(no); T.forEach(t => { t.tw?.bit?.(); t.karH = t.isiH = t.okyH = 0; t.titre = 0; }); for (const r of ['A', 'B']) hud.puan(r, puan[r]);
    rafKur(); if (!canliMi || simdi() - z > 2.5) { sahne = false; yerles(true); hud.okey(s.ok); dinlen(); ilerle(); return; }
    sahne = true; mesgul = true; hud.okey(null); hud.kok.classList.add('karma'); hudTaze(); hud.ipucu(null); hud.gruplar([]); masa.isik(0, -3, 1.05); ses('karistir', { vol: .8 }); // taşlar ortada karışır, istife girer
    s.d.forEach((i, k) => { const t = T[i], a = k * 2.4, q = Math.sqrt(k / 106); masa.koy(t, yYigin(k, a, q, t.j[2])); masa.git(t, yYigin(k, a + 1.5, q * .96, t.j[0]), { dur: .75, delay: 0 }); t.golge = 1; });
    await masa.bekle(.78); if (dur()) return; const duzen = [...s.el[s.bas], ...s.el[KARSI[s.bas]], ...s.d.slice(29, 105)]; // önce hepsi istife
    duzen.forEach((i, k) => { const t = T[i]; if (k < 29) return; masa.git(t, yDeste(104 - k), { dur: .4, delay: (k - 29) * .004, yay: .8 }); }); masa.git(T[s.gos], poz(Y.g.x, KAL * Y.sg * .5, Y.g.z, { rul: PI, s: Y.sg }), { dur: .4, yay: .8 }); await masa.bekle(.3); if (dur()) return; ses('dagit', { vol: .8 });
    const xsB = [0, 1].map(r => yerler(raf[r].length, Y.en)), xsO = [0, 1].map(r => yerler(oraf[r].length, Y.en)), son = []; for (let k = 0; k < 15; k++) for (const r of [s.bas, KARSI[s.bas]]) { const l = r === ben ? raf : oraf, duz = [...l[0], ...l[1]], i = duz[k]; if (i == null) continue; const q = k < l[0].length ? 0 : 1, x = q ? k - l[0].length : k; son.push(masa.git(T[i], r === ben ? { ...yBen(q, xsB[q][x]), rul: 0 } : yO(q, xsO[q][x]), { dur: .36, delay: k * .062, yay: 1.2 })); if (r === ben) ctx.after((k * .062 + .34) * 1000, () => haptic(4)); }
    if ((ogr.amac || 0) < 2) { ogr.amac = (ogr.amac || 0) + 1; local.set('okeyIpucu', ogr); ctx.after(900, () => !olu && hud.amac(s.ok)); amacAcik = simdi(); }
    await Promise.all(son); if (dur()) return; await masa.git(T[s.gos], { ...yGos(), y: 1.9, rul: PI * .5 }, { dur: .2 }); await masa.git(T[s.gos], yGos(), { dur: .18, ez: ease.inCubic }); ses('at2'); T[s.gos].parla = 1; haptic(12); hud.okey(s.ok); if (dur()) return; const q = masa.ekran(Y.g.x, .3, Y.g.z); fx.sparks(q.x, q.y, { count: 12 }); hud.kok.classList.remove('karma'); sahne = false; mesgul = false; yerles(); if (no) hud.bilgi(`${no + 1}. el`); if (!no) { if (amacAcik > -99) baslaBekler = true; else at.an('basla'); } dinlen(); ilerle();
  } let amacAcik = -99, baslaBekler = false;
  const amacBitir = () => { if (amacAcik < -98) return; amacAcik = -99; hud.amacKapat(); if (baslaBekler) { baslaBekler = false; at.an('basla'); } };

  /** Kayıttan baştan kur: önceki eller hızla oynatılır */
  function yenidenKur() {
    const no = ctx.shared.get('no', -1); if (no < 0) return false; nesil++; sahne = false; hud.kok.classList.remove('sahne', 'gost'); hud.son(null); sonPanel = false; puan = M.basPuan(hedef); eller = []; hud.kok.classList.remove('karma'); uzOnce = 99; for (let k = 0; k <= no; k++) { const x = M.yeniEl(ctx.seed, k, tavan); let z = ctx.shared.get('e/' + k)?.z ?? 0; z += basSure(k); for (let m; (m = oku(k, x.n)) && M.gecerli(x, x.sira, m);) { const r = x.sira; for (const e of M.uygula(x, r, m)) { if (e.e === 'goster') puan = M.eksilt(puan, KARSI[r], 1, hedef); if (e.e === 'yanlis' && !yardim) puan = M.eksilt(puan, r, 1, hedef); } z = m.z ?? z; } if (k < no) { puan = M.elPuani(puan, x.bitti, hedef); eller.push(x.bitti || { kim: null }); } else { s = x; sonZ = z; } }
    dipPuan = { ...puan }; for (const r of ['A', 'B']) hud.puan(r, puan[r]); oraf = karisik(s.el[o]); const l = ctx.lastState('rk'); if (l) oRaf(l); rafKur(); hud.okey(s.ok); if (s.bitti) { sahne = true; hud.kok.classList.add('sahne'); acik = o; yerlesSon(); } else yerles(true); return true;
  }
  function yerlesSon() { sahne = false; yerles(true); sahne = true; hud.gruplar([]); elleriAc(s.bitti.kim ? s.bitti : null).then(() => !olu && dinlen()); }

  // ---------- dokunma ----------
  const el = masa.stage.canvas, konum = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  /** Ekrandaki noktada hangi taşım var? */
  function rafta(x, y) { for (let r = 0; r < 2; r++) { if (Math.abs(y - ortaY(r)) > Y.w * .8) continue; const l = raf[r], xs = yerler(l.length, Y.en, grupList(l)); let iyi = null, d = Y.w * .62; l.forEach((i, k) => { const f = Math.abs(rafX(xs[k]) - x); if (f < d) { d = f; iyi = i; } }); if (iyi != null) return iyi; } return null; }
  const destede = (x, y) => x > Y.deB[0].x - 8 && x < Y.deB[1].x + 8 && y > Y.deB[0].y - 12 && y < Y.deB[1].y + 14, yerde = (x, y, r) => Math.abs(x - (r === ben ? Y.W - Y.px : Y.px)) < 44 && Math.abs(y - Y.py + 8) < 58, gosde = (x, y) => Math.abs(x - Y.go.x) < Y.go.w * 1.15 && Math.abs(y - Y.go.y) < Y.go.h * .95;
  ctx.listen(el, 'pointerdown', e => {
    if (sur || !s || !ctx.running) return; const [x, y] = konum(e); if (amacAcik > -99 && !sahne) amacBitir(); if (sahne || s.bitti) return; const i = rafta(x, y); try { el.setPointerCapture(e.pointerId); } catch {}
    if (i != null) { sur = { i, id: e.pointerId, x, y, x0: x, y0: y, t: performance.now(), kay: false, vx: 0 }; return; }
    if (destede(x, y)) { sur = { kay_: 'd', id: e.pointerId, x, y, x0: x, y0: y }; return; } if (yerde(x, y, o)) { sur = { kay_: 'y', id: e.pointerId, x, y, x0: x, y0: y }; return; }
    if (sec != null && siram('at')) { const i2 = sec; if (gosde(x, y)) { sec = null; if (!bitirTas(i2)) yerles(); return; } if (y < Y.iy) { sec = null; if (!atTas(i2)) yerles(); return; } }
    if (y > Y.iy) { if (sec != null) { sec = null; yerles(); hudTaze(); } return; } const cy = [[Y.W * .885, Y.W * .66], [Y.W * .03, Y.W * 1.45]].some(([a, b]) => Math.hypot(a - x, b - y) < 38 && b < Y.iy - 10); if (cy) return cayVur(); if (gosde(x, y)) { T[s.gos].parla = 1; ses('kay'); hud.uyar(`Gösterge ${M.tasAdi(s.gos)}, okey ${M.turAdi(s.ok)}`, 'info', true); }
  });
  ctx.listen(el, 'pointermove', e => {
    if (!sur || sur.id !== e.pointerId) return; const [x, y] = konum(e); sur.vx = sur.vx * .7 + (x - sur.x) * .3; sur.x = x; sur.y = y;
    if (sur.kay_) { if (Math.hypot(x - sur.x0, y - sur.y0) < 9) return; const k = sur.kay_; if (!siram('cek')) { if (!sur.soy) { sur.soy = 1; neden('cek'); } return; } if (!cek(k, true)) { sur = null; return; } sur = { i: s.cekti, id: e.pointerId, x, y, x0: x, y0: y, t: performance.now(), kay: true, yeni: true, yer_: k, vx: 0 }; T[sur.i].tw?.bit?.(); }
    if (!sur.kay && Math.hypot(x - sur.x0, y - sur.y0) > 7) { sur.kay = true; sec = null; ses('kay', { vol: .8, pan: panX(x) }); haptic(5); const r = raf[0].includes(sur.i) ? 0 : 1; sur.es = [r, raf[r].indexOf(sur.i)]; } if (sur.kay) suruk();
  });
  /** Özel taşa dokununca ne işe yaradığını söyler (ilk birkaç kez) */
  function tanit(i) { const jk = M.tur(i, s.ok) < 0; if (!jk && !M.sahte(i)) return; const k = jk ? 'jok' : 'sah'; if ((ogr[k] || 0) >= 3) return; ogr[k] = (ogr[k] || 0) + 1; local.set('okeyIpucu', ogr); hud.uyar(jk ? 'Okey: her taşın yerine geçer' : `Sahte okey: bu el ${M.turAdi(s.ok)} sayılır`, 'info', true); }
  const neden = f => { if (!s || s.bitti || mesgul) return; if (s.sira !== ben) hud.uyar(`Sırayı bekle, ${ctx.partner.name} oynuyor`, 'timer'); else if (f === 'cek') hud.uyar('Taşını çektin, şimdi bir taş at', 'hand'); else hud.uyar('Önce taş çek', 'hand'); };
  function suruk() { // sürüklenen taşın altındaki yuva, hedef bölgeler
    const { x, y, i } = sur, r = y > Y.iy - Y.w * .35 ? (y < (ortaY(0) + ortaY(1)) / 2 ? 0 : 1) : -1, onc = delik ? delik.r * 100 + delik.k : -1; if (r >= 0) { const n = raf[r].filter(q => q !== i).length; delik = n < COK ? { r, k: araya(x / Y.w - Y.kap, n, Y.en) } : null; } else delik = null;
    if ((delik ? delik.r * 100 + delik.k : -1) !== onc && delik) { haptic(3); ses('kay', { vol: .28, pitch: 1.3 }); } const yer = r >= 0 ? null : gosde(x, y) ? 'bit' : 'at'; if (yer !== sur.yer) { sur.yer = yer; if (yer) haptic(4); } rafYerles(); hudTaze(); yolla();
  }
  const birak = (e, iptal) => {
    if (!sur || (e && sur.id !== e.pointerId)) return; const q = sur; sur = null; const d = delik; delik = null; if (q.kay_) { if (!iptal && Math.hypot(q.x - q.x0, q.y - q.y0) < 9) { if (siram('cek')) { if (!cek(q.kay_, false)) neden('cek'); } else neden('cek'); } return; }
    if (!q.kay) { if (!iptal) { sec = sec === q.i ? null : q.i; ses('kay', { vol: .6, pitch: 1.15 }); haptic(6); if (sec != null) tanit(sec); rafYerles(); hudTaze(); } return; }
    const geri = () => { if (!elimde(q.i)) ekle(raf, q.i, s.ok, ciftli, yardim); kaydet(); yerles(); degerlendir(); };
    if (d && !iptal) { for (let r = 0; r < 2; r++) raf[r] = raf[r].filter(i => i !== q.i); raf[d.r].splice(Math.min(d.k, raf[d.r].length), 0, q.i); if (raf[d.r].length > COK) { const t = raf[d.r].pop(); raf[1 - d.r].push(t); } const onceki = yardim ? gruplari(raf[d.r].filter(i => i !== q.i), s.ok, ciftli).reduce((a, g) => a + g.b - g.a, 0) : 0; kaydet(); yerles(); const c = T[q.i]; masa.git(c, { ...c.h }, { dur: .13, ez: ease.inCubic }).then(() => { kon(.9, panX(q.x)); haptic(8); }); if (q.yeni && q.yer_ === 'y') at.an('yerden', { kim: ben });
      const gr = yardim ? gruplari(raf[d.r], s.ok, ciftli) : [], g = gr.find(z => raf[d.r].slice(z.a, z.b).includes(q.i)); if (g && gr.reduce((a, z) => a + z.b - z.a, 0) > onceki) { raf[d.r].slice(g.a, g.b).forEach((i, k) => ctx.after(120 + k * 45, () => { T[i].parla = .9; })); ses('grup', { vol: .55 }); haptic([6, 30, 10]); } degerlendir(); return; }
    if (iptal) return geri(); if (q.yeni && s.yerden === q.i) { geri(); return hud.uyar('Yerden aldığın taş ıstakada kalsın', 'hand'); } if (!siram('at')) { geri(); return neden('at'); } if (q.yer === 'bit' && (!yardim || bitl.some(b => M.tur(b.i, s.ok) === M.tur(q.i, s.ok)))) { if (!elimde(q.i)) ekle(raf, q.i, s.ok, ciftli, false); if (!bitirTas(q.i)) geri(); return; } if (q.yer === 'bit' && yardim) { geri(); return hud.uyar('Elin henüz bitmedi', 'info'); } if (!atTas(q.i)) geri();
  };
  ctx.listen(el, 'pointerup', e => birak(e)); ctx.listen(el, 'pointercancel', e => birak(e, true));
  function cayVur() { if (simdi() - sonCay < 2.5) return; sonCay = simdi(); ctx.send('cay', 1); cay(ben); } function cay(r) { ses('cay'); haptic([6, 60, 6]); const y = r === ben && Y.W * 1.45 < Y.iy - 10 ? [Y.W * .04, Y.W * 1.42] : [Y.W * .885, Y.W * .63]; fx.stardust(...y); fx.hearts(y[0], y[1] - 10, { count: 4 }); at.an('cay', { kim: r }); }
  ctx.on('cay', () => cay(o));

  // ---------- ağ ----------
  function oRaf(v) { if (!Array.isArray(v?.r) || !s) return; const l = v.r.map(a => Array.isArray(a) ? a.filter(i => s.el[o].includes(i)) : []); if (l[0].length + l[1].length < 5) return; const eski = JSON.stringify(oraf); oraf = uydur([l[0], l[1] || []], s.el[o], s.ok, false, false); if (!mesgul && !sahne && JSON.stringify(oraf) !== eski && masa.saat - oSes > .25) { oSes = masa.saat; kon(.2, 0); } osur = Array.isArray(v.s) ? v.s : null; if (!sahne && !s.bitti) oYerles(); } let oSes = 0;
  ctx.onState('rk', oRaf); ctx.shared.on('*', k => { if (!basladi || olu) return; if (k === 'no') { const no = ctx.shared.get('no', -1); if (!s || no > s.no) { if (s && !s.bitti) { yenidenKur(); dinlen(); } else { if (s?.bitti && !sonPanel) elSonu(); elBaslat(no, true); } } } else if (k.startsWith('h/')) ilerle(); else if (k.endsWith('.d')) hazirBak(); });

  // ---------- döngü ----------
  ctx.loop(dt => {
    if (s && Y.W && !sahne) { isikla(); const c = sur?.kay && sur.i != null && T[sur.i]; if (c) { c.tw?.bit?.(); const p = masa.nokta(sur.x, sur.y - Y.w * .55, masa.uzak(Y.w * 1.16)); Object.assign(c.h, poz(p.x, p.y, p.z, { eg: EGIM, yaw: clamp(-sur.vx * .02, -.3, .3) })); c.hiz = 34; c.isiH = sur.yer === 'bit' ? .9 : .28; c.golge = 1; sur.vx *= .92; } if (Math.floor(masa.saat / 2) !== sonHab) { sonHab = Math.floor(masa.saat / 2); yolla(); } } masa.kare(dt);
  }, { always: true }); let sonHab = 0;
  ctx.every(100, () => {
    if (!basladi || !s || olu) return; const t = simdi(), kal = SURE - (t - sonZ); if (s.bitti || sahne || t < sonZ) hud.sure(null); else hud.sure(s.sira, kal / SURE, kal);
    if (t - amacAcik > 9 && !sahne) amacBitir(); if (s.bitti || sahne || mesgul) return;
    if (s.sira === ben) { const sn = Math.ceil(kal); if (sn <= 5 && sn > 0 && sn !== tikSn) { tikSn = sn; audio.sfx('tick', { pitch: 1.15, vol: .8 }); haptic(6); } if (kal <= 0 && ctx.running && !(sur && kal > -1.5)) suresiDoldu(); } else tikSn = 0; if (!uyari && t - sonZ > Math.min(14, SURE * .5) && Math.random() < .03) { uyari = 1; at.an('bekle', { kim: s.sira }); }
    if (oto && !otoTm && t > otoAt) otoOyna();
  });
  let otoN = -1;
  function otoOyna() { otoAt = simdi() + .45; if (s.bitti) return; if (s.sira !== ben) return; if (s.faz === 'kat') return void hamle({ t: 'v', k: kabulMu(s, ben, 'zor', puan[ben]) ? 1 : 0 }); if (M.gosterebilir(s, ben)) return gosterTikla(); if (M.katlayabilir(s, ben) && s.n !== otoN && (otoN = s.n, katlaMi(s, ben, 'zor'))) return void hamle({ t: 'k' }); if (s.faz === 'cek') return void cek(yerdenAl(s, ben, 'zor') ? 'y' : 'd'); const a = atilacak(s, ben, 'zor'); if (a.bit) bitirTas(a.i); else atTas(a.i); if (Math.random() < .2) dizle(false); }
  ctx.every(700, () => { if (oto && s?.bitti && sonPanel && !macBitti && ctx.shared.get(ben + '.d', 0) <= s.no) ctx.shared.set(ben + '.d', s.no + 1); });

  masa.onOlcu(olc);
  return {
    async preload() { audio.music(V + 'muzik.ogg', { vol: .5 }); await Promise.all([masa.preload(), ...SESLER.map(n => audio.loadBuffer(V + n + '.ogg').then(b => { buf[n] = b; }, () => {}))]); T.forEach((t, i) => { const a = i * 2.4, q = Math.sqrt(i / 106); masa.koy(t, yYigin(i, a, q, t.j[2])); }); for (const r of ['A', 'B']) hud.puan(r, puan[r]); },
    start() { basladi = true; if (yenidenKur()) { if (!s.bitti) { const z = ctx.shared.get('e/' + s.no)?.z ?? 0; if (!s.n && simdi() - z < 2) return elBaslat(s.no, true); dinlen(); ilerle(); } return; } if (yargic) { yeniElYaz(0); if (!s) elBaslat(0, true); } },
    pause() { if (sur) birak(null, true); }, resume() { ilerle(); }, destroy() { olu = true; audio.duck(1); masa.dispose(); fx.destroy?.(); },
    /** Pes edilirse kabuk sorar */ skor: () => ({ ...puan }),
    test: { autoplay(v) { oto = v !== false; otoAt = 0; }, durum: () => s && { no: s.no, n: s.n, sira: s.sira, faz: s.faz, deste: M.destede(s), puan: { ...puan }, bitti: s.bitti && { kim: s.bitti.kim, tur: s.bitti.tur }, el: s.el[ben].length, elo: s.el[o].length, raf: raf.map(r => r.map(M.tasAdi)), oraf: oraf.map(r => r.length), mesgul, sahne, saat: +masa.saat.toFixed(1), bek: bek.length, bitl: bitl.length, kat: s.kat, uz: uz && uz.en, onay, eller: eller.map(e => [e.kim, e.tur, e.puan]) }, yer: i => { const c = T[i].p; return masa.ekran(c.x, c.y, c.z); }, Y, get s() { return s; }, masa, hud, M, raf: () => raf, hiz: v => { masa.hiz = v; },
      /** Eli, `dur(s)` doğru olana dek anında oynat (geliştirici testi) */ atla(kos) { calisiyor = true; const x = M.yeniEl(ctx.seed, s.no, tavan); for (let m; (m = oku(s.no, x.n)) && M.gecerli(x, x.sira, m);) M.uygula(x, x.sira, m); while (!x.bitti && !kos(x)) { const r = x.sira, a = x.faz === 'at' && atilacak(x, r, 'zor'), m = x.faz === 'cek' ? { t: 'c', k: yerdenAl(x, r, 'zor') ? 'y' : 'd' } : a.bit ? { t: 'a', i: x.el[r].find(i => i !== x.yerden && M.tur(i, x.ok) >= 0) } : { t: 'a', i: a.i }; ctx.shared.set(`h/${s.no}/${x.n}`, { ...m, z: Math.round(simdi() * 100) / 100 }); M.uygula(x, r, m); } yenidenKur(); calisiyor = false; dinlen(); return x.n; } },
  };
}
export default { create, createBot };
