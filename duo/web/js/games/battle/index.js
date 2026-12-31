// Amiral Battı: gizli filo, karşılıklı atış, özel silahlar, salvo. Belge: docs/oyunlar/battle.md
import { local } from '../../core/store.js';
import { mmss, clamp, rng } from '../../core/util.js';
import { createAtisma } from '../../shared/atisma.js';
import { ilkAd } from '../../shared/ad.js';
import { TIP, SILAH, ISABET, BATIK, TEMAS, TEMIZ_S, atilir, gecerli, arti, alan3, merkez3, kareler, kareAdi, uyar, rastgeleFilo, denetle, other } from './kural.js';
import { Cekirdek } from './cekirdek.js';
import { dusun } from './zeka.js';
import { botKur } from './bot.js';
import { sahneKur } from './sahne.js';
import { arayuzKur } from './arayuz.js';
import { sesler } from './ses.js';
import { SOZLER, SOZLER_HIZLI } from './sozler.js';

// Eşitlenmesi gerekmeyen yerel rastgelelik (rng arayüzüyle)
const batSoz = t => ['ucak', 'amiral'][t] || 'batti';
const RR = rng(Math.random() * 2 ** 32);
// Salvoda partner kilitledikten sonra kalan en çok süre (sn)
const KILIT = 16;

function create(ctx) {
  const C = new Cekirdek(ctx), { A, ben, o } = C, N = A.N, T = A.filo, { audio, haptic } = ctx, renk = { A: '#6fdcf5', B: '#ff8fc4' }, ad = R => ctx.players[R].name, oad = ctx.partner.name, kad = ilkAd(oad); // kad: üst rozet ve düğme gibi dar yerler
  const at = createAtisma(ctx, { sozler: SOZLER, y: 40 }); ctx.phrases(SOZLER_HIZLI);
  let S, U, basladi = false, bitti = false, tur = -1, evre = '', cal = false, silah = 'top', hedef = -1, salvoL = [], elle = null, sis = null, kalan = 0, kontrol = false, oto = null, susKalp = 0, sonT = performance.now(), gokT = 9, oHazir = false, sonYazi = -1, deniz, geriden = false, ilkS = true, dizKalan = 0, uyuyor = 0, sonSira = '', kilitV = '', oKal = 0, firt = false;
  const kuyruk = [], islenen = new Set(), gos = [new Uint8Array(N * N), new Uint8Array(N * N)], bat = [[], []], partner = { on: 0, u: 0, v: 0 };
  const yan = R => R === ben ? 0 : 1, pan = c => ((c % N) / (N - 1) - .5) * 1.1, cal_ = (n, p) => sesler.cal(n, p), d_ = () => C.d, bekle = ms => S.bekle(ms), gemiAd = i => TIP[T[i]].ad;
  const ip = (k, m, ms, d = 0) => { if (ctx.root.querySelector('.at-s.on') && d < 14) { const e = evre, b = kontrol; return void ctx.after(450, () => evre === e && kontrol === b && ip(k, m, ms, d + 1)); } const c = local.get('amiralIp', {}); if ((c[k] || 0) >= 2 || ip.g.has(k)) return; ip.g.add(k); c[k] = (c[k] || 0) + 1; local.set('amiralIp', c); U.ipucu(m, ms); }; ip.g = new Set();

  // ---------- ekran tazeleme ----------
  const enerjiGoster = () => { const d = d_(); if (!d) return; const harc = salvoL.reduce((s, h) => s + SILAH[h.w].en, 0); U.enerji(Math.max(0, C.enerji - harc), sis ? 'sis' : silah, kontrol, !tasinir().length); };
  const tasinir = () => { const f = C.filo, v = C.vur; return f.map((_, i) => i).filter(i => !kareler(TIP[T[i]].boy, f[i], N).some(c => v.has(c))); };
  function filoGoster() { const s = S.nerede === 'karsi' ? 0 : 1; if (!s) U.filo(0, `${ctx.ek('in')} filosu`, bat[0].map(b => b[0])); else { const f = C.filo, y = f.map((g, i) => kareler(TIP[T[i]].boy, g, N).filter(c => [ISABET, BATIK].includes(gos[1][c])).length / TIP[T[i]].boy); U.filo(1, 'Senin filon', bat[1].map(b => b[0]), y); } }
  const ayakIzi = (w, c) => c < 0 ? [] : w === 'bomba' ? arti(c, N) : w === 'radar' ? alan3(c, N) : w === 'torpido' ? Array.from({ length: N }, (_, y) => y * N + c % N) : [c];
  function boya() { // düşman denizi: nişan izi + salvo hedefleri
    const m = {}, h = {}; if (hedef >= 0 && kontrolVar()) { if (surukleme?.t === 'nis') for (let i = 0; i < N; i++) { m[(hedef / N | 0) * N + i] = .1; m[i * N + hedef % N] = .1; } for (const c of ayakIzi(silah, hedef)) m[c] = silah === 'top' || silah === 'sonar' ? 1 : .75; } for (const l of salvoL) for (const c of ayakIzi(l.w, l.c)) h[c] = 3; S.deniz.yaz(0, gos[0], m, h);
    const so = []; if (A.silah) for (const e of d_()?.olay || []) if (e.R !== ben && e.w === 'sis') so.length = 0; else if (e.R === ben && e.w === 'sonar' && e.r.d && gos[0][e.c] === TEMIZ_S) so.push([e.c, e.r.d]); S.sonar(so.slice(-4)); }
  function boyaBiz() { const h = {}, g = sis || (evre === 'dizilis' ? diz : null); if (g?.kr) for (const c of g.kr) h[c] = g.ok ? 1 : 2; else if (sis) for (const i of tasinir()) for (const c of kareler(TIP[T[i]].boy, C.filo[i], N)) h[c] = 3; S.deniz.yaz(1, gos[1], null, h); }
  const kontrolVar = () => evre === 'savas' && !bitti;
  function dugme() {
    if (evre !== 'savas') return; if (sis) return U.dugme(sis.degisti ? 'hazir' : 'sec', 'sis', sis.degisti ? 'Sise bürün' : 'Gemini sürükle', sis.degisti ? `${gemiAd(sis.i)} kayboluyor` : 'Yara almamış olanı');
    if (!kontrol) { const k = C.A.salvo && C.sh.get(`v/${C.tur}/${d_()?.volley}/${ben}`); return U.dugme('bekle', 'top', cal ? 'Ateş hattında' : k ? 'Kilitlendi' : `${kad} nişanda`, cal ? 'Gözler denizde' : k ? `${kad} hâlâ seçiyor` : hedef >= 0 ? `Sıradaki hedefin: ${kareAdi(hedef, N)}` : 'Sıradaki hedefini seç'); }
    if (S.nerede !== 'karsi') return U.dugme('hazir', 'top', 'Düşmana dön', 'Atış sırası sende');
    if (A.salvo && !SILAH[silah].bilgi) { const n = salvoL.length; return n >= A.atis ? U.dugme('hazir', 'top', 'Salvoyu ateşle!', `${n} hedef kilitli`) : U.dugme('sec', silah, silah === 'top' ? 'Hedef seç' : SILAH[silah].ad, silah === 'top' ? `${n} / ${A.atis} kilitli` : 'Bir kareye dokun'); }
    if (hedef >= 0 && gecerli(gos[0], N, silah, hedef)) U.dugme('hazir', silah, null, silah === 'torpido' ? `${'ABCDEFGHIJ'[hedef % N]} sütunu` : silah === 'bomba' || silah === 'radar' ? `${kareAdi(silah === 'radar' ? merkez3(hedef, N) : hedef, N)} çevresi` : kareAdi(hedef, N)); else U.dugme('sec', silah, silah === 'top' ? 'Hedef seç' : SILAH[silah].ad, hedef >= 0 ? 'Orası zaten belli' : silah === 'torpido' ? 'Bir sütuna dokun' : 'Bir kareye dokun');
  }
  const gozYaz = () => { if (evre === 'savas') sis ? U.goz('undo-2', 'Vazgeç') : S.nerede === 'karsi' ? U.goz('waves', 'Filom') : U.goz('target', 'Düşman'); };
  function taze() { if (!U || evre !== 'savas') return; enerjiGoster(); filoGoster(); dugme(); gozYaz(); boya(); boyaBiz(); }
  async function bak(k, sure = .95) { if (S.nerede === k) return; const u = S.git(k, sure, k === 'yakin' ? 0 : -5); cal_('islik', { vol: .16, hiz: .7 }); taze(); await u; }

  // ---------- olay kuyruğu ----------
  function gelen(d) {
    if (!basladi || !S || S.olu || d.t !== tur) return;
    if (evre === 'dizilis') { if (d.hazir[o] && !oHazir) { oHazir = true; if (!d.hazir[ben]) { U.yaz(`${oad} filosunu gizledi`, { ton: 'altin' }); audio.sfx('ok'); at.an('yerlesti', { kim: o }); } dizYaz(); } if (d.evre !== 'dizilis') savas(); else return; }
    topla(d); pompa();
  }
  function topla(d) {
    const ekle = (id, x) => { const v = kuyruk.find(q => q.id === id) || (suan?.id === id ? suan : null); if (v) Object.assign(v, x); else if (!islenen.has(id)) { islenen.add(id); kuyruk.push({ id, ...x }); } };
    for (const e of d.olay) if (e.v == null) ekle(e.id, { R: e.R, w: e.w, c: e.c, ev: e }); else { const id = 'v' + e.v; if (!islenen.has(id) || !(kuyruk.find(q => q.id === id) || suan?.id === id && suan)?.ev) ekle(id, { salvo: d.olay.filter(x => x.v === e.v), ev: true }); }
    if (d.bekle) ekle('n' + d.bekle.n, { R: d.bekle.k, w: d.bekle.w, c: d.bekle.c }); for (const R in d.bilgiBekle || {}) { const b = d.bilgiBekle[R]; ekle(`i${R}${b.j}`, { R, w: b.w, c: b.c }); }
    if (d.emir?.A && d.emir.B) ekle('v' + d.volley, { emir: d.emir });
  }
  let suan = null;
  /** Sıranın kimliği: değişmediyse (partner kilitledi, bağlantı tazelendi…) süre, seçim ve sürükleme olduğu gibi kalır */
  const siraKimi = d => `${d.t}/${A.salvo ? d.volley + '.' + d.bilgi[ben] : d.no}/${C.siraBende}`;
  /** Salvoda ben hedef seçerken partnerin bilgi silahı: kamera çalınmaz, süre durmaz; işaret + ses + kısa yazı */
  const hizliMi = q => A.salvo && q.R === o && q.ev && SILAH[q.w]?.bilgi && C.siraBende;
  function hizliBilgi(e) {
    const w = e.w; isle(e); haptic([10, 60, 10]); cal_(w, { vol: .55 });
    if (w === 'sis') { if (S.nerede === 'karsi') S.E.sis({ x: S.mk[0].x, z: S.mk[0].y }, N * .6); U.yaz(`${oad} bir gemisini kaydırdı. Tarama silindi`, { ton: 'altin', ms: 2600 }); }
    else { const n = w === 'radar' ? e.r.b.length : 0; U.yaz(w === 'radar' ? n ? 'Radar seni gördü! Sis atabilirsin' : 'Radarı boş döndü, oh' : e.r.d ? `Sonar seni ${e.r.d} kare öteden duydu` : 'Sonar tam üstünde!', { ton: n || w === 'sonar' && !e.r.d ? 'altin' : 'mavi', ms: 2600 }); }
    at.an(w, { kim: o, onem: true });
  }
  async function pompa() {
    if (cal) return; if (kontrol) for (const q of kuyruk.filter(hizliMi)) { kuyruk.splice(kuyruk.indexOf(q), 1); hizliBilgi(q.ev); }
    if (!kuyruk.length && d_().evre === 'savas' && sonSira === siraKimi(d_()) && kontrol === C.siraBende) { taze(); return void kilitBak(d_()); }
    cal = true; kontrol = false; surukleme = null; if (kuyruk.length) { taze(); while (kuyruk.length && !S.olu) { suan = kuyruk.shift(); if (kuyruk.length > 3) { while (!suan.ev) await bekle(40); (suan.salvo || [suan.ev]).forEach(isle); } else if (hizliMi(suan)) { hizliBilgi(suan.ev); await bekle(900); } else await canlandir(suan); suan = null; if (S.olu) return; } } cal = false; if (S.olu || bitti) return;
    if (d_().evre === 'bitti') turSonu(); else siraKur();
  }
  /** Olayın sonucunu ekrandaki haritaya geçir */
  function isle(e) { const s = e.w === 'sis' ? 1 - yan(e.R) : yan(e.R); gos[s] = e.sonra.slice(); if (e.r?.s) for (const b of e.r.s) if (!bat[s].some(x => x[0] === b[0])) bat[s].push(b); for (const c of e.r?.h || []) if (![...S.E.atesler].some(a => a.s2 === s && a.c === c)) S.yan(s, c); for (const [i, c, k] of e.r?.s || []) { const g = S.gemiKoy(s, i, T[i], [c, k]); if (!g.battiMi) g.batir(true); S.sondur(s, kareler(TIP[T[i]].boy, [c, k], N), true); } if (e.w === 'sis' && e.R === ben) C.filo.forEach((g, i) => S.gemiKoy(1, i, T[i], g)); if (e.firtina) firtina(); taze(); }
  /** Son bölüm: yağmur ve dalga azar, her atış fazladan enerji getirir (kural.js → firtinaEsik) */
  function firtina(sus) { if (firt) return; firt = true; S.firtina(1); U.firtina(true); if (sus) return; gokT = 4; firtBekle = true; }
  let firtBekle = false; async function firtinaDuyur(kim) { if (!firtBekle) return; firtBekle = false; if (d_().evre !== 'savas') return; S.simsek(1.1); cal_('gok', { vol: 1 }); haptic([60, 40, 90]); at.duyur('FIRTINA KOPTU', { alt: A.salvo ? 'Artık her salvo +2 enerji' : 'Artık her atış +1 enerji', ton: 'mavi', sure: 1700, y: 26 }); at.an('firtina', { kim, onem: true }); await bekle(1300); }
  const vurKare = (s, c, hit, g = 1) => { const p = S.dunya(s, c, .05); if (hit) { S.E.patlama(p, g); S.yan(s, c); cal_(s ? 'yedik' : 'isabet', { vol: .95 * g, pan: pan(c) }); haptic(s ? [40, 30, 60] : [20, 20, 45]); for (const q of S.gemi[s].values()) if (q.yer && kareler(q.boy, q.yer, N)?.includes(c)) q.kipirda(1); } else { S.E.sutun(p, g); S.deniz.vurgu(c % N, c / N | 0); cal_('karavana', { vol: .7 * g, pan: pan(c) }); haptic(14); } };
  function sozler(e) { const k = e.R, h = e.r.h?.length || 0, m = bat[yan(k)].length; if (e.r.s?.length) { at.an(batSoz(T[e.r.s[0][0]]), { kim: k, onem: true }); } else if (e.w === 'torpido') at.an(h ? 'torpido' : 'bos', { kim: k, onem: true }); else if (e.w === 'bomba') at.an('bomba', { kim: k, onem: true }); else if (h && e.seri >= 3) at.an('seri', { kim: k }); else at.an(h ? 'isabet' : 'karavana', { kim: k });
    const g = bat[yan(k)].length - bat[1 - yan(k)].length; if (g > 0 && geriden === k) { geriden = false; at.an('geridon', { kim: k, onem: true }); } else if (g <= -2) geriden = k; }
  async function batis(s, i, g, kisa) {
    const son = bat[s].length + 1 === T.length, q = S.gemiKoy(s, i, T[i], g), kr = kareler(TIP[T[i]].boy, g, N); if (!s) q.mat.uniforms.gor.value = 1; bat[s].push([i, ...g]);
    U.kip('film'); const uc = S.yakin(s, i, .5); S.sondur(s, kr, true); await bekle(260); cal_('batis', { vol: 1 }); haptic.big(); at.duyur(`${gemiAd(i)} BATTI`.toLocaleUpperCase('tr-TR'), { alt: s ? '{kim} acımadı' : son ? 'Denizde senden başka kimse kalmadı' : ['Dibin yeni sakini', 'Etrafı artık temiz', 'Bir eksik, bir öpücük'][bat[s].length % 3], ton: s ? 'kirmizi' : 'altin', y: 24, kim: undefined, sure: kisa ? 1200 : 1700 }); q.filmBat(uc, kisa ? 1.7 : 3);
    for (let n = 0; n < (kisa ? 3 : 5) && !S.olu; n++) { const c = kr[(n * 2 + 1) % kr.length], p = S.dunya(s, c, .1); p.x += (Math.random() - .5) * .4; S.E.patlama(p, .55 + (n === 1 ? .5 : 0)); if (n === 1) S.simsek(.9); await bekle(230); } await bekle(kisa ? 500 : 1100); S.sondur(s, kr, true); S.E.sutun(S.dunya(s, kr[kr.length >> 1]), 1.3); S.E.S.emit({ pos: S.dunya(s, kr[kr.length >> 1], .3), count: 12, colors: ['#d8ecff', '#8d8aa8'], speed: [.3, 1.2], dir: [0, 1, 0], spread: .9, size: [.7, 1.4], life: [.8, 1.5], drag: 1.6, grow: 1.8, jitter: q.boy * .35 }); await bekle(kisa ? 200 : 450); if (!S.olu) { q.enkaz(); S.filmBitir(); U.kip('savas'); S.git(s ? 'bizim' : 'karsi', .8); }
  }
  async function canlandir(e) {
    if (e.emir || e.salvo) return salvoOyna(e); const s = yan(e.R), biz = !s, w = e.w; hedefTemiz(); U.sure(1); if (sis) sisBitir(false); if (biz) S.nisanSil(0); await bak(biz ? 'karsi' : 'bizim', .8); const hazir = () => !!e.ev, cev = async () => { while (!e.ev && !S.olu) await bekle(30); return e.ev; };
    if (!biz) U.sira(w === 'top' ? `${kad} ateşledi` : { radar: `${kad} tarıyor`, sonar: `${kad} dinliyor`, torpido: 'Torpido geliyor!', bomba: 'Bomba geliyor!', sis: 'Sis bastı' }[w], '', 'o', true); else U.sira({ top: 'Ateş!', radar: 'Taranıyor', sonar: 'Dinleniyor', torpido: 'Torpido yolda', bomba: 'Bomba havada', sis: 'Sis perdesi' }[w], '', 'ben');
    if (w === 'top' || w === 'bomba') { cal_('top', { vol: biz ? .95 : .55, hiz: w === 'bomba' ? .8 : 1 }); haptic(biz ? [30, 20, 18] : 12); cal_('islik', { vol: .32, gecik: .35, hiz: w === 'bomba' ? .8 : 1 }); if (!biz) at.kapat(); await S.atis(s, e.c, { hazir, boy: w === 'bomba' ? 1.9 : 1, sure: w === 'bomba' ? 1.35 : 1.1 }); const v = await cev(); if (S.olu) return;
      const kr = w === 'bomba' ? arti(e.c, N) : [e.c]; for (const c of kr) { const h = v.r.h.includes(c), m = v.r.m.includes(c); if (h || m) { gos[s][c] = h ? ISABET : 1; vurKare(s, c, h, w === 'bomba' && !h ? .8 : 1); S.deniz.yaz(s, gos[s]); if (kr.length > 1) await bekle(110); } } await sonuc(v, s); }
    else if (w === 'torpido') { cal_('torpido', { vol: .85, pan: pan(e.c) }); haptic([12, 60, 12]); const p0 = S.dunya(s, e.c % N); // iki ekranda da alttan yukarı: kare sırası aynı
      const zb = S.dunya(s, (N - 1) * N + e.c % N).z + 1.6, zu = S.dunya(s, e.c % N).z - 1.4; const t = S.E.torpido({ x: p0.x, z0: zb, z1: zu, sure: 1.9, renk: renk[e.R], hazir, gec: z => { if (!e.ev) return; for (const c of e.ev.r.m) if (!gos[s][c] || gos[s][c] > 4) if (S.dunya(s, c).z > z) { gos[s][c] = 1; S.deniz.yaz(s, gos[s]); S.E.halka(S.dunya(s, c), .9, .4, '#9fd4ff'); } } }); t.hedef.z = zu; (async () => { const v = await cev(); if (v?.r.h.length) t.hedef.z = S.dunya(s, v.r.h[0]).z + .1; })(); await t.bit; const v = await cev(); if (S.olu) return; if (v.r.h.length) { gos[s][v.r.h[0]] = ISABET; vurKare(s, v.r.h[0], true, 1.25); } else U.yaz(biz ? 'Torpido boşa gitti' : 'Torpido ıskaladı, derin nefes', { ton: 'su' }); await sonuc(v, s, v.r.h.length === 0); }
    else if (w === 'radar') { const m = S.dunya(s, merkez3(e.c, N)), is = {}; for (const c of alan3(e.c, N)) is[c] = .9; S.deniz.yaz(s, gos[s], is); cal_('radar', { vol: .8 }); haptic([8, 90, 8, 90, 8]); for (let i = 0; i < 3; i++) { S.E.halka(m, 4.4, .6, renk[e.R]); await bekle(240); } const v = await cev(); if (S.olu) return; isle(v); const n = v.r.b.length; U.yaz(biz ? n ? `${n} kare temas! Orada bir şey var` : 'Su üstü temiz. Denizaltı olabilir' : n ? 'Radar seni gördü! Sis atabilirsin' : 'Radar boş döndü, oh', { ton: n ? 'altin' : 'mavi', ms: 2800 }); audio.sfx(n ? 'star' : 'tick'); at.an('radar', { kim: e.R, onem: true }); await bekle(900); }
    else if (w === 'sonar') { const m = S.dunya(s, e.c); cal_('sonar', { vol: .85, pan: pan(e.c) }); haptic([10, 140, 10]); S.E.halka(m, 2, .8, '#9fe8ff'); await bekle(420); const v = await cev(); if (S.olu) return; for (let r = 1; r <= v.r.d; r++) { const is = {}; for (let c = 0; c < N * N; c++) if (Math.max(Math.abs(c % N - e.c % N), Math.abs((c / N | 0) - (e.c / N | 0))) === r) is[c] = 1; S.deniz.yaz(s, gos[s], is); S.E.halka(m, r * 2.4, .5, '#9fe8ff'); await bekle(130); } await bekle(500); isle(v); U.yaz(biz ? v.r.d ? `En yakın gemi ${v.r.d} kare ötede` : 'Tam üstündesin!' : v.r.d ? `Sonar seni ${v.r.d} kare öteden duydu` : 'Sonar tam üstünde!', { ton: 'mavi', ms: 3000 }); at.an('sonar', { kim: e.R, onem: true }); await bekle(900); }
    else if (w === 'sis') { const v = await cev(); cal_('sis', { vol: .7 }); if (biz) { await bak('bizim', .7); const m = S.mk[1]; S.E.sis({ x: m.x, z: m.y }, N * .6); await bekle(650); isle(v); S.E.sis({ x: m.x, z: m.y }, N * .5); U.yaz('Sis çöktü. Bul bulabilirsen', { ton: 'mavi' }); } else { await bak('karsi', .7); const m = S.mk[0]; S.E.sis({ x: m.x, z: m.y }, N * .7); await bekle(500); isle(v); U.yaz(`${oad} bir gemisini kaydırdı. Tarama silindi`, { ton: 'altin', ms: 3000 }); } at.an('sis', { kim: e.R, onem: true }); await bekle(1100); }
  }
  async function sonuc(v, s, sus) {
    const biz = !s; for (const [i, c, k] of v.r.s) await batis(s, i, [c, k]); isle(v); enerjiGoster(); if (v.r.s.length && !v.son && bat[s].length === T.length - 1) { at.duyur('SON GEMİ', { alt: biz ? 'Bir tane kaldı, bul onu' : 'Tek gemiyle de kazanılır', ton: biz ? 'altin' : 'kirmizi' }); sesler.muzik('final'); at.an('songemi', { kim: v.R, onem: true }); }
    else { if (v.seri === 3 && v.r.h.length && !v.r.s.length) at.duyur('SERİ ATIŞ', { alt: '3 isabet üst üste', kim: v.R, sure: 1100 }); if (!sus && !v.r.s.length) { const hi = v.r.h.length, gm = hi && !biz ? C.filo.findIndex((g, i) => kareler(TIP[T[i]].boy, g, N).includes(v.r.h[0])) : -1; U.yaz(hi ? biz ? 'İsabet! Bir atış daha' : `${gemiAd(gm)} yara aldı` : biz ? 'Karavana' : 'Denize düştü', { ton: hi ? 'ates' : 'su', ms: 1700 }); } sozler(v); }
    if (v.r.s.length) sozSonra(v); await bekle(v.r.s.length ? 200 : v.r.h.length ? 700 : 850); await firtinaDuyur(v.R);
  }
  const sozSonra = v => { if (bat[yan(v.R)].length < T.length - 1) sozler(v); };
  async function salvoOyna(e) {
    hedefTemiz(); salvoL = []; if (sis) sisBitir(false); S.nisanSil(0); S.nisanSil(1); await bak('karsi', .7); const em = e.emir || { A: e.salvo.filter(x => x.R === 'A'), B: e.salvo.filter(x => x.R === 'B') }, hazir = () => !!e.salvo; U.sira('Salvo!', 'İki filo aynı anda', 'iki', true); at.duyur('SALVO', { ton: 'altin', sure: 850, y: 26 });
    // giden ve gelen mermiler havada kesişir
    const karsi = em[o].map((h, i) => bekle(250 + i * 170).then(() => S.olu || S.E.mermi({ from: S.dunya(0, h.c, .4).setZ(-N / 2 - 4.5), to: S.dunya(0, h.c, 5).setZ(N / 2 + 9), sure: 1.3, tepe: 6, renk: renk[o], boy: .9 })));
    const biz = em[ben].map(async (h, i) => { await bekle(i * 190); if (S.olu) return; if (h.w === 'torpido') { cal_('torpido', { vol: .6 }); const x = S.dunya(0, h.c).x, t = S.E.torpido({ x, z0: N / 2 + 1.6, z1: -N / 2 - 1.2, sure: 1.7, renk: renk[ben], hazir }); while (!e.salvo && !S.olu) await bekle(30); const v = e.salvo.find(x2 => x2.id === `v${e.salvo[0].v}${ben}${i}`); if (v.r.h.length) t.hedef.z = S.dunya(0, v.r.h[0]).z; await t.bit; } else { cal_('top', { vol: .8, hiz: .95 + i * .05 }); haptic(18); await S.atis(0, h.c, { hazir, kamera: false, sure: 1.2, boy: h.w === 'bomba' ? 1.8 : 1 }); } while (!e.salvo && !S.olu) await bekle(30); if (S.olu) return; duser(0, e.salvo.find(x => x.id === `v${e.salvo[0].v}${ben}${i}`)); });
    await Promise.all([...biz, ...karsi]); if (S.olu) return; const son = R => e.salvo.filter(x => x.R === R); await salvoSonuc(0, son(ben)); await bak('bizim', .75); if (S.olu) return;
    await Promise.all(son(o).map(async (v, i) => { await bekle(i * 210); if (S.olu) return; if (v.w === 'torpido') { cal_('torpido', { vol: .6 }); const t = S.E.torpido({ x: S.dunya(1, v.c).x, z0: S.mk[1].y + N / 2 + 1.6, z1: v.r.h.length ? S.dunya(1, v.r.h[0]).z : S.mk[1].y - N / 2 - 1.2, sure: 1.5, renk: renk[o] }); await t.bit; } else { cal_('islik', { vol: .25 }); await S.atis(1, v.c, { sure: .8, sapma: i * .5 - .7, boy: v.w === 'bomba' ? 1.8 : 1 }); } duser(1, v); })); await salvoSonuc(1, son(o)); if (S.olu) return;
    const h1 = son(ben).reduce((a, x) => a + x.r.h.length, 0), h2 = son(o).reduce((a, x) => a + x.r.h.length, 0); if (!d_().S[ben].bat.length || h1 + h2) at.an(h1 === h2 ? 'salvo' : 'isabet', { kim: h1 >= h2 ? ben : o }); else at.an('salvo', { kim: ben });
    if (!e.salvo.some(x => x.son) && (bat[0].length === T.length - 1 || bat[1].length === T.length - 1)) sesler.muzik('final'); await firtinaDuyur(ben);
  }
  const duser = (s, v) => { for (const c of [...v.r.m, ...v.r.h]) { const h = v.r.h.includes(c); gos[s][c] = h ? ISABET : 1; vurKare(s, c, h, h ? .9 : .75); } S.deniz.yaz(s, gos[s]); };
  async function salvoSonuc(s, l) { await bekle(350); const h = l.reduce((a, x) => a + x.r.h.length, 0), b = l.flatMap(x => x.r.s); U.yaz(h ? s ? `${h} yara aldık` : `${h} isabet!` : s ? 'Hepsi denize düştü' : 'Hiçbiri tutmadı', { ton: h ? 'ates' : 'su', ms: 1500 }); await bekle(b.length ? 350 : 950); for (const [i, c, k] of b) { if (S.olu) return; await batis(s, i, [c, k], true); } if (l.length) { gos[s] = l.at(-1).sonra.slice(); if (l.some(x => x.firtina)) firtina(); taze(); } if (b.length) at.an(batSoz(T[b[0][0]]), { kim: s ? o : ben, onem: true }); }

  // ---------- sıra ----------
  function siraKur() {
    const d = d_(); if (d.evre !== 'savas' || bitti) return; const bende = C.siraBende, degis = kontrol !== bende; kontrol = bende; elle = null; sonSira = siraKimi(d); oKal = A.salvo ? KILIT : A.sure;
    if (bende) { kalan = uyuyor >= 2 ? 9 : A.sure + (A.salvo ? 8 : 0); if (hedef >= 0 && !gecerli(gos[0], N, 'top', hedef)) hedef = -1; U.sira(A.salvo ? 'Hedeflerini seç' : 'Senin sıran', A.salvo ? `${A.atis} atış, aynı anda` : d.S[ben].seri ? 'Vurdun, bir daha!' : '', 'ben', degis); if (S.nerede !== 'karsi') bak('karsi'); if (degis || ilkS) audio.sfx('count', { pitch: 1.2 }); ilkS = false; if (hedef >= 0) S.nisan(0, hedef % N + .5, (hedef / N | 0) + .5);
      if (!d.olay.some(e => e.R === ben)) ip('nisan', A.salvo ? `${A.atis} kare seç, sonra salvoyu ateşle` : 'Bir kareye dokun, sonra Ateş’e bas'); else if (A.silah && C.enerji >= 3 && !d.olay.some(e => e.R === ben && e.w !== 'top')) ip('silah', 'Enerjin doldu! Parlayan silahı seç'); else if (d.S[o].K.includes(TEMAS) && C.enerji >= 3) ip('sis', 'Radara yakalandın. Sis ile kaçabilirsin'); else if (d.S[ben].K.includes(ISABET)) ip('dogru', 'Gemiler düz durur: yanındaki kareyi dene'); }
    else { U.sure(1); const kilit = A.salvo && !!C.sh.get(`v/${d.t}/${d.volley}/${ben}`); U.sira(kilit ? 'Kilitlendi' : `${kad} nişan alıyor`, kilit ? `${kad} seçiyor` : '', 'o', degis); bak('bizim'); if (!A.salvo) ip('bekle', 'Beklerken “Düşman”a bas, sıradaki hedefini seç'); }
    taze(); kilitBak(d);
  }
  /** Salvo: partner kilitlediyse süre kısalır; bekleyen sıkılmaz, seçen telaşlanır */
  function kilitBak(d) { if (!A.salvo || !kontrol || cal || !d.emir?.[o] || kilitV === `${d.t}/${d.volley}`) return; kilitV = `${d.t}/${d.volley}`; kalan = Math.min(kalan, KILIT); U.sira(`${kad} kilitledi!`, 'Mermileri hazır, seni bekliyor', 'ben', true); cal_('kilit', { vol: .8, hiz: .75 }); haptic([14, 40, 14]); }
  const hedefTemiz = () => { if (suan?.R === ben || suan?.emir) { hedef = -1; silah = 'top'; } };
  function ates() {
    if (!kontrol || cal) return; if (sis) { if (sis.degisti) { const { i, g } = sis; const ok = C.filo[i].join() !== g.join(); sisBitir(true); if (ok) { kontrol = false; C.sisle(i, g); } } return; }
    if (S.nerede !== 'karsi') return void bak('karsi');
    if (A.salvo && !SILAH[silah].bilgi) { if (salvoL.length < A.atis) return; const l = salvoL; cal_('kilit', { vol: .7 }); haptic([18, 30, 18]); kontrol = false; salvoL = []; hedef = -1; C.emirVer(l); if (!kuyruk.length && !cal) siraKur(); return; }
    if (!gecerli(gos[0], N, silah, hedef)) return; const w = silah, c = w === 'radar' ? merkez3(hedef, N) : hedef; if (C.enerji < SILAH[w].en) return; kontrol = false; S.nisan(0, c % N + .5, (c / N | 0) + .5, false); C.hamle(w, c);
  }
  function otomatik() { // süre doldu
    if (sis?.degisti && !surukleme) return ates(); if (sis) sisBitir(false); at.an('sure', { kim: ben, onem: true }); U.yaz('Süre bitti, top kendi ateşledi', { ton: 'altin' }); audio.sfx('bad'); uyuyor++; const b = d_().S[ben]; silah = 'top';
    if (A.salvo) { while (salvoL.length < A.atis) { const m = dusun({ ...b }, A, 'orta', RR, { silahsiz: true, dolu: salvoL.map(x => x.c) }); if (!atilir(b.K, m.c) || salvoL.some(x => x.c === m.c)) break; salvoL.push({ w: 'top', c: m.c }); } const l = salvoL; salvoL = []; kontrol = false; C.emirVer(l); if (!cal) siraKur(); } else { hedef = gecerli(gos[0], N, 'top', hedef) ? hedef : dusun({ ...b }, A, 'orta', RR, { silahsiz: true }).c; if (S.nerede !== 'karsi') { kontrol = false; C.hamle('top', hedef); } else ates(); }
  }
  // ---------- silahlar ----------
  function silahSec(k) {
    if (!kontrol || cal) return; uyuyor = 0; const harc = salvoL.reduce((s, h) => s + SILAH[h.w].en, 0), en = C.enerji - harc; if (sis) { sisBitir(false); if (k === 'sis') return; } if (silah === k) { silah = 'top'; audio.sfx('back'); return taze(); }
    if (en < SILAH[k].en) { audio.sfx('bad', { vol: .5 }); haptic.bad(); return U.yaz(`${SILAH[k].ad} için ${SILAH[k].en - en} enerji daha gerek`, { ton: 'altin', ms: 1800 }); }
    if (k === 'sis') { if (!tasinir().length) { audio.sfx('bad', { vol: .5 }); return U.yaz('Taşıyacak sağlam gemin kalmadı', { ton: 'altin' }); } silah = 'top'; kalan = Math.max(kalan, 15); sis = { i: -1, g: null, degisti: false, f: C.filo }; cal_('kilit', { vol: .5 }); bak('bizim'); U.yaz(SILAH.sis.d, { ton: 'mavi', ms: 3200 }); return taze(); }
    if (A.salvo && !SILAH[k].bilgi && salvoL.length >= A.atis) salvoL.pop(); silah = k; cal_('kilit', { vol: .55 }); haptic(14); U.yaz(SILAH[k].d, { ton: SILAH[k].bilgi ? 'mavi' : 'altin', ms: 3200 }); if (S.nerede !== 'karsi') bak('karsi'); taze();
  }
  function sisBitir(kabul) { if (!sis) return; if (!kabul) C.filo.forEach((g, i) => { const q = S.gemiKoy(1, i, T[i], g); q.yuk = 0; }); else for (const q of S.gemi[1].values()) q.yuk = 0; sis = null; surukleme = null; if (!kabul && kontrol) bak('karsi'); taze(); }
  // ---------- dokunma ----------
  let surukleme = null, diz = { f: null, sec: 0, kr: null, ok: true }; const nokta = e => S.kare(S.nerede === 'karsi' ? 0 : 1, e.clientX, e.clientY);
  const gemiBul = (f, c, p) => { let i = f.findIndex((g, j) => kareler(TIP[T[j]].boy, g, N).includes(c)); if (i >= 0 || !p) return i; let b = 1.1, y = -1; f.forEach((g, j) => { for (const k of kareler(TIP[T[j]].boy, g, N)) { const m = Math.hypot(k % N + .5 - p.u, (k / N | 0) + .5 - p.v); if (m < b) { b = m; y = j; } } }); return y; };
  const yasak = c => !atilir(gos[1], c);
  function bas(e) {
    if (!S || !basladi || bitti || e.isPrimary === false) return; const p = nokta(e); if (!p) return; U.ipucu(); uyuyor = 0;
    if (evre === 'dizilis' && !d_()?.hazir[ben] || sis) { const f = sis ? sis.f : diz.f, izin = sis ? tasinir() : null, i = gemiBul(f, p.c, p); if (i < 0) return; if (izin && !izin.includes(i)) { audio.sfx('bad', { vol: .5 }); U.yaz('Yaralı gemi sise giremez', { ton: 'altin' }); S.gemi[1].get(i).kipirda(.6); return; }
      if (sis && sis.i >= 0 && sis.i !== i) { S.gemiKoy(1, sis.i, T[sis.i], C.filo[sis.i]); sis.f = C.filo; sis.degisti = false; } const g = f[i]; surukleme = { t: 'gemi', id: e.pointerId, i, g0: g, g: g.slice(), du: p.u - g[0] % N, dv: p.v - (g[0] / N | 0), c0: p.c, x: e.clientX, y: e.clientY, oynadi: false }; if (sis) sis.i = i; else diz.sec = i; S.gemi[1].get(i).yuk = .34; haptic(12); audio.sfx('pop', { vol: .5 }); e.target.setPointerCapture?.(e.pointerId); return gemiGez(); }
    if (evre !== 'savas') return; if (S.nerede === 'karsi' && !cal) { if (p.c < 0) return; surukleme = { t: 'nis', id: e.pointerId, ilk: p.c, once: hedef, oynadi: false }; e.target.setPointerCapture?.(e.pointerId); nisanla(p); }
    else if (S.nerede === 'bizim' && p.c >= 0) { const i = gemiBul(C.filo, p.c); if (i >= 0 && !bat[1].some(b => b[0] === i)) { S.gemi[1].get(i).kipirda(.7); S.deniz.dalga(...Object.values(S.dunya(1, p.c)).filter((_, q) => q !== 1).slice(0, 2), .5); audio.tone({ freq: 150 - i * 6 + TIP[T[i]].boy * -8, type: 'sawtooth', dur: .5, vol: .05, attack: .05, release: .2 }); haptic(10); } else S.deniz.dalga(p.u - N / 2 + S.mk[1].x, p.v - N / 2 + S.mk[1].y, .5); }
  }
  function nisanla(p) { const c = clamp(Math.floor(p.v), 0, N - 1) * N + clamp(Math.floor(p.u), 0, N - 1); if (c !== hedef) { hedef = c; haptic(6); audio.sfx('tick', { vol: .35, pitch: 1 + (c % N) * .03 }); } S.nisan(0, clamp(p.u, 0, N), clamp(p.v, 0, N)); boya(); dugme(); }
  function gez(e) {
    if (!surukleme || e.pointerId !== surukleme.id) return; const p = nokta(e); if (!p) return;
    if (surukleme.t === 'nis') { const c = Math.floor(p.v) * N + Math.floor(p.u); if (c !== surukleme.ilk) surukleme.oynadi = true; return nisanla(p); }
    const s = surukleme; if (!s.oynadi && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 9) return; s.oynadi = true; const boy = TIP[T[s.i]].boy, d = s.g0[1], x = clamp(Math.round(p.u - s.du), 0, N - (d ? 1 : boy)), y = clamp(Math.round(p.v - s.dv), 0, N - (d ? boy : 1)), c = y * N + x; if (c !== s.g[0]) { s.g = [c, d]; haptic(6); audio.sfx('tick', { vol: .3 }); gemiGez(); }
  }
  function gemiGez() { const s = surukleme, f = sis ? sis.f : diz.f, k = sis || diz; k.kr = kareler(TIP[T[s.i]].boy, s.g, N); k.ok = uyar(s.i, s.g, f, T, N, sis ? yasak : null); S.gemiKoy(1, s.i, T[s.i], s.g); S.gemi[1].get(s.i).mat.uniforms.ton.value.set(k.ok ? .1 : 1, k.ok ? .8 : .08, k.ok ? .4 : .06, k.ok ? .25 : .75); boyaBiz(); }
  function birak(e) {
    if (!surukleme || e.pointerId !== surukleme.id) return; const s = surukleme; surukleme = null; if (s.t === 'nis') { S.nisan(0, hedef % N + .5, (hedef / N | 0) + .5); if (!s.oynadi && kontrol) { if (A.salvo && !SILAH[silah].bilgi) return salvoDokun(hedef); if (s.once === hedef && gecerli(gos[0], N, silah, hedef)) return ates(); } else if (A.salvo && kontrol && !SILAH[silah].bilgi) return salvoDokun(hedef); if (kontrol) cal_('kilit', { vol: .28, hiz: 1.3 }); return boya(); }
    const k = sis || diz, q = S.gemi[1].get(s.i); q.yuk = 0; q.mat.uniforms.ton.value.w = 0; k.kr = null; if (!s.oynadi) return void dondur(s.i, s.c0);
    if (k.ok) yerlesti(s.i, s.g); else { S.gemiKoy(1, s.i, T[s.i], s.g0); audio.sfx('bad', { vol: .6 }); haptic.bad(); q.kipirda(.8); U.yaz(sis ? 'Orası vurulmuş ya da dolu' : 'Gemiler birbirine değemez', { ton: 'altin', ms: 1500 }); } boyaBiz();
  }
  function yerlesti(i, g) { const f = (sis ? sis.f : diz.f).map(x => x.slice()); f[i] = g; const p = S.gemiKoy(1, i, T[i], g).grp.position; S.deniz.dalga(p.x, p.z, .7); cal_('karavana', { vol: .22, hiz: 1.4 }); haptic(16); if (sis) { sis.f = f; sis.g = g; sis.degisti = C.filo[i].join() !== g.join(); dugme(); } else { diz.f = f; C.yerlestir(f); ip('gizle', 'Güzel yer! Bitince Hazırım’a bas'); } boyaBiz(); }
  function dondur(i, c0) {
    const f = sis ? sis.f : diz.f, g = f[i], boy = TIP[T[i]].boy, d = 1 - g[1]; c0 = c0 >= 0 && kareler(boy, g, N).includes(c0) ? c0 : g[0] + (boy >> 1) * (g[1] ? N : 1); const k = g[1] ? (c0 - g[0]) / N : c0 - g[0], bx = c0 % N - (d ? 0 : k), by = (c0 / N | 0) - (d ? k : 0); let en = null, em = 9; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const m = Math.hypot(x - bx, y - by); if (m < em && m < 4 && uyar(i, [y * N + x, d], f, T, N, sis ? yasak : null)) { em = m; en = [y * N + x, d]; } }
    if (en) { audio.sfx('swoosh', { vol: .5 }); yerlesti(i, en); } else { S.gemi[1].get(i).kipirda(1); audio.sfx('bad', { vol: .5 }); haptic.bad(); U.yaz('Burada dönmeye yer yok', { ton: 'altin', ms: 1400 }); }
  }
  function salvoDokun(c) {
    const v = salvoL.findIndex(l => l.c === c); if (v >= 0) { salvoL.splice(v, 1); audio.sfx('back', { vol: .6 }); } else if (!gecerli(gos[0], N, silah, c)) { audio.sfx('bad', { vol: .4 }); } else if (salvoL.length >= A.atis) { U.yaz('Hepsi kilitli. Değiştirmek için birine dokun', { ton: 'altin', ms: 1800 }); } else { salvoL.push({ w: silah, c }); cal_('kilit', { vol: .5, hiz: 1 + salvoL.length * .08 }); haptic(14); silah = 'top'; } taze();
  }
  // ---------- diziliş ----------
  const dizYaz = () => { if (evre !== 'dizilis') return; const h = d_()?.hazir[ben]; U.dizilis(h ? `${oad} filosunu gizliyor…` : oHazir ? `${oad} hazır, seni bekliyor` : 'Sürükle: taşı   ·   Dokun: döndür', !!h, mmss(Math.max(0, dizKalan))); };
  function hazir() { if (evre !== 'dizilis' || d_().hazir[ben]) return; C.yerlestir(diz.f); cal_('sis', { vol: .5, hiz: 1.15 }); haptic.ok(); surukleme = null; diz.kr = null; const m = S.mk[1]; S.E.sis({ x: m.x, z: m.y }, N * .5); C.hazirOl(); if (evre === 'dizilis') { at.an('yerlesti', { kim: ben }); U.sure(1); U.sira('Filon gizlendi', `${oad} bekleniyor`, 'ben', true); dizYaz(); } }
  function karistir() { if (evre !== 'dizilis' || d_()?.hazir[ben]) return; diz.f = rastgeleFilo(Math.random, T, N); C.yerlestir(diz.f); diz.f.forEach((g, i) => { S.gemiKoy(1, i, T[i], g); const p = S.gemi[1].get(i); p.kipirda(.5); S.deniz.dalga(p.grp.position.x, p.grp.position.z, .4); }); audio.sfx('swoosh'); haptic(14); }
  // ---------- tur ----------
  function turKur() {
    const d = d_(); if (!d || d.t === tur || bitti) return; tur = d.t; evre = ''; kuyruk.length = 0; islenen.clear(); salvoL = []; hedef = -1; silah = 'top'; sis = null; surukleme = null; oHazir = d.hazir[o]; geriden = false; sonSira = kilitV = ''; firt = firtBekle = false; S.firtina(0); U.firtina(false); if (d.firtina) firtina(true); const K1 = d.S[ben].K, K2 = d.S[o].K; gos[0] = K1.slice(); gos[1] = K2.slice(); bat[0] = d.S[ben].bat.slice(); bat[1] = d.S[o].bat.slice();
    S.kur(0, K1, bat[0], T); S.kur(1, K2, bat[1], T, C.filo); for (const e of d.olay) islenen.add(e.v == null ? e.id : 'v' + e.v); const sk = ctx.shared.get('sk') || []; U.tur(sk.filter(x => x.w === 'A').length, sk.filter(x => x.w === 'B').length); S.nisanSil(0); S.nisanSil(1); sesler.muzik('muzik');
    if (d.evre === 'dizilis') { evre = 'dizilis'; diz = { f: C.kayit.f.map(g => g.slice()), sec: 0, kr: null, ok: true }; dizKalan = A.dizme; U.kip('dizilis'); olc(); U.sira(tur ? `${tur + 1}. savaş` : 'Filonu gizle', d.hazir[ben] ? `${oad} bekleniyor` : 'Görmesin, bulmasın', 'ben', true); S.git('dizilis', 1.7); dizYaz(); if (!d.hazir[ben]) ip('diz', 'Gemiyi parmağınla sürükle, dokununca döner', 7000); }
    else { evre = 'savas'; U.kip('savas'); olc(); S.git(C.siraBende || d.sira === ben ? 'karsi' : 'bizim', .01); topla(d); pompa(); }
  }
  async function savas() { evre = 'savas'; U.kip('savas'); U.ipucu(); at.kapat(); surukleme = null; diz.kr = null; olc(); cal = true; const ilk = ctx.shared.get('r').ilk; for (const q of S.gemi[1].values()) q.yuk = 0; boyaBiz(); U.sira('Savaş başladı', '', 'iki', true); cal_('gok', { vol: .8 }); S.simsek(1); at.duyur('ATEŞ SERBEST', { alt: A.salvo ? 'İki filo aynı anda ateşler' : ilk === ben ? 'İlk atış sende' : '{kim} ilk atışı yapıyor', kim: ilk, sure: 1500 }); taze(); await bak(ilk === ben || A.salvo ? 'karsi' : 'bizim', 1.5); await bekle(700); at.an('basla', { kim: ilk }); cal = false; if (S.olu) return; topla(d_()); pompa(); }
  async function turSonu() {
    if (evre === 'son') return; evre = 'son'; const tt = tur, baska = () => S.olu || tur !== tt, d = d_(), w = d.kazanan; C.ac(); U.kip('son'); kontrol = false; S.nisanSil(0); S.nisanSil(1); U.tehlike(0); at.kapat(); const t0 = performance.now(); while (!ctx.shared.get(`f/${tur}/${o}`) && performance.now() - t0 < 6000 && !S.olu) await bekle(80); if (baska()) return;
    const f = ctx.shared.get(`f/${tur}/${o}`); let gec = null; if (f) { gec = f.k ? null : denetle(f, ctx.shared.get(`p/${tur}/${o}`).h, d, o, A, d.S[o].sisler.map(x => x.h)); }
    if (w === ben) { at.duyur('DÜŞMAN FİLO DİPTE', { ton: 'altin', alt: d.foto ? 'Aynı anda battınız, ama sen öndeydin' : 'Deniz artık senin' }); await bak('bizim', 1.1); for (let i = 0; i < 7 && !baska(); i++) { const c = Math.random() * N * N | 0, p = S.dunya(1, c, 2.2 + Math.random() * 2); S.E.P.emit({ pos: p, count: 34, colors: ['#ffd27a', '#fff0c0', renk[ben]], speed: [1.5, 4], size: [.1, .26], life: [.6, 1.4], gravity: 2, drag: 1.6 }); S.E.flash(p, 2.6, .3); audio.sfx(i % 2 ? 'star' : 'pop', { pitch: .9 + i * .05 }); haptic(20); for (const q of S.gemi[1].values()) if (!q.battiMi) q.kipirda(.5); await bekle(300); } }
    else { at.duyur(w ? 'FİLON BATTI' : 'İKİ FİLO DA DİPTE', { ton: w ? 'kirmizi' : 'altin', alt: d.foto ? `Fotofiniş! ${oad} bir adım öndeydi` : w ? 'Meğer nerede saklanıyormuş…' : 'Kazanan: balıklar' }); await bak('karsi', 1.1); if (baska()) return; if (f && w) { let g = f.f.map(x => x.slice()); for (const [i, y] of f.s) g[i] = y; g.forEach((y, i) => { if (bat[0].some(b => b[0] === i)) return; const q = S.gemiKoy(0, i, T[i], y); q.mat.uniforms.gor.value = 0; const p = q.grp.position; let k = 0; const ac = S.stage.onTick(dt => { k += dt; q.mat.uniforms.gor.value = Math.min(1, k * .9); if (k > 1.2) ac(); }); S.E.halka(p, 3, .9, renk[o]); }); audio.sfx('magic'); await bekle(1900); } }
    await bekle(900); if (baska()) return; if (ctx.isHost) hakem(d, gec);
  }
  function hakem(d, gec) { // yalnız kurucu
    if (bitti) return; const sk = (ctx.shared.get('sk') || []).slice(); if (sk.length <= d.t) { sk.push({ A: d.S.A.bat.length, B: d.S.B.bat.length, w: d.kazanan, a: [d.S.A.vur, d.S.A.atis, d.S.A.enSeri], b: [d.S.B.vur, d.S.B.atis, d.S.B.enSeri] }); ctx.shared.set('sk', sk); }
    const g = { A: 0, B: 0 }; for (const x of sk) if (x.w) g[x.w]++; else { g.A++; g.B++; } if (g.A < A.hedef && g.B < A.hedef) return void ctx.shared.set('r', { t: d.t + 1, ilk: d.kazanan ? other(d.kazanan) : other(ctx.shared.get('r').ilk) });
    const winner = g.A === g.B ? null : g.A > g.B ? 'A' : 'B', top = (k, i) => sk.reduce((s, x) => s + x[k][i], 0), en = k => Math.max(...sk.map(x => x[k][2])), yuz = k => Math.round(100 * top(k, 0) / Math.max(1, top(k, 1))), yara = winner ? d.S[other(winner)].bat.length : 0;
    ctx.finish({ winner, points: A.hedef > 1 ? g : { A: sk[0].A, B: sk[0].B }, rounds: A.hedef > 1 ? sk.map(x => ({ A: x.A, B: x.B })) : undefined, title: winner ? `${ad(winner)} denizlerin hâkimi` : 'İki filo da dipte', text: !winner ? 'Aynı anda ateş, aynı anda batış. Bu da bir uyum sayılır.' : d.foto ? 'Son salvoda iki filo da battı. Önde giren kazandı.' : !yara ? 'Tek gemi bile kaybetmeden. Bayrağı indirin!' : yara === T.length - 1 ? 'Son gemiye kadar sürdü. Bir mermi farkı.' : 'Filo dibe, gurur yüzeye. Rövanş limanda bekliyor.', stats: [{ label: 'İsabet (%)', value: `${yuz('a')} – ${yuz('b')}` }, { label: 'Atış', value: `${top('a', 1)} – ${top('b', 1)}` }, { label: 'En uzun seri', value: `${en('a')} – ${en('b')}` }, { label: 'Filo mührü', value: gec === false ? 'Bozuk' : 'Sağlam' }] });
  }
  // ---------- döngü ----------
  function olc() { if (!U || !S) return; const a = U.alan(), al = evre === 'dizilis' ? U.diz.offsetHeight : U.alt.offsetHeight; at.set({ alt: evre === 'dizilis' ? al - 24 : U.serit(a.H) }); S.duzenle({ tahta: a.tahta, dizilis: a.dizilis, egim: a.H < 700 ? 74 : 71 }); ctx.root.style.setProperty('--yz', Math.round(evre === 'dizilis' ? Math.min(a.H - al - 90, a.dizilis.y1 - 38) : Math.min(a.H - al - 124, Math.min(a.tahta.y1 - 34, (a.tahta.y0 + a.tahta.y1) / 2 + a.W * .47 + 14))) + 'px'); }
  // canlı nişan: değişince hemen, durağanken saniyede bir (aracılı bağlantıyı boşuna doldurma)
  let nOn = -1, nU = 0, nV = 0, nT = 0; function nisYolla(on, u, v) { const n = performance.now(); if (on === nOn && u === nU && v === nV && n - nT < 1000) return; nOn = on; nU = u; nV = v; nT = n; ctx.state('n', on ? { u, v, on } : { on }); }
  function kare() {
    const n = performance.now(), ger = Math.min(1.5, (n - sonT) / 1000), dt = Math.min(.25, ger); sonT = n; // ger: sayaçlar yavaş telefonda da gerçek zamanla akar
    if (!S || S.olu) return;
    if (basladi && ctx.running) {
      if (evre === 'dizilis' && !d_()?.hazir[ben]) { const e = Math.ceil(dizKalan); dizKalan -= ger; if (Math.ceil(dizKalan) !== e) { dizYaz(); U.sure(dizKalan / A.dizme, dizKalan < 10); if (dizKalan < 10 && dizKalan > 0) audio.sfx('tick'); } if (dizKalan <= 0) { if (surukleme) { S.gemiKoy(1, surukleme.i, T[surukleme.i], surukleme.g0); } hazir(); } }
      if (evre === 'savas') { if (kontrol && !cal) { const e = Math.ceil(kalan); kalan -= ger; U.sure(kalan / A.sure, kalan < 7); if (kalan < 7 && Math.ceil(kalan) !== e && kalan > 0) { audio.sfx('tick', { pitch: 1.3 }); haptic(8); } if (kalan <= 0) otomatik(); } else if (!kontrol && !cal) { oKal -= ger; U.sure(Math.max(.02, oKal / (A.salvo ? KILIT : A.sure))); }
        // partnerin nişangâhı filomun üstünde geziyor
        const p = partner, g = p.on && !cal && (A.salvo ? !C.sh.get(`v/${C.tur}/${d_().volley}/${o}`) : !kontrol); if (g) S.nisan(1, p.u, p.v); else S.nisanSil(1); let teh = 0; if (g && S.nerede === 'bizim' && !sis) { const c = clamp(Math.floor(p.v), 0, N - 1) * N + clamp(Math.floor(p.u), 0, N - 1), i = gemiBul(C.filo, c); if (i >= 0 && atilir(gos[1], c)) { teh = .85; if ((susKalp -= dt) <= 0) { susKalp = .95; cal_('kalp', { vol: .9 }); haptic([16, 110, 12]); S.gemi[1].get(i).kipirda(.35); } } else susKalp = .25; } U.tehlike(teh);
        if (kontrol && !cal && S.nerede === 'karsi' && hedef >= 0) { const q = surukleme?.p || { u: hedef % N + .5, v: (hedef / N | 0) + .5 }; nisYolla(1, +q.u.toFixed(2), +q.v.toFixed(2)); } else nisYolla(0, 0, 0); }
      if ((gokT -= dt) <= 0) { gokT = firt ? 6 + Math.random() * 7 : 15 + Math.random() * 14; const g = .35 + Math.random() * .35 + (firt ? .2 : 0); S.simsek(g); cal_('gok', { vol: g * .8, gecik: .7 + Math.random(), hiz: .8 + Math.random() * .3 }); }
      if (oto) otoAdim(dt);
    }
    S.stage.render(dt);
  }
  // ---------- otomatik oyuncu (yalnız kendi rolünün bilgisiyle; gerçek arayüz yolunu kullanır) ----------
  let otoT = 1; function otoAdim(dt) {
    if ((otoT -= dt) > 0) return; otoT = oto.hiz; if (evre === 'dizilis') { if (!d_().hazir[ben]) { if (!oto.k) { oto.k = 1; return karistir(); } hazir(); } return; } oto.k = 0; if (evre !== 'savas' || cal || !kontrol) return; if (S.nerede !== 'karsi') return void bak('karsi', .3); const d = d_(), b = { ...d.S[ben], karsiK: d.S[o].K };
    if (A.salvo) { if (salvoL.length >= A.atis) return ates(); const harc = salvoL.reduce((s, h) => s + SILAH[h.w].en, 0), dolu = salvoL.flatMap(l => l.w === 'bomba' ? arti(l.c, N) : [l.c]); const m = dusun({ ...b, en: b.en - harc }, A, oto.zor, RR, { dolu, ben: { filo: C.filo, vur: C.vur }, silahsiz: salvoL.length > 0, sisYok: true }); if (SILAH[m.w].bilgi) { silah = m.w; hedef = m.c; taze(); return ates(); } silah = m.w; const n = salvoL.length; salvoDokun(m.c); if (salvoL.length === n) { const c = [...gos[0].keys()].find(c => atilir(gos[0], c) && !salvoL.some(l => l.c === c)); if (c != null) { silah = 'top'; salvoDokun(c); } } if (salvoL.length < A.atis && ![...gos[0].keys()].some(c => atilir(gos[0], c) && !salvoL.some(l => l.c === c))) { const l = salvoL; salvoL = []; kontrol = false; C.emirVer(l); } return; }
    if (oto.m) { const m = oto.m; oto.m = null; if (m.w === 'sis') return void (C.enerji >= SILAH.sis.en && (kontrol = false, C.sisle(m.i, m.g))); if (gecerli(gos[0], N, m.w, m.c) && C.enerji >= SILAH[m.w].en) { silah = m.w; hedef = m.c; taze(); ates(); } return; } const m = oto.m = dusun(b, A, oto.zor, RR, { ben: { filo: C.filo, vur: C.vur } }); if (m.w !== 'sis') { if (m.w !== 'top') silahSec(m.w); nisanla({ u: m.c % N + .5, v: (m.c / N | 0) + .5 }); }
  }
  const olay = (k, v) => { if (!basladi || !ctx.running) return; if (k === 'silah') silahSec(v); else if (k === 'ates') ates(); else if (k === 'hazir') hazir(); else if (k === 'karistir') { audio.sfx('tap'); karistir(); } else if (k === 'dondur') { if (evre === 'dizilis') dondur(diz.sec, -1); } else if (k === 'goz') { audio.sfx('tap'); haptic.tap(); if (sis) return sisBitir(false); if (!cal && evre === 'savas') bak(S.nerede === 'karsi' ? 'bizim' : 'karsi'); } };
  return {
    async preload() {
      U = arayuzKur(ctx.root, { ben: ctx.me, o: ctx.partner, A, olay }); U.kip('dizilis'); U.sira('Filonu gizle', '', 'ben'); const s = sahneKur(ctx, { N, renk: renk[ben], oRenk: renk[o] }); [S] = await Promise.all([s, sesler.yukle()]); deniz = null; const c = S.stage.canvas; ctx.listen(c, 'pointerdown', bas); ctx.listen(c, 'pointermove', e => { gez(e); if (surukleme?.t === 'nis') { const p = nokta(e); if (p) surukleme.p = { u: clamp(p.u, 0, N), v: clamp(p.v, 0, N) }; } }); ctx.listen(c, 'pointerup', birak); ctx.listen(c, 'pointercancel', birak);
      S.stage.onResize(() => olc()); olc(); const f = rastgeleFilo(Math.random, T, N); S.kur(1, gos[1], [], T, f); S.kur(0, gos[0], [], T); S.git('giris', 0); await S.stage.warm(); ctx.loop(kare, { always: true });
    },
    start() { basladi = true; ctx.onState('n', x => { partner.on = x?.on ? 1 : 0; if (partner.on) { partner.u = clamp(+x.u || 0, 0, N); partner.v = clamp(+x.v || 0, 0, N); } }); const c = audio.ctx; if (c) deniz = sesler.cal('deniz', { vol: .32, dongu: true }); C.on('durum', d => { if (d.t !== tur) turKur(); else gelen(d); }); if (ctx.isHost && !ctx.shared.get('r')) ctx.shared.set('r', { t: 0, ilk: ctx.rng('ilk')() < .5 ? 'A' : 'B' }); else C.yenile(); const y = ctx.shared.get('r'); if (y && tur < 0) C.yenile(); },
    pause(w) { surukleme = null; if (sis && w !== 'end') sisBitir(false); if (w === 'end') { bitti = true; deniz?.(1.2); if (d_()?.kazanan === ben && !bat[1].length && !ctx.solo && S) ctx.memory({ title: 'Yenilmez Filo', text: `${ad(ben)} tek gemi kaybetmeden denizi aldı.`, key: 'yenilmez', image: S.stage.snapshot(720) }); } },
    resume() { sonT = performance.now(); C.yenile(); },
    destroy() { bitti = true; deniz?.(.3); S?.dispose(); },
    skor() { const sk = ctx.shared.get('sk') || [], d = d_(); return A.hedef > 1 ? { A: sk.filter(x => x.w === 'A').length, B: sk.filter(x => x.w === 'B').length } : { A: d?.S.A.bat.length || 0, B: d?.S.B.bat.length || 0 }; },
    /** Bot, insanın canlandırmaları bitmeden hamle yapmasın */ mesgul: () => cal || kuyruk.length > 0,
    test: { autoplay(on, { zor = 'orta', hiz = .35 } = {}) { oto = on ? { zor, hiz } : null; }, get C() { return C; }, get S() { return S; }, get U() { return U; }, durum: () => ({ partner: partner.on, evre, tur, cal, kontrol, nerede: S?.nerede, silah, hedef, kuyruk: kuyruk.length, suan: suan?.id, olay: d_()?.olay.length, bat: bat.map(b => b.length) }), dizilisYap: karistir },
  };
}
export default { create, createBot: (ctx, view) => botKur(ctx, view) };
