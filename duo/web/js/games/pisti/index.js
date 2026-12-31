// Pişti: masadaki akış. Kural motor.js'te, çizim masa.js'te, arayüz hud.js'te. Belge: docs/oyunlar/pisti.md
import { h, clamp, ease } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { createFx } from '../../shared/fx.js';
import { createAtisma } from '../../shared/atisma.js';
import * as M from './motor.js';
import { yeniHafiza, dusun, karar as kararVer } from './zeka.js';
import { createMasa, poz, MERKEZ } from './masa.js';
import { createHud } from './hud.js';
import { createBot } from './bot.js';
import { SOZLER, YELPAZE } from './sozler.js';

const V = 'assets/games/pisti/', PI = Math.PI, { sayi, VALE } = M, SESLER = 'kay1 kay2 kay3 koy1 koy2 koy3 topla yelpaze karistir vur pisti vale cevir jeton jeton2 gerilim cay damga'.split(' ');
const BOSD = () => ({ c: new Array(13).fill(0), e: new Array(13).fill(0), u: -1 }), SURE = 25, KSURE = 12, RENK = { A: '#6fdcf5', B: '#ff8fc4' }, BITIS = ['Kaybeden çayları tazeler.', 'Kaybeden bulaşığa, kazanan kanepeye.', 'Kartlar sustu, sıra lafta.', 'Bu masada küsmek yasak.', 'Kazanan bir öpücük borçlu.'], kartS = n => n === 1 ? 'tek kart' : n + ' kart';

function create(ctx) {
  if (!document.querySelector('link[data-pisti]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { pisti: 1 } }));
  const P = ctx.params || {}, hedef = M.hedefi(P.hedef, P.tarz), kahve = P.tarz === 'kahve', hileli = kahve || P.tarz === 'hileli', yardim = P.yardim !== 'kapali', ben = ctx.role, o = ctx.partnerRole, yargic = ctx.isHost || ctx.solo;
  /** Kahvehane: elin kuralı. 0. el tohumdan, sonrakiler kurucunun onayladığı seçim */
  const kuralOku = no => !kahve ? null : no ? ctx.shared.get('ku/' + no) : M.ilkKural(ctx.seed), ayar = no => ({ blof: hileli, kural: kuralOku(no) });
  const masa = createMasa(ctx, { sirt: P.sirt, ortu: P.ortu }), K = masa.kartlar, fx = createFx(ctx, { zIndex: 8 });
  const hud = createHud(ctx, { hedef, hileli, yardim, onKapali, onKarar, onKararBas: y => ctx.state('kr', { y }), onDevam: () => ctx.shared.set(ben + '.d', s.no + 1) });
  const at = createAtisma(ctx, { sozler: SOZLER, capa: () => hud.avatar, capaYon: 'alt', y: 30 }); ctx.phrases(YELPAZE);
  let s, eller = [], toplam = { A: 0, B: 0 }, g, q = [], isler = false, olu = false, basladi = false, dur = false, oto = false, sayim, sayimAt = 0, bitis = false, siraAt = 0, otoTm, tikSn = 0, on = null, onAcik = false, huy = M.yeniHuy(), kapaliMod = false, sonPisti = null, seriP = { A: 0, B: 0 }, uyari = 0, beklemeAn = 0, sonCay = -9; const Y = {}; // Y: ekran yerleşimi
  const ipucular = local.get('pistiIpucu', {}) || {}, buf = {};
  const oku = (no, n) => ctx.shared.get(`h/${no}/${n}`);

  // ---------- ses ----------
  const ses = (ad, { vol = 1, pitch = 1, pan = 0 } = {}) => { const b = buf[ad], c = audio.ctx; if (!b || !c || c.state !== 'running') return; const x = c.createBufferSource(), v = c.createGain(), p = c.createStereoPanner?.(); x.buffer = b; x.playbackRate.value = pitch * (1 + (Math.random() - .5) * .05); v.gain.value = vol; x.connect(v); if (p) { p.pan.value = pan; v.connect(p).connect(audio.sfxBus); } else v.connect(audio.sfxBus); x.start(); return x; };

  // ---------- yerleşim ----------
  function olc() {
    const W = masa.stage.width, H = masa.stage.height, cs = getComputedStyle(ctx.root), st = parseFloat(cs.getPropertyValue('--st')) || olcEk('--st'), sb = parseFloat(cs.getPropertyValue('--sb')) || olcEk('--sb'); if (!W) return;
    const w = Math.min(W * .3, H * .142, 150), hh = w * 1.4, alt = sb + (yardim ? 46 : 14), cy = H - alt - hh / 2 - 5; Object.assign(Y, { W, H, w, hh, cy, ust: cy - hh / 2, st });
    const e = z => masa.yariEn(z), sx = -Math.min(2.6, e(-.9) - .6), tx = Math.min(2.5, e(.9) - .66), ox = -Math.min(2.6, e(-2.75) - .66); Y.deste = { x: sx, z: -.9 }; Y.top = { [ben]: { x: tx, z: .9 }, [o]: { x: ox, z: -2.75 } }; Y.oy = st + 74; Y.ow = Math.min(W * .145, 62); Y.ox = W * .56;
    const p = (x, z) => masa.ekran(x, 0, z), yr = p(.98, -.02), mt = p(tx, .9), ot = p(ox, -2.75), ds = p(sx, -.9), kh = 38 * H / 844; hud.yerlestir({ elUst: Y.ust, yer: { x: yr.x, y: yr.y }, top: { x: Math.min(mt.x, W - 24), y: mt.y + kh + 26 }, topO: { x: ot.x, y: ot.y + kh + 22 }, deste: { x: Math.max(20, ds.x), y: ds.y + kh + 26 }, ip: Y.ust - 94 });
    at.set({ y: clamp(p(0, -.9).y / H * 100 - 1, 24, 44) });
  }
  const olcEk = v => { const d = h('div', { style: { position: 'absolute', height: `var(${v})`, visibility: 'hidden' } }); ctx.root.append(d); const r = d.offsetHeight; d.remove(); return r; };
  // gölge kart konumları: hepsi {x,y,z,eg,yaw,rul,s,…} döndürür
  const yDeste = i => poz(Y.deste.x + K[g.d[i]].j[0] * .03, .02 + (51 - i) * .011, Y.deste.z + K[g.d[i]].j[1] * .03, { rul: PI, yaw: .06 + K[g.d[i]].j[2] * .03 });
  /** Yığındaki i. kart; p: atanın bıraktığı yer [dx, dz, yaw] kendi bakışından */
  const yYer = (i, k, kim, p, rul = 0) => { const y = .03 + i * .014; if (!p) { const ax = [-.46, -.3, -.13, .16][i] ?? 0; return poz(MERKEZ.x + ax, y, MERKEZ.z + K[k].j[1] * .06, { rul: i < 3 ? PI : 0, yaw: [-.2, -.09, .03, .05][i] ?? 0, s: 1 }); } const f = kim === ben ? 1 : -1; return poz(MERKEZ.x + p[0] * f, y, MERKEZ.z + p[1] * f, { yaw: p[2] + (kim === ben ? 0 : PI), rul }); };
  function yTop(r, i, k, pis) { const t = Y.top[r], im = r === ben ? -1 : 1, j = K[k].j; if (pis != null) return poz(t.x + im * (.4 + (pis % 2) * .1), .03 + i * .014, t.z - .34 + (pis % 5) * .2, { yaw: PI / 2 * im + j[2] * .12, rul: M.bilinen(s, ben).has(k) ? 0 : PI }); return poz(t.x + j[0] * .09, .03 + i * .014, t.z + j[1] * .09, { rul: PI, yaw: (r === ben ? 0 : PI) + j[2] * .16 }); }
  /** Benim yelpazem: elde kalan n karttan i. sıradaki */
  function yBen(i, n, kalk = 0) { const ara = Math.min(Y.w * (n > 3 ? .76 : .84), (Y.W - 18 - Y.w) / Math.max(1, n - 1)), u = i - (n - 1) / 2, c = masa.nokta(Y.W / 2 + u * ara, Y.cy + u * u * Y.w * .035 - kalk, masa.uzak(Y.w * (1 + kalk / 900))); return poz(c.x, c.y, c.z, { eg: masa.EGIM, yaw: -u * .062, bx: .1, s: 1 }); }
  function yO(i, n, st) { const u = i - (n - 1) / 2, c = masa.nokta(Y.ox - u * Y.ow * .62, Y.oy + u * u * 2.4, 16.5), s1 = Y.ow * 16.5 / masa.uzak(1); return poz(c.x, c.y, c.z, { eg: masa.EGIM - .1, yaw: PI + u * .11, rul: PI, bx: .12, s: s1 }); }
  /** Partner kartını sürüklüyor: elinden masaya doğru canlı izle */
  function yOcanli(i, n, e) { const a = yO(i, n), t = clamp(e.y, 0, 1), k = ease.inOut(t), hx = MERKEZ.x - e.x * 1.4, b = poz(hx, 1.6, MERKEZ.z - .9, { yaw: PI, rul: PI, eg: .1 }); const r = {}; for (const f in a) r[f] = a[f] + (b[f] - a[f]) * k; if (t > .02) { r.y += .12; r.z += .1; } return r; }

  // ---------- görünüm durumu (kuyruğun geldiği yer) ----------
  const elden = r => g.el[r].filter(k => k != null);
  function yelpaze(ani) { // eldeki kartların hedefleri
    const l = elden(ben), n = l.length, sr = !isler && s.sira === ben && s.faz === 'oyna' && !s.bitti; l.forEach((k, i) => { const c = K[k]; if (c.tut) return; const kalk = sec.k === k ? Y.w * .2 : 0, p = yBen(i, n, kalk); c.elde = true; c.sira = 700 + i + (sec.k === k ? 20 : 0); if (ani) masa.koy(c, p); else if (!c.tw) Object.assign(c.h, p); else Object.assign(c.h, p); const alir = yardim && sr && M.alir(k, M.ust(s), s.R); c.isikH = alir ? .85 : 0; c.karartH = !basladi || sr || isler ? 0 : .34; });
    const lo = elden(o), m = lo.length; lo.forEach((k, i) => { const c = K[k], yuva = g.el[o].indexOf(k), p = canli.i === yuva && canli.y > .01 ? yOcanli(i, m, canli) : yO(i, m); c.elde = true; c.sira = 60 + i + (canli.i === yuva && canli.y > .3 ? 500 : 0); c.isikH = 0; c.karartH = 0; c.hiz = 11; if (ani) masa.koy(c, p); else Object.assign(c.h, p); });
  }
  const sade = c => { c.elde = false; c.isikH = 0; c.karartH = 0; c.titre = 0; c.hiz = 13; };
  /** Kapalı kart, iddia edilen kartın sayısını örtmeden yanına konur; [dx, dz, dönüş] atanın bakışından */
  const yanina = (u, kim) => { const f = kim === ben ? 1 : -1; return [(clamp(u.x - MERKEZ.x, -.4, .3) + .4) * f, (clamp(u.z - MERKEZ.z, -.3, .3) + .1) * f, .13]; };
  /** Animasyonsuz: görünümü kural durumundan kur (yeniden açılış, boyut değişimi, tutarlılık) */
  function kurGor() {
    g = { d: s.d, yer: s.yer.map((k, i) => ({ k, kim: null, p: i < 3 && s.kapali ? null : i === 3 && s.kapali ? null : [K[k].j[0] * .5, K[k].j[1] * .4, K[k].j[2] * .8] })), el: { A: [...s.el.A], B: [...s.el.B] }, top: { A: [...s.top.A], B: [...s.top.B] }, pk: new Map(), stok: 4 + (s.tur + 1) * 8, R: s.R };
    for (const r of ['A', 'B']) s.pis[r].forEach((p, i) => g.pk.set(p.kart, i)); if (s.bek) { const y = g.yer.length - 1, u = yYer(y, g.yer[y].k, g.yer[y].kim ?? ben, g.yer[y].p); g.yer.push({ k: s.bek.kart, kim: s.bek.kim, p: yanina(u, s.bek.kim), f: 1 }); } // iddia kartı kapalı durur
    yerlestir(true); hudTaze();
  }
  function yerlestir(ani) {
    if (!g || !Y.W) return; const f = (c, p, sira, zemin = 0) => { if (c.tw && !ani) { Object.assign(c.h, p); return; } sade(c); c.sira = sira; c.zemin = zemin; ani ? masa.koy(c, p) : Object.assign(c.h, p); };
    for (let i = g.stok; i < 52; i++) { const c = K[g.d[i]]; f(c, yDeste(i), 10 + 51 - i); c.golge = i === 51 ? 1 : 0; }
    g.yer.forEach((y, i) => { const c = K[y.k]; f(c, yYer(i, y.k, y.kim ?? ben, y.p, y.f ? PI : 0), 100 + i, i * .012); c.golge = 1; });
    for (const r of ['A', 'B']) g.top[r].forEach((k, i) => { const c = K[k]; f(c, yTop(r, i, k, g.pk.get(k)), (r === ben ? 200 : 300) + i, i * .012); c.golge = i ? .25 : 1; }); yelpaze(ani);
  }
  function hudTaze() {
    const l = p => { hud.puan(ben, toplam[ben] + p[ben], p[ben]); hud.puan(o, toplam[o] + p[o], p[o]); }; l(g.puan || { A: M.anlik(s, 'A', ben), B: M.anlik(s, 'B', ben) }); hud.sayac({ ben: g.top[ben].length, o: g.top[o].length, deste: 52 - g.stok, yer: g.yer.length }); hud.bilgi(hedef > 1 ? `Hedef ${hedef} · ${s.no + 1}. el` : s.no ? 'Uzatma eli' : 'Tek el');
    if (yardim) { const x = g.hf || defter(); hud.hafiza(x.c, x.e, x.u); }
  }
  /** Bu oyuncunun gördüğü kartların sayımı; sunum kuralın gerisindeyken geleceği sızdırmasın diye her olaya fotoğrafı eklenir */
  function defter() { const e = new Array(13).fill(0), c = new Array(13).fill(0), eld = new Set(M.eldeki(s, ben)), u = M.ust(s); for (const k of M.bilinen(s, ben)) (eld.has(k) ? e : c)[sayi(k)]++; return { c, e, u: u != null ? sayi(u) : -1 }; }

  // ---------- kayıt → kural → sunum ----------
  const suz = (ev, m) => { const p = { A: M.anlik(s, 'A', ben), B: M.anlik(s, 'B', ben) }, hf = defter(); for (const e of ev) { M.huyYaz(huy, e); e.p = m?.p; e.puan = p; if (e === ev[ev.length - 1]) e.hf = hf; /* yeni dağıtılan kartlar masaya inmeden şeritte görünmesin */ if (e.tur === 'bitti') { e.d = M.dokum(s); e.once = { ...toplam }; toplam = { A: toplam.A + e.d.A.top, B: toplam.B + e.d.B.top }; eller.push({ A: e.d.A.top, B: e.d.B.top }); e.sonra = { ...toplam }; e.kazanan = M.macSonu(eller, toplam, hedef); e.no = s.no; } q.push(e); } };
  function ilerle() {
    if (!s || olu) return; for (let guv = 0; guv < 400; guv++) {
      if (s.bitti) { const no = ctx.shared.get('no', 0); if (no <= s.no || M.macSonu(eller, toplam, hedef) || (kahve && !kuralOku(s.no + 1))) break; s = M.yeniEl(ctx.seed, s.no + 1, ayar(s.no + 1)); q.push({ tur: 'yeni', d: s.d, R: s.R, el: { A: [...s.el.A], B: [...s.el.B] }, dag: s.dag, no: s.no, hf: defter() }); continue; }
      const m = oku(s.no, s.n); if (!m || !M.gecerli(s, s.sira, m)) break; suz(M.uygula(s, s.sira, m), m);
    } islet();
  }
  async function islet() { if (isler || !basladi || !q.length) return; isler = true; onAcik = false; hud.ipucu(null); hud.parmak(null); while (q.length && !olu) { masa.hiz = 1 + Math.min(2, Math.max(0, q.length - 2) * .5); const e = q.shift(); try { await SUN[e.tur](e); } catch (x) { console.error(x); hud.kok.classList.remove('bakis'); kurGor(); } if (e.puan) g.puan = e.puan; if (e.hf) g.hf = e.hf; if (!olu) hudTaze(); } if (olu) return; isler = false; masa.hiz = 1; dinlen(); }
  /** Kuyruk bitti: sıra kimdeyse ışık ona, saat başlar */
  function dinlen() {
    if (g.yer.length !== s.yer.length + (s.bek ? 1 : 0) || elden(ben).length !== M.eldeki(s, ben).length) kurGor(); canli = { i: -1, x: 0, y: 0 }; siraAt = ctx.time(); uyari = 0; const erken = on; on = null; yelpaze();
    if (erken && s.sira === ben && at_(erken.k, erken.guc, erken.vx, erken.vy, false)) return; // masa kıpırdarken fırlatılan kart
    if (s.bitti) { hud.sira(null); hud.kapali({ on: false, hak: 0, acik: false }); masa.isik(0, -.5, 1); return; }
    const bende = s.sira === ben; hud.sira(s.sira); masa.isik(0, bende ? .5 : -1.9, 1); hud.kapali({ on: kapaliMod, hak: s.hak[ben], acik: bende && s.faz === 'oyna' && s.yer.length > 0 });
    if (s.faz === 'karar') { if (bende) { const u = s.bek.ust, gor = [...M.bilinen(s, ben)].filter(k => sayi(k) === sayi(u)).length; hud.karar({ kart: u, bas: `${ctx.partner.name}: “${M.AD[sayi(u)]} bende!”`, alt: (s.bek.tek ? `Tek kart: pişti iddiası, ${(sayi(u) === VALE ? 20 : 10) * s.R.kat} puan` : `Yerdeki ${kartS(s.yer.length)} için`) + (yardim ? `. Dördünün ${gor}’${['', 'i', 'si', 'ü', 'ü'][gor]} göründü` : ''), ilk: (ipucular.karar || 0) < 2 && (s.bek.tek ? 'Yakalarsan +5 sana, yanılırsan pişti iki kat.' : 'Yakalarsan +5 sana, yanılırsan +10 ona.'), sn: KSURE }); if ((ipucular.karar || 0) < 2) { ipucular.karar = (ipucular.karar || 0) + 1; local.set('pistiIpucu', ipucular); } ses('yelpaze', { vol: .5 }); haptic([12, 60, 12]); } else hud.ipucu([`${ctx.partner.name} yüzünü okumaya çalışıyor…`]); }
    else if (bende) { haptic(8); ipucuSec(); if (kapaliMod && !s.yer.length) kapaliMod = false; } else ipucuBekle();
    clearTimeout(otoTm); if (oto) otoTm = setTimeout(otoHamle, 260 + Math.random() * 240);
  }
  const bilgiVer = (k, t, ms) => { if (ipucular[k] >= 2) return false; ipucular[k] = (ipucular[k] || 0) + 1; local.set('pistiIpucu', ipucular); hud.ipucu(t, ms); return true; };
  function ipucuSec() {
    const u = M.ust(s), el = M.eldeki(s, ben), es = el.find(k => u != null && sayi(k) === sayi(u)), vale = s.R.alan.length && el.some(k => sayi(k) === VALE), b = t => h('b', t); let v = false;
    if (es != null && s.yer.length === 1) v = bilgiVer('pisti', ['Yerde tek kart var. Eşini at, ', b('PİŞTİ'), ' olsun!']); else if (es != null) v = bilgiVer('es', ['Yerdekinin eşi sende. ', b('Yukarı fırlat'), ', hepsini al!']); else if (vale && s.yer.length > 3) v = bilgiVer('vale', [b('Vale'), ' eş aramaz, yerdeki her şeyi toplar.']); else if (hileli && s.yer.length > 2 && s.hak[ben]) v = bilgiVer('hile', ['Eşi yok mu? ', b('Kapalı at'), ', “Eşi bende” de. Belki inanır.']); else if (u == null) v = bilgiVer('bos', ['Yer boş. Çıkmış bir sayıyı at ki ', b('pişti'), ' yemeyesin.']); else v = bilgiVer('at', ['Eşi yok. Bir kart seç, ', b('masaya fırlat.')]);
    if (v && (ipucular.parmak || 0) < 2 && el.length) { ipucular.parmak = (ipucular.parmak || 0) + 1; local.set('pistiIpucu', ipucular); const k = es ?? el[el.length - 1], p = masa.ekran(K[k].h.x, K[k].h.y, K[k].h.z); hud.parmak({ x: p.x, y: p.y }); }
  }
  function ipucuBekle() { if (s.no === 0 && s.n > 2 && s.n < 9) bilgiVer('cay', [`Sıra ${ctx.ek('de')}. Çayına dokun, bardak tokuşturun.`], 4200); }

  // ---------- sunum ----------
  const orta = r => { const t = Y.top[r]; return masa.ekran(t.x, .3, t.z); }, merkezE = () => masa.ekran(MERKEZ.x, .1, MERKEZ.z);
  function levhaYaz(r, t, d = 0) { const p = orta(r); setTimeout(() => !olu && fx.text(clamp(p.x, 40, Y.W - 40), p.y - 18, t, { color: r === 'A' ? '#8fe6fb' : '#ffa9d2', size: 32, rise: 34, life: 1.3 }), d); }
  /** Yakalama puanı bakan kişiye göre: partnerin aldığı kapalı kartların değeri söylenmez */
  const gorunen = (e, r) => { const l = r === ben || !e.kapali ? e.alinan : e.alinan.slice(e.kapali); let t = 0; for (const k of l) t += g.R.dg[k]; return t + (e.bonus || 0); };
  /** Yerdeki kartları r'nin destesine taşı */
  async function toplaS(r, e, pk, puan) {
    const l = g.yer.map(y => y.k), gor = r === ben && e.kapali > 0 && masa.hiz < 1.4; l.forEach((k, i) => { K[k].titre = 0; masa.git(K[k], poz(MERKEZ.x + K[k].j[0] * .06, .03 + i * .014, MERKEZ.z, { yaw: K[k].j[2] * .1 + (pk === k ? PI / 2 : 0), rul: Math.abs(K[k].p.rul) > 1 ? PI : 0 }), { dur: .16 }); }); ses('kay2', { vol: .5 }); await masa.bekle(.17);
    if (gor) { const n = e.kapali; hud.kok.classList.add('bakis'); hud.ipucu(['Kapalı ', h('b', n + ' kart'), 'ı yalnız sen gördün. Aklında tut.'], 2600); ses('yelpaze', { vol: .7 }); await Promise.all(l.slice(0, n).map((k, i) => { K[k].sira = 860 + i; const c = masa.nokta(Y.W / 2 + (i - (n - 1) / 2) * Y.w * 1.02, Y.H * .42, masa.uzak(Y.w * .98)); return masa.git(K[k], poz(c.x, c.y, c.z, { eg: masa.EGIM, yaw: (i - 1) * -.05 }), { dur: .34, delay: i * .05, ez: ease.outBack }); })); await masa.bekle(1.15); hud.kok.classList.remove('bakis'); }
    else if (e.kapali && r === o && s.no === 0) hud.ipucu([`${ctx.partner.name} kapalı kartlara göz attı`], 1800);
    if (puan) { levhaYaz(r, puan > 0 ? '+' + puan : '−' + -puan, 420); setTimeout(() => !olu && ses(puan > 3 ? 'jeton2' : 'jeton', { vol: .8 }), 420); } ses('topla'); const bas = g.top[r].length; if (pk != null) g.pk.set(pk, g.pisN ? g.pisN[r]++ : [...g.pk.keys()].filter(k => g.top[r].includes(k)).length); g.top[r].push(...l); if (bas < 27 && g.top[r].length > 26) setTimeout(() => { if (olu) return; const p = orta(r); ses('jeton2', { vol: .7, pitch: .8 }); fx.text(clamp(p.x, 78, Y.W - 78), p.y - 52, 'Kart çoğunluğu!', { color: '#ffd27a', size: 19, rise: 26, life: 1.6 }); }, 900); g.yer = []; hud.sayac({ ben: g.top[ben].length, o: g.top[o].length, deste: 52 - g.stok, yer: 0 });
    const uc = l.map((k, i) => { const c = K[k], p = yTop(r, bas + i, k, g.pk.get(k)); c.sira = 900 + i; return masa.git(c, p, { dur: .4, delay: i * Math.min(.028, .3 / l.length), yay: 1.1, egil: .12 }).then(() => { sade(c); c.sira = (r === ben ? 200 : 300) + bas + i; c.zemin = (bas + i) * .012; c.golge = bas + i ? .25 : 1; }); }); await Promise.all(uc);
  }
  const SUN = {
    async yeni(e) {
      sayim?.kapat(); sayim = null; kapaliMod = false; sec = { k: null }; hud.karar(null); seriP = { A: 0, B: 0 }; sonPisti = null; g = { d: e.d, yer: [], el: { A: [null, null, null, null], B: [null, null, null, null] }, top: { A: [], B: [] }, pk: new Map(), stok: 0, puan: { A: 0, B: 0 }, hf: BOSD(), R: e.R }; hudTaze(); hud.kural(null); hud.kok.classList.add('bakis'); hud.kapali({ on: false, hak: M.HAK, acik: false }); hud.sayac({ ben: 0, o: 0, deste: 52, yer: 0 }); masa.isik(0, -.9, 1.05);
      // deste toplanır, iki yarım karılır
      const n = 52; for (let i = 0; i < n; i++) { const c = K[e.d[i]]; sade(c); c.golge = i === 51 ? 1 : 0; c.sira = 10 + 51 - i; const y = .02 + (51 - i) * .011; masa.git(c, poz(MERKEZ.x, y, MERKEZ.z, { rul: PI, yaw: PI * 2 * 0 }), { dur: .42, delay: (i % 13) * .012, yay: .8 }); } ses('topla', { vol: .7 }); await masa.bekle(.62); ses('karistir', { vol: .85, pitch: 1.35 });
      for (let t = 0; t < 2; t++) { for (let i = 0; i < n; i++) { const c = K[e.d[i]], y = i % 2 ? 1 : -1; masa.git(c, poz(MERKEZ.x + y * .62, .02 + (51 - i) * .011, MERKEZ.z, { rul: PI, yaw: y * .16 }), { dur: .2 }); } await masa.bekle(.24); for (let i = 0; i < n; i++) { const c = K[e.d[i]]; masa.git(c, poz(MERKEZ.x, .02 + (51 - i) * .011, MERKEZ.z, { rul: PI }), { dur: .13, delay: (51 - i) * .0075, yay: .35, egil: .3 }); } await masa.bekle(.6); }
      if (e.R.kural) { const k = M.KURAL[e.R.kural]; at.duyur(k.ad.toLocaleUpperCase('tr-TR'), { alt: k.d, ton: 'altin', sure: 1900 }); await masa.bekle(1.5); hud.kural(e.R.kural); }
      g.stok = 0; for (let i = 0; i < n; i++) masa.git(K[e.d[i]], yDeste(i), { dur: .34, yay: .3 }); ses('kay2', { vol: .6 }); await masa.bekle(.36); hud.kok.classList.remove('bakis');
      for (let i = 0; i < 4; i++) { const k = e.d[i], c = K[k]; c.golge = 1; g.yer.push({ k, kim: null, p: null }); g.stok++; ses(i < 3 ? 'kay1' : 'cevir', { vol: .7 }); masa.git(c, yYer(i, k), { dur: .3, yay: .9, sira: 100 + i, egil: .2 }).then(() => { c.zemin = i * .012; }); await masa.bekle(i < 3 ? .09 : .2); } hudTaze(); await SUN.dagit(e);
      if (e.no === 0) at.an('basla', { kim: ben });
    },
    async dagit(e) {
      const bas = M.karsi(e.dag); const say = { A: 0, B: 0 }; for (let j = 0; j < 8; j++) { const r = j % 2 ? e.dag : bas, i = say[r]++, k = e.el[r][i], c = K[k]; g.el[r][i] = k; g.stok++; ses('kay' + (1 + j % 3), { vol: .55, pitch: 1.1, pan: r === ben ? .1 : -.1 }); const p = r === ben ? yBen(i, 4) : yO(i, 4); c.elde = false; c.golge = 1; masa.git(c, p, { dur: .32, yay: .7, sira: (r === ben ? 700 : 60) + i, egil: .2 }).then(() => { c.elde = true; }); hud.sayac({ ben: g.top[ben].length, o: g.top[o].length, deste: 52 - g.stok, yer: g.yer.length }); await masa.bekle(.075); }
      await masa.bekle(.3); if (e.no === 5) { const a = g.top[ben].length, b = g.top[o].length; ses('gerilim', { vol: .35, pitch: 1.5 }); masa.isik(MERKEZ.x, MERKEZ.z, 1.12); hud.ipucu([h('b', 'Son kartlar!'), a < 27 && b < 27 ? ` Kart yarışı: sen ${a}, ${ctx.partner.name} ${b}.` : ' Yerde kalan, son toplayanın.'], 2600); await masa.bekle(.5); }
    },
    async at(e) {
      const c = K[e.kart], r = e.kim, p = e.p || [0, 0, 0, .3], guc = clamp(p[3] ?? .3), i = g.yer.length, pis = e.pisti > 0; g.el[r][e.yuva] = null; if (sec.k === e.kart) sec.k = null; sade(c); c.golge = 1; c.tut = false; canli.i = r === o ? -1 : canli.i; yelpaze(); hud.sira(null); hud.parmak(null);
      const son = yYer(i, e.kart, r, pis ? [0, 0, PI / 2 + .06] : p); ses(guc > .5 ? 'kay2' : 'kay1', { vol: .8 });
      if (pis) { // yukarı kalkar, durur, çarpar
        const tepe = poz(MERKEZ.x, 4.6, MERKEZ.z + 1.1, { eg: .3, yaw: son.yaw - PI / 2, s: 1.12 }); masa.yaklas(1); masa.isik(MERKEZ.x, MERKEZ.z, 1.18); audio.sfx('whoosh', { vol: .7, pitch: 1.2 }); await masa.git(c, tepe, { dur: .36, ez: ease.outCubic, sira: 950, don: r === ben ? 1 : -1 }); await masa.bekle(.1); await masa.git(c, son, { dur: .13, ez: ease.inCubic }); carp(r, e);
      } else { await masa.git(c, son, { dur: .42 - guc * .2, yay: .7 + guc * .5, ez: guc > .5 ? ease.inCubic : ease.inOut, don: guc > .62 ? (p[2] < 0 ? -1 : 1) : 0, sira: 900, egil: .25 }); vurdu(guc, son, e.al); }
      c.sira = 100 + i; c.zemin = i * .012; g.yer.push({ k: e.kart, kim: r, p }); hud.sayac({ ben: g.top[ben].length, o: g.top[o].length, deste: 52 - g.stok, yer: g.yer.length }); onAcik = r === o;
      if (!e.al) { anlarAt(e); await masa.bekle(.12); return; }
      const v = sayi(e.kart) === VALE || sayi(e.kart) !== sayi(e.ust), n = e.alinan.length, puan = gorunen(e, r) + e.pisti; await masa.bekle(pis ? 1.05 : .3);
      if (v && !pis) { ses('vale', { vol: .9 }); masa.dalga(MERKEZ.x, MERKEZ.z, .9, RENK[r]); c.parla = 1; haptic([12, 30, 24]); if (n > 7) at.duyur(sayi(e.kart) === VALE ? 'VALE!' : 'KIZ KAPTI!', { kim: r, alt: `${n} kart birden`, sure: 1100 }); await masa.bekle(n > 7 ? .6 : .32); } else if (!pis) { c.parla = 1; K[e.ust].parla = 1; masa.dalga(MERKEZ.x, MERKEZ.z, .5, RENK[r]); }
      masa.yaklas(0); seriP[M.karsi(r)] = 0; await toplaS(r, e, pis ? e.kart : null, puan); if (r === ben) haptic(14); anlarAl(e, n, v);
    },
    async iddia(e) {
      const c = K[e.kart], r = e.kim, p = yanina(K[e.ust].p, r), i = g.yer.length; g.el[r][e.yuva] = null; if (sec.k === e.kart) sec.k = null; kapaliMod = false; sade(c); c.golge = 1; yelpaze(); hud.sira(null); hud.parmak(null); ses('kay3'); await masa.git(c, yYer(i, e.kart, r, p, PI), { dur: .4, yay: 1.2, sira: 900, egil: .3 }); vurdu(.5, c.h, false); c.sira = 100 + i; c.zemin = i * .012; c.titre = .5; g.yer.push({ k: e.kart, kim: r, p, f: 1 });
      at.duyur('EŞİ BENDE!', { kim: r, alt: r === ben ? 'İnanacak mı?' : 'İnanıyor musun?', sure: 1000 }); await masa.bekle(.75);
    },
    async karar(e) {
      hud.karar(null); hud.ipucu(null); const c = K[e.kart], r = e.alan; if (e.inandi) { audio.sfx('ok', { vol: .7 }); c.titre = 0; if (e.eden === ben || e.kim === ben) hud.ipucu([e.kim === ben ? `${ctx.partner.name} inandı.` : 'İnandın. Kart kapalı gitti.'], 1600); await masa.bekle(.35); }
      else {
        const t = ses('gerilim', { vol: .9, pitch: 1.25 }); masa.yaklas(1); masa.isik(MERKEZ.x, MERKEZ.z, 1.15); hud.ipucu([h('b', '“Yalan!”'), ` dedi ${e.eden === ben ? ctx.me.name : ctx.partner.name}. Bakalım…`]); c.titre = 1.6; await masa.git(c, { ...c.h, y: 2.4, z: MERKEZ.z + .4, eg: .25, s: 1.25 }, { dur: .7, sira: 950 }); await masa.bekle(.75); try { t?.stop(); } catch {} ses('cevir'); c.titre = 0; await masa.git(c, { ...c.h, rul: 0 }, { dur: .22, yay: .3 }); hud.ipucu(null);
        onAcik = e.eden === ben; ses('damga'); masa.sar(.5, .4); haptic(e.dogru ? [20, 40, 40] : [50, 40, 60]); const m = merkezE(); if (e.dogru) { at.duyur('DOĞRUYMUŞ!', { ton: 'yesil', alt: e.pisti ? `Pişti iki katı: +${e.pisti}` : `Güvenmemenin bedeli +${e.ek}` }); fx.success(m.x, m.y, 1.2); masa.dalga(MERKEZ.x, MERKEZ.z, 1.2, '#7fe0a6'); } else { at.duyur('YALAN!', { ton: 'kirmizi', alt: `Yakalayan alır: +${e.ek}` }); fx.sparks(m.x, m.y, { color: '#ff8a6a', count: 34, speed: [120, 460] }); fx.flash('#ff5a5a', .4); masa.dalga(MERKEZ.x, MERKEZ.z, 1.3, '#ff7a6a'); } await masa.bekle(1.25); masa.yaklas(0);
      }
      const y = g.yer[g.yer.length - 1]; if (y) y.f = 0; const puan = e.pisti + e.ek + gorunen(r === ben || !e.inandi ? e : { ...e, alinan: e.alinan.slice(0, -1) }, r); // inanılan kart partnere kapalı kalır, değeri de if (e.inandi && e.pisti) { at.duyur('PİŞTİ!', { kim: r, alt: `+${e.pisti}, inanana sağlık` }); ses('pisti', { vol: .7 }); masa.dalga(MERKEZ.x, MERKEZ.z, 1, RENK[r]); }
      await toplaS(r, e, e.pisti ? e.kart : null, puan); if (e.inandi) at.an('yuttu', { kim: e.kim, onem: true }); else if (e.dogru) at.an('dogruydu', { kim: e.kim, onem: true }); else at.an('yakaladi', { kim: e.eden, onem: true });
    },
    async son(e) { await masa.bekle(.35); const n = e.alinan.length; hud.ipucu(e.bonus ? [h('b', 'Son lokma '), e.kim === ben ? 'senin: ' : `${ctx.ek('in')}: `, h('b', `+${e.bonus}`)] : [h('b', kartS(n)), e.kim === ben ? ' yerde kaldı, son toplayan sensin' : ` yerde kaldı, ${ctx.partner.name} topladı`], 1800); if (n) await toplaS(e.kim, e, null, gorunen(e, e.kim)); else levhaYaz(e.kim, '+' + e.bonus); await masa.bekle(e.bonus ? .8 : .3); },
    async bitti(e) { hud.kural(null); e.puan = { A: 0, B: 0 }; hud.puan(ben, e.sonra[ben], 0); hud.puan(o, e.sonra[o], 0); sayimAt = ctx.time(); await masa.bekle(.95); sayimAc(e); },
  };
  function sayimAc(e, hizli) {
    const f = e.d.A.top - e.d.B.top, al = f > 0 ? 'A' : f < 0 ? 'B' : null; hud.sira(null); hud.ipucu(null); sayimAt = ctx.time(); const n = e.no + 1, sc = kahve && !e.kazanan && M.secici(ctx.seed, n, eller, toplam), aday = sc && M.kuralAday(ctx.seed, n, Array.from({ length: n }, (_, i) => kuralOku(i)));
    sayim = hud.sayim({ d: e.d, kural: kuralOku(e.no), secim: sc ? { ben: sc === ben, aday, sec: id => { ctx.shared.set(ben + '.ku', { n, id }); ctx.shared.set(ben + '.d', n); } } : null, once: e.once, sonra: e.sonra, no: e.no, kazanan: e.kazanan, elAlan: al, hizli, son: e.kazanan ? BITIS[(ctx.seed + e.no) % BITIS.length] : '', ses: (i, v) => { if (i < 0) { audio.sfx(e.kazanan ? (e.kazanan === ben ? 'win' : 'lose') : al === ben ? 'collect' : 'pop', { vol: .7 }); return; } if (v) { ses(v > 4 ? 'jeton2' : 'jeton', { vol: .9, pitch: 1 + i * .04 }); haptic(8); } else audio.sfx('tick', { vol: .3 }); } });
    if (sc) { const x = ctx.shared.get(sc + '.ku'); if (x?.n === n) sayim.kuralGeldi(x.id); }
    if (e.kazanan) { bitis = true; if (e.kazanan === ben) setTimeout(() => !olu && fx.confetti(), 3800); if (yargic) ctx.after(6200, () => bitir(e.kazanan)); return; }
    const lider = toplam.A > toplam.B ? 'A' : 'B'; ctx.after(3900, () => { if (hedef > 1 && Math.max(toplam.A, toplam.B) >= hedef - 14 && toplam.A !== toplam.B) at.an('az', { kim: lider, onem: true }); else if (al) at.an('elaldi', { kim: al, onem: true }); });
    if (oto) otoTm = setTimeout(() => !olu && sayim?.otoSec(), 1500);
  }
  function bitir(w) { const p = pisSay(); ctx.finish({ winner: w, points: { ...toplam }, rounds: eller.length > 1 ? eller : undefined, stats: [{ label: 'Piştiler', value: `${p.A} – ${p.B}` }, { label: 'Oynanan el', value: eller.length }, ...(p.v ? [{ label: 'Vale piştisi', value: p.v }] : []), ...(hileli ? [{ label: 'Yakalanan yalan', value: `${p.yA} – ${p.yB}` }] : []), { label: 'En büyük yığın', value: p.en + ' kart' }] }); }
  function pisSay() { const x = { A: 0, B: 0, v: 0, yA: 0, yB: 0, en: 0 }; for (let i = 0; i <= s.no; i++) { const e = M.yeniEl(ctx.seed, i, ayar(i)); for (let m; !e.bitti && (m = oku(i, e.n)) && M.gecerli(e, e.sira, m);) for (const v of M.uygula(e, e.sira, m)) { if (v.alinan) x.en = Math.max(x.en, v.alinan.length); if (v.pisti) { x[v.alan || v.kim]++; if (sayi(v.kart) === VALE) x.v++; } if (v.tur === 'karar' && !v.dogru && !v.inandi) x['y' + v.eden]++; } } return x; }

  function vurdu(guc, p, sert) { const e = masa.ekran(p.x, 0, p.z); ses(guc > .55 ? 'vur' : 'koy' + (1 + Math.random() * 3 | 0), { vol: .6 + guc * .4 }); if (guc > .55) { masa.sar(.16 + guc * .16, .22); masa.dalga(p.x, p.z, .3 + guc * .35, '#ffe2ac'); fx.stardust(e.x, e.y, { count: 7 }); } haptic(guc > .55 ? 18 : 8); }
  /** Pişti çarpması */
  function carp(r, E) {
    const puan = E.pisti, e = merkezE(), v = sayi(E.kart) === VALE, c = RENK[r]; ses('pisti', { vol: 1, pitch: v ? .88 : 1 }); if (v) setTimeout(() => ses('vale', { vol: .8 }), 160); masa.vurus(.7); masa.sar(v ? .95 : .75, .55); masa.dalga(MERKEZ.x, MERKEZ.z, 1.7, '#ffc65a'); setTimeout(() => !olu && masa.dalga(MERKEZ.x, MERKEZ.z, 1.1, c), 170); fx.flash('#ffd27a', .7); fx.ring(e.x, e.y, { r: 190, color: '#ffd27a', width: 12 }); fx.ring(e.x, e.y, { r: 120, color: c, width: 8, delay: .08 }); fx.sparks(e.x, e.y, { count: v ? 60 : 38, speed: [160, 620], size: [9, 24], life: [.5, 1.1] }); fx.burst(e.x, e.y, { shape: 'petal', colors: [c, '#ffd27a', '#ff7a6a'], count: v ? 40 : 22, speed: [120, 420], size: [8, 17], life: [.9, 1.7], gravity: 260, spin: 5, flip: true }); if (v) fx.confetti(); haptic(v ? [40, 30, 60, 30, 120] : [30, 30, 80]);
    for (const l of [K[g.d[51]], ...K.filter(k => k.sira >= 200 && k.sira < 400)]) { l.titre = .8; setTimeout(() => { l.titre = 0; }, 420); } at.duyur(v ? 'VALE PİŞTİSİ!' : 'PİŞTİ!', { kim: r, alt: `{kim} +${puan}`, sure: v ? 1700 : 1350 }); K[E.kart].parla = K[E.ust].parla = 1;
    if (v && r === ben) setTimeout(() => { try { ctx.memory({ title: 'Vale piştisi!', text: `${ctx.me.name}, ${ctx.partner.name} ile oynarken masaya vale piştisi vurdu. Tam ${puan} puanlık an.`, image: masa.stage.snapshot(720), key: 'vale' }); } catch {} }, 240);
  }

  // ---------- atışma ----------
  function anlarAt(e) { if (g.yer.length === 1 && s.n > 1) at.an('yem', { kim: e.kim }); else if (g.yer.length > 8) at.an('birikti', { kim: e.kim }); }
  function anlarAl(e, n, v) {
    const r = e.kim, d = M.karsi(r); if (e.pisti) { const kars = sonPisti && sonPisti.r === d && s.n - sonPisti.n <= 3; seriP[r]++; at.an(sayi(e.kart) === VALE ? 'valepisti' : kars ? 'karsilik' : seriP[r] > 1 ? 'cifte' : 'pisti', { kim: r, onem: true }); sonPisti = { r, n: s.n }; return; }
    const acikta = e.alinan.slice(e.kapali); // kapalıdan çıkan güzel kart partnere belli edilmez
    if (v && n > 3) return at.an('vale', { kim: r, onem: n > 7 }); if (acikta.includes(M.K10) || acikta.includes(M.S2)) return at.an('guzel', { kim: r }); if (n > 7) return at.an('yigin', { kim: r, onem: true }); if (n === 2 || n === 3) at.an('ikram', { kim: d });
  }

  // ---------- oyuncunun eli ----------
  let sec = { k: null }, tut = null, canli = { i: -1, x: 0, y: 0 };
  const benSira = () => basladi && !dur && ctx.running && !isler && !q.length && s && !s.bitti && s.sira === ben && s.faz === 'oyna';
  function vur(x, y) { const l = elden(ben); let en = null, md = 1e9; for (let i = l.length; i--;) { const c = K[l[i]], p = masa.ekran(c.p.x, c.p.y, c.p.z), a = c.p.yaw, dx = x - p.x, dy = y - p.y, ux = dx * Math.cos(a) - dy * Math.sin(a), uy = dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(ux) <= Y.w * .53 && uy > -Y.hh * .56 && uy < Y.hh * .62) return l[i]; const d = Math.hypot(ux, uy); if (d < md) { md = d; en = l[i]; } } return y > Y.ust - 14 && md < Y.w * .85 ? en : null; }
  function konum(e) { const r = ctx.root.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function bas(e) {
    if (tut || !basladi || dur || !g) return; const p = konum(e), k = vur(p.x, p.y); if (k == null) { if (sec.k != null && benSira() && Math.hypot(p.x - merkezE().x, p.y - merkezE().y) < Y.w * 1.6) return at_(sec.k, .35, 0, 0); if (cayMi(p)) cay(); sec.k = null; yelpaze(); return; }
    const c = K[k], q0 = masa.ekran(c.p.x, c.p.y, c.p.z); tut = { k, id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, ox: q0.x - p.x, oy: q0.y - p.y, vx: 0, vy: 0, t: e.timeStamp, kopt: false }; c.tut = true; c.tw?.bit?.(); c.hiz = 26; c.sira = 800; try { masa.stage.canvas.setPointerCapture(e.pointerId); } catch {} ses('kay1', { vol: .35, pitch: 1.2 }); haptic(6); hud.parmak(null); hud.ipucu(null); surukle();
  }
  function surukle() {
    if (!tut) return; const c = K[tut.k], yk = clamp((Y.ust - (tut.y + tut.oy)) / (Y.H * .3), 0, 1), son = Math.abs(tut.vx) + Math.abs(tut.vy) < .02, n = masa.nokta(tut.x + tut.ox, tut.y + tut.oy - 10, masa.uzak(Y.w * 1.1)); Object.assign(c.h, poz(n.x, n.y, n.z, { eg: masa.EGIM * (1 - yk * .35), yaw: son ? 0 : clamp(-tut.vx * .22, -.4, .4), rul: kapaliMod && yk > .15 ? PI : 0, bz: clamp(-tut.vy * .12, -.22, .22), bx: .1 }));
    const yu = g.el[ben].indexOf(tut.k); ctx.state('el', { i: yu, y: +clamp((Y.cy - tut.y - tut.oy) / (Y.cy - merkezE().y), 0, 1).toFixed(2) || .06, x: +clamp((tut.x - Y.W / 2) / (Y.W / 2), -1, 1).toFixed(2) });
    const ust = tut.y < Y.ust - 24; if (ust !== tut.ust) { tut.ust = ust; if (ust) haptic(7); }
  }
  function tasi(e) { if (!tut || e.pointerId !== tut.id) return; const p = konum(e), t = e.timeStamp, dt = Math.max(1, t - tut.t), k = 1 - Math.exp(-dt / 40); tut.vx += ((p.x - tut.x) / dt - tut.vx) * k; tut.vy += ((p.y - tut.y) / dt - tut.vy) * k; tut.x = p.x; tut.y = p.y; tut.t = t; if (Math.hypot(p.x - tut.x0, p.y - tut.y0) > 9) tut.kopt = true; surukle(); }
  function birak(e) {
    if (!tut || (e && e.pointerId !== tut.id)) return; const t = tut, c = K[t.k]; tut = null; c.tut = false; c.hiz = 13; ctx.state('el', { i: -1, x: 0, y: 0 }); if (e && e.timeStamp - t.t > 90) t.vx = t.vy = 0; const hizi = Math.hypot(t.vx, t.vy);
    if (!e || e.type === 'pointercancel') { yelpaze(); return; }
    if (!t.kopt) { if (sec.k === t.k) { if (benSira()) return at_(t.k, .4, 0, 0); } else { sec.k = t.k; haptic(8); } yelpaze(); if (!benSira() && sec.k == null) siraYok(); return; }
    // masa toparlanırken atılan kart kaybolmaz: hareket biter bitmez kendiliğinden gider
    const at = t.vy < -.35 || t.y < Y.ust - 24; if (at && isler && onAcik && !kapaliMod && s.sira === ben && s.faz === 'oyna' && !s.bitti && s.el[ben].includes(t.k)) { on = { k: t.k, guc: clamp(hizi / 2.4, .12, 1), vx: t.vx, vy: t.vy }; sec.k = t.k; haptic(8); yelpaze(); return; }
    if (at) { if (benSira()) return at_(t.k, clamp(hizi / 2.4, .12, 1), t.vx, t.vy); siraYok(); } yelpaze();
  }
  const siraYok = () => { if (!s || s.bitti || isler) return; audio.sfx('bad', { vol: .35 }); hud.ipucu([s.faz === 'karar' ? 'Önce karar verilsin' : `Sıra ${ctx.ek('de')}, biraz sabır`], 1300); };
  /** Kartı at: hemen kendi ekranında uçar, kayda yazılır */
  function at_(k, guc, vx, vy, f = kapaliMod) { if (!benSira() || !s.el[ben].includes(k)) { yelpaze(); return false; } const rr = () => Math.random() - .5, kapali = f && s.blof && s.hak[ben] > 0 && s.yer.length > 0; sec.k = null; hud.ipucu(null); ctx.shared.set(`h/${s.no}/${s.n}`, { k, f: kapali ? 1 : 0, p: [clamp(vx * .09 + rr() * .24, -.32, .32), clamp(rr() * .26, -.2, .2), clamp(vx * .16 + rr() * .5, -.6, .6), guc].map(v => +v.toFixed(2)) }); ilerle(); return true; }
  function onKapali() { if (!benSira() || !s.yer.length || !s.hak[ben]) return; kapaliMod = !kapaliMod; ses('cevir', { vol: .7 }); haptic(12); hud.kapali({ on: kapaliMod, hak: s.hak[ben], acik: true }); hud.ipucu(kapaliMod ? [h('b', 'Kapalı atıyorsun.'), ' Kart ne olursa olsun “Eşi bende” diyeceksin.'] : null, 3200); }
  function onKarar(y) { if (!basladi || dur || isler || s.faz !== 'karar' || s.sira !== ben) return; ctx.state('kr', { y: -1 }); audio.sfx(y ? 'thud' : 'pop'); haptic(y ? 26 : 12); hud.karar(null); ctx.shared.set(`h/${s.no}/${s.n}`, { y }); ilerle(); }
  // çay: beklerken bardağına dokun, iki telefonda da şıngırdar
  const CAY = { ben: { x: -1.66, z: .95 }, o: { x: 1.74, z: -2.05 } }, cayMi = p => { const c = masa.ekran(CAY.ben.x, .3, CAY.ben.z); return Math.hypot(p.x - c.x, p.y - c.y) < 44; };
  function cayCal(kim) { const c = kim === ben ? CAY.ben : CAY.o, p = masa.ekran(c.x, .6, c.z); ses('cay', { vol: .9, pan: kim === ben ? -.4 : .4 }); fx.burst(clamp(p.x, 14, Y.W - 14), p.y - 8, { count: 9, colors: ['#6b5a48', '#7a6248'], speed: [8, 40], size: [7, 16], life: [.9, 1.8], gravity: -46, drag: 1.2, spread: 22, sway: 14, angle: -PI / 2, arc: 1.2 }); at.an('cay', { kim }); }
  function cay() { const t = performance.now() / 1000; if (t - sonCay < 2.5) return; sonCay = t; cayCal(ben); haptic(10); ctx.send('cay', 1); }

  // ---------- otomatik oyuncu (test) ----------
  let hf = yeniHafiza('zor'); hf.huy = huy; function otoHamle() { if (olu || !oto || isler || q.length || !s || s.bitti || s.sira !== ben) return; if (dur || !ctx.running) { otoTm = setTimeout(otoHamle, 400); return; } if (s.faz === 'karar') return onKarar(kararVer(s, ben, hf)); const m = dusun(s, ben, hf); at_(m.k, .2 + Math.random() * .8, Math.random() - .5, -1, !!m.f); }

  // ---------- saat ----------
  function saniye() {
    if (!s || !basladi || dur || olu) return; const no = ctx.shared.get('no', 0);
    if (yargic && s.bitti && !bitis && !isler && no === s.no && sayim && (Math.min(ctx.shared.get('A.d', 0), ctx.shared.get('B.d', 0)) > s.no || ctx.time() - sayimAt > (kahve ? 27 : 18))) { const n = s.no + 1; if (kahve) { const x = ctx.shared.get(M.secici(ctx.seed, n, eller, toplam) + '.ku'), l = M.kuralAday(ctx.seed, n, Array.from({ length: n }, (_, i) => kuralOku(i))); ctx.shared.set('ku/' + n, x?.n === n && l.includes(x.id) ? x.id : l[0]); } ctx.shared.set('no', n); ilerle(); return; }
    if (isler || s.bitti) return; const L = s.faz === 'karar' ? KSURE : SURE, k = L - (ctx.time() - siraAt); hud.sure(s.sira, clamp(k / L)); if (s.sira === ben) { if (k < 6 && Math.ceil(k) !== tikSn && k > 0) { tikSn = Math.ceil(k); audio.sfx('tick', { vol: .5, pitch: 1.1 + (6 - k) * .05 }); haptic(6); if (!uyari) { uyari = 1; if (s.faz === 'oyna') hud.ipucu(['Bir kart at, yoksa masa senin yerine atar'], 4000); } } if (k <= (tut ? -8 : -.4)) { /* kart elindeyken acele ettirme */ if (s.faz === 'karar') onKarar(0); else { birak(); const m = dusun({ ...s, blof: false }, ben, yeniHafiza('kolay')); at_(m.k, .25, 0, 0, false); } } } else if (k < 11 && beklemeAn !== s.n + s.no * 100 && s.faz === 'oyna') { beklemeAn = s.n + s.no * 100; at.an('bekle', { kim: s.sira }); }
  }

  ctx.onState('el', e => { if (!e || !g) return; canli = { i: e.i, x: clamp(+e.x || 0, -1, 1), y: clamp(+e.y || 0) }; if (basladi && !isler) yelpaze(); });
  ctx.onState('kr', e => { if (!s || s.faz !== 'karar' || s.sira === ben || isler) return; hud.ipucu(e?.y === 1 ? [`${ctx.ek('in')} parmağı `, h('b', '“Yalan!”'), ' düğmesinde…'] : e?.y === 0 ? [`${ctx.ek('in')} parmağı `, h('b', '“İnandım”'), ' düğmesinde…'] : [`${ctx.partner.name} kararsız…`]); });
  ctx.on('cay', () => cayCal(o));
  ctx.shared.on('*', (k) => { if (!basladi) return; if (k === 'no' || k.startsWith('h/')) ilerle(); else if (k.endsWith('.ku') && s.bitti && sayim) { const x = ctx.shared.get(k); if (x?.n === s.no + 1) { sayim.kuralGeldi?.(x.id); ctx.after(2600, () => sayim && at.an('kural', { kim: k[0], onem: true })); /* önce seçilen kural okunsun */ } } });
  const cv = masa.stage.canvas; ctx.listen(cv, 'pointerdown', bas); ctx.listen(cv, 'pointermove', tasi); ctx.listen(cv, 'pointerup', birak); ctx.listen(cv, 'pointercancel', birak);
  let yavas = 1, sonT = performance.now(); ctx.loop(() => { const t = performance.now(), dt = Math.min(.4, (t - sonT) / 1000); sonT = t; if (tut) { if (t - tut.t > 60) { tut.vx *= .8; tut.vy *= .8; } surukle(); } masa.kare(dt * yavas); }, { always: true });
  masa.stage.onResize(() => { olc(); if (g) yerlestir(!isler); }); ctx.every(200, saniye);

  // ilk görünüş: kapalı deste ortada
  s = M.yeniEl(ctx.seed, 0, ayar(0)); g = { d: s.d, R: s.R, yer: [], el: { A: [], B: [] }, top: { A: [], B: [] }, pk: new Map(), stok: 0, puan: { A: 0, B: 0 }, hf: BOSD() };

  const view = {
    async preload() { await Promise.all([masa.preload(), ...SESLER.map(a => audio.loadBuffer(V + a + '.ogg').then(b => { buf[a] = b; }).catch(e => console.warn(e)))]); olc(); yerlestir(true); hudTaze(); },
    start({ resumed } = {}) {
      audio.music(V + 'muzik.ogg', { vol: .42, loopStart: 0, loopEnd: 128 * 60 / 86 }); olc();
      if (resumed) { const no = ctx.shared.get('no', 0), k = M.kur(ctx.seed, no, oku, ayar); s = k.s; eller = k.eller; toplam = k.toplam; Object.assign(huy.A, k.huy.A); Object.assign(huy.B, k.huy.B); if (s.bitti) { const d = M.dokum(s), sonra = { ...toplam }, once = { A: sonra.A - d.A.top, B: sonra.B - d.B.top }; kurGor(); g.puan = { A: 0, B: 0 }; hudTaze(); basladi = true; sayimAc({ d, once, sonra, no: s.no, kazanan: M.macSonu(eller, toplam, hedef) }, true); } else { if (s.n) { kurGor(); hud.kural(s.kural); basladi = true; dinlen(); } else basla(); } ilerle(); return; }
      if (yargic) ctx.shared.set('no', 0); basla(); ilerle();
    },
    pause() { dur = true; birak(); }, resume() { dur = false; siraAt = ctx.time() - Math.min(8, ctx.time() - siraAt); if (oto) otoTm = setTimeout(otoHamle, 500); },
    destroy() { olu = true; clearTimeout(otoTm); q.length = 0; hud.destroy(); masa.dispose(); },
    /** Pes edilirse kabuk buradan okur */ skor: () => ({ A: toplam.A + (s.bitti ? 0 : M.anlik(s, 'A', 'A')), B: toplam.B + (s.bitti ? 0 : M.anlik(s, 'B', 'B')) }),
    /** Bot için: sunum bu hamleye yetişti mi? */ hazir: (no, n) => basladi && !isler && !q.length && s.no === no && s.n === n && !dur,
    test: { autoplay(v) { oto = v; clearTimeout(otoTm); if (v) { if (sayim && !bitis) sayim.otoSec(); else otoHamle(); } }, durum: () => ({ no: s.no, n: s.n, sira: s.sira, faz: s.faz, isler, q: q.length, toplam, eller, yer: s.yer.length, el: M.eldeki(s, ben).length }), konumlar: () => ({ kartlar: elden(ben).map(k => ({ k, ...masa.ekran(K[k].p.x, K[k].p.y, K[k].p.z) })), merkez: merkezE(), cay: masa.ekran(CAY.ben.x, .3, CAY.ben.z) }), get s() { return s; }, yavas(v) { yavas = v; }, ses: () => Object.keys(buf).length, /** GPU yükü */ olcum: () => { const i = masa.stage.renderer.info; return { cizim: i.render.calls, ucgen: i.render.triangles, ...i.memory, program: i.programs.length }; } },
  };
  function basla() { basladi = true; q.unshift({ tur: 'yeni', d: s.d, R: s.R, el: { A: [...s.el.A], B: [...s.el.B] }, dag: s.dag, no: s.no, hf: defter() }); islet(); }
  return view;
}
export default { create, createBot };
