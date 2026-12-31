// Tahta oyunu: kayıt → kural (motor.js) → sunum kuyruğu; dokunuş, süre, sürprizler, atışma. Belge: docs/oyunlar/words.md
import { h, clamp } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { icon } from '../../core/ui.js';
import { local } from '../../core/store.js';
import { createFx } from '../../shared/fx.js';
import { createAtisma } from '../../shared/atisma.js';
import { sozluk } from '../../shared/sozluk.js';
import * as M_ from './motor.js';
import { hamleler, karar, mayinYeri } from './zeka.js';
import { createMasa, Tas } from './masa.js';
import { RENK, gorsel } from './tas.js';
import { createHud } from './hud.js';
import { cal, ses, sesYukle } from './ses.js';
import { sozler, phrases } from './sozler.js';
import { gunun } from './gunun.js';
import { boyN, oku, kur, yarimOku, yarimYaz, yarimSil } from './kayit.js';

const { bak, uygula, gecerli, oteki, EL, puan, KARE, IDDIA } = M_;
const NEDEN = { hiza: 'Harfler tek sırada dursun', bosluk: 'Arada boş kare kalmasın', kopuk: 'Tahtadaki bir harfe değmeli', orta: 'İlk kelime ortadaki kalpten geçer', kisa: 'En az iki harf gerek', dolu: 'O kare dolu', bos: 'Önce harf koy' };
const KAREAD = { 1: 'H²: bu harfin puanı iki kat', 2: 'H³: bu harfin puanı üç kat', 3: 'K²: kelimenin puanı iki kat', 4: 'K³: kelimenin puanı üç kat', 5: 'Kalp: ilk kelime buradan geçer, iki kat' };
const FISILTI = 2, bitenler = new Set(); // sürdürülüp biten maçlar: rövanş aynı seçenekle gelir, yeni maç açılır

export function createTahta(ctx) {
  const P = ctx.params || {}, ben = ctx.role, o = ctx.partnerRole, yargic = ctx.solo || ctx.isHost, SURE = +P.sure || 0, N = boyN(P), oAd = ctx.partner.name, takim = ['fildisi', 'bambu', 'gece', 'gul'].includes(P.takim) ? P.takim : 'fildisi', bugun = P.devam ? (yarimOku(ctx, P.devam)?.g ?? gunun()) : gunun();
  const M = createMasa(ctx, { N, takim, kare: M_.duzen(N) }), L = M.L, fx = createFx(ctx, { zIndex: 8 });
  const hud = createHud(ctx, { gunun: bugun, on: { gonder: () => degis ? degisYolla() : gonder(), karistir: () => M.koyulan.length ? topla(true) : karistir(), degis: degisMod, pas: pasTikla, fisilti: fisilti, gecmis: gecmis, durt: durt } });
  const at = createAtisma(ctx, { sozler, capa: () => hud.avatar, capaYon: 'alt', y: 40 }); ctx.phrases(phrases);
  let s = null, bas = null, olu = false, basladi = false, calisiyor = false, siraAt = 0, b = null, degis = null, hiz = 1, bitis = false, kacan = null, pasT = 0, oto = false, otoIs = false, jokerde = false, beklAn = false, tikSn = 0, sonTut = 0, sonDurt = -9, gosterK = '', anlik = { A: 0, B: 0 }, yonSon = 1, onde = null, yavas = 1;
  const ogr = local.get('wordsIpucu', {}) || {}, ogren = k => { ogr[k] = (ogr[k] || 0) + 1; local.set('wordsIpucu', ogr); };
  const bekle = ms => new Promise(r => ctx.after(ms * yavas / hiz, r)), merkez = c => M.merkez(c), siram = () => !!s && !s.bitti && s.sira === ben && !calisiyor && basladi && ctx.running;

  // ---------- ıstaka ----------
  const bosYuva = (y = 0) => { let en = -1, d = 99; for (let i = 0; i < EL; i++) if (!M.eller[i] && Math.abs(i - y) < d) { d = Math.abs(i - y); en = i; } return en; };
  const ham = x => x.j ? '?' : x.h;
  const benim = () => [...M.eller.filter(Boolean), ...M.koyulan, ...(M.tut ? [M.tut] : [])];
  /** Tahta biriminden ekrana ve ekrandan tahtaya geçiş; görüntü sıçramaz */
  const ekrana = x => { const k = L.k * M.kam.z; x.x = M.X(x.x); x.y = M.Y(x.y); x.vx *= k; x.vy *= k; x.s = x.s * k / L.rt; x.olcek = L.rt; return x; };
  const tahtaya = x => { const k = L.k * M.kam.z; x.x = M.Xt(x.x); x.y = M.Yt(x.y); x.vx /= k; x.vy /= k; x.s = x.s * L.rt / k; x.olcek = 1; return x; };
  function rafa(x, i, sessiz) { if (x.j) { x.h = '?'; x.j = 0; } x.c = null; x.sirt = false; M.eller[i] = x; M.yuva(x, i); x.tk = 0; x.tr = 0; if (!sessiz) ses.kal(M.sesPan(M.yuvaX(i))); }
  function kaldir(x) { const i = M.koyulan.indexOf(x); if (i >= 0) { M.koyulan.splice(i, 1); ekrana(x); return true; } const j = M.eller.indexOf(x); if (j >= 0) M.eller[j] = null; return false; }
  const kareDolu = c => !!s.tas[c] || M.koyulan.some(x => x.c === c);
  function koy(x, c) {
    tahtaya(x); x.c = c; x.git(c % N + .5, (c / N | 0) + .5, 1); x.tk = 0; x.tr = 0; M.koyulan.push(x); if (s.sira !== ben && M.koyulan.length === 1 && (ogr.plan || 0) < 2) ogren('plan'); const [px, py] = merkez(c); ses.koy(M.sesPan(px)); haptic(12); ctx.after(70, () => { fx.ring(px, py, { r: L.k * M.kam.z * .85, width: 3, life: .32, color: RENK[ben] }); }); x.par = .55; yolla(true);
    const k = s.kare[c]; if (k && !ogr['k' + k]) { ogren('k' + k); hud.bant(KAREAD[k], { ton: 'altin', ms: 2400 }); }
    if (x.h === '?') { jokerde = true; hud.joker().then(v => { jokerde = false; if (olu) return; if (!M.koyulan.includes(x)) return; if (v) { x.h = v; x.j = 1; x.par = 1; M.uyan(); audio.sfx('magic', { vol: .5 }); } else { kaldir(x); rafa(x, bosYuva(3)); } degerlendir(); }); }
  }
  function topla(sesli) { if (!M.koyulan.length) return; const l = M.koyulan.slice(); l.forEach((x, i) => { kaldir(x); x.bek = i * .02; rafa(x, bosYuva(i), true); }); if (sesli) { cal('karistir', { vol: .6 }); haptic(10); } M.imlec = null; yolla(true); degerlendir(); }
  function karistir() { if (!s || M.tut) return; const l = M.eller.filter(Boolean); if (l.length < 2) return; const e = l.slice(); do l.sort(() => Math.random() - .5); while (l.every((x, i) => x === e[i]) && new Set(l.map(ham)).size > 1); M.eller.fill(null); const b0 = Math.floor((EL - l.length) / 2); l.forEach((x, i) => { M.eller[b0 + i] = x; x.vy -= 260 + Math.random() * 420; x.r += (Math.random() - .5) * .7; M.yuva(x, b0 + i); }); cal('karistir'); haptic([6, 24, 6, 24, 8]); }
  /** Kural durumuyla ıstakayı eşitle. nere: yeni gelenlerin çıktığı, gidenlerin vardığı nokta */
  function eslestir({ nereden, nereye, ani } = {}) {
    const iste = s.el[ben].slice(), fazla = []; for (const x of benim()) { const i = iste.indexOf(ham(x)); if (i >= 0) iste.splice(i, 1); else fazla.push(x); }
    for (const x of fazla) { if (M.tut === x) { M.tut = null; surD = null; M.hedef = null; } else kaldir(x); const [tx, ty] = nereye || hud.torbaYer(); x.git(tx, ty, .5); x.tk = 1; x.tcev = 0; M.ucan.push(x); ctx.after(520, () => { M.ucan = M.ucan.filter(q => q !== x); }); }
    iste.forEach((h_, n) => { const i = bosYuva(M.eller.filter(Boolean).length), [px, py] = nereden || hud.torbaYer(), x = new Tas({ h: h_, kim: ben, x: px, y: py, s: .5, olcek: L.rt, k: 1, tk: 0, cev: 0, tcev: 1 }); if (i < 0) return; M.eller[i] = x; M.yuva(x, i); if (ani) x.cev = 1, x.otur(); else { x.bek = n * .09; x.gizli = true; ctx.after(n * 90 + 260, () => { if (!olu) { ses.kal(M.sesPan(M.yuvaX(i))); haptic(5); } }); } });
    buzTaze(); M.uyan(); return iste.length;
  }
  function buzTaze() { const z = s.buz[ben]; if (!z) { M.buzlu = null; return; } if (M.buzlu && M.eller.includes(M.buzlu) && M.buzlu.h === z.h) return; M.buzlu = M.eller.find(x => x?.h === z.h) || null; if (!M.buzlu) { const x = M.koyulan.find(q => ham(q) === z.h); if (x) { kaldir(x); rafa(x, bosYuva(3)); M.buzlu = x; } } }

  // ---------- değerlendirme ve arayüz ----------
  const koyulu = () => M.koyulan.filter(x => x.h !== '?').map(x => [x.c, x.h, x.j ? 1 : 0]);
  function degerlendir() {
    if (!s) return; const k = koyulu(); b = k.length && !s.bitti ? bak(s, k, ben, w => sozluk.has(w)) : null; M.uyan();
    M.onizleme = b && b.kelimeler.length && !['hiza', 'bosluk'].includes(b.neden) ? { c: k.reduce((a, q) => q[0] % N >= a % N && q[0] / N <= a / N + .99 ? q[0] : a, k[0][0]), ok: b.ok, p: b.p } : null; arayuz();
  }
  function arayuz() {
    if (!s) return; const bende = siram() && !s.bekle, plan = !calisiyor && !!M.koyulan.length && !bende && !s.bitti && s.sira !== ben;
    hud.dugme({ acik: bende, koyulu: M.koyulan.length, puan: b?.p, ok: b?.ok, degis: s.torba.length >= EL, fisilti: FISILTI - fisN(), degisN: degis ? degis.size : null, plan });
    M.sec = null; const hm = s.st.A.kelime + s.st.B.kelime; let t = null, op = {};
    if (!basladi || s.bitti) { hud.bant(null); return; }
    if (degis) { t = degis.size ? `${degis.size} harf seçtin, sıran geçer` : 'Değiştireceğin harflere dokun'; op = { ton: 'altin' }; }
    else if (b) { if (b.kelimeler.length && b.neden !== 'hiza' && b.neden !== 'bosluk' && (b.neden === 'sozluk' || b.ok)) { t = b.kelimeler.slice(0, 4).map(x => h('span.kk-kl', { class: x.ok ? 'ok' : 'yok' }, x.k, h('i', x.ok ? x.p : '?'))); const ek = [b.bulut && '×2', b.yedi && '7 harf +' + b.yedi, b.seriP && `seri +${b.seriP}`, b.gunun && 'günün +30'].filter(Boolean); if (ek.length && b.ok) t.push(h('span.kk-ke', ek.join(' · '))); op = { ton: b.ok ? 'iyi' : 'kotu', k: 'w' + b.kelimeler.map(x => x.k + x.ok).join() + b.p }; } else { t = NEDEN[b.neden]; op = { ton: 'uyar' }; } }
    else if (s.bekle && s.sira === ben) { t = 'Mayını göm: boş bir kareye dokun'; op = { ton: 'altin' }; }
    else if (s.bekle) { t = `${oAd} mayın gömüyor, gözünü ayırma`; op = { ton: 'o' }; }
    else if (calisiyor) return;
    else if (s.sira === ben) { t = !hm && (ogr.koy || 0) < 3 ? 'Harfe dokun ya da kalbe sürükle' : (ogr.koy || 0) < 4 ? 'Kareye dokun, sonra harflere' : s.yildiz.length && (ogr.yildiz || 0) < 2 ? 'Yıldızın üstüne harf koy, sürpriz çıksın' : s.bulut?.kim === ben ? 'Altın buluta değen söz iki kat' : !s.torba.length ? 'Torba bitti: harfini ilk bitiren kazançlı' : 'Sıra sende'; op = { ton: 'ben' }; }
    else if (iddiaAcik()) { t = [L.kucuk ? icon('dices', 19) : h('span.kk-il', 'Sence kaç yapar?'), ...IDDIA.map((x, q) => h('button.kk-ic', { 'aria-label': `İddia: ${x[3]} puan yapar, tutarsa artı ${x[2]}`, onclick: () => iddiaGir(q) }, x[3], h('i', '+' + x[2])))]; op = { ton: 'iddia', k: 'q' + s.n }; }
    else { const q = IDDIA[iddiam()], bk = (ogr.plan || 0) < 2 && hm > 1; t = q ? `İddian ${q[3]} · ${bk ? 'beklerken sen de diz' : 'bakalım'}` : M.hayalet.size ? `${oAd} diziyor` : bk ? 'Beklerken sen de diz, plan kur' : `${oAd} düşünüyor`; op = { ton: 'o' }; }
    hud.bant(t, op);
  }
  // ---------- iddia ----------
  const iddiam = () => ctx.shared.get('q/' + s.n), iddiaAcik = () => s.surpriz && s.n > 0 && !s.bitti && s.sira === o && !s.bekle && !M.hayalet.size && iddiam() == null;
  function iddiaGir(q) { if (!s || calisiyor || !iddiaAcik() || !ctx.running) return arayuz(); ctx.shared.set('q/' + s.n, q); audio.sfx('coin', { vol: .6 }); haptic([10, 24, 14]); if (!ogr.iddia) { ogren('iddia'); hud.bant(`${IDDIA[q][3]} yaparsa +${IDDIA[q][2]} senin`, { ton: 'altin', ms: 2200 }); } arayuz(); }
  function hudTaze() {
    if (!s) return; hud.sira(s.bitti ? null : s.sira); hud.torba(s.torba.length); for (const r of ['A', 'B']) { hud.seri(r, s.seri[r]); hud.durum(r, [s.buz[r] && 'buz', s.yarim[r] && 'yarim', s.bulut?.kim === r && 'bulut'].filter(Boolean)); }
    const x = s.kayit[s.kayit.length - 1]; hud.serit(x ? [h('b', { class: x.p }, ctx.players[x.p].name), h('span', x.t === 'k' ? x.k[0] : x.t === 'p' ? 'pas geçti' : `${x.n} harf değiştirdi`), x.t === 'k' ? h('strong', '+' + x.puan) : null].filter(Boolean) : null); if (s.gunBulan) hud.gununBitti(s.gunBulan);
    M.yildiz = s.yildiz.slice(); M.mayin = s.mayin.filter(m => m.kim === ben); M.bulut = s.bulut ? { ...s.bulut, a: M.bulut?.m === s.bulut.m ? M.bulut.a : 0 } : null; miniTaze(); M.uyan();
  }
  const miniTaze = () => { if (s) hud.mini(s.el[o].length, M.hayalet.size, !!M.uzaktanTut); };
  const ondeBak = () => { const f = s.puan.A - s.puan.B, r = f ? (f > 0 ? 'A' : 'B') : null; hud.onde(r); if (r && onde && r !== onde && s.n > 4) { ctx.after(900, () => at.an('one', { kim: r })); } if (r) onde = r; };

  // ---------- canlı görüntü: harf göstermeden ----------
  function yolla(hemen) { if (!s || s.bitti) return; const t = performance.now(); if (!hemen && t - sonTut < 60) return; sonTut = t; const tt = M.tut && s.sira === ben ? [+M.Xt(M.tut.x).toFixed(2), +M.Yt(M.tut.y).toFixed(2)] : null; ctx.state('el', { n: s.n, c: s.sira === ben ? M.koyulan.map(x => x.c) : [], t: tt }); }
  ctx.onState('el', e => {
    if (!s || !e || s.sira !== o || calisiyor || e.n !== s.n) return; const yeniC = new Set(e.c || []);
    for (const [c, x] of M.hayalet) if (!yeniC.has(c)) { M.hayalet.delete(c); ekrana(x); const [tx, ty] = hud.oYer(); x.git(tx, ty, .4); M.ucan.push(Object.assign(x, { sirt: true })); ctx.after(360, () => { M.ucan = M.ucan.filter(q => q !== x); }); }
    for (const c of yeniC) if (!M.hayalet.has(c) && Number.isInteger(c) && !s.tas[c]) { const x = M.uzaktanTut || new Tas({ h: '', kim: o, olcek: 1, x: M.Xt(hud.oYer()[0]), y: M.Yt(hud.oYer()[1]), s: .7, k: .6 }); M.uzaktanTut = null; x.git(c % N + .5, (c / N | 0) + .5, 1); x.tk = 0; M.hayalet.set(c, x); ctx.after(160, () => { if (!olu) ses.koy(M.sesPan(M.X(c % N)), .4); }); const m = M.koyulan.find(q => q.c === c); if (m) { kaldir(m); rafa(m, bosYuva(3)); degerlendir(); } }
    if (e.t) { const u = M.uzaktanTut ||= new Tas({ h: '', kim: o, olcek: 1, x: M.Xt(hud.oYer()[0]), y: M.Yt(hud.oYer()[1]), k: .8, tk: 1 }); u.git(clamp(e.t[0], -1, N + 1), clamp(e.t[1], -3, N + 1.2), 1); } else if (M.uzaktanTut) M.uzaktanTut = null; miniTaze(); M.uyan(); arayuz();
  });

  // ---------- hamle ----------
  const yaz = m => { if (!s || s.bitti || s.sira !== ben || !gecerli(s, m, ben)) return false; ctx.shared.set('m/' + s.n, { ...m, ...(m.t !== 'm' && iddiam() != null ? { q: iddiam() } : {}), z: Math.round(ctx.time() * 10) / 10 }); return true; };
  function gonder() {
    if (!siram() || s.bekle || jokerde) return; if (!b) return hud.bant('Önce harflerini diz', { ton: 'uyar', ms: 1500 });
    if (!b.ok) { cal('yanlis'); haptic([20, 40, 20]); for (const x of M.koyulan) x.r = (Math.random() < .5 ? -1 : 1) * .16; if (b.neden === 'sozluk') { const k = b.kotu[0], ayip = sozluk.info(k)?.neden === 'ayip'; hud.bant(ayip ? 'Bu kelimeyi sayamayız' : `“${k}” sözlükte yok`, { ton: 'kotu', ms: 2100 }); if (!ayip) { ctx.send('olmaz', { k }); at.an('olmaz', { kim: ben }); } } else hud.bant(NEDEN[b.neden], { ton: 'uyar', ms: 2000 }); return; }
    ogren('koy'); if (b.yildiz.length) ogren('yildiz'); M.imlec = null; yaz({ t: 'k', p: koyulu() });
  }
  function degisMod() { if (!siram() || s.bekle) return; if (degis) { for (const x of degis) x.ty = M.yuvaY(); degis = null; return arayuz(); } if (s.torba.length < EL) return hud.bant('Torbada yeterli harf kalmadı', { ton: 'uyar', ms: 1600 }); topla(); degis = new Set(); arayuz(); }
  function degisYolla() { if (!siram() || !degis?.size) return; const i = [...degis].map(ham); degis = null; yaz({ t: 'd', i }); }
  function pasTikla() { if (!siram() || s.bekle) return; const t = performance.now(); if (t - pasT < 2600) { pasT = 0; topla(); return yaz({ t: 'p' }); } pasT = t; hud.bant('Sıranı vermek için bir daha dokun', { ton: 'uyar', ms: 2400 }); }
  const fisN = () => (ctx.shared.get(ben + '.f') || 0) + (bas?.f?.[ben] || 0); // sürdürülen maçta önceki oturumda alınanlar da sayılır
  async function fisilti() {
    if (!siram() || s.bekle || otoIs) return; const k = ctx.shared.get(ben + '.f') || 0; if (fisN() >= FISILTI) return; otoIs = true; topla(); M.uzaklas(); hud.bant('Kulağına bir şey fısıldanıyor…', { ton: 'altin', ms: 1600 }); audio.sfx('magic', { vol: .5 }); const n = s.n; let l = await hamleler(s, ben, { yay: .5, uz: 7 }, () => olu); if (!l.length) l = await hamleler(s, ben, { yay: .15, uz: 8 }, () => olu); otoIs = false; if (olu || !siram() || s.n !== n) return;
    if (!l.length) return hud.bant(s.torba.length >= EL ? 'Bu harflerden söz çıkmadı, değiştirmeyi dene' : 'Bu harflerden söz çıkmadı, pas geçebilirsin', { ton: 'uyar', ms: 2600 }); ctx.shared.set(ben + '.f', k + 1); l.sort((a, c) => c.p - a.p); dizTas(l[Math.min(l.length - 1, Math.floor(l.length * .12))].koy); ctx.send('fisilti', 1); at.an('fisilti', { kim: ben });
  }
  /** Taşları sırayla tahtaya uçur (fısıltı ve otomatik oyuncu) */
  async function dizTas(l, ara = 130) { for (const [c, k, j] of l) { const x = M.eller.find(q => q && q !== M.buzlu && ham(q) === (j ? '?' : k)); if (!x || olu) return false; kaldir(x); if (j) { x.h = k; x.j = 1; } x.k = .7; koy(x, c); degerlendir(); await bekle(ara); } degerlendir(); return true; }
  function durt() { if (!s || s.bitti || s.sira !== o || !ctx.running) return; const t = ctx.time(); if (t - sonDurt < 6) return; sonDurt = t; cal('durt', { vol: .6 }); haptic(15); ctx.send('durt', 1); hud.bant(`${ctx.ek('i')} dürttün`, { ton: 'o', ms: 1400 }); at.an('durt', { kim: ben }); }
  ctx.on('durt', () => { if (!s || s.bitti) return; cal('durt'); haptic([25, 60, 25]); M.sarsinti(.55); for (const x of M.eller) if (x) { x.vy -= 380 + Math.random() * 200; x.r = (Math.random() - .5) * .3; } hud.bant(`${oAd} dürttü: hadi ama!`, { ton: 'o', ms: 2000 }); at.an('durt', { kim: o }); });
  ctx.on('olmaz', e => { if (typeof e?.k !== 'string') return; cal('yanlis', { vol: .5 }); hud.bant(`${oAd} “${e.k.slice(0, 13)}” dedi, sözlük kabul etmedi`, { ton: 'kotu', ms: 2600 }); at.an('olmaz', { kim: o }); });
  ctx.on('fisilti', () => { hud.bant(`${oAd} fısıltı aldı`, { ton: 'altin', ms: 2000 }); at.an('fisilti', { kim: o }); });
  function gecmis() { if (!s) return; const g = {}; for (const k of [...s.torba, ...s.el[o]]) g[k] = (g[k] || 0) + 1; hud.gecmis({ kayit: s.kayit, gorunmeyen: g, N }); }

  // ---------- kayıt → kural → sunum ----------
  async function ilerle() {
    if (!s || olu || calisiyor || !basladi) return; calisiyor = true;
    try { for (;;) { const m = oku(ctx, s.n), r = s.sira; if (!m || s.bitti) break; if (!gecerli(s, m, r)) { console.warn('kelime: geçersiz hamle', JSON.stringify(m)); break; } let bek = 0; while (oku(ctx, s.n + 1 + bek)) bek++; hiz = 1 + Math.min(3, bek * .7); degis = null; if (r === ben && m.t === 'k') kacanBul(M_, s, m); anlik = { ...s.puan }; const gecId = r !== ben && m.t !== 'm' && m.q == null && iddiam() != null, ev = uygula(s, m); if (yargic) s.bitti ? yarimSil(ctx, bas.id) : yarimYaz(ctx, bas, s); siraAt = m.z ?? ctx.time(); beklAn = false; tikSn = 0; arayuz(); for (const e of ev) { await SUN[e.e]?.(e, ev, m); if (olu) return; } if (gecId) hud.bant('İddian geç ulaştı, sayılmadı', { ton: 'uyar', ms: 1900 }); } } catch (x) { console.error(x); } finally { calisiyor = false; hiz = 1; }
    if (!olu) dinlen();
  }
  function dinlen(ilk) {
    M.uzaktanTut = null; for (const [, x] of M.hayalet) M.ucan = M.ucan.filter(q => q !== x); M.hayalet.clear(); siraAt = ilk ? siraAt : Math.min(ctx.time(), siraAt + 14); eslestir(ilk ? { ani: ilk === 'ani' } : {}); hudTaze(); for (const r of ['A', 'B']) hud.puan(r, s.puan[r], ilk); ondeBak(); degerlendir();
    if (s.bitti) return bitir(); if (s.sira === ben) { M.parla = null; if (!ilk) { audio.sfx('collect', { vol: .55, pitch: 1.1 }); haptic([12, 40, 18]); } if (s.bekle && ogr.mayin == null) ogren('mayin'); } else if (M.z > 1) M.uzaklas(); if (!ilk && L.kucuk && !ogr.iddia && iddiaAcik()) hud.bant('Sence kaç puan yapar? İddiaya gir', { ton: 'altin', ms: 2000 }); yolla(true); if (oto) { otoHamle(); if (iddiaAcik() && Math.random() < .7) ctx.after(350 * yavas, () => iddiaGir(Math.random() * 3 | 0)); }
  }
  /** Bu eldeki en parlak kaçan sözü maç sonunda göster */
  function kacanBul(_, s0, m) { const k = structuredClone(s0), p = bak(s0, m.p, ben).p; setTimeout(() => hamleler(k, ben, { yay: .3, uz: 9 }, () => olu).then(l => { for (const x of l) if (x.p > p + 8 && x.p > (kacan?.p || 0)) kacan = { k: x.k, p: x.p }; }).catch(() => {}), 2500); }
  const ortasi = c => { const p = c.map(merkez); return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]; };
  const ad = r => ctx.players[r].name;

  const SUN = {
    async kelime({ p, koy: ky, b: w, kaz, sonra, once }) {
      const bn = p === ben; M.imlec = null; M.onizleme = null; hud.bant(null); if (!bn && M.z > 1) M.uzaklas(); M.uzaktanTut = null; const tas = [];
      if (bn) { for (const [c, k, j] of ky) { let x = M.koyulan.find(q => q.c === c); if (x) M.koyulan.splice(M.koyulan.indexOf(x), 1); else { x = M.eller.find(q => q && ham(q) === (j ? '?' : k)); if (x) { kaldir(x); tahtaya(x); } else x = new Tas({ olcek: 1, x: c % N + .5, y: N + 1, k: 1 }); } Object.assign(x, { h: k, j, kim: ben, c }); x.git(c % N + .5, (c / N | 0) + .5, 1); x.tk = 0; M.taslar.set(c, x); tas.push(x); } topla(); degerlendir(); cal('kilit', { vol: .7 }); haptic(18); }
      else { for (const [c, k, j] of ky) { const m = M.koyulan.find(q => q.c === c); if (m) { kaldir(m); rafa(m, bosYuva(3)); } let x = M.hayalet.get(c); if (!x) { const [ox, oy] = hud.oYer(); x = new Tas({ olcek: 1, x: M.Xt(ox), y: M.Yt(oy), s: .6, k: .8 }); x.git(c % N + .5, (c / N | 0) + .5, 1); x.tk = 0; } M.hayalet.delete(c); Object.assign(x, { h: k, j, kim: o, cev: 0, tcev: 0, c }); M.taslar.set(c, x); tas.push(x); } M.hayalet.clear(); hud.mini(s.el[o].length); await bekle(ky.length > 3 ? 260 : 200); for (const x of tas) { x.tcev = 1; ses.koy(M.sesPan(M.X(x.x)), .8); x.par = .4; await bekle(95); } haptic(10); await bekle(180); }
      M.son = { c: w.kelimeler[0].c, kim: p, a: 1 };
      let t = 0; for (const [i, q] of w.kelimeler.entries()) { const [x, y] = ortasi(q.c); M.parla = { c: q.c, renk: '#ffd27a', a: 1 }; for (const c of q.c) { const z = M.taslar.get(c); if (z) { z.par = .85; z.s = 1.16; } } audio.chime(i * 2 + (q.p > 20 ? 3 : 0)); t += q.p; fx.text(x, y - L.k * .5, '+' + q.p, { size: clamp(20 + q.p * .5, 22, 44) }); haptic(8); await bekle(w.kelimeler.length > 1 ? 380 : 300); }
      const [x0, y0] = ortasi(w.kelimeler[0].c), ek = [w.bulut && ['Altın Bulut ×2', '#ffe9a8'], w.yedi && [`Yedi harf +${w.yedi}`, '#ffd27a'], w.seriP && [`Seri ×${w.seri} +${w.seriP}`, '#ff9a5c'], w.gunun && ['Günün sözü +30', '#fff0b8']].filter(Boolean); for (const [i, e] of ek.entries()) { fx.text(x0, y0 + L.k * (y0 > L.iy + L.ic * .8 ? -2.2 : 2.1), e[0], { color: e[1], size: 21, life: 1.2, rise: 26 }); audio.chime(6 + i * 2); await bekle(420); }
      if (w.yedi) { for (const x of tas) { x.altin = true; x.par = 1; } cal('yedi'); fx.success(x0, y0, 1.5); fx.confetti(); fx.flash('#ffd27a', .4); M.sarsinti(.6); haptic([30, 40, 30, 40, 80]); at.duyur('YEDİDE YEDİ!', { ton: 'altin', alt: `${ad(p)} ıstakayı boşalttı` }); at.an('yedili', { kim: p, onem: true }); await bekle(1100); ctx.after(5200, () => { for (const x of tas) { x.altin = false; x.par = .6; } M.uyan(); }); }
      else if (w.p >= 38) { fx.success(x0, y0, clamp(w.p / 34, .8, 1.6)); M.sarsinti(.35); haptic([20, 30, 40]); if (p === ben) fx.flash('#ffd27a', .22); at.duyur(w.p >= 80 ? 'DESTAN!' : w.p >= 55 ? 'ŞAHESER!' : 'SÖZ USTASI!', { kim: p, alt: `${w.ana} · ${w.p} puan` }); at.an('buyuk', { kim: p, onem: true }); await bekle(700); }
      else if (w.p >= 25) { fx.success(x0, y0, .55); fx.text(x0, y0 + L.k * (y0 > L.iy + L.ic * .8 ? -2.2 : 2.1), ['Şık söz!', 'Mis gibi!', 'Helal!', 'Ağza sağlık!', 'Cuk oturdu!'][s.n % 5], { color: RENK[p], size: 24, life: 1.1, rise: 24 }); haptic([14, 24, 20]); audio.sfx('star', { vol: .5 }); await bekle(320); }
      if (w.gunun) { cal('altin'); hud.gununBitti(p); at.duyur('GÜNÜN SÖZÜ!', { ton: 'altin', alt: `${bugun} · ${ad(p)} +30` }); at.an('gunun', { kim: p, onem: true }); if (yargic && !ctx.solo) ctx.progress.set('gunun', { k: bugun, kim: p }); await bekle(700); }
      else if (!w.yedi && w.p < 38) { if (w.seriP) at.an('seri', { kim: p }); else if (w.p <= 6) at.an('kucuk', { kim: p }); }
      if ((w.yedi || w.p >= 70) && p === ben) try { ctx.memory({ title: w.yedi ? 'Yedi harf birden!' : 'Destansı söz!', text: `${ctx.me.name}, ${ctx.partner.name} ile oynarken “${w.ana}” dedi: ${w.p} puan.`, key: 'soz', image: M.tablo(w.ana, `${w.p} puan · ${ctx.me.name}`, ben) }); } catch {}
      if (kaz === w.p) { ucur(x0, y0, p, w.p); await bekle(420); hud.puan(p, sonra[p]); } void once; await bekle(160);
    },
    async mayinPatladi({ c, kayip, kim, puan: sn }) {
      const [x, y] = merkez(c), hk = kim, bs = oteki(kim); cal('patla'); M.sarsinti(1.3); haptic([60, 40, 90]); fx.flash('#ff7a6a', .5); fx.burst(x, y, { count: 34, colors: ['#ffb35c', '#ff7a4a', '#fff0c8', '#7a6a8a'], speed: [120, 520], size: [8, 26], life: [.4, 1.1], gravity: 260 }); fx.ring(x, y, { r: 150, color: '#ffb35c', width: 12 }); for (const [q, t] of M.taslar) { const d = Math.hypot(q % N - c % N, (q / N | 0) - (c / N | 0)); if (d < 3.2) { t.vy -= (3.4 - d) * 4; t.r = (Math.random() - .5) * .5; } }
      at.duyur('BUM!', { ton: 'kirmizi', alt: `Mayın! ${kayip} puan ${kim === ben ? 'sana geçti' : ctx.ek('e') + ' geçti'}` }); at.an('mayinBas', { kim: bs, onem: true }); await bekle(650); ucur(x, y, hk, kayip); await bekle(420); for (const r of ['A', 'B']) hud.puan(r, sn[r]); await bekle(600);
    },
    async iddia({ kim, q, dogru, odul, v, puan: sn }) {
      const bn = kim === ben, x = IDDIA[q][3]; if (!dogru) { hud.bant(bn ? `İddian ${x} idi, tutmadı` : `${oAd} ${x} demişti, yanıldı`, { ton: bn ? 'o' : 'iyi2', ms: 2000 }); if (q === 0 && v >= 25) at.an('iddiaYat', { kim: oteki(kim) }); return; }
      cal('altin', { vol: .55 }); const [px, py] = hud.puanYer(kim); fx.sparks(px, py, { count: 16 }); hud.puan(kim, sn[kim]); if (bn) haptic([14, 30, 20]); hud.bant(bn ? `Bildin! İddiadan +${odul}` : `${oAd} ${x} demişti, bildi: +${odul}`, { ton: 'altin', ms: 2300 }); at.an('iddia', { kim }); await bekle(420);
    },
    async mayinSok({ c }) { const [x, y] = merkez(c); fx.text(x, y, 'Mayın söküldü', { size: 18, color: '#cfe0ff' }); await bekle(300); },
    async buzCoz() { cal('buz', { vol: .5, pitch: 1.3 }); buzTaze(); hudTaze2(); },
    async bulutBitti() { M.bulut = null; M.uyan(); },
    async surpriz(e) {
      const { p, k, c } = e, bn = p === ben, oIn = ctx.ek('in'), [x, y] = merkez(c); M.yildiz = M.yildiz.filter(q => q !== c); M.uyan(); audio.sfx('unlock', { vol: .8 }); fx.sparks(x, y, { count: 26 }); fx.ring(x, y, { r: 110 }); haptic([14, 30, 24]); await bekle(260);
      const T = { mayin: [bn ? `Boş bir kareye göm. ${oAd} basarsa puanın yarısı senin.` : 'Bir kareye gömecek. Bastığın yere dikkat!'], cal: [bn ? `${oIn} ıstakasından bir harf kapıyorsun.` : 'Istakandan bir harf uçuyor!'], buz: [bn ? `${oIn} en değerli harfi iki tur dondu.` : 'En değerli harfin iki tur dondu.'], bulut: [bn ? 'İki tur boyunca buluta değen sözün iki kat.' : `Bulut ${oIn}. Karelerini kapatabilirsin.`], yarim: [bn ? `${oIn} sıradaki süresi yarıya indi.` : 'Sıradaki süren yarıya indi. Çabuk ol!'], bahsis: [`Kasadan ${e.odul} puan, güle güle harca.`], tekrar: [bn ? 'Sıra yine sende. Coş!' : 'Sıra yine onda. Bekleyeceksin.'], takas: ['Istakalar yer değiştiriyor. Hayırlısı!'] }[k][0];
      const kap = hud.surpriz(k, p, T); audio.sfx('door', { vol: .5 }); await bekle(1750); kap(); await bekle(150);
      if (k === 'bahsis') { cal('altin', { vol: .7 }); ucur(L.W / 2, L.H * .42, p, e.odul); await bekle(380); hud.puan(p, e.puan[p]); at.an('yildiz', { kim: p }); }
      else if (k === 'buz') { cal('buz'); buzTaze(); if (!bn && M.buzlu) { M.buzlu.vy -= 300; fx.burst(M.buzlu.x, M.buzlu.y, { count: 18, colors: ['#dff6ff', '#8fdcff'], speed: [40, 200] }); } at.an('buz', { kim: p }); }
      else if (k === 'cal') { cal('miknatis'); haptic([20, 30, 40]); const oy = hud.oYer(); if (bn) { const x2 = new Tas({ h: e.h, kim: ben, x: oy[0], y: oy[1], s: .5, olcek: L.rt, k: 1, cev: 1 }), i = bosYuva(3); if (i >= 0) { M.eller[i] = x2; M.yuva(x2, i); x2.sert = .4; ctx.after(700, () => { x2.sert = 1; }); } } else { const x2 = M.koyulan.find(q => ham(q) === e.h) || M.eller.find(q => q && ham(q) === e.h); if (x2) { kaldir(x2); x2.sert = .35; x2.git(oy[0], oy[1], .55); x2.tk = 1; M.ucan.push(x2); ctx.after(720, () => { M.ucan = M.ucan.filter(q => q !== x2); }); } } at.an('cal', { kim: p }); await bekle(620); }
      else if (k === 'bulut') { M.bulut = { ...s.bulut, a: 0 }; if (!s.bulut) M.bulut = null; audio.sfx('magic'); at.an('yildiz', { kim: p }); }
      else if (k === 'yarim') { audio.sfx('tick'); at.an('yildiz', { kim: p }); }
      else if (k === 'tekrar') at.an('yildiz', { kim: p });
    },
    async cek({ p }, ev) { if (p === ben && !ev.some(e => e.e === 'takasOldu')) { hud.torba(s.torba.length); if (eslestir()) { hud.torbaZip(); cal('torba', { vol: .5 }); await bekle(320); } } else { hud.torba(s.torba.length); hud.mini(s.el[o].length); } },
    async takasOldu({ p }) { cal('miknatis', { pitch: .8 }); topla(); const oy = hud.oYer(); at.duyur('ISTAKA TAKASI!', { ton: 'altin' }); at.an('takas', { kim: p, onem: true }); for (const [i, x] of M.eller.entries()) if (x) { M.eller[i] = null; x.git(oy[0], oy[1], .5); x.tk = 1; x.bek = i * .05; M.ucan.push(x); } await bekle(620); M.ucan = []; eslestir({ nereden: oy }); await bekle(700); },
    async yildizDogdu({ c }) { M.yildiz.push(c); M.yildizDog.set(c, 0); M.uyan(); await bekle(150); },
    async mayinKondu({ p, c }) { cal('kilit', { pitch: .8 }); if (p === ben) { M.mayin = s.mayin.filter(m => m.kim === ben); const [x, y] = merkez(c); fx.ring(x, y, { r: 60, color: '#ff8fc4' }); hud.bant('Mayın gömüldü. Belli etme!', { ton: 'altin', ms: 1700 }); } else hud.bant(`${oAd} bir yere mayın gömdü`, { ton: 'kotu', ms: 2400 }); haptic(20); at.an('mayinKoy', { kim: p, onem: true }); await bekle(500); },
    async bekle() { },
    async degis({ p, n }) { cal('torba'); haptic(10); if (p === ben) { eslestir(); hud.torbaZip(); await bekle(500); } else { hud.bant(`${oAd} ${n} harf değiştirdi`, { ton: 'o', ms: 1900 }); await bekle(500); } at.an('degis', { kim: p }); },
    async pas({ p, sure }) { audio.sfx('whoosh', { vol: .6 }); if (p === ben) topla(); hud.bant(p === ben ? (sure ? 'Süre doldu, sıra geçti' : 'Sıranı verdin') : `${oAd} ${sure ? 'süreyi doldurdu' : 'pas geçti'}`, { ton: p, ms: 1900 }); at.an('pas', { kim: p }); await bekle(600); },
    async sira({ yine }) { if (!s.torba.length && !s.son10) { s.son10 = 1; at.duyur('TORBA BİTTİ', { ton: 'mavi', alt: 'Harfini ilk bitiren kalanları kapar' }); at.an('son', { kim: s.sira }); } void yine; },
    async bitti({ neden, kalan, once, sonra }) { hud.sira(null); topla(); audio.duck?.(.5); const dus = { A: sonra.A - once.A, B: sonra.B - once.B }; hud.son({ el: s.el, dus, neden, bitiren: neden === 'el' ? (kalan.A ? 'B' : 'A') : null, sonra, kacan }); for (const r of ['A', 'B']) hud.puan(r, sonra[r]); cal('kilit'); await bekle(bitis ? 0 : 4600); audio.duck?.(1); },
  };
  const hudTaze2 = () => hudTaze();
  function ucur(x, y, r, p) { const [tx, ty] = hud.puanYer(r); for (let i = 0; i < clamp(p / 5 | 0, 2, 7); i++) fx.fly(x + (Math.random() - .5) * 30, y + (Math.random() - .5) * 20, tx, ty, { shape: 'star', color: '#ffd27a', size: 20, dur: .42 + i * .035, bend: 60, delay: i * .03 }); audio.sfx('swoosh', { vol: .4, pitch: 1.2 }); }
  function bitir() {
    if (bitis) return; bitis = true; bitenler.add(bas.id); if (!yargic) return; const A = s.st.A, B = s.st.B, w = M_.kazanan(s), en = A.enP >= B.enP ? ['A', A] : ['B', B], uz = A.uzun.length >= B.uzun.length ? A.uzun : B.uzun;
    ctx.finish({ winner: w, points: { ...s.puan }, stats: [{ label: 'En yüksek söz', value: en[1].enK ? `${en[1].enK} · ${en[1].enP}` : '–' }, { label: 'En uzun söz', value: uz || '–' }, ...(A.iddia + B.iddia ? [{ label: 'Tutan iddia', value: `${A.iddia} – ${B.iddia}` }] : []), { label: 'Söylenen söz', value: `${A.kelime} – ${B.kelime}` }, ...(s.surpriz ? [{ label: 'Açılan yıldız', value: `${A.yildiz} – ${B.yildiz}` }] : []), ...(A.yedi + B.yedi ? [{ label: 'Yedi harf birden', value: `${A.yedi} – ${B.yedi}` }] : [])], text: s.gunBulan ? `Günün sözü ${bugun}: ${ad(s.gunBulan)} buldu.` : undefined });
  }

  // ---------- süre ----------
  function tik() {
    if (!s || !basladi || s.bitti) return; if (calisiyor) { hud.sure(1, null, s.sira); return; } const gec = ctx.time() - siraAt, lim = SURE ? SURE * (s.yarim[s.sira] ? .5 : 1) : 0;
    if (!beklAn && gec > (SURE ? Math.min(40, SURE * .55) : 45)) { beklAn = true; at.an('bekle', { kim: s.sira }); } if (!lim) return hud.sure(1, null, s.sira);
    const kal = s.bekle ? Math.min(20, lim) - gec + 0 : lim - gec; hud.sure(clamp(kal / lim, 0, 1), Math.max(0, kal), s.sira); const sn = Math.ceil(kal); if (sn <= 10 && sn > 0 && sn !== tikSn) { tikSn = sn; if (s.sira === ben) { audio.sfx('tick', { vol: .5 + (10 - sn) * .05, pitch: sn <= 3 ? 1.3 : 1 }); if (sn <= 5) haptic(8); if (sn === 10) hud.bant('Son on saniye!', { ton: 'kotu', ms: 1500 }); } }
    if (kal <= 0 && s.sira === ben && ctx.running && !otoIs) { birak(true); degis = null; if (s.bekle) return void yaz({ t: 'm', c: mayinYeri(s) }); if (b?.ok && !jokerde) return void yaz({ t: 'k', p: koyulu() }); topla(); yaz({ t: 'p', s: 1 }); }
  }

  // ---------- dokunuş ----------
  const pts = new Map(); let surD = null, kis = null, kay = null;
  const yer = e => { const r = ctx.root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const rafBul = (x, y) => { if (y < L.ry - 4 || y > L.ry + L.rh + 6) return -1; const i = Math.round((x - L.rx - L.rw / 2) / (L.rt * 1.03) + (EL - 1) / 2); return i >= 0 && i < EL ? i : -1; };
  function bas_(e) {
    if (!s || s.bitti || !basladi) return; audio.ready?.(); const [x, y] = yer(e); pts.set(e.pointerId, { x, y, x0: x, y0: y, t: performance.now() }); try { M.cv.setPointerCapture(e.pointerId); } catch {}
    if (pts.size === 2 && !M.tut) { surD = null; kay = null; const [a, c] = [...pts.values()]; kis = { d: Math.hypot(a.x - c.x, a.y - c.y), z: M.z, x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }; return; } if (pts.size > 1) return;
    const i = rafBul(x, y), t = i >= 0 ? M.eller[i] : null; if (t) { surD = { t, i, id: e.pointerId, x0: x, y0: y }; t.ts = 1.06; haptic(5); M.uyan(); return; }
    if (M.tahtada(x, y)) { const c = M.kareBul(x, y), k = M.koyulan.find(q => q.c === c); if (k) { surD = { t: k, c, id: e.pointerId, x0: x, y0: y }; haptic(5); return; } kay = { id: e.pointerId, x, y, x0: x, y0: y, c }; }
  }
  function oynat(e) {
    const p = pts.get(e.pointerId); if (!p) return; const [x, y] = yer(e); p.x = x; p.y = y;
    if (kis && pts.size > 1) { const [a, c] = [...pts.values()], d = Math.hypot(a.x - c.x, a.y - c.y), mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2; M.yakinlas(kis.z * d / kis.d, mx, my, true); M.kayma(mx - kis.x, my - kis.y); kis.x = mx; kis.y = my; return; }
    if (surD?.id === e.pointerId) {
      if (!M.tut) { if (Math.hypot(x - surD.x0, y - surD.y0) < 8 || degis) return; if (surD.t === M.buzlu) { if (!surD.buz) { surD.buz = 1; buzUyar(); } return; } kaldir(surD.t); M.tut = surD.t; M.tut.tk = 1; M.imlec = null; ses.kal(M.sesPan(x)); haptic(8); if (L.kucuk) at.kapat(); degerlendir(); }
      const t = M.tut, ty = y - L.rt * .82; t.git(x, ty, 1.14); t.sert = 2.4; const c = M.tahtada(x, ty) && !(y > L.ry) ? M.enYakin(x, ty, kareDolu) : null; if (c !== M.hedef) { M.hedef = c; if (c != null) haptic(4); }
      const i = c == null ? rafBul(x, y - (y > L.ry + L.rh ? 0 : 0)) : -1; if (i >= 0 && M.eller[i]) { const bo = bosYuva(i), d = bo > i ? 1 : -1; for (let q = bo; q !== i; q -= d) { M.eller[q] = M.eller[q - d]; if (M.eller[q]) M.yuva(M.eller[q], q); } M.eller[i] = null; haptic(4); } yolla(); return;
    }
    if (kay?.id === e.pointerId && M.z > 1.02) { if (kay.oldu || Math.hypot(x - kay.x0, y - kay.y0) > 8) { kay.oldu = true; M.kayma(x - kay.x, y - kay.y); } kay.x = x; kay.y = y; }
  }
  function birak(iptal) { if (surD) { surD.t.ts = 1; } if (M.tut) { const t = M.tut; M.tut = null; t.sert = 1; const c = M.hedef; M.hedef = null; if (!iptal && c != null && s && !kareDolu(c) && !s.bekle) koy(t, c); else { const i = rafBul(t.tx, L.ry + 5); rafa(t, i >= 0 && !M.eller[i] ? i : bosYuva(Math.max(0, i))); } yolla(true); degerlendir(); } surD = null; }
  function cek_(e) {
    const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (kis) { if (pts.size < 2) { kis = null; if (M.z < 1.08) M.uzaklas(); } return; } if (!p) return; const iptal = e.type === 'pointercancel';
    if (surD?.id === e.pointerId) { const d = surD; if (M.tut) return birak(iptal); birak(); if (!iptal) d.i != null ? rafTik(d.i, d.t) : geriTik(d.t); return; }
    if (kay?.id === e.pointerId) { const k = kay; kay = null; if (!k.oldu && !iptal && k.c != null && performance.now() - p.t < 600) kareTik(k.c, p.x, p.y); }
  }
  const buzUyar = () => { cal('buz', { vol: .6 }); haptic([15, 30, 15]); M.buzlu.r = .25; hud.bant(`Bu harf buz tuttu, ${s.buz[ben]?.n || 1} tur bekle`, { ton: 'o', ms: 1700 }); };
  function rafTik(i, t) {
    if (degis) { if (degis.has(t)) { degis.delete(t); t.ty = M.yuvaY(); } else { if (t === M.buzlu) return buzUyar(); degis.add(t); t.ty = M.yuvaY() - L.rt * .34; } audio.sfx('pop', { vol: .5 }); haptic(6); return arayuz(); }
    if (s.bekle && s.sira === ben) return; if (t === M.buzlu) return buzUyar(); if (!M.imlec) imlecBul(); const m = M.imlec; if (!m || jokerde) { t.vy -= 340; hud.bant('Önce tahtada bir kareye dokun', { ton: 'uyar', ms: 1700 }); return; }
    const { c, d } = m; kaldir(t); t.k = .8; koy(t, c); M.imlec = ilerleKare(c, d); degerlendir();
  }
  const adim = (c, d) => d === 1 ? (c % N < N - 1 ? c + 1 : null) : (c + N < N * N ? c + N : null);
  function ilerleKare(c, d) { let q = adim(c, d); while (q != null && kareDolu(q)) q = adim(q, d); return q == null ? null : { c: q, d }; }
  /** İmleç yoksa akla yatkın bir yer: konanların devamı ya da ilk hamlede orta */
  function imlecBul() { const l = M.koyulan.map(x => x.c).sort((a, c) => a - c); if (l.length) { const d = l.length > 1 ? (l[1] - l[0] < N && (l[0] / N | 0) === (l[1] / N | 0) ? 1 : N) : yonSon; M.imlec = ilerleKare(l[l.length - 1], d); } else if (s.tas.every(t => !t)) M.imlec = { c: M_.orta(N) - (s.el[ben].length > 4 ? 2 : 1), d: 1 }; }
  function geriTik(t) { const c = t.c; kaldir(t); rafa(t, bosYuva(3)); M.imlec = { c, d: M.imlec?.d || yonSon }; haptic(6); yolla(true); degerlendir(); }
  let sonTik = 0;
  function kareTik(c, x, y) {
    if (s.bekle && s.sira === ben && siram()) { if (s.tas[c]) return hud.bant('Dolu kareye mayın girmez', { ton: 'uyar', ms: 1500 }); return void yaz({ t: 'm', c }); }
    const t = performance.now(); if (s.tas[c]) { if (t - sonTik < 320) { M.z > 1.05 ? M.uzaklas() : M.yakinlas(1.75, x, y); sonTik = 0; return; } sonTik = t; const w = tahtaSozu(c); if (w.length) hud.bant(w.map(k => { const i = sozluk.info(k); return h('span.kk-kl', { class: 'ok' }, k, i.kok && i.kok.length < k.length ? h('i', i.kok) : null); }), { ton: '', ms: 2200 }); return; } sonTik = t;
    if (M.imlec?.c === c) { M.imlec = M.imlec.n ? null : { c, d: M.imlec.d === 1 ? N : 1, n: 1 }; } else { const yan = (c % N && kareDolu(c - 1)) || (c % N < N - 1 && kareDolu(c + 1)), ust = (c >= N && kareDolu(c - N)) || (c + N < N * N && kareDolu(c + N)); M.imlec = { c, d: yan && !ust ? 1 : ust && !yan ? N : yonSon }; } if (M.imlec) yonSon = M.imlec.d; audio.sfx('tap', { vol: .5 }); haptic(5); M.uyan();
    if (s.yildiz.includes(c)) hud.bant('Yıldıza harf koy, sürpriz açılsın', { ton: 'altin', ms: 1900 }); else if (s.kare[c]) hud.bant(KAREAD[s.kare[c]], { ton: 'altin', ms: 1200 });
  }
  function tahtaSozu(c) { const o_ = []; for (const d of [1, N]) { let a = c; const geri = q => d === 1 ? (q % N ? q - 1 : null) : (q >= N ? q - N : null); for (let q; (q = geri(a)) != null && s.tas[q];) a = q; let k = ''; for (let q = a; q != null && s.tas[q]; q = adim(q, d)) k += s.tas[q].h; if (k.length > 1) o_.push(k); } return o_; }

  // ---------- otomatik oyuncu ----------
  async function otoHamle() { if (!oto || otoIs || !siram()) return; otoIs = true; const n = s.n; try { await bekle(500); if (!siram() || s.n !== n) return; if (s.bekle) { yaz({ t: 'm', c: mayinYeri(s) }); return; } topla(); const k = await karar(s, ben, 'orta', Math.random, () => olu); if (!siram() || s.n !== n) return; if (k.t === 'k') { await dizTas(k.p, 220); await bekle(400); if (siram() && s.n === n) yaz({ t: 'k', p: k.p }); } else yaz(k); } finally { otoIs = false; if (oto && siram()) ctx.after(700, otoHamle); } }

  // ---------- yaşam ----------
  let sonOlc = 0; M.onOlc = l => { hud.yerlestir(l); at.set({ alt: Math.max(0, l.H - l.ry - l.sb - 6), y: clamp((l.ty + l.dis * .45) / l.H * 100, 32, 52) }); sonOlc++; };
  M.sakin = false; void sonOlc; void gorsel; void puan; void KARE;
  function kurul(bs, ani) {
    const surer = bs.hm.length > 0; ani ||= surer; bas = bs; const r = kur(ctx, bs); s = r.s; siraAt = r.z; M.taslar.clear(); s.tas.forEach((t, c) => { if (t) M.taslar.set(c, new Tas({ h: t.h, j: t.j, kim: t.kim, olcek: 1, x: c % N + .5, y: (c / N | 0) + .5, tx: c % N + .5, ty: (c / N | 0) + .5, c })); });
    const x = s.kayit.filter(q => q.t === 'k').pop(); if (x) { const w = kelimeKare(x.c); M.son = { c: w, kim: x.p, a: 1 }; } basladi = true; const f = s.puan.A - s.puan.B; onde = f ? (f > 0 ? 'A' : 'B') : null; dinlen(ani ? 'ani' : 'ilk');
    if (!ani) { cal('torba'); ctx.after(500, () => { at.duyur(s.sira === ben ? 'İLK SÖZ SENDE' : `İLK SÖZ ${ctx.ek('de')}`.toLocaleUpperCase('tr-TR'), { kim: s.sira, sure: 1300 }); at.an('basla', {}); }); } else if (surer && !ctx.resumed) ctx.after(700, () => at.duyur('NEREDE KALMIŞTIK?', { ton: 'altin', alt: s.sira === ben ? 'Sıra sende' : `Sıra ${ctx.ek('de')}`, sure: 1300 }));
    ilerle();
  }
  const kelimeKare = cs => { if (cs.length < 2) { for (const d of [1, N]) { const l = [cs[0]]; for (let q = adim(cs[0], d); q != null && s.tas[q]; q = adim(q, d)) l.push(q); for (let q = cs[0] - d; q >= 0 && s.tas[q] && (d === N || (q / N | 0) === (cs[0] / N | 0)); q -= d) l.unshift(q); if (l.length > 1) return l; } return cs; } const d = (cs[0] / N | 0) === (cs[1] / N | 0) ? 1 : N, a = Math.min(...cs), l = [a]; for (let q = adim(a, d); q != null && s.tas[q]; q = adim(q, d)) l.push(q); for (let q = a - d; q >= 0 && s.tas[q] && (d === N || (q / N | 0) === (a / N | 0)); q -= d) l.unshift(q); return l; };
  function basYaz() { const m = P.devam ? yarimOku(ctx, P.devam) : null; if (P.devam && !m && !bitenler.has(P.devam)) ctx.toast('Yarım maç bulunamadı, yenisi başladı', { ic: 'info' }); if (m) ctx.shared.set('bas', { id: m.id, seed: m.seed, g: m.g, hm: m.hm, f: m.f }); else ctx.shared.set('bas', { id: ctx.seed.toString(36), seed: ctx.seed, g: bugun, hm: [] }); }
  return {
    async preload() { await Promise.all([M.hazirla(), sozluk.load('kelime'), sesYukle()]); },
    start({ resumed } = {}) {
      ses.muzik(); M.olc(); ctx.shared.on('*', k => { if (k.startsWith('m/')) ilerle(); else if (s && k === 'q/' + s.n && s.sira === ben && !calisiyor) { audio.sfx('pop', { vol: .5 }); hud.bant(`${oAd} hamlen için iddiaya girdi`, { ton: 'altin', ms: 1700 }); } else if (k === 'bas' && !s) kurul(ctx.shared.get('bas')); }); const cv = M.cv; ctx.listen(cv, 'pointerdown', bas_); ctx.listen(cv, 'pointermove', oynat); ctx.listen(cv, 'pointerup', cek_); ctx.listen(cv, 'pointercancel', cek_); ctx.every(200, tik);
      let q = ctx.shared.get('bas'); if (!q && yargic) { basYaz(); q = ctx.shared.get('bas'); } if (q && !s) kurul(q, resumed || !!q.hm.length);
    },
    pause(why) { pts.clear(); kis = kay = null; birak(true); if (why === 'end' && yargic && bas) yarimSil(ctx, bas.id); }, resume() { if (oto) ctx.after(400, otoHamle); ilerle(); }, skor: () => ({ ...(s?.puan || { A: 0, B: 0 }) }),
    destroy() { olu = true; hud.destroy(); fx.destroy(); M.yok(); }, hazir: n => !!s && basladi && !calisiyor && s.n === n,
    test: { autoplay(v) { oto = v; if (v) otoHamle(); }, hizli(v) { yavas = v; }, durum: () => s && ({ n: s.n, sira: s.sira, puan: { ...s.puan }, torba: s.torba.length, el: s.el[ben].join(''), raf: benim().map(ham).join(''), bekle: s.bekle, bitti: s.bitti, calisiyor, koyulan: M.koyulan.length, hayalet: M.hayalet.size, mac: s.seed }), get s() { return s; }, M, hud, get b() { return b; }, hamleler: (a) => hamleler(s, ben, a || { yay: .35, uz: 8 }), diz: dizTas, yaz, get kacan() { return kacan; } },
  };
}
