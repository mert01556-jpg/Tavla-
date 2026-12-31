// Dörtle: iki kişilik dört taş dizme. Kalıcı doğru: el {n,t,x: kural,g: önceki kurallar}, s [el sonuçları], m/<el>/<sıra> hamleler. Tahta her telefonda bu kayıttan kurulur.
import { h, clamp, ek } from '../../core/util.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { createFx } from '../../shared/fx.js';
import * as M from './motor.js';
import { createSahne, KAB, TEMA } from './sahne.js';
import { createHud, CIZIM, GAD, GACIK } from './hud.js';
import { createSes } from './ses.js';
import { createOyuncu } from './oyuncu.js';
import { createBot } from './bot.js';
import { SOZLER, YELPAZE } from './sozler.js';
import { KURAL, dizilis, ilkKural, secenekler } from './kural.js';

if (!document.querySelector('link[data-dortle]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { dortle: 1 } }));
const RL = [null, 'A', 'B'], DIGER = { A: 'B', B: 'A' }, MOD = ['klasik', 'karma', 'guclu', 'hizli'], CANLI = { k: .85, bomba: 1.7, buz: 1.1, cek: 1.2, agir: 1.35, renk: 1.45, kaydir: 1.25, pas: .2 };

function create(ctx) {
  const P0 = ctx.params, mod = MOD.includes(P0.mod) ? P0.mod : 'klasik', karma = mod === 'karma', hedef = [1, 2, 3, 5].includes(+P0.tur) ? +P0.tur : 3, TAVAN = hedef * 3, ben = ctx.role === 'A' ? 1 : 2, o = 3 - ben, ad = p => ctx.players[RL[p]].name;
  let kural = karma ? 'klasik' : mod, guclu, hizli, sisli, LIM, gecmis = []; const kuralKoy = k => { kural = KURAL[k] ? k : 'klasik'; guclu = kural === 'guclu'; hizli = kural === 'hizli'; sisli = kural === 'sis'; LIM = KURAL[kural].sure; }; kuralKoy(kural);
  const { audio, haptic } = ctx, S = createSahne(ctx, { tema: TEMA[P0.tema] ? P0.tema : 'bahce' }), ses = createSes(audio), dok = h('div.dt-dok', { style: { position: 'absolute', inset: 0, zIndex: 5, touchAction: 'none' } }); ctx.root.append(dok);
  const hud = createHud(ctx, { hedef, tepsili: karma || guclu, onGuc: gucSec, onDevam: hazirim, onKural: k => { ctx.shared.set(RL[ben] + '.x', [no, k]); hazirim(); }, onCip: () => hud.ipucu(KURAL[kural].ac, 3400), surukle: cepten }), fx = createFx(ctx, { zIndex: 7 }), at = createAtisma(ctx, { sozler: SOZLER, capa: () => hud.avatar, capaYon: 'alt' }); ctx.phrases(YELPAZE);
  let no = 0, n = 0, b = M.yeni(1), ist = null, sonuc = [], sonAt = 0, bitti = false, kuyruk = Promise.resolve(), mesgul = 0, olu = false, basladi = false, sel = -1, gonderilen = '', oto = null, sonlandi = false, gerS = -1, uyari = 0, tehlike = 0, elT = 0, dizi = [], bakS = null;
  const kayit = (e, i) => ctx.shared.get(`m/${e}/${i}`), bas = e => ((ctx.seed + e) & 1) + 1, puan = l => l.reduce((a, x) => (x.k && a[RL[x.k]]++, a), { A: 0, B: 0 }), bekle = ms => new Promise(r => setTimeout(r, ms)), anahtar = () => no + ':' + n;
  const torba = {}; function sirala(p, k) { const t = torba[no + '/' + p] ||= (() => { const r = ctx.rng(`guc/${no}/${p}`), l = []; for (let j = 0; j < 6; j++) { const x = [1, 2, 3, 4, 5]; for (let i = 4; i > 0; i--) { const y = r() * (i + 1) | 0; [x[i], x[y]] = [x[y], x[i]]; } l.push(...x); } return l; })(); return t[k + 1]; }
  /** Önceki eli kaybeden bir teselli taşıyla başlar */
  const basCep = () => { const c = [0, 0, 0, 0]; if (guclu && karma) { c[0] = sirala(1, -1); c[2] = sirala(2, -1); } else if (guclu && no > 1) { const k = sonuc[no - 2]?.k; if (k) c[(2 - k) * 2] = sirala(3 - k, -1); } return c; };
  const tahtaKur = () => M.yeni(bas(no), basCep(), { cek: kural === 'cek', tas: kural === 'kaya' ? dizilis(ctx.rng('kaya/' + no)) : null });
  /** Sisli elde son üç taş dışındakilerin sahibi görünmez */
  const sisler = () => sisli && !bitti ? dizi.slice(0, -3) : [];
  const bosIst = () => ({ n: 0, kes: { A: 0, B: 0 }, guc: { A: 0, B: 0 }, yon: '', kac: { A: 0, B: 0 } });

  // ───────── kural + olay çıkarımı (saf) ─────────
  function uygula(m) {
    const p = b[M.SIRA], q = 3 - p, once = { ben: M.tehdit(b, p).filter(t => t.oynanir).map(t => t.i), o: M.tehdit(b, q).filter(t => t.oynanir).map(t => t.i) }, e = M.uygula(b, m, { guclu, sirala }); n++; if (m.t === 'k') dizi.push(e.i); sonAt = m.at; ist.n++; if (m.t !== 'k' && m.t !== 'pas') ist.guc[RL[p]]++;
    if (e.kazanan) { const [x, y] = e.hat; ist.yon = y - x === 1 ? 'dik' : y - x === 6 ? 'yatay' : 'capraz'; } else if (m.t !== 'buz') { e.kesti = (e.i != null && once.o.includes(e.i)) || (m.t !== 'k' && once.o.length > 0 && !M.tehdit(b, q).some(t => t.oynanir)); e.kacti = once.ben.length > 0; e.catal = new Set(M.tehdit(b, p).filter(t => t.oynanir).map(t => t.i)).size > 1 && !M.tehdit(b, q).some(t => t.oynanir); if (e.kesti) ist.kes[RL[p]]++; if (e.kacti) ist.kac[RL[p]]++; }
    bitti = e.bitti; e.buz = [...b.slice(M.BUZ, M.BUZ + 7)]; e.cep = [...b.slice(M.CEP, M.CEP + 4)]; e.pay = m.s; e.n = n; e.sis = sisler(); return e;
  }
  const cepler = c => kural === 'cek' ? { A: [b[M.CEK] ? 'cek' : null, null], B: [b[M.CEK + 1] ? 'cek' : null, null], n: { A: b[M.CEK], B: b[M.CEK + 1] } } : ({ A: [M.GUC[c[0]], M.GUC[c[1]]], B: [M.GUC[c[2]], M.GUC[c[3]]] }), sirBenim = () => basladi && !bitti && !mesgul && b[M.SIRA] === ben && gonderilen !== anahtar();
  const cepYaz = c => hud.cep(cepler(c), sirBenim());

  /** Kayıttan eli kur; görüntüsüz */
  function elKur(e) { no = e.n; if (karma) { gecmis = e.g || []; kuralKoy(e.x); } n = 0; dizi = []; ist = bosIst(); bitti = false; b = tahtaKur(); elT = sonAt = e.t; hud.kural(kural, KURAL[kural].ad, karma); let m; while (!bitti && (m = kayit(no, n + 1))) { if (!M.gecerli(b, m)) break; uygula(m); } }
  function puanYaz(l = sonuc) { const x = puan(l); hud.puan(x.A, x.B, hedef > 1 ? `${no}. el` : 'Tek el'); }

  // ───────── görüntü kuyruğu ─────────
  const sirayla = f => { mesgul++; kuyruk = kuyruk.then(() => olu ? 0 : f()).catch(e => console.error(e)).then(() => { mesgul--; if (!mesgul && !olu) tazele(); }); return kuyruk; };
  function ilerle() { if (!basladi || olu) return; const l = []; let m; while (!bitti && (m = kayit(no, n + 1))) { if (!M.gecerli(b, m)) { console.warn('geçersiz hamle', no, n + 1, m); break; } const e = uygula(m); l.push([e, m]); } if (!l.length) return; if (l.length > 3) return void sirayla(async () => { S.kur(b); S.sisle(sisler(), true); S.sonTas(sonHucre(b)); if (bitti) await elBitti(l[l.length - 1][0], true); }); for (const [e, m] of l) { const goruntu = b.slice(); sirayla(() => oynat(e, m, goruntu)); } }
  const sonHucre = g => g[M.SON] >= 0 ? g[M.SON] : null;
  const pat = (p, c, r) => { const [x, y] = [S.ekran(c, r).x, S.ekran(c, r).y]; return { x, y }; };
  function gucUc(p, c, r, g) { // kazanılan güç taşı cebe uçar
    const a = S.ekran(c, r), k = hud.kok.getBoundingClientRect(), cb = p === ben ? hud.yuva(cepler(b.slice(M.CEP, M.CEP + 4))[RL[p]][1] === g ? 1 : 0) : hud.avatarOf(RL[p]), t = cb.getBoundingClientRect(), x = t.left - k.left + t.width / 2, y = t.top - k.top + Math.min(33, t.height / 2), el = h('div.dt-uc', { html: CIZIM[g] }); hud.kok.append(el); const T = (x, y, s, rz) => `translate(${x - 30}px,${y - 30}px) scale(${s}) rotate(${rz}deg)`; el.animate([{ transform: T(a.x, a.y, .2, -90) }, { transform: T(a.x, a.y - 44, 1.25, 0), offset: .35 }, { transform: T(a.x, a.y - 44, 1.15, 0), offset: .55 }, { transform: T(x, y, .8, 360) }], { duration: 1050, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => { el.remove(); fx.sparks(x, y, { count: 14 }); ses.cal('guc', { vol: .6 }); if (p === ben) haptic.ok(); };
  }
  async function oynat(e, m, g) {
    const p = e.p, c = m.c, uz = p === o; S.sirada(0); S.sonTas(null); hud.sure(null, 0, 99); hud.parmak(null); const vur = (v, k) => { ses.vur(v, k, c, satir); if (k === 1) { haptic(v > 16 ? [18] : [11]); S.kivilcim(c, satir - .4, { p, n: 7 + v * .5 | 0, hiz: [1, 1.5 + v * .16] }); } else if (k === 2) haptic(6); }; let satir = 0;
    if (m.s) { hud.ipucu([p === ben ? 'Süre doldu, ' : `${ad(p)} daldı, `, 'taş kendi düştü'], 2200, RL[p]); }
    if (m.t === 'k') { satir = M.satiri(e.i); ses.cal('kay', { vol: .35 }); if (e.kazanan) { S.yavasla(.42); ses.kis(1500); } await S.dusur(p, c, satir, { vur, kab: p - 1 }); S.yavasla(1); }
    else if (m.t === 'bomba') { satir = M.satiri(e.i) + 1; await S.dusur(p, c, satir, { vur, kab: KAB.bomba, yer: false }).then(async t => { ses.cal('fitil', { vol: .7 }); t.parH = 1.3; for (let i = 0; i < 4; i++) { t.pat = .6; S.kivilcim(c, satir + .4, { renk: '#ffd27a', n: 5 }); await bekle(115); } t.on = false; }); ses.cal('bomba'); haptic.big(); const q = pat(p, c, satir - 1); fx.flash?.('#ffcf8a', .35); fx.ring(q.x, q.y, { r: 120, color: '#ffd27a' }); await S.patlat(c, satir - 1); await bekle(320); }
    else if (m.t === 'buz') { satir = Math.min(5, g[M.YUK + c]); const t = await S.dusur(p, c, satir, { vur, kab: KAB.buz, yer: false }); t.on = false; ses.cal('buz'); haptic([10, 30, 10, 30, 24]); S.buzla(c, 1); await bekle(520); }
    else if (m.t === 'agir') { const yk = g[M.YUK + c]; satir = yk; const t = await S.dusur(p, c, yk, { vur() {}, kab: KAB.agir, yer: false }); ses.cal('agir'); haptic.big(); S.bastir(c, yk); S.hc[c * 6 + yk - 1] = t; t.hy -= 1; t.vy = -9; t.dus = true; t.vur = null; t.n = 0; await bekle(420); t.kab = p - 1; t.pat = .8; }
    else if (m.t === 'cek') { S.el(null); ses.cal('bosalt', { vol: .45, pitch: 1.25 }); haptic([10, 40, 16]); await S.cek(c, e.boy, (v, r) => { ses.vur(v, 1, c, r); haptic(8); }); }
    else if (m.t === 'renk') { satir = M.satiri(e.i) + 1; const t = await S.dusur(p, c, satir, { vur, kab: KAB.renk, yer: false }); t.on = false; S.kivilcim(c, satir, { p, n: 20 }); ses.cal('renk'); haptic([12, 60, 20]); await S.boya(c, satir - 1, p); }
    else if (m.t === 'kaydir') { S.el(null); ses.cal('kaydir', { pan: m.d * .3 }); haptic([20, 30, 20]); await S.kaydir(m.r, m.d, e.dus, (v, x) => { ses.vur(v, 1, x, m.r); haptic(8); }); await bekle(120); }
    if (olu) return; for (let i = 0; i < 7; i++) if (S.buzlu(i) && !e.buz[i]) { S.buzla(i, 0); ses.cal('coz', { vol: .7 }); }
    // kendini onar: görüntü kayıttan ayrıldıysa yeniden kur
    for (let i = 0; i < 42; i++) if (!!g[i] !== !!S.hc[i] || (g[i] && S.hc[i].p !== g[i])) { console.warn('görüntü farkı', m, i); S.kur(g); break; }
    S.sisle(e.sis); if (!e.bitti) S.sonTas(sonHucre(g));
    if (e.bitti) return elBitti(e);
    const k = RL[p]; const uc = [...new Set((e.uc || []).flat())]; if (uc.length) { S.parlat(uc); ses.cal('uc', { vol: .75 }); if (e.guc) { const q = e.i; gucUc(p, M.sutunu(q), M.satiri(q), M.GUC[e.guc]); } }
    cepYaz(e.cep); const T = M.tehdit(g, p).filter(t => t.oynanir), acikUc = T.length > 0; if (sisli && e.n === 4) at.an('sis', { kim: k });
    if (e.catal) { at.duyur('ÇATAL!', { alt: p === ben ? 'İki yol da sana açık' : `${ad(p)} iki yoldan geliyor`, kim: k, ton: p === ben ? 'altin' : undefined }); haptic.big(); S.stage.shake(.25, .3); S.hal(p, 'dans', 2.2); S.hal(3 - p, 'sasir', 2.4); at.an('catal', { kim: k, onem: true }); }
    else if (e.kacti) { at.an('kacti', { kim: k }); S.hal(3 - p, 'gul', 1.8); }
    else if (e.kesti) { S.hal(p, 'gul', 1.6); S.hal(3 - p, 'sasir', 1.5); if (m.t === 'k') { const q = S.ekran(c, satir); fx.ring(q.x, q.y, { r: 46, color: S.HUE[p] }); } at.an(m.t === 'k' ? 'kesti' : m.t, { kim: k }); }
    else if (m.t !== 'k' && m.t !== 'pas') { at.an(m.t, { kim: k }); S.hal(p, 'sevin', 1.5); S.hal(3 - p, 'sasir', 1.8); }
    else if (m.s) at.an('sure', { kim: k }); else if (acikUc) { at.an('uc', { kim: k }); S.hal(p, 'alkis', 1.4); }
    if (m.t === 'bomba') at.duyur('BUM!', { ton: 'altin', sure: 900, sessiz: true });
    // ilk maçlarda bağlamsal ipuçları
    if (!hizli && acikUc && !e.catal) { if (uz) ogret('kes', [`${ad(p)} üçledi, `, 'önünü kes'], 2600, RL[p]); else ogret('dortle', ['Üç tamam, boş kalırsa ', 'dördüncüyü', ' koy'], 2600, RL[p]); }
    if (sisli && e.n === 4) ogret('sis', ['İlk taş sise girdi, ', 'kimindi?', ' Aklında tut'], 3200);
    if (guclu && e.guc && p === ben) ogret('guc', ['Üç dizdin, ', GAD[M.GUC[e.guc]], ' senin. Aşağıdan dokun'], 3200);
  }
  function ogret(k, t, ms, r) { const s = local.get('dortle/ip', {}); if ((s[k] || 0) >= 2) return false; s[k] = (s[k] || 0) + 1; local.set('dortle/ip', s); hud.ipucu(t, ms, r); return true; }

  // ───────── sıra ─────────
  function tazele() { // kuyruk boşaldı: sıradaki oyuncuyu göster
    if (olu || !basladi) return; const p = bitti ? 0 : b[M.SIRA]; S.sirada(p); hud.sira(p ? RL[p] : null); cepYaz(b.slice(M.CEP, M.CEP + 4)); if (p === ben && bakS?.k !== anahtar()) bakS = { k: anahtar(), t: ctx.time() }; S.hal(1, bitti ? 'bos' : p === 1 ? 'dusun' : 'bos'); S.hal(2, bitti ? 'bos' : p === 2 ? 'dusun' : 'bos'); if (!p) return; sel = -1; hud.sec(-1); S.satirOnizle(-1, 0);
    S.el({ p, kab: p - 1 }); const boslar = [3, 2, 4, 1, 5, 0, 6].filter(c => b[M.YUK + c] < 6 && !b[M.BUZ + c]); if (p === ben) { nis.c = boslar.reduce((a, c) => Math.abs(c - nis.c) < Math.abs(a - nis.c) ? c : a, boslar[0] ?? 3); nisCiz(); if (pt) surukle(pt); }
    else { const c = boslar[0] ?? 3; S.nisan(c, 0, b[M.YUK + c], 0); S.nisan(c, 0, -1, 0); const l = ctx.lastState('n'); if (l?.k === anahtar()) uzakNisan(l); }
    if (p === ben && !oto) { if (!M.hamleler(b, guclu).some(m => M.gecerli(b, m))) return gonder({ t: 'pas' }); if (n < 2 && ogret('surukle', ['Parmağını kaydır, ', 'bırakınca düşer'], 5200)) { const a = S.ekran(1, 2), z = S.ekran(4, 2); hud.parmak({ x0: a.x, y0: a.y, x1: z.x, y1: z.y }); } else if (kural === 'cek' && n > 3 && b[M.CEK + ben - 1] === M.CEKIS && [0, 1, 2, 3, 4, 5, 6].some(c => b[c * 6] === ben) && ogret('cek', ['Cebe dokun, ', 'kendi en alt taşını', ' çekebilirsin'], 4200)); else if (!hud.ipMesgul) hud.ipucu(b.slice(M.BUZ, M.BUZ + 7).some(x => x === 3) ? 'Şimdi taşını bırak' : 'Sıra sende', 1500, RL[p]); } else if (p !== ben && !hud.ipMesgul && !hizli) hud.ipucu(`${ad(p)} düşünüyor`, 0, RL[p]);
    else if (p !== ben && !hud.ipMesgul) hud.ipucu(null);
  }
  /** Süre son hamleden sayılır; hamle geç ulaştıysa sırası gelene kaybı (en çok 3 sn) geri verilir */
  const bitisAni = () => { const m = n ? kayit(no, n) : null, t = (m ? m.at + (CANLI[m.t] || .8) : elT + (karma ? 3 : no > 1 ? 1.5 : .6)) + LIM; return bakS?.k === anahtar() ? Math.max(t, Math.min(t + 3, bakS.t + LIM)) : t; };
  function gonder(m, s) { const k = anahtar(); if (gonderilen === k || b[M.SIRA] !== ben || bitti || !M.gecerli(b, m)) return false; gonderilen = k; pt = null; ctx.state('n', { k: '' }); hud.parmak(null); ctx.shared.set(`m/${no}/${n + 1}`, { ...m, at: +ctx.time().toFixed(2), ...(s ? { s: 1 } : {}) }); return true; }

  // ───────── nişan ve dokunma ─────────
  const nis = { c: 3, x: 3, on: 0, r: -1, d: 0 }; let pt = null, sonC = -1;
  const secG = () => sel < 0 ? null : cepler(b.slice(M.CEP, M.CEP + 4))[RL[ben]][sel] || null, hedefR = (g, c) => { const k = b[M.YUK + c]; return b[M.BUZ + c] ? -1 : g === 'cek' ? (b[c * 6] === b[M.SIRA] ? 0 : -1) : !g || g === 'buz' ? (k < 6 ? k : -1) : g === 'agir' ? (k ? Math.min(5, k - 1) : -1) : k ? k - 1 : -1; };
  const cekler = () => [0, 1, 2, 3, 4, 5, 6].map(c => c * 6).filter(i => b[i] === b[M.SIRA]);
  function nisCiz() { const g = secG(); S.el({ p: ben, kab: g ? KAB[g] : ben - 1 }); if (g === 'kaydir') { S.nisan(3, nis.on, -2, 0); S.satirOnizle(nis.on ? nis.r : -1, nis.d); S.vurgula(nis.on && nis.r >= 0 ? [0, 1, 2, 3, 4, 5, 6].map(c => c * 6 + nis.r) : []); } else { const r = hedefR(g, nis.c); S.vurgula(g === 'cek' ? cekler() : g && g !== 'buz' && r >= 0 ? [nis.c * 6 + r] : []); S.nisan(nis.on ? nis.c * .72 + nis.x * .28 : nis.c, nis.on, r, 1); } }
  const yolla = () => ctx.state('n', { k: anahtar(), c: +(nis.c * .72 + nis.x * .28).toFixed(2), o: nis.on, g: secG() || undefined, r: nis.r, d: +nis.d.toFixed(2) });
  function surukle(q) {
    const g = secG(), w = S.dokun(q.x, q.y); if (g === 'kaydir') { if (q.r == null) { q.r = clamp(Math.round(w.r), 0, 5); q.x0 = w.c; } nis.on = 1; nis.r = q.r; const y = clamp(w.c - q.x0, -1, 1); if (Math.abs(y) > .5 !== Math.abs(nis.d) > .5) haptic.tap(); nis.d = y; }
    else { nis.x = clamp(w.c, 0, 6); if (!nis.on || Math.abs(nis.x - nis.c) > .58) { const c = Math.round(nis.x); if (c !== nis.c || !nis.on) { if (c !== sonC) { haptic(6); audio.sfx('tick', { vol: .25, pitch: .9 + c * .05 }); } nis.c = sonC = c; } } nis.on = 1; const ust = hud.kok.querySelector('.dt-ust').getBoundingClientRect().bottom - dok.getBoundingClientRect().top; const v = q.y < ust; if (v !== q.v) { q.v = v; if (v) hud.ipucu('Vazgeçmek için bırak', 0); else hud.ipucu(null); } if (v) nis.on = 0; }
    nisCiz(); yolla();
  }
  const yer = e => { const r = dok.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  ctx.listen(dok, 'pointerdown', e => { if (pt || !ctx.running) return; const [x, y] = yer(e); pt = { id: e.pointerId, x, y, x0_: x, y0_: y, t: e.timeStamp }; try { dok.setPointerCapture(e.pointerId); } catch {} hud.parmak(null); sonC = -1; if (sirBenim()) surukle(pt); else if (!bitti && !mesgul && b[M.SIRA] === o) audio.sfx('tick', { vol: .15, pitch: .7 }); });
  ctx.listen(dok, 'pointermove', e => { if (!pt || e.pointerId !== pt.id) return; const [x, y] = yer(e); if (Math.hypot(x - pt.x0_, y - pt.y0_) > 9) pt.git = 1; pt.x = x; pt.y = y; if (sirBenim()) surukle(pt); });
  const birak = (e, iptal) => {
    if (!pt || e.pointerId !== pt.id) return; const q = pt; pt = null; if (!sirBenim() || !nis.on || iptal || q.v) { nis.on = 0; nis.d = 0; if (sirBenim()) { nisCiz(); yolla(); if (q.v) hud.ipucu(null); } return; } const g = secG(); nis.on = 0;
    if (!g && !q.cep && !q.git && e.timeStamp - q.t < 350 && q.y > dok.clientHeight - 132) { nisCiz(); yolla(); hud.ipucu(['Bırakmak için ', 'sütuna dokun', ' ya da sürükle'], 2000); return; } // söz şeridine uzanan parmak yanlışlıkla taş düşürmesin
    if (g === 'kaydir') { const d = Math.abs(nis.d) > .5 ? Math.sign(nis.d) : 0, r = nis.r; if (!d) { nis.d = 0; nisCiz(); yolla(); hud.ipucu(['Satırı tut, ', 'yana doğru it'], 1800); return; } const m = { t: 'kaydir', r, d }; if (!gonder(m)) { nis.d = 0; nisCiz(); yolla(); hud.uyar(neden(m)); } return; }
    const m = { t: g || 'k', c: nis.c }; if (!gonder(m)) { nisCiz(); yolla(); S.salla(.5); hud.uyar(neden(m)); }
  };
  ctx.listen(dok, 'pointerup', e => birak(e)); ctx.listen(dok, 'pointercancel', e => birak(e, true));
  /** Cebin üstünde başlayan sürükleme: boş yuvadan taş, dolu yuvadan o güç gelir */
  function cepten(ne, e, i) { if (ne === 'bas') { if (pt || !ctx.running || !sirBenim()) return; if (i >= 0 && sel !== i) gucSec(i); const [x, y] = yer(e); pt = { id: e.pointerId, x, y, x0_: x, y0_: y, t: e.timeStamp, git: 1, cep: 1 }; hud.parmak(null); sonC = -1; surukle(pt); } else if (pt?.cep && pt.id === e.pointerId) { if (ne === 'git') { [pt.x, pt.y] = yer(e); if (sirBenim()) surukle(pt); } else birak(e, ne === 'iptal'); } }
  function neden(m) { const c = m.c, k = b[M.YUK + c]; if (m.t === 'cek') return !k ? 'Bu sütun boş' : 'En alttaki taş senin değil'; if (m.t === 'kaydir') return [0, 1, 2, 3, 4, 5, 6].some(x => b[M.BUZ + x] && b[M.YUK + x] > m.r) ? 'Donmuş sütun satırı tutuyor' : ![0, 1, 2, 3, 4, 5, 6].some(x => b[M.hucre(x, m.r)]) ? 'Bu satır boş' : ['Güçle kurulur, dördüncüyü ', 'normal taş', ' koyar']; if (b[M.BUZ + c]) return 'Bu sütun donmuş'; if ((m.t === 'k' || m.t === 'buz') && k >= 6) return 'Bu sütun dolu'; if (!k) return m.t === 'renk' ? 'Burada boyanacak taş yok' : 'Bu sütun boş'; if (m.t === 'renk') return b[M.hucre(c, k - 1)] === ben ? 'Üstteki taş zaten senin' : b[M.SON] === M.hucre(c, k - 1) ? 'Yeni düşen taş boyanmaz' : ['Güçle kurulur, dördüncüyü ', 'normal taş', ' koyar']; return ['Güçle kurulur, dördüncüyü ', 'normal taş', ' koyar']; }
  function gucSec(i) { if (!sirBenim()) { hud.ipucu(bitti ? 'El bitti' : 'Sıra sana gelince kullan', 1500); return; } sel = sel === i ? -1 : i; hud.sec(sel); nis.on = 0; nis.d = 0; const g = secG(); audio.sfx(g ? 'page' : 'back', { vol: .7 }); if (g) hud.ipucu(GACIK[g], 0, RL[ben]); else hud.ipucu(null); nisCiz(); yolla(); }
  function uzakNisan(v) { if (olu || mesgul || bitti || b[M.SIRA] !== o || v?.k !== anahtar()) return; const g = v.g || null; S.el({ p: o, kab: g ? KAB[g] : o - 1 }); if (g === 'kaydir') { S.nisan(3, v.o, -2, 0); S.satirOnizle(v.o ? v.r ?? -1 : -1, v.d || 0); } else { S.satirOnizle(-1, 0); const c = clamp(Math.round(v.c), 0, 6); S.nisan(v.c, v.o, v.o ? hedefR(g, c) : -1, 0); } }
  ctx.onState('n', uzakNisan);

  // ───────── el sonu ─────────
  async function elBitti(e, hizliKur) {
    const w = e.kazanan, yeni = [...sonuc.slice(0, no - 1), { k: w, n: ist.n, x: kural, kes: ist.kes, guc: ist.guc, yon: ist.yon }], x = puan(yeni), eski = puan(yeni.slice(0, -1)); S.el(null); S.sirada(w); hud.sira(w ? RL[w] : null); hud.ipucu(null); cepYaz(b.slice(M.CEP, M.CEP + 4)); gerilimle(0); S.sisle([]); const verdi = w && e.p && e.p !== w; if (sisli && !hizliKur) await bekle(420); const son = Math.max(x.A, x.B) >= hedef || no >= TAVAN; sonuc = yeni;
    if (w) {
      S.zafer(e.hat); if (!hizliKur) { ses.cal('simsek'); haptic([30, 40, 60, 40, 90]); const q = S.ekran(M.sutunu(e.hat[1]) + .5, M.satiri(e.hat[1])); fx.flash?.(S.HUE[w], .28); fx.ring(q.x, q.y, { r: 190, color: '#ffd27a' }); }
      S.hal(w, 'zipla', .9); S.hal(3 - w, 'sasir', .9); await bekle(hizliKur ? 100 : 620); if (olu) return; S.hal(w, 'sevin', 6); S.hal(3 - w, 'uzul', 6);
      at.duyur('DÖRTLÜ!', { alt: verdi ? (w === ben ? `${ad(3 - w)} kendi eliyle verdi` : 'Taşı çektin, dördü ona verdin') : w === ben ? { dik: 'Kule gibi dizdin', yatay: 'Boydan boya senin', capraz: 'Çaprazdan bağladın' }[ist.yon] : `Şans bu el ${ek(ad(w), 'e')} güldü`, kim: RL[w], ton: 'altin', y: e.hat.reduce((a, i) => a + M.satiri(i), 0) / e.hat.length < 2.6 ? 33 : 54 }); if (w === ben) { audio.sfx('win', { vol: .7 }); fx.confetti(); } else audio.sfx('lose', { vol: .45 }); await bekle(900); if (olu) return; S.sakinles(); puanYaz();
      const geri = eski[RL[3 - w]] - eski[RL[w]]; at.an(verdi ? 'hediye' : geri >= 1 && x[RL[w]] === x[RL[3 - w]] && x.A > 1 ? 'donus' : ist.yon === 'capraz' ? 'capraz' : 'dort', { kim: RL[w], onem: true });
    } else { puanYaz(); at.duyur('BERABERE', { alt: 'Tahtada yer kalmadı', ton: 'mavi' }); S.hal(1, 'alkis', 3); S.hal(2, 'alkis', 3); at.an('berabere', { kim: RL[bas(no)], onem: true }); await bekle(900); }
    if (olu) return; S.sirada(0); hud.sira(null); if (ctx.isHost || ctx.solo) ctx.shared.set('s', sonuc);
    if (son) { if (w) S.hal(w, 'dans', 8); await bekle(1500); if (!olu) macBitti(x); return; }
    await bekle(hizli ? 350 : 700); if (olu) return; const kal = Math.max(x.A, x.B), oncu = x.A === x.B ? 0 : x.A > x.B ? 1 : 2, secer = !karma ? 0 : w ? 3 - w : bas(no + 1), kurallar = karma ? secenekler(ctx.rng, [...gecmis, kural]) : [], bekler = secer === ben && !oto && ctx.shared.get(RL[ben] + '.d') !== no, SM = secer === ben ? 10000 : hizli && !karma ? 5000 : 7000;
    hud.elSonu({ A: x.A, B: x.B, kazanan: w ? RL[w] : null, bas: w ? w === ben ? 'Bu el senin' : `Bu eli ${ad(w)} aldı` : 'Kimse alamadı', alt: bekler ? 'Sıradaki elin kuralını sen seç' : secer && secer !== ben ? `Sıradaki kuralı ${ad(secer)} seçiyor` : kal === hedef - 1 ? x.A === x.B ? 'Son el, alan kazanır' : oncu === ben ? 'Bir el daha, maç senin' : `${ad(oncu)} maça bir el uzakta` : guclu && w ? w === ben ? `${ad(o)} bir güç taşıyla başlar` : 'Bir güç taşıyla başlıyorsun' : `Sıradaki eli ${bas(no + 1) === ben ? 'sen' : ad(o)} başlatır`, dugme: oto || bekler ? null : 'Sıradaki el', sec: bekler ? kurallar.map(k => ({ k, ad: KURAL[k].ad, kisa: KURAL[k].kisa })) : null }, SM); hud.karsiHazir(ctx.shared.get(RL[o] + '.d') === no); const bu = no; const kendi = () => { if (no !== bu || !bitti || ctx.shared.get(RL[ben] + '.d') === no) return; if (secer === ben) ctx.shared.set(RL[ben] + '.x', [no, kurallar[Math.random() * 2 | 0]]); hazirim(); }; ctx.after(SM, kendi); if (oto) ctx.after(1200, kendi); sonrakiMi();
  }
  function hazirim() { ctx.shared.set(RL[ben] + '.d', no); }
  const sonrakiMi = () => { if (!(ctx.isHost || ctx.solo) || !bitti || mesgul > 1 || (ctx.shared.get('s', []).length < no)) return; if (ctx.shared.get('A.d') === no && ctx.shared.get('B.d') === no && ctx.shared.get('el').n === no) ctx.shared.set('el', { n: no + 1, t: +ctx.time().toFixed(2), ...(karma ? yeniKural() : {}) }); };
  /** Sıradaki elin kuralı: kaybedenin seçimi geçerliyse o, değilse listenin başı */
  function yeniKural() { const g = [...gecmis, kural], l = secenekler(ctx.rng, g), w = sonuc[no - 1]?.k, v = ctx.shared.get(RL[w ? 3 - w : bas(no + 1)] + '.x'); return { x: v?.[0] === no && l.includes(v[1]) ? v[1] : l[0], g }; }
  for (const r of ['A', 'B']) ctx.shared.on(r + '.d', v => { if (RL[ben] !== r) { hud.karsiHazir(v === no); } sonrakiMi(); });
  function macBitti(x) {
    if (sonlandi || !(ctx.isHost || ctx.solo)) return; sonlandi = true; const w = x.A === x.B ? null : x.A > x.B ? 'A' : 'B', top = k => ['A', 'B'].map(r => sonuc.reduce((a, s) => a + (s[k]?.[r] || 0), 0)), kes = top('kes'), g = top('guc'), kz = sonuc.filter(s => s.k), en = kz.reduce((a, s) => Math.min(a, s.n), 99), cp = kz.filter(s => s.yon === 'capraz').length, [nA, nB] = [ctx.players.A.name, ctx.players.B.name];
    const stats = [en < 99 && { label: 'En hızlı dörtlü', value: `${en} hamle` }, { label: `${nA} kesti`, value: `${kes[0]} kez` }, { label: `${nB} kesti`, value: `${kes[1]} kez` }, guclu ? { label: 'Güç taşı', value: `${g[0]} – ${g[1]}` } : cp ? { label: 'Çapraz bitiriş', value: `${cp}` } : null].filter(Boolean);
    if (w && sonuc.length > 2) { const p = w === 'A' ? 1 : 2; let gr = 0, a = 0; for (const s of sonuc) { if (s.k) a += s.k === p ? 1 : -1; gr = Math.min(gr, a); } if (gr <= -2) { try { ctx.memory({ key: 'donus' + ctx.seed, title: 'Dörtle’de büyük dönüş', text: `${ctx.players[w].name} iki el geriden gelip maçı aldı.`, image: S.kare(720) }); } catch {} } }
    ctx.finish({ winner: w, points: x, rounds: sonuc.map(s => ({ A: s.k === 1 ? 1 : 0, B: s.k === 2 ? 1 : 0 })), stats });
  }
  ctx.shared.on('s', v => { if (Array.isArray(v) && v.length >= no - 1 && !bitti) { sonuc = v.slice(0, no - 1).concat(sonuc.slice(no - 1)); } });
  function yeniEl(e) { if (!basladi || !e || e.n <= no) return; if (e.n > no + 1 || !bitti) { S.kur(M.yeni(1)); }
    // önceki elin sonucu bende yoksa ortak kayıttan
    const s = ctx.shared.get('s', []); if (s.length >= e.n - 1) sonuc = s.slice(0, e.n - 1); no = e.n; if (karma) { gecmis = e.g || []; kuralKoy(e.x); } n = 0; dizi = []; bakS = null; bitti = false; b = tahtaKur(); hud.kural(kural, KURAL[kural].ad, karma); ist = bosIst(); elT = sonAt = e.t; sel = -1; pt = null; gonderilen = ''; hud.elSonu(null); puanYaz();
    sirayla(async () => { if (S.hc.some(Boolean)) { ses.cal('bosalt', { vol: .8 }); haptic([8, 40, 8, 40, 8]); await S.bosalt(() => {}); } const g0 = tahtaKur(), l = []; S.kur(M.yeni(1)); acilis(); for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) if (g0[M.hucre(c, r)] === 3) l.push([c, r]); for (const [c, r] of l) { await S.dusur(3, c, r, { vur: (v, k) => { ses.vur(v, k, c, r); if (k === 1) haptic(8); } }); if (olu) return; } S.kur(g0); }); ilerle(); }
  function acilis() { const x = puan(sonuc), sonEl = x.A === hedef - 1 && x.B === hedef - 1 && hedef > 1, m = x.A === hedef - 1 ? 1 : x.B === hedef - 1 ? 2 : 0; if (karma && !(no === 1 && kural === 'klasik')) { at.duyur(KURAL[kural].buyuk, { alt: sonEl ? 'Son el, alan maçı alır' : KURAL[kural].kisa, ton: sonEl ? 'kirmizi' : 'mavi', sure: 1900 }); ses.cal('sur', { vol: .8 }); if (no === 1) at.an('basla', { kim: 'A' }); else at.an('kural', { kim: RL[sonuc[no - 2]?.k ? 3 - sonuc[no - 2].k : bas(no)] }); return; }
    if (no === 1 || n) return void (no === 1 && !n && at.an('basla', { kim: 'A' })); at.duyur(sonEl ? 'SON EL' : `${no}. EL`, { alt: sonEl ? 'Alan maçı alır' : `${ctx.players[RL[bas(no)]].name} başlıyor`, ton: sonEl ? 'kirmizi' : 'mavi', sure: 1200 }); ses.cal('sur', { vol: .8 }); if (m && x.A !== x.B) at.an('mac', { kim: RL[m] }); }
  ctx.shared.on('el', yeniEl); ctx.shared.on('*', k => { if (k.startsWith('m/')) ilerle(); });

  // ───────── döngü ─────────
  function gerilimle(v) { if (v === gerS) return; gerS = v; ses.gerilim(v); }
  function gerilimHesap() { if (bitti || !no) return; const f = p => new Set(M.tehdit(b, p).filter(t => t.oynanir).map(t => t.i)).size, A = f(1), B = f(2), x = puan(sonuc.slice(0, no - 1)), mp = hedef > 1 && Math.max(x.A, x.B) === hedef - 1; tehlike = Math.max(A, B) > 1 ? 2 : A + B ? 1.2 : (hizli ? .7 : 0) + (mp ? .4 : 0) + (n > 22 ? .5 : 0); }
  let hesapN = '', bekN = '';
  function kare(dt, t) {
    S.cerceve(dt); if (!basladi || olu) return; const k = anahtar(); if (k !== hesapN) { hesapN = k; gerilimHesap(); } if (!ctx.running || bitti) return;
    if (mesgul) return; const p = b[M.SIRA], kal = bitisAni() - t; hud.sure(RL[p], clamp(kal / LIM), kal); gerilimle(Math.min(2, tehlike + (!hizli && kal < 6 ? .6 : 0)));
    const sn = Math.ceil(kal); if (p === ben && sn !== uyari && kal > 0 && kal < (hizli ? 2.05 : 5.05)) { uyari = sn; audio.sfx('count', { vol: .45, pitch: 1.1 }); haptic(10); }
    if (!hizli && p === o && kal < LIM - 11 && bekN !== k) { bekN = k; at.an('bekle', { kim: RL[p] }); } if (!hizli && p === ben && kal < LIM - 12 && bekN !== k) { bekN = k; at.an('bekle', { kim: RL[p] }); }
    if (p === ben && kal <= 0 && gonderilen !== k) { const c = nis.on && !secG() && M.gecerli(b, { t: 'k', c: nis.c }) ? nis.c : null; if (c !== null) gonder({ t: 'k', c }, 1); else { const l = M.hamleler(b, false).filter(m => m.t === 'k'), a = [M.tehdit(b, ben), M.tehdit(b, o)].flatMap(z => z.filter(q => q.oynanir)); const q = a.length && Math.random() < .6 ? a[0].c : l.length ? l[Math.random() * l.length | 0].c : null; gonder(q === null ? M.hamleler(b, guclu).find(m => M.gecerli(b, m)) || { t: 'pas' } : { t: 'k', c: q }, 1); } }
  }
  ctx.loop(kare, { always: true });
  const yerles = () => { const w = ctx.root.clientWidth, hh = ctx.root.clientHeight; if (!w || !hh) return; const kart = hud.kok.querySelector('.dt-ust').getBoundingClientRect().bottom - ctx.root.getBoundingClientRect().top, k = Math.min(w / 8.35, (hh - kart - 150) / 9.1), dud = Math.max(kart + k * 1.75, hh * .234), yc = dud + k * 3.5, alt = yc + k * 3.55, kisa = hh < 720; S.yerlestir(w, hh, yc, k); const c = alt + k * 1.45; hud.yerlestir({ ust: dud, alt, kisa, tepsi: Math.min(c - 14, hh - (kisa ? 150 : 200)), sn: alt + k * 1.1 - (guclu ? 200 : 0) }); };
  const ro = new ResizeObserver(yerles); ro.observe(ctx.root);

  // ───────── dışarı ─────────
  /** Bot ve test bu görünümü okur: yalnız iki oyuncunun da gördüğü bilgi */
  const durum = () => ({ no, n, b, bitti, bos: basladi && !mesgul && ctx.running, puan: puan(sonuc), sonuc, guclu, hizli, kural, sis: sisler(), secenek: () => karma && bitti && (sonuc[no - 1]?.k ? 3 - sonuc[no - 1].k : bas(no + 1)) }); let otoT;
  return {
    durum, secenekler: () => secenekler(ctx.rng, [...gecmis, kural]), skor: () => puan(sonuc),
    async preload() { yerles(); puanYaz([]); hud.kural(kural, KURAL[kural].ad, false); await Promise.all([S.preload(), ses.yukle()]); if (olu) return; const e = ctx.shared.get('el'); if (e) { const s = ctx.shared.get('s', []); sonuc = s.slice(0, e.n - 1); elKur(e); S.kur(b); S.sisle(sisler(), true); S.sonTas(sonHucre(b)); puanYaz(); cepYaz(b.slice(M.CEP, M.CEP + 4)); } S.cerceve(.016); },
    start() {
      ses.muzik(true); gerS = -1; if (basladi) { ilerle(); sonAt = Math.max(sonAt, 0); if (!mesgul) tazele(); return; } basladi = true; const e = ctx.shared.get('el');
      if (e) { const s = ctx.shared.get('s', []); sonuc = s.slice(0, e.n - 1); elKur(e); S.kur(b); S.sisle(sisler(), true); S.sonTas(sonHucre(b)); puanYaz(); if (bitti) sirayla(() => elBitti({ kazanan: M.hat(b, 1) ? 1 : M.hat(b, 2) ? 2 : 0, hat: M.hat(b, 1) || M.hat(b, 2) }, true)); else sirayla(async () => { if (!n && no === 1) acilis(); }); }
      else if (ctx.isHost || ctx.solo) { ctx.shared.set('el', { n: 1, t: +ctx.time().toFixed(2), ...(karma ? { x: ilkKural(ctx.rng, hedef), g: [] } : {}) }); }
    },
    pause() { ses.muzik(false); hud.parmak(null); pt = null; nis.on = 0; }, resume() { ses.muzik(true); },
    destroy() { olu = true; clearInterval(otoT); ro.disconnect(); oto?.destroy(); ses.destroy(); at.destroy?.(); fx.destroy?.(); hud.destroy(); S.destroy(); dok.remove(); },
    test: {
      durum, sahne: S, ses, autoplay(on, zor = 'orta') { oto?.destroy(); clearInterval(otoT); oto = null; if (!on) return; oto = createOyuncu({ p: ben, zor, d: durum, after: ctx.after, oyna: m => gonder(m), nisan: v => { nis.c = clamp(Math.round(v.c), 0, 6); nis.x = v.c; nis.on = v.o; nis.r = v.r ?? -1; nis.d = v.d || 0; sel = v.g ? cepler(b.slice(M.CEP, M.CEP + 4))[RL[ben]].indexOf(v.g) : -1; hud.sec(sel); if (sirBenim()) { nisCiz(); yolla(); } } }); otoT = setInterval(() => { if (ctx.running) oto?.bak(); }, 140); if (bitti && !mesgul) hazirim(); },
      gonder: (m, s) => gonder(m, s), /** testte süreyi uzat */ sure(s) { LIM = s; },
    },
  };
}
export default { create, createBot };
