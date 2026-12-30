// Pis Yedili: kaldırımdaki akış. Kural motor.js'te, kart çizimi pisti/masa.js'te, tebeşir tebesir.js'te, arayüz hud.js'te. Belge: docs/oyunlar/yedili.md
import { h, clamp, ease } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { createFx } from '../../shared/fx.js';
import { createAtisma } from '../../shared/atisma.js';
import { createMasa, poz } from '../pisti/masa.js';
import * as M from './motor.js';
import { dusun } from './zeka.js';
import { createTebesir, GOZ, TAKIM_RENK } from './tebesir.js';
import { createHud } from './hud.js';
import { createBot } from './bot.js';
import { SIRT, ZEMIN } from './levels.js';
import { SOZLER, YELPAZE } from './sozler.js';

const V = 'assets/games/yedili/', KV = 'assets/games/pisti/', PI = Math.PI, { sayi, takim, karsi, isi, YEDI, VALE } = M;
const KSES = 'kay1 kay2 kay3 koy1 koy2 koy3 topla karistir cevir vur'.split(' '), OSES = 'tebesir1 tebesir2 yedi karsi trombon kucuktrombon zafer pat yigin sise acil dudukk tek renk yaka'.split(' ');
const DESTE = { x: -.76, z: -.92 }, YER = { x: .62, z: -.92 }, SURE = 20, CSURE = 8, TSURE = 2900, BITIS = ['Kaybeden gazozları ısmarlar.', 'Kaybeden bakkala gider.', 'Kazanan ilk dilimi seçer.', 'Yarın aynı kaldırım, aynı saat.', 'Kazanan bir sarılma alacaklı.'];
// Kart üstü levhalar: seçilen kurala göre 7'ye +2/+3, As'a +1, bekletene DUR, renk seçene dört takım. İndeksin altında durur, sıkışık elde de görünür.
const GLSL = { bas: 'uniform sampler2D ozt; uniform float oz[13];', yuz: 'float oi=oz[int(clamp(hucre.x+.5,0.,12.5))]; vec2 oc=c.x<.5?c:1.-c, oq=(oc*vec2(312.,436.)-vec2(49.,206.))/90.+.5; vec4 os=texture2D(ozt,vec2((max(oi,0.)+clamp(oq.x,.01,.99))/5.,clamp(oq.y,.01,.99))); col=mix(col,os.rgb,os.a*step(-.5,oi)*step(abs(oq.x-.5),.49)*step(abs(oq.y-.5),.49));' };

function create(ctx) {
  if (!document.querySelector('link[data-yedili]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { yedili: 1 } }));
  const P = ctx.params || {}, KR = M.kurallar(P), ben = ctx.role, o = ctx.partnerRole, yargic = ctx.isHost || ctx.solo, zemin = ZEMIN.some(z => z[0] === P.zemin) ? P.zemin : 'aksam', LEV = { yedi: KR.yedi === 2 ? 1 : 2, bir: 0, pas: 3, renk: 4 }, oz = Array.from({ length: 13 }, (_, v) => LEV[isi(v, KR)] ?? -1), tebU = { value: null };
  const masa = createMasa(ctx, { ozel: { yuz: V + 'deste.webp', sirt: V + 'sirt.webp', fon: V + `zemin-${zemin}.webp`, sirtNo: Math.max(0, SIRT.findIndex(x => x[0] === P.sirt)), glsl: GLSL, uniforms: { oz: { value: oz }, ozt: { value: null }, teb: tebU }, doku: { ozt: V + 'levha.webp', teb: V + 'glif.webp' }, salin: 0, uyku: true, sahne: { vignette: .06, bloom: .4 } } });
  const K = masa.kartlar, teb = createTebesir(masa, tebU), fx = createFx(ctx, { zIndex: 8 }), hud = createHud(ctx, { K: KR, on: { cek: () => cek(), tek: () => tekBas(), yaka: () => tkYaz(), rovans: () => cek(1), diz: () => diz(), renk: r => renkSec(r), renkIptal: () => renkKapat(), devam: () => ctx.shared.set(ben + '.d', s.no + 1) } });
  const at = createAtisma(ctx, { sozler: SOZLER, capa: () => hud.avatar, capaYon: 'alt', y: 30 }); ctx.phrases(YELPAZE);
  let s, eller = [], g, q = [], isler = false, olu = false, basladi = false, dur = false, oto = false, sayim, sayimAt = 0, bitis = false, siraAt = 0, otoTm, tikSn = 0, on = null, ist = M.bosIst(), beklemeAn = -1, tekHazir = false, renkK = null, dizi = local.get('yediliDizi') === 'sayi' ? 'sayi' : 'renk', secAt = 0, tekIlk = 0, amacAcik = 0, rovN = 0, sonOgr = '', sonGaz = -9, oGaz = -9, kabardi = {}; const Y = { ust: 600 };
  const ogr = local.get('yediliIpucu', {}) || {}, buf = {}, oku = (no, n) => ctx.shared.get(`h/${no}/${n}`), toplam = () => M.toplamlar(eller, KR);

  // ---------- ses ----------
  const ses = (ad, { vol = 1, pitch = 1, pan = 0 } = {}) => { const b = buf[ad], c = audio.ctx; if (!b || !c || c.state !== 'running') return; const x = c.createBufferSource(), v = c.createGain(), p = pan && c.createStereoPanner?.(); x.buffer = b; x.playbackRate.value = pitch * (1 + (Math.random() - .5) * .05); v.gain.value = vol; x.connect(v); if (p) { p.pan.value = pan; v.connect(p).connect(audio.sfxBus); } else v.connect(audio.sfxBus); x.start(); };

  // ---------- yerleşim ----------
  const olcEk = v => { const d = h('div', { style: { position: 'absolute', height: `var(${v})`, visibility: 'hidden' } }); ctx.root.append(d); const r = d.offsetHeight; d.remove(); return r; };
  function olc() {
    const W = masa.stage.width, H = masa.stage.height; if (!W) return; const st = olcEk('--st'), sb = olcEk('--sb'), w1 = Math.min(W * .235, H * .142, 150), w2 = Math.min(W * .187, H * .115, 122); Object.assign(Y, { W, H, st, sb, ust: -1, w1, w2, alt: H - sb - 12, ow: Math.min(W * .13, H * .085, 74) });
    Y.osol = 156 + Y.ow * .5; Y.osag = W - 66 - Y.ow * .5; if (Y.osag - Y.osol < 60) Y.osol = Y.osag - 60; Y.oy = st + 48; const u = masa.ekran(YER.x * .1, 0, -2.62), m = masa.ekran(0, 0, YER.z); Y.ip = Math.max(st + 108, u.y - 14); hud.yerlestir({ bant: bantY(), ip: Y.ip, halka: { x: W / 2, y: m.y } }); at.set({ y: clamp(m.y / H * 100 - 4, 22, 44) });
  }
  const satirN = n => n <= 8 ? 1 : n <= 18 ? 2 : n <= 27 ? 3 : 4;
  /** Elin ölçüleri: satır sayısı, kart eni, satır aralığı, elin üst çizgisi */
  function elOlc(n) { const R = satirN(n), w = R === 1 ? Y.w1 : Y.w2, hh = w * 1.4, ara = w * (R > 3 ? .6 : R > 2 ? .7 : .78); return { R, w, hh, ara, ps: Math.ceil(n / R) || 1, ust: Y.alt - hh - (R - 1) * ara }; }
  const bantY = () => (g ? elOlc(g.el[ben].length).ust : Y.alt - Y.w1 * 1.4) - 70;
  /** Benim elim: n karttan i. sıradaki; kalk px yukarı, buy büyütme */
  function yBen(i, n, kalk = 0, buy = 1, L = elOlc(n)) {
    const r = Math.min(L.R - 1, i / L.ps | 0), m = r === L.R - 1 ? n - r * L.ps : L.ps, a = Math.min(L.w * (L.R === 1 ? .86 : .8), (Y.W - 16 - L.w) / Math.max(1, (L.R === 1 ? m : L.ps) - 1)), u = i - r * L.ps - (m - 1) / 2, tek = L.R === 1, x = Y.W / 2 + u * a, y = Y.alt - L.hh / 2 - (L.R - 1 - r) * L.ara + (tek ? u * u * L.w * .008 : 0) - kalk, c = masa.nokta(clamp(x, 6 + L.w * buy / 2, Y.W - 6 - L.w * buy / 2), y, masa.uzak(L.w * buy)); const p = poz(c.x, c.y, c.z, { eg: masa.EGIM, yaw: tek ? -u * .035 : 0, bx: tek ? .08 : .03 }); p.r = r; return p;
  }
  function yO(i, n) { const a = Math.min(Y.ow * .55, (Y.osag - Y.osol) / Math.max(1, n - 1)), u = i - (n - 1) / 2, or = (Y.osol + Y.osag) / 2, c = masa.nokta(or + u * a, Y.oy + (n < 12 ? u * u * .5 : 0), 16.5), sc = Y.ow * 16.5 / masa.uzak(1); return poz(c.x, c.y, c.z, { eg: masa.EGIM - .1, yaw: PI + (n < 12 ? u * .05 : 0), rul: PI, bx: .08, s: sc }); }
  const yDeste = i => { const c = K[g.stok[i]]; return poz(DESTE.x + c.j[0] * .03, .02 + i * .011, DESTE.z + c.j[1] * .03, { rul: PI, yaw: .05 + c.j[2] * .03 }); };
  const yYer = (i, k, p) => poz(YER.x + (p ? p[0] : K[k].j[0]) * .16, .03 + i * .011, YER.z + (p ? p[1] : K[k].j[1]) * .12, { yaw: (p ? p[2] : K[k].j[2]) * .5 });
  /** Cezanın gerçek kartları: desteden kalkar, kurbanın önünde asılı durur */
  const yTehdit = (i, n, r) => { const u = i - (n - 1) / 2, a = Math.min(.3, 2.1 / Math.max(1, n - 1)), im = r === ben ? 1 : -1; return poz(u * a, 1.5 + Math.abs(u) * -.03, r === ben ? .62 : -2.62, { rul: PI, eg: .42, yaw: im * -u * .05 + (im > 0 ? 0 : PI), s: .86, bx: .06 }); };

  // ---------- görünüm ----------
  const sirala = l => l.slice().sort(dizi === 'renk' ? (a, b) => takim(a) - takim(b) || sayi(a) - sayi(b) : (a, b) => sayi(a) - sayi(b) || takim(a) - takim(b)), sade = c => { c.elde = false; c.isikH = 0; c.karartH = 0; c.titre = 0; c.hiz = 14; }, bende = () => !!s && !s.bitti && s.faz !== 'tek' && s.sira === ben;
  let sec = null, renkGuc = .4, tut = null, canli = { i: -1, y: 0 };
  /** Elimdeki kartların hedefleri: atılabilenler öne çıkar, seçili olan büyür */
  function yelpaze(ani) {
    if (!g || !Y.W) return; const l = sirala(g.el[ben]), n = l.length, L = elOlc(n), sr = !isler && basladi && bende();
    for (let i = 0; i < n; i++) { const k = l[i], c = K[k]; if (c.tut || (k === renkK)) continue; const at = sr && (s.faz !== 'cektin' || k === s.cekilen) && M.atilir(s, k), se = sec === k, p = yBen(i, n, se ? L.w * (L.R > 1 && i >= L.ps ? .46 : .17) : at ? L.w * .12 : 0, se ? (L.R > 1 ? 1.3 : 1.12) : 1, L), r = p.r; delete p.r; c.elde = true; c.sira = se ? 900 : 700 + r * 40 + i; c.isikH = at ? .5 : 0; c.karartH = sr && !at ? .55 : !sr && !isler && basladi ? .16 : 0; if (ani) masa.koy(c, p); else Object.assign(c.h, p); }
    if (L.ust !== Y.ust && !sayim) { Y.ust = L.ust; hud.bant(L.ust - 70); at.set({ alt: Math.round(Y.H - Y.sb - L.ust + 66) }); } // hazır sözler düğme şeridinin üstünde belirir, kartların indeksini örtmez
  }
  function oYelpaze(ani) { const l = g.el[o], n = l.length; for (let i = 0; i < n; i++) { const c = K[l[i]]; if (c.acik) continue; const p = yO(i, n), v = canli.i === i ? clamp(canli.y, 0, 1) : 0; if (v > .01) { p.z += v * 2.2; p.y -= v * .5; p.s *= 1 + v * .3; } c.elde = true; c.sira = 60 + i + (v > .01 ? 60 : 0); c.isikH = 0; c.karartH = 0; c.hiz = 12; if (ani) masa.koy(c, p); else Object.assign(c.h, p); } }
  function yerlestir(ani) {
    if (!g || !Y.W) return; const f = (c, p, sira, zem) => { if (c.tw && !ani) { Object.assign(c.h, p); return; } sade(c); c.sira = sira; c.zemin = zem; ani ? masa.koy(c, p) : Object.assign(c.h, p); };
    const n = g.stok.length, t = Math.min(n, g.ceza); for (let i = 0; i < n - t; i++) { const c = K[g.stok[i]]; f(c, yDeste(i), 10 + i, 0); c.golge = i ? 0 : 1; } tehditDiz(ani); g.at.forEach((y, i) => { const c = K[y.k]; f(c, yYer(i, y.k, y.p), 100 + i, i * .011); c.golge = i && i < g.at.length - 3 ? 0 : 1; }); yelpaze(ani); oYelpaze(ani);
  }
  /** Asılı ceza kartlarını kurbanın önüne diz */
  function tehditDiz(ani) { const n = g.stok.length, t = Math.min(n, g.ceza), r = g.kurban; for (let i = 0; i < t; i++) { const c = K[g.stok[n - 1 - i]], p = yTehdit(i, t, r); c.elde = false; c.golge = .7; c.zemin = 0; c.hiz = 9; if (ani) { masa.koy(c, p); c.sira = 500 + i; } else if (c.tw) Object.assign(c.h, p); else if (Math.abs(c.p.y - p.y) > .8) { c.tw?.bit?.(); masa.git(c, p, { dur: .34, delay: i * .035, yay: .5, sira: 500 + i, ez: ease.outBack }); } else { c.sira = 500 + i; Object.assign(c.h, p); } } if (t) { const e = masa.ekran(0, 1.5, r === ben ? 1.02 : -2.3); hud.rozet(g.ceza, e); } else hud.rozet(0); hud.tehdit(t && r === ben); }
  function kurGor() { g = { stok: s.stok.slice(), at: s.at.map(k => ({ k, p: null })), el: { A: s.el.A.slice(), B: s.el.B.slice() }, ceza: s.bitti ? 0 : s.ceza, kurban: s.sira, renk: s.renk }; canli.i = -1; for (const c of K) c.acik = false; yerlestir(true); renkCiz(false); hudTaze(); }
  function hudTaze() { const t = toplam(), y = r => KR.el === 1 ? '' : KR.el ? `${t[r]}/${KR.el} el` : `${t[r]}/${KR.hedef}`; for (const r of ['A', 'B']) hud.kart(r, g.el[r].length, y(r)); }
  /** Geçerli rengi kaldırıma çiz */
  function renkCiz(sesli = true) { const r = g.renk, v = sayi(g.at[g.at.length - 1].k), ozel = isi(v, KR) === 'renk'; teb.ciz(0, r, -.06, .34, ozel ? .86 : .62, { renk: TAKIM_RENK[r], sicra: ozel ? .5 : 0, hiz: ozel ? 2.4 : 4 }); if (sesli) ses(ozel ? 'tebesir2' : 'tebesir1', { vol: ozel ? .5 : .2 }); }

  // ---------- kayıt → kural → sunum ----------
  function suz(ev, m) { for (const e of ev) { M.istYaz(ist, e); e.p = m?.p; if (e.tur === 'bitti') { e.once = toplam(); eller.push(M.elPuan(s)); e.sonra = toplam(); e.kazanan = M.macSonu(eller, KR); e.no = s.no; } q.push(e); } }
  const elAc = no => { const son = eller[eller.length - 1]; s = M.yeniEl(ctx.seed, no, KR, { bas: son ? karsi(son.k) : undefined, rov: s?.rov }); }, yeniOlay = () => ({ tur: 'yeni', no: s.no, bas: s.bas, stok: s.stok.slice(), ilk: s.at[0], el: { A: s.el.A.slice(), B: s.el.B.slice() }, renk: s.renk });
  function ilerle() {
    if (!s || olu) return; for (let i = 0; i < 600; i++) { if (s.bitti) { if (ctx.shared.get('no', 0) <= s.no || M.macSonu(eller, KR)) break; elAc(s.no + 1); q.push(yeniOlay()); continue; } const m = oku(s.no, s.n); if (!m || !M.gecerli(s, m)) break; suz(M.uygula(s, m), m); } islet();
  }
  async function islet() {
    if (isler || !basladi || !q.length) return; isler = true; hud.ipucu(null); hud.parmak(null); hud.tekAni(null); hud.eylem(); renkKapat(true);
    while (q.length && !olu) { masa.hiz = 1 + Math.min(2, Math.max(0, q.length - 3) * .5); const e = q.shift(); try { await SUN[e.tur](e); } catch (x) { console.error(x); kurGor(); } if (!olu) hudTaze(); } if (olu) return; isler = false; masa.hiz = 1; dinlen();
  }
  /** Kuyruk bitti: sıra kimdeyse onda; düğmeler ve ipuçları burada belirir */
  function dinlen() {
    if (g.el[ben].length !== s.el[ben].length || g.el[o].length !== s.el[o].length || g.at.length !== s.at.length || g.stok.length !== s.stok.length) kurGor(); canli.i = -1; siraAt = ctx.time(); tekIlk = 0; tikSn = 0; const erken = on; on = null; if (sec != null && !g.el[ben].includes(sec)) sec = null; if (g.el[ben].length !== 2) tekHazir = false; yelpaze(); oYelpaze();
    if (s.bitti) { hud.sira(null); return; } hud.sira(s.faz === 'tek' ? null : s.sira); masa.isik(0, bende() ? .4 : -2, bende() ? 1.06 : 1);
    if (s.faz === 'tek') { const an = s.no + ':' + s.n; if (s.bek === ben) { hud.tekAni('tek'); haptic([20, 40, 20]); } else ctx.after(650, () => { if (!olu && !isler && s.faz === 'tek' && s.no + ':' + s.n === an) { hud.tekAni('yaka'); haptic([14, 30, 14]); } }); }
    else if (bende()) { haptic(8); if (erken != null && s.el[ben].includes(erken) && M.gecerli(s, { k: erken, r: 0 })) { oyna(erken, .4); return; } eylemTaze(); ipucuSec(); }
    clearTimeout(otoTm); if (oto) otoTm = setTimeout(otoHamle, 200 + Math.random() * 220);
  }
  function eylemTaze() {
    if (!basladi || isler || !bende()) return hud.eylem({ diz: basladi && g?.el[ben].length > 6 }); const l = M.atilanlar(s, ben), n = s.el[ben].length, tk = KR.tek && n === 2 && l.length ? (tekHazir ? 2 : 1) : 0;
    if (s.faz === 'cektin') hud.eylem({ cek: KR.cek === 'bir' ? 'Pas geç' : '', tek: tk }); else if (s.ceza) hud.eylem({ cek: `${s.ceza} kart al`, ceza: true, vurgu: false, rov: KR.rovans && !s.rov[ben], tek: tk }); else hud.eylem({ cek: 'Kart çek', vurgu: !l.length, tek: tk, diz: n > 6 });
  }
  const ogret = (k, t, ms = 4200, kac = 2) => { if ((ogr[k] || 0) >= kac) return false; ogr[k] = (ogr[k] || 0) + 1; local.set('yediliIpucu', ogr); sonOgr = k; hud.ipucu(t, ms); return true; };
  /** İlk maçlar oynarken öğretir: o an işe yarayan tek cümle */
  function ipucuSec() {
    if (amacAcik) return; const b = t => h('b', t), el = s.el[ben], l = M.atilanlar(s, ben), u = M.ust(s), T = M.TAK[s.renk]; let v = false;
    if (s.faz === 'cektin') v = ogret('cektin', ['Çektiğin uyuyor. ', b('At'), KR.cek === 'bir' ? ' ya da pas geç.' : ' gitsin.']);
    else if (s.ceza) v = l.length ? ogret('karsi', [b('Yedin'), ' var! At, ceza ', b(ctx.ek('e')), ' dönsün.'], 5000, 3) : KR.rovans && !s.rov[ben] ? ogret('rovans', [b('Rövanş'), ' de: aynı cezayı ', ctx.partner.name, ' da çeksin.'], 5000) : ogret('ceza', ['Karşılık yok. ', b(`${s.ceza} kart al`), ', intikam sonra.']);
    else if (el.length === 2 && KR.tek && l.length) v = ogret('tek', ['Atmadan önce ', b('TEK!'), ' de. Unutursan iki kart.'], 5000, 3); else if (!l.length) v = ogret('yok', [b(T[0].toLocaleUpperCase('tr') + T.slice(1)), ` ya da ${M.SEMBOL[sayi(u)]} yok. `, b('Desteden çek.')]);
    else if (l.some(k => sayi(k) === YEDI)) v = ogret('yedi', [b('Pis yedi'), ` sende: ${ctx.ek('e')} ${KR.yedi} kart çektirir!`]); else if (l.some(k => KR.pas.includes(sayi(k)))) v = ogret('pas', [b(M.SEMBOL[KR.pas[0]]), ' at, sıra yine sende kalsın.']); else if (l.some(k => sayi(k) === VALE) && l.length < 3) v = ogret('vale', [b('Vale'), ' her şeyin üstüne gider, rengi sen seçersin.']); else v = ogret('at', [b(T[0].toLocaleUpperCase('tr') + T.slice(1)), ...(isi(sayi(u), KR) === 'renk' ? [' istendi'] : [' ya da ', b(M.SEMBOL[sayi(u)]), ' at']), ': yukarı fırlat ya da iki kez dokun.'], 5200, 3);
    if (v && l.length && (ogr.parmak || 0) < 2 && !s.ceza) { ogr.parmak = (ogr.parmak || 0) + 1; local.set('yediliIpucu', ogr); const hedef = l.find(k => /yedi/.test(sonOgr) ? sayi(k) === YEDI : sonOgr === 'pas' ? KR.pas.includes(sayi(k)) : 1) ?? l[0], c = K[hedef].h, p = masa.ekran(c.x, c.y, c.z); hud.parmak({ x: p.x, y: p.y }); }
  }
  const amacBitir = () => { if (!amacAcik) return; amacAcik = 0; hud.amacKapat(); if (basladi && !isler && bende()) ipucuSec(); };

  // ---------- sunum ----------
  const px = (x, z, y = .1) => masa.ekran(x, y, z), yerE = () => px(YER.x, YER.z), RENK = { A: '#6fdcf5', B: '#ff8fc4' };
  const SUN = {
    async yeni(e) {
      sayim?.kapat(); sayim = null; sec = null; tekHazir = false; kabardi = {}; const hep = [...e.stok, e.ilk], sirayla = []; for (const c of K) c.acik = false; const bas = e.bas, ds = karsi(bas); for (let i = e.el.A.length; i--;) sirayla.push([ds, e.el[ds][i]], [bas, e.el[bas][i]]); g = { stok: [...hep, ...sirayla.map(x => x[1])], at: [], el: { A: [], B: [] }, ceza: 0, kurban: ben, renk: e.renk }; teb.silHep(); hud.rozet(0); hud.tehdit(false); hudTaze(); hud.sira(null); masa.isik(0, -.9, 1.03);
      const n = 52; for (let i = 0; i < n; i++) { const c = K[g.stok[i]]; sade(c); c.golge = i ? 0 : 1; c.sira = 10 + i; masa.git(c, poz(0, .02 + i * .011, YER.z, { rul: PI }), { dur: .36, delay: (i % 13) * .008, yay: .6 }); } ses('topla', { vol: .6 }); await masa.bekle(.46); ses('karistir', { vol: .8, pitch: 1.6 });
      for (let i = 0; i < n; i++) masa.git(K[g.stok[i]], poz(i % 2 ? .6 : -.6, .02 + i * .011, YER.z, { rul: PI, yaw: i % 2 ? .16 : -.16 }), { dur: .17 }); await masa.bekle(.2); for (let i = 0; i < n; i++) masa.git(K[g.stok[i]], poz(0, .02 + i * .011, YER.z, { rul: PI }), { dur: .13, delay: i * .006, yay: .3, egil: .3 }); await masa.bekle(.46); for (let i = 0; i < n; i++) masa.git(K[g.stok[i]], yDeste(i), { dur: .24, yay: .2 }); await masa.bekle(.24);
      const ad = sirayla.length; for (let i = 0; i < ad; i++) { const [r, k] = sirayla[ad - 1 - i], c = K[k], t = e.el[r].length; g.stok.pop(); g.el[r].push(k); c.golge = 1; if (i % 2 === 0) ses('kay' + (1 + i / 2 % 3), { vol: .5, pitch: 1.15 }); let p; if (r === ben) { const y = sirala(e.el[r]).indexOf(k); p = yBen(y, t); delete p.r; c.siraS = 700 + y; } else { p = yO(g.el[r].length - 1, t); c.siraS = 60 + g.el[r].length; } masa.git(c, p, { dur: .3, yay: .6, sira: 600 + i, egil: .2 }).then(() => { c.elde = true; c.sira = c.siraS; }); hudTaze(); await masa.bekle(.055); }
      await masa.bekle(.2); if (e.no === 0 && (ogr.amac || 0) < 2) { ogr.amac = (ogr.amac || 0) + 1; local.set('yediliIpucu', ogr); hud.amac(); amacAcik = performance.now(); }
      const c = K[g.stok.pop()]; hep.pop(); c.golge = 1; ses('cevir'); await masa.git(c, yYer(0, c.k), { dur: .3, yay: 1, sira: 640, egil: .2 }); c.sira = 100; g.at.push({ k: c.k, p: null }); ses('koy1'); renkCiz(); if (e.no === 0) at.an('basla', { kim: bas }); else hud.ipucu([h('b', e.bas === ben ? 'Sen başlıyorsun' : `${ctx.partner.name} başlıyor`)], 1500);
    },
    async at(e) {
      const c = K[e.kart], r = e.kim, p = e.p || [K[e.kart].j[0], K[e.kart].j[1], K[e.kart].j[2], .4], i = g.at.length, guc = clamp(p[3] ?? .4), l = g.el[r]; l.splice(l.indexOf(e.kart), 1); if (sec === e.kart) sec = null; tekHazir = false; sade(c); c.tut = false; c.golge = 1; canli.i = -1; hud.sira(null); r === ben ? yelpaze() : oYelpaze(); hudTaze();
      const son = yYer(i, e.kart, p), yd = e.is === 'yedi'; ses(yd || guc > .6 ? 'kay2' : 'kay1', { vol: .75 }); if (yd) { await masa.git(c, poz(YER.x, 2.5, YER.z + .5, { eg: .32, yaw: son.yaw + .2, s: 1.25 }), { dur: .2, ez: ease.outCubic, sira: 950 }); await masa.git(c, son, { dur: .11, ez: ease.inCubic }); } else await masa.git(c, son, { dur: .3 - guc * .1, yay: .55, ez: ease.inOut, sira: 950, egil: .2 });
      c.sira = 100 + i; c.zemin = i * .011; g.at.push({ k: e.kart, p }); if (i > 2) K[g.at[i - 3].k].golge = 0; const y = yerE(); g.renk = e.renk;
      if (yd) { g.ceza = e.ceza || KR.yedi; g.kurban = karsi(r); ses(e.karsilik ? 'karsi' : 'yedi', { vol: .8 }); ses('vur', { vol: .7 }); masa.sar(e.karsilik ? .8 : .55, .4); masa.dalga(YER.x, YER.z, e.karsilik ? 1.5 : 1, RENK[r]); fx.ring(y.x, y.y, { r: 130, color: '#ffc82e', width: 9 }); fx.sparks(y.x, y.y, { count: e.karsilik ? 34 : 18, speed: [120, 460] }); haptic(e.karsilik ? [30, 30, 70] : [24, 24, 40]); if (KR.yig && e.kalan) { tehditDiz(); hud.rozetVur(); if (e.karsilik) { at.duyur('GERİ GİTTİ!', { kim: r, alt: `Ceza ${e.ceza} kart oldu`, sure: 950 }); await masa.bekle(.7); at.an('karsi', { kim: r, onem: e.ceza > 5 }); } else { await masa.bekle(.4); at.an('yedi', { kim: r }); } } }
      else if (e.is === 'bir') { ses('koy2'); ses('vur', { vol: .35 }); if (e.ceza) { g.ceza = e.ceza; g.kurban = karsi(r); tehditDiz(); hud.rozetVur(); masa.sar(.3, .25); await masa.bekle(.35); } else fx.text(y.x, y.y - 46, '+1', { color: '#ffd24f', size: 34, rise: 40 }); }
      else if (e.is === 'pas') { ses('koy2'); if (e.kalan) { ses('dudukk', { vol: .55 }); const m = r === ben ? -1 : 1; teb.ciz(6, GOZ.dur, 0, m < 0 ? -2.08 : .34, .74, { renk: '#ff7d74', sure: 1.6, sicra: .4, hiz: 6 }); if (m > 0) teb.sil(0); hud.ipucu(r === ben ? [`${ctx.partner.name} bekliyor, `, h('b', 'bir daha sen!')] : [h('b', 'Dur!'), ` ${ctx.partner.name} bir daha oynuyor.`], 1500); await masa.bekle(.3); if (m > 0) ctx.after(1500, () => !olu && g && renkCiz(false)); at.an('pas', { kim: r }); } }
      else if (e.is === 'renk') { ses('koy3'); if (e.kalan) { ses('renk', { vol: .7 }); masa.dalga(YER.x, YER.z, 1.3, TAKIM_RENK[e.renk]); fx.burst(y.x, y.y, { count: 22, colors: [TAKIM_RENK[e.renk], '#ffffff'], speed: [80, 300], size: [7, 16], life: [.5, 1.1] }); hud.ipucu([r === ben ? 'İstediğin: ' : `${ctx.partner.name} istedi: `, h('b', M.TAK[e.renk])], 1600); haptic(16); at.an('renk', { kim: r }); } }
      else { ses('koy' + (1 + Math.random() * 3 | 0), { vol: .6 + guc * .3 }); haptic(guc > .6 ? 14 : 7); }
      if (!(e.is === 'pas' && r !== ben)) renkCiz(e.is === 'renk'); if (e.kalan === 1 && (e.tek || !KR.tek)) await tekDuyur(r);
    },
    async cek(e) {
      const r = e.kim, n = e.kartlar.length, buyuk = !!(e.ceza || e.yaka), top = e.ceza || n; hud.sira(null); if (e.rov) { hud.ipucu([h('b', 'Rövanş!'), ` Aynısı ${r === ben ? 'sana' : ctx.ek('e')}.`], 1500); g.ceza = Math.min(n, g.stok.length); g.kurban = r; tehditDiz(); hud.rozetVur(); await masa.bekle(.55); } if (e.son && n) { g.ceza = Math.min(top, g.stok.length); g.kurban = r; tehditDiz(); at.duyur('SON DARBE!', { kim: karsi(r), alt: `Bitirdi, üstüne ${n} kart`, sure: 1200 }); await masa.bekle(.75); }
      if (e.ceza && !e.son && !KR.yig) { g.ceza = Math.min(top, g.stok.length); g.kurban = r; tehditDiz(); await masa.bekle(.4); } let i = 0, kal = e.ceza || 0; const ara = buyuk ? Math.max(.055, Math.min(.17, 1.25 / Math.max(1, n))) : .1, son = [];
      for (const x of e.parca) {
        if (x.tur === 'karil') { await Promise.all(son.splice(0)); await karil(x.d); if (kal) { g.ceza = Math.min(kal, g.stok.length); tehditDiz(); } continue; }
        const c = K[x.k], j = i++; g.stok.pop(); g.el[r].push(x.k); if (g.ceza) g.ceza--; sade(c); c.golge = 1; if (r === ben) { yelpaze(); c.tut = false; } else oYelpaze(); const l = r === ben ? sirala(g.el[r]) : g.el[r], y = l.indexOf(x.k), p = r === ben ? yBen(y, l.length) : yO(y, l.length), sr = r === ben ? 700 + p.r * 40 + y : 60 + y; delete p.r; c.elde = false;
        son.push(masa.git(c, p, { dur: buyuk ? .26 : .3, yay: buyuk ? .3 : .6, sira: 960 + j, egil: .2 }).then(() => { if (olu) return; c.elde = true; c.sira = sr; if (buyuk) { ses('pat', { vol: .55 + Math.min(.45, j * .05), pitch: .9 + j * .045 }); if (r === ben) haptic(12 + j * 2); masa.sar(.16 + Math.min(.5, j * .06), .2); } r === ben ? yelpaze() : oYelpaze(); hudTaze(); })); ses(buyuk ? 'kay3' : 'kay1', { vol: .5, pitch: 1 + j * .03 }); if (kal) { kal--; hud.rozet(kal, null); } await masa.bekle(ara * (buyuk ? 1.25 - .5 * j / Math.max(1, n) : 1));
      }
      await Promise.all(son); if (g.ceza) { g.ceza = 0; } hud.rozet(0); hud.tehdit(false); yerlestir(); hudTaze();
      if (!buyuk) { if (r === o && !e.as) hud.ipucu([`${ctx.partner.name} ${n > 1 ? n + ' kart çekti' : 'çekti'}`, e.oynar ? '…' : ''], 1100); else if (r === ben && !e.oynar && !e.as) { hud.ipucu(['Uymadı, sıra ', h('b', `${ctx.ek('de')}.`)], 1300); } else if (e.as) hud.ipucu(r === ben ? [h('b', 'As!'), ' Bir kart sana geldi.'] : [h('b', 'As!'), ` ${ctx.partner.name} bir kart aldı.`], 1300); await masa.bekle(.12); }
      else await cezaSonu(e, r, n);
      if (!kabardi[r] && e.kalan > 11 && !e.son) { kabardi[r] = 1; if (!buyuk) at.an('kabarik', { kim: r }); }
    },
    async pas(e) { ses('kay1', { vol: .4 }); if (e.kim === o) { hud.ipucu([`${ctx.partner.name} pas geçti`], 1100); await masa.bekle(.15); } },
    async rovans(e) { rovN = 2; ses('yaka'); at.duyur('RÖVANŞ!', { kim: e.kim, alt: `İkiniz de ${e.n} kart!`, sure: 1300 }); masa.sar(.5, .4); haptic([30, 40, 60]); await masa.bekle(1); setTimeout(() => !olu && at.an('rovans', { kim: e.kim, onem: true }), 2200); },
    async tek(e) {
      hud.tekAni(null); if (e.q === 'dedi') await tekDuyur(e.kim); else if (e.q === 'yaka') { ses('yaka', { vol: .9 }); at.duyur('YAKALADI!', { kim: karsi(e.kim), alt: `${e.kim === ben ? 'Tek demeyi unuttun' : 'Tek demeyi unuttu'}: +2 kart`, sure: 1200 }); masa.sar(.5, .35); haptic([40, 30, 60]); await masa.bekle(.55); } else hud.ipucu([e.kim === ben ? 'Tek demedin, kimse fark etmedi. Şanslısın!' : `${ctx.partner.name} tek demedi, kaçırdın!`], 1700);
    },
    async bitti(e) { const w = e.kim, y = karsi(w); masa.isik(0, w === ben ? .4 : -2, 1.12); hud.sira(null); hud.ipucu(null); ses('zafer', { vol: w === ben ? .9 : .5, pitch: w === ben ? 1 : .94 }); teb.silHep(); teb.ciz(3, w === ben ? GOZ.gulen : GOZ.aglayan, 0, .3, .9, { renk: '#ffe08a', sicra: .4 }); if (w === ben) { const m = px(0, .8); fx.success(m.x, m.y, 1.1); }
      if (y === o) { ses('cevir', { vol: .7 }); g.el[o].forEach((k, i) => { const c = K[k]; c.acik = true; masa.git(c, { ...c.h, rul: 0, yaw: c.h.yaw - PI }, { dur: .3, delay: Math.min(.5, i * .04), yay: .3 }); }); } await masa.bekle(w === ben ? 1.25 : .9); if (olu) return; sayimAc(e); if (e.neden === 'yedi') at.an('darbe', { kim: w, onem: true }); },
  };
  async function tekDuyur(r) { const p = r === ben ? .34 : -2.06; ses('tek', { vol: .85 }); if (r === ben) teb.sil(0); teb.ciz(7, GOZ.tek, 0, p, 1.05, { renk: RENK[r], sure: 1.7, sicra: .6, hiz: 5 }); at.duyur('TEK!', { kim: r, alt: r === ben ? 'Bir kartın kaldı' : '{kim} bir kartla kaldı', sure: 850 }); haptic([16, 40, 16]); await masa.bekle(.4); if (r === ben) ctx.after(1700, () => !olu && g && !s.bitti && renkCiz(false)); at.an('tek', { kim: r }); }
  /** Yerdekiler karılıp yeniden deste olur */
  async function karil(d) { const u = g.at[g.at.length - 1]; g.stok = d.slice(); g.at = [u]; ses('karistir', { vol: .7, pitch: 1.4 }); hud.ipucu(['Deste bitti: ', h('b', 'yerdekiler karıldı')], 1500); d.forEach((k, i) => { const c = K[k]; sade(c); c.golge = i ? 0 : 1; c.zemin = 0; masa.git(c, yDeste(i), { dur: .36, delay: Math.min(.4, i * .012), yay: 1.1, sira: 200 + i }).then(() => { c.sira = 10 + i; }); }); const c = K[u.k]; c.zemin = 0; c.golge = 1; Object.assign(c.h, yYer(0, u.k, u.p)); c.sira = 100; await masa.bekle(.8); }
  /** Yağmur dindi: damga, trombon, tebeşir yüzler. Ceza büyüdükçe olay da büyür; iki telefonda aynı an */
  async function cezaSonu(e, r, n) {
    if (e.yaka) { at.an('yaka', { kim: karsi(r), onem: true }); return; } const b = n > 5, a = karsi(r), m = px(0, r === ben ? .9 : -2.4); ses('yigin', { vol: b ? 1 : .6 }); masa.sar(b ? 1 : .5, b ? .6 : .35); masa.vurus(b ? .5 : .2); masa.dalga(0, r === ben ? 1 : -2.4, b ? 1.7 : 1, '#ff7a5a'); if (r === ben) { fx.flash('#ff5a4a', b ? .4 : .2); haptic(b ? [60, 40, 90, 40, 140] : [40, 30, 60]); } fx.ring(m.x, m.y, { r: b ? 220 : 130, color: '#ff8a5a', width: b ? 13 : 8 }); fx.burst(m.x, m.y, { shape: 'rect', colors: ['#fff', '#ffc82e', '#ff8a5a'], count: b ? 34 : 14, speed: [120, b ? 520 : 320], size: [8, 15], life: [.8, 1.5], gravity: 420, spin: 6, flip: true });
    setTimeout(() => !olu && ses(b ? 'trombon' : 'kucuktrombon', { vol: r === ben ? .75 : .6 }), b ? 260 : 160); teb.ciz(8, GOZ.gulen, a === ben ? -1.42 : 1.42, a === ben ? 1.05 : -2.35, .72, { renk: RENK[a], sure: 3.2, sicra: .4 }); teb.ciz(9, GOZ.aglayan, r === ben ? -1.42 : 1.42, r === ben ? 1.05 : -2.35, .72, { renk: RENK[r], sure: 3.2, sicra: .4 });
    if (n > 2) at.duyur(`${n} KART!`, { ton: a === ben ? 'altin' : 'kirmizi', alt: r === ben ? (b ? 'Hepsi senin, sarıl bari' : 'Afiyet olsun') : b ? `${ctx.partner.name} kartların altında kaldı` : `${ctx.partner.name} çekti`, sure: b ? 1700 : 1050 }); if (b && a === ben) setTimeout(() => !olu && fx.confetti(null, null, { count: 20, life: [1.1, 1.9] }), 350); await masa.bekle(b ? 1.15 : .5);
    if (n > 8) ctx.after(500, () => { try { ctx.memory({ title: `${n} kartlık ceza!`, text: `${ctx.players[a].name} yedileri üst üste bindirdi, ${ctx.players[r].name} tam ${n} kart çekti.`, image: a === ben ? masa.stage.snapshot(720) : undefined, key: 'ceza' }); } catch {} }); if (rovN) rovN--; else if (!e.son) at.an(b ? 'agir' : 'ceza', { kim: a, onem: b });
  }
  function sayimAc(e, hizli) {
    hud.sira(null); hud.eylem(); hud.ipucu(null); hud.renk(null); hud.tekAni(null); hud.rozet(0); hud.tehdit(false); sayimAt = ctx.time(); const w = e.kim, son = e.kazanan ? BITIS[(ctx.seed + e.no) % BITIS.length] : '', vurgu = { yedi: 'Son kart yedi: çıkarken bile çektirdi!', vale: 'Vale ile kapattı!', uzadi: 'El uzadı, puanı az olan aldı', tikandi: 'Kart kalmadı, puanı az olan aldı' }[e.neden];
    at.set({ alt: 20 + (Y.sb | 0) }); Y.ust = 0; // sayımda hazır sözler levhanın altında
    sayim = hud.sayim({ w, puan: e.puan, el: e.el, once: e.once, sonra: e.sonra, no: e.no, kazanan: e.kazanan, son, hizli, vurgu, ses: (i, v) => { if (i < 0) audio.sfx(w === ben ? 'collect' : 'pop', { vol: .7 }); else { ses('koy' + (1 + i % 3), { vol: .5, pitch: 1.1 + i * .03 }); if (v > 14) haptic(10); } } });
    if (e.kazanan) { bitis = true; if (e.kazanan === ben) setTimeout(() => !olu && fx.confetti(), 1500); if (yargic) ctx.after(hizli ? 2500 : 4600, () => bitir(e.kazanan)); return; } const t = e.sonra; ctx.after(3000, () => { const u = Math.max(t.A, t.B); at.an(KR.el ? (u === KR.el - 1 ? 'az' : 'elaldi') : u >= KR.hedef - 30 ? 'az' : 'elaldi', { kim: KR.el || u < KR.hedef - 30 ? w : t.A > t.B ? 'A' : 'B', onem: true }); }); if (oto) otoTm = setTimeout(() => !olu && sayim?.otoSec(), 1400);
  }
  function bitir(w) { const x = M.kur(ctx.seed, s.no, oku, KR).ist, t = toplam(), son = eller[eller.length - 1]; ctx.finish({ winner: w, points: KR.el === 1 ? { A: w === 'A' ? 1 : 0, B: w === 'B' ? 1 : 0 } : t, rounds: eller.length > 1 ? eller.map(e => ({ A: KR.el ? +(e.k === 'A') : e.A, B: KR.el ? +(e.k === 'B') : e.B })) : undefined, stats: [{ label: 'Çektirdiği ceza', value: `${x.ceza.A} – ${x.ceza.B}` }, ...(x.enCeza > 2 ? [{ label: 'En ağır ceza', value: `${x.enCeza} kart` }] : []), { label: 'Atılan yedi', value: `${x.yedi.A} – ${x.yedi.B}` }, { label: 'En kalabalık el', value: `${Math.max(x.enEl.A, KR.dag)} – ${Math.max(x.enEl.B, KR.dag)}` }, ...(x.yaka.A + x.yaka.B ? [{ label: '“Yakaladım!”', value: `${x.yaka.A} – ${x.yaka.B}` }] : []), ...(eller.length > 1 ? [{ label: 'Oynanan el', value: eller.length }] : [{ label: 'Kaybedenin elinde', value: `${son.A + son.B} puan` }])] }); }

  // ---------- hamleler ----------
  const benSira = () => basladi && !dur && ctx.running && !isler && !q.length && bende(), yaz = m => { hud.ipucu(null); hud.parmak(null); renkKapat(true); ctx.state('el', { i: -1, y: 0 }); ctx.shared.set(`h/${s.no}/${s.n}`, m); ilerle(); };
  const siraYok = () => { if (!s || s.bitti || isler) return; audio.sfx('bad', { vol: .3 }); if (s.faz !== 'tek') hud.ipucu([`Sıra ${ctx.ek('de')}, az sabır`], 1200); };
  /** Kartı at. guc 0..1. Vale'de önce renk sorulur */
  function oyna(k, guc = .4, vx = 0) {
    if (!basladi || dur || s.bitti) return false; if (isler && s.faz !== 'tek' && s.sira === ben && s.el[ben].includes(k)) { on = k; sec = k; haptic(6); yelpaze(); return true; } if (!benSira()) { siraYok(); yelpaze(); return false; }
    if (!M.gecerli(s, { k, r: 0 })) { olmaz(k); return false; } const n = s.el[ben].length; if (isi(sayi(k), KR) === 'renk' && n > 1) { renkAc(k, guc); return true; }
    sec = null; yaz({ k, t: n === 2 && tekHazir ? 1 : undefined, p: atis(guc, vx) }); return true;
  }
  const atis = (guc, vx = 0) => [clamp((Math.random() - .5) + vx * .3, -.7, .7), Math.random() - .5, clamp((Math.random() - .5) + vx * .4, -.8, .8), guc].map(v => +v.toFixed(2));
  function olmaz(k) { const u = M.ust(s), T = M.TAK[s.renk], c = K[k]; audio.sfx('bad', { vol: .4 }); haptic([10, 30, 10]); c.titre = 1.4; setTimeout(() => { c.titre = 0; }, 260); hud.ipucu(s.ceza ? KR.yig ? ['Önce ceza: ', h('b', KR.karma ? '7 ya da As' : '7'), ` at, yoksa ${s.ceza} kart al.`] : ['Önce cezanı çek.'] : s.faz === 'cektin' ? ['Şimdi yalnız ', h('b', 'çektiğin kart')] : isi(sayi(k), KR) === 'renk' ? [`${M.SEMBOL[sayi(k)]} üstüne ${M.SEMBOL[sayi(k)]} olmaz.`] : [h('b', T[0].toLocaleUpperCase('tr') + T.slice(1)), isi(sayi(u), KR) === 'renk' ? ' istendi.' : ` ya da ${M.SEMBOL[sayi(u)]} gerek.`], 1700); yelpaze(); }
  function cek(v) { if (!benSira()) return siraYok(); const m = s.faz === 'cektin' ? { g: 1 } : { c: 1, ...(v ? { v: 1 } : {}) }; if (!M.gecerli(s, m)) return; haptic(12); sec = null; yaz(m); }
  function diz() { dizi = dizi === 'renk' ? 'sayi' : 'renk'; local.set('yediliDizi', dizi); ses('topla', { vol: .5, pitch: 1.3 }); haptic(8); hud.ipucu(dizi === 'renk' ? 'Renge göre dizildi' : 'Sayıya göre dizildi', 900); yelpaze(); }
  function tekBas() { if (!basladi || dur || isler) return; if (s.faz === 'tek' && s.bek === ben) { tkYaz(); return; } if (!bende() || s.el[ben].length !== 2) return; tekHazir = !tekHazir; ses('tek', { vol: tekHazir ? .4 : .15, pitch: 1.2 }); haptic(14); if (tekHazir) hud.ipucu([h('b', 'Hazır:'), ' kartını atınca “TEK!” diyeceksin.'], 1700); eylemTaze(); }
  /** “Tek!” / “Yakaladım!” niyeti: iki taraf saatiyle yazar, kurucu erken olanı seçer */
  function tkYaz() { if (isler || s.faz !== 'tek') return; hud.tekAni(null); haptic(20); audio.sfx('pop'); ctx.shared.set(ben + '.tk', { a: s.no + ':' + s.n, t: ctx.time() }); }
  function renkAc(k, guc) { renkK = k; const c = K[k], say = [0, 0, 0, 0]; for (const x of s.el[ben]) if (x !== k) say[takim(x)]++; sec = null; c.tut = false; c.elde = false; c.isikH = .6; c.karartH = 0; c.sira = 940; renkGuc = guc; const p = poz(YER.x, 1.2, YER.z + .2, { eg: .4, s: 1.1 }); masa.git(c, p, { dur: .22, sira: 940 }); hud.renk(say); hud.eylem(); hud.ipucu(null); hud.parmak(null); ses('kay2', { vol: .6 }); haptic(12); ctx.state('rs', 1); yelpaze(); }
  function renkKapat(sessiz) { if (renkK == null) return; const k = renkK; renkK = null; hud.renk(null); ctx.state('rs', 0); if (!sessiz) { K[k].isikH = 0; yelpaze(); eylemTaze(); } }
  function renkSec(r) { const k = renkK; if (k == null || !benSira()) return; const n = s.el[ben].length; renkK = null; hud.renk(null); ctx.state('rs', 0); yaz({ k, r, t: n === 2 && tekHazir ? 1 : undefined, p: atis(renkGuc) }); }

  // ---------- dokunma ----------
  const konum = e => { const r = Y.kutu || (Y.kutu = ctx.root.getBoundingClientRect()); return [e.clientX - r.left, e.clientY - r.top]; };
  /** Parmağın altındaki kart: satırlar öndekinden arkaya, satır içinde görünen şerit */
  function vur(x, y) {
    const l = sirala(g.el[ben]), n = l.length; if (!n) return null; const L = elOlc(n); if (sec != null && !tut) { const c = K[sec], p = masa.ekran(c.p.x, c.p.y, c.p.z), b = L.w * (L.R > 1 ? .65 : .56); if (Math.abs(x - p.x) < b && Math.abs(y - p.y) < b * 1.4 && y < L.ust + L.hh * .4) return sec; }
    if (y < L.ust - 16) return null; const r = clamp(Math.floor((y - L.ust) / L.ara), 0, L.R - 1), a0 = r * L.ps, m = r === L.R - 1 ? n - a0 : L.ps, a = Math.min(L.w * (L.R === 1 ? .86 : .8), (Y.W - 16 - L.w) / Math.max(1, (L.R === 1 ? m : L.ps) - 1)), sol = Y.W / 2 - (m - 1) / 2 * a - L.w / 2, i = Math.floor((x - sol) / a); if (x < sol - 14 || x > sol + (m - 1) * a + L.w + 14) return null; return l[a0 + clamp(i, 0, m - 1)];
  }
  const secili = k => { if (sec === k) return; sec = k; ses('kay1', { vol: .22, pitch: 1.4 }); haptic(5); yelpaze(); const i = s.el[ben].indexOf(k); ctx.state('el', { i, y: .16 }); };
  /** Gazozlar: dokununca kapak atar, sonra tokuşur; iki telefonda birkaç saniye arayla dokunulursa şerefe */
  const GAZ = [[-2, .87, '#ffb04a'], [2.1, -2.65, '#ff5f7e']], gazAcik = [0, 0]; function gazoz(kim) { const i = kim === ben ? 0 : 1, G = GAZ[i], p = px(G[0], G[1]), x = clamp(p.x, 12, Y.W - 12), t = performance.now() / 1000; ses(gazAcik[i]++ ? 'sise' : 'acil', { vol: .8, pan: i ? .5 : -.5 }); fx.burst(x, p.y - 34, { count: 12, colors: [G[2], '#ffffff', '#ffe9c4'], speed: [40, 170], size: [4, 10], life: [.5, 1.2], gravity: -40, drag: 1.6, angle: -Math.PI / 2, arc: 1.1 }); if (t - (i ? sonGaz : oGaz) < 5 && gazAcik[0] && gazAcik[1]) { hud.ipucu([h('b', 'Şerefe!'), ' Gazozlar tokuştu.'], 1600); ctx.after(120, () => ses('sise', { vol: .7, pitch: 1.12 })); } if (i) oGaz = t; }
  const gazVur = (x, y) => { const t = performance.now() / 1000; if (!GAZ.some(G => { const p = px(G[0], G[1]); return Math.abs(x - p.x) < 34 && y > p.y - 56 && y < p.y + 34; })) return false; if (t - sonGaz > 1.2) { gazoz(ben); sonGaz = t; haptic(10); ctx.send('gaz', 1); } return true; };
  function bas(e) {
    if (amacAcik) amacBitir(); if (tut || !basladi || dur || !g || sayim) return; Y.kutu = null; const [x, y] = konum(e), k = vur(x, y);
    if (k == null) { const d = px(DESTE.x, DESTE.z), u = yerE(), w = Y.H * .085; if (Math.abs(x - d.x) < w * .72 && Math.abs(y - d.y) < w) return cek(); if (sec != null && Math.abs(x - u.x) < w && Math.abs(y - u.y) < w * 1.1) return void oyna(sec, .4); if (gazVur(x, y)) return; sec = null; yelpaze(); return; }
    tut = { k, id: e.pointerId, x0: x, y0: y, x, y, vx: 0, vy: 0, t: e.timeStamp, once: sec === k, mod: 0, kay: false }; try { masa.stage.canvas.setPointerCapture(e.pointerId); } catch {} hud.parmak(null); if (sec !== k) secili(k); else haptic(5);
  }
  function tasi(e) {
    if (!tut || e.pointerId !== tut.id) return; const [x, y] = konum(e), t = e.timeStamp, dt = Math.max(1, t - tut.t), kk = 1 - Math.exp(-dt / 40); tut.vx += ((x - tut.x) / dt - tut.vx) * kk; tut.vy += ((y - tut.y) / dt - tut.vy) * kk; tut.x = x; tut.y = y; tut.t = t; const dx = x - tut.x0, dy = y - tut.y0;
    if (!tut.mod) { if (dy < -20 && -dy > Math.abs(dx) * .7) { tut.mod = 1; tut.k = sec; const c = K[tut.k], p = masa.ekran(c.p.x, c.p.y, c.p.z); tut.ox = p.x - x; tut.oy = p.y - y; c.tut = true; c.tw?.bit?.(); c.hiz = 30; c.sira = 940; haptic(6); } else if (Math.abs(dx) > 7 || Math.abs(dy) > 12) { const k = vur(x, Math.max(y, elOlc(g.el[ben].length).ust)); if (k != null && k !== sec) { tut.kay = true; tut.k = k; secili(k); tut.y0 = y; } } } if (tut.mod) surukle();
  }
  function surukle() { const c = K[tut.k], L = elOlc(g.el[ben].length), yk = clamp((L.ust - tut.y) / (Y.H * .28), 0, 1); tut.ox *= .9; tut.oy *= .9; const n = masa.nokta(tut.x + tut.ox, tut.y + tut.oy - 34, masa.uzak(L.w * 1.24)); const p = c.h; p.x = n.x; p.y = n.y; p.z = n.z; p.eg = masa.EGIM * (1 - yk * .3); p.yaw = clamp(-tut.vx * .22, -.35, .35); p.rul = 0; p.s = 1; p.bz = clamp(-tut.vy * .12, -.2, .2); p.bx = .08; const i = s.el[ben].indexOf(tut.k), v = +(.16 + yk * .6).toFixed(1); if (v !== tut.yk) { tut.yk = v; ctx.state('el', { i, y: v }); } }
  function birak(e) {
    if (!tut || (e && e.pointerId !== tut.id)) return; const t = tut, c = K[t.k]; tut = null; c.tut = false; c.hiz = 14; if (e && e.timeStamp - t.t > 90) t.vx = t.vy = 0; if (!e || e.type === 'pointercancel') { yelpaze(); return; }
    if (t.mod) { if (t.vy < -.3 || t.y < elOlc(g.el[ben].length).ust - 26) { if (oyna(t.k, clamp(Math.hypot(t.vx, t.vy) / 2.4, .15, 1), clamp(t.vx, -1.5, 1.5))) return; } ctx.state('el', { i: -1, y: 0 }); yelpaze(); return; } if (!t.kay && t.once) { if (!oyna(t.k, .4)) ctx.state('el', { i: -1, y: 0 }); }
  }

  // ---------- otomatik oyuncu (test) ----------
  function otoHamle() { if (olu || !oto || isler || q.length || !s || s.bitti) return; if (dur || !ctx.running) { otoTm = setTimeout(otoHamle, 400); return; } if (s.faz === 'tek') { if (s.bek === ben || Math.random() < .5) tkYaz(); return; } if (s.sira !== ben) return; const m = dusun(M.gorus(s, ben), 'orta'); if (m.k != null) m.p = atis(.5); yaz(m); }

  // ---------- saat ----------
  function saniye() {
    if (!s || !basladi || dur || olu) return; if (amacAcik && performance.now() - amacAcik > 9000) amacBitir(); const no = ctx.shared.get('no', 0);
    if (yargic && s.bitti && !bitis && !isler && sayim && no === s.no && (Math.min(ctx.shared.get('A.d', 0), ctx.shared.get('B.d', 0)) > s.no || ctx.time() - sayimAt > 17)) { ctx.shared.set('no', s.no + 1); ilerle(); return; } if (isler || s.bitti) return;
    if (s.faz === 'tek') { if (!yargic) return; const an = s.no + ':' + s.n, a = ctx.shared.get(s.bek + '.tk'), b = ctx.shared.get(karsi(s.bek) + '.tk'), va = a?.a === an, vb = b?.a === an; if (va || vb) { if (!tekIlk) tekIlk = ctx.time(); if (!ctx.solo && !(va && vb) && ctx.time() - tekIlk < .35) return; ctx.shared.set(`h/${s.no}/${s.n}`, { q: va && (!vb || a.t <= b.t) ? 'dedi' : 'yaka' }); ilerle(); } else if (ctx.time() - siraAt > TSURE / 1000) { ctx.shared.set(`h/${s.no}/${s.n}`, { q: 'gecti' }); ilerle(); } return; }
    const L = s.faz === 'cektin' ? CSURE : SURE + (amacAcik ? 12 : 0), k = L - (ctx.time() - siraAt); hud.sure(s.sira, clamp(k / L)); if (s.sira !== ben) { if (k < SURE - 11 && beklemeAn !== s.n + s.no * 1000) { beklemeAn = s.n + s.no * 1000; at.an('bekle', { kim: s.sira }); } return; }
    if (k < 6 && k > 0 && Math.ceil(k) !== tikSn) { tikSn = Math.ceil(k); audio.sfx('tick', { vol: .5, pitch: 1.1 + (6 - k) * .05 }); haptic(6); if (tikSn === 5 && !hud.renkAcik) hud.ipucu(s.ceza ? 'Cezanı al, yoksa kaldırım verir' : 'Bir kart at, yoksa senin yerine atılır', 3500); }
    if (k <= (tut ? -5 : -.4)) { birak(); renkKapat(true); const m = dusun(M.gorus(s, ben), 'orta'); m.t = undefined; if (m.v) delete m.v; if (m.k != null) m.p = atis(.3); if (M.gecerli(s, m)) yaz(m); else yaz(s.faz === 'cektin' ? { g: 1 } : { c: 1 }); }
  }

  ctx.onState('el', e => { if (!e || !g) return; canli.i = e.i; canli.y = clamp(+e.y || 0, 0, 1); if (basladi && !isler) oYelpaze(); });
  ctx.on('gaz', () => { if (g && !olu) gazoz(o); }); ctx.onState('rs', v => { if (v && s && !s.bitti && s.sira === o && !isler) hud.ipucu([`${ctx.partner.name} renk seçiyor…`], 4000); });
  ctx.shared.on('*', k => { if (basladi && (k === 'no' || k.startsWith('h/'))) ilerle(); });
  const cv = masa.stage.canvas; ctx.listen(cv, 'pointerdown', bas); ctx.listen(cv, 'pointermove', tasi); ctx.listen(cv, 'pointerup', birak); ctx.listen(cv, 'pointercancel', birak);
  let yavas = 1, sonT = performance.now(); ctx.loop(() => { const t = performance.now(), dt = Math.min(.4, (t - sonT) / 1000); sonT = t; if (tut?.mod) { if (t - tut.t > 60) { tut.vx *= .8; tut.vy *= .8; } surukle(); } masa.kare(dt * yavas); }, { always: true });
  masa.stage.onResize(() => { Y.kutu = null; olc(); masa.uyan(); if (g) yerlestir(!isler); }); ctx.every(200, saniye);

  s = M.yeniEl(ctx.seed, 0, KR); g = { stok: [...s.stok, s.at[0], ...s.el.A, ...s.el.B], at: [], el: { A: [], B: [] }, ceza: 0, kurban: ben, renk: s.renk };

  const view = {
    async preload() { const yuk = (v, l) => l.map(a => audio.loadBuffer(v + a + '.ogg').then(b => { buf[a] = b; }).catch(e => console.warn(e))); await Promise.all([masa.preload(), ...yuk(KV, KSES), ...yuk(V, OSES)]); olc(); yerlestir(true); hudTaze(); },
    start({ resumed } = {}) {
      audio.music(V + 'muzik.ogg', { vol: .4, loopStart: 62.624, loopEnd: 131.186 }); olc();
      if (resumed) { const k = M.kur(ctx.seed, ctx.shared.get('no', 0), oku, KR); s = k.s; eller = k.eller; ist = k.ist; if (s.bitti) { const sonra = toplam(), once = M.toplamlar(eller.slice(0, -1), KR); kurGor(); basladi = true; sayimAc({ kim: s.kazanan, puan: s.puan, el: s.el[karsi(s.kazanan)].slice(), once, sonra, no: s.no, kazanan: M.macSonu(eller, KR) }, true); } else if (s.n) { kurGor(); basladi = true; dinlen(); } else basla(); ilerle(); return; }
      if (yargic) ctx.shared.set('no', 0); basla(); ilerle();
    },
    pause() { dur = true; birak(); }, resume() { dur = false; masa.uyan(); siraAt = ctx.time() - Math.min(6, ctx.time() - siraAt); if (oto) otoTm = setTimeout(otoHamle, 500); },
    destroy() { olu = true; clearTimeout(otoTm); q.length = 0; hud.destroy(); teb.dispose(); masa.dispose(); },
    /** Pes edilirse kabuk buradan okur */ skor: () => { const t = toplam(); return KR.el === 1 ? { A: 0, B: 0 } : t; },
    /** Bot için: sunum bu hamleye yetişti mi? */ hazir: (no, n) => basladi && !isler && !q.length && s.no === no && s.n === n && !dur && !amacAcik,
    test: { autoplay(v) { oto = v; clearTimeout(otoTm); if (v) { amacBitir(); if (sayim && !bitis) sayim.otoSec(); else otoHamle(); } }, durum: () => ({ no: s.no, n: s.n, sira: s.sira, faz: s.faz, isler, q: q.length, toplam: toplam(), eller: eller.length, el: s.el[ben].length, onda: s.el[o].length, ceza: s.ceza }), konumlar: () => ({ kartlar: sirala(g.el[ben]).map(k => ({ k, ...masa.ekran(K[k].p.x, K[k].p.y, K[k].p.z) })), deste: px(DESTE.x, DESTE.z), yer: yerE() }), atilan: () => bende() ? M.atilanlar(s, ben) : [], get s() { return s; }, masada: (x, y) => { const p = masa.masada(x, y); return [p.x, p.z]; }, yavas(v) { yavas = v; }, ses: () => Object.keys(buf).length, ornek(n) { s.el[ben].push(...s.stok.splice(0, Math.max(0, n - s.el[ben].length))); kurGor(); dinlen(); }, /** GPU yükü */ olcum: () => { const i = masa.stage.renderer.info; return { cizim: i.render.calls, ucgen: i.render.triangles, ...i.memory, program: i.programs.length, bos: masa.bos }; } },
  };
  function basla() { basladi = true; q.unshift(yeniOlay()); islet(); }
  return view;
}
export default { create, createBot };
