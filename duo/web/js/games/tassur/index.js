// Taş Sür: itip çıkarma düellosu. Kalıcı doğru: el {n,t,b: başlayan}, s [el sonuçları], m/<el>/<sıra> hamleler, a/<el>/<sıra> o hamlede açılan taş (kurucu çeker).
// Kapalı taşların yüzü hiçbir yerde yazmaz: kurucu, taş açılacağı an ortada kalanlardan çeker. Tahta her telefonda bu kayıttan kurulur.
import { h, clamp, damp, ek } from '../../core/util.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { createFx } from '../../shared/fx.js';
import * as M from './motor.js';
import { createSahne, TEMA } from './sahne.js';
import { createHud } from './hud.js';
import { createSes } from './ses.js';
import { createOyuncu } from './oyuncu.js';
import { createBot } from './bot.js';
import { SOZLER, YELPAZE } from './sozler.js';

if (!document.querySelector('link[data-tassur]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { tassur: 1 } }));
const RL = ['A', 'B'], HAK = 2, SURE_IT = 6, SURE_IT0 = 10, SURE_KARAR = 7;

function create(ctx) {
  const P0 = ctx.params, B = M.BOY[P0.boy] || M.BOY.klasik, { K, G } = B, hedef = [1, 2, 3].includes(+P0.tur) ? +P0.tur : 2, ben = ctx.role === 'A' ? 0 : 1, o = 1 - ben, ad = p => ctx.players[RL[p]].name, kurucu = ctx.isHost || ctx.solo;
  const { audio, haptic } = ctx, S = createSahne(ctx, { tema: TEMA[P0.tema] ? P0.tema : 'gunduz', K, ben }), ses = createSes(audio), dok = h('div', { style: { position: 'absolute', inset: 0, zIndex: 5, touchAction: 'none' } }); ctx.root.append(dok);
  const hud = createHud(ctx, { G, hedef, hak: HAK, onDevam: hazirim, onTakas: takasSec, onVer: () => gonder({ t: 'ver' }) }), fx = createFx(ctx, { zIndex: 7 }), at = createAtisma(ctx, { sozler: SOZLER, capa: () => hud.avatar, capaYon: 'alt' }); ctx.phrases(YELPAZE);
  let no = 0, s = M.yeni({ K, G, hak: HAK }), sonuc = [], kuyruk = Promise.resolve(), mesgul = 0, olu = false, basladi = false, gonderilen = '', oto = null, sonlandi = false, bakS = 0, bakK = '', uyari = 0, bekN = '', geri = [0, 0], elde = null, eldeP = 0, havada = null, secim = false, U = 40;
  const kayit = (t, i) => ctx.shared.get(`${t}/${no}/${i}`), bas = n => { const w = sonuc[n - 2]?.k; return n > 1 && w != null ? 1 - w : (ctx.seed + n) & 1; }, puan = l => l.reduce((a, x) => (a[RL[x.k]]++, a), { A: 0, B: 0 }), bekle = ms => new Promise(r => setTimeout(r, ms)), anahtar = () => no + ':' + s.n + s.faz, pan = c => (c - (K - 1) / 2) * .16;
  const zam = () => clamp(1 - (s.zincir - 2) * .05, .7, 1), sirBenim = () => basladi && !mesgul && ctx.running && s.sira === ben && gonderilen !== anahtar();

  /** Kayıttan eli kur; görüntüsüz. Kurucu eksik kalmış çekilişi tamamlar */
  const sonraki = () => { if (s.faz === 'son') return null; if (s.faz === 'ac') { let t = kayit('a', s.n); if (t == null && kurucu) { t = M.cek(s); ctx.shared.set(`a/${no}/${s.n}`, t); } return t == null ? null : M.ac(s, t); } const m = kayit('m', s.n + 1); if (!m) return null; if (!M.gecerli(s, m)) { console.warn('geçersiz hamle', no, s.n + 1, m, s.faz); return null; } return M.uygula(s, m); };
  function elKur(e) { no = e.n; s = M.yeni({ K, G, hak: HAK, bas: e.b }); geri = [0, 0]; let x; while ((x = sonraki())) if (x.kilit) geriSay(); }
  const geriSay = () => { const a = M.kilitli(s, 0), b = M.kilitli(s, 1); if (a - b >= 2) geri[1] = 1; if (b - a >= 2) geri[0] = 1; };
  function yazHud() { const x = puan(sonuc); hud.puan(x.A, x.B, hedef > 1 ? `${no}. el` : 'Tek el'); hud.kilit(M.kilitli(s, 0), M.kilitli(s, 1)); hud.hak(...s.hak); }

  // ───────── görüntü kuyruğu ─────────
  const sirayla = f => { mesgul++; kuyruk = kuyruk.then(() => olu ? 0 : f()).catch(e => console.error(e)).then(() => { mesgul--; if (!mesgul && !olu) tazele(); }); return kuyruk; };
  let okuyor = false; /** Kayıttaki yeni hamleleri sırayla görüntüye verir (kurucunun kendi yazdığı çekiliş aynı anda geri çağırır: okuyor) */
  function ilerle() {
    if (!basladi || olu || okuyor) return; okuyor = true; const l = []; let x; while ((x = sonraki())) { if (x.kilit) geriSay(); l.push([x, { z: s.zincir, faz: s.faz, el: s.el, hak: s.hak.slice(), kl: [M.kilitli(s, 0), M.kilitli(s, 1)], sira: s.sira, tk: M.takasOlur(s) }]); } okuyor = false; if (!l.length) return;
    if (l.length > 6) return void sirayla(async () => { kurGoruntu(); if (s.faz === 'son') await elBitti({ alan: s.kazanan, c: -1 }, true); }); for (const [e, d] of l) sirayla(() => oynat(e, d));
  }
  /** Görüntüyü duruma eşitle (yarım maç, kopma, geride kalma) */
  function kurGoruntu() { S.kur(s); elde = havada = null; secim = false; if (s.el != null && s.faz !== 'son') { const t = S.al(); t.t = s.el; t.f = 0; const y = S.orta(s.sira); Object.assign(t, { x: y.x, y: y.y, z: y.z, s: y.s }); havada = t; } yazHud(); }
  const px = (p, c, r) => S.ekranYer(p, c, r, {});
  /** Eldeki taşı, itileceği sütunun başına götür (limonsa ortada bekler) */
  async function eleAl(t, ms) { if (s.el == null) return; const q = M.hedefAlan(s); eldeP = q; if (s.el === M.LIMON) { elde = null; havada = t; await S.havala(t, S.orta(s.sira), ms); } else { havada = null; const c = M.rakam(t.t); await S.hazirla(t, q, c, ms); elde = { t, c, q: 0, hq: 0 }; } }

  async function oynat(e, d) {
    const uz = e.p === o, k = RL[e.p]; S.isikla(-1); S.parlat(ben, false); hud.karar(null); hud.parmak(null); hud.sure(null, 0, 99); secim = false; if (e.t !== 'ac') hud.ipucu(null);
    if (e.t === 'it') {
      const q = e.alan, c = e.c; let t = elde?.t || havada; if (!t) { t = S.al(); t.t = e.tas; t.f = 0; Object.assign(t, S.orta(e.p)); } const q0 = elde && elde.c === c && eldeP === q ? elde.q : 0; if (!elde || elde.c !== c || eldeP !== q) await S.hazirla(t, q, c, 210); elde = havada = null; if (olu) return;
      if (e.s) hud.ipucu([uz ? `${ad(e.p)} daldı, ` : 'Süre doldu, ', 'taş kendi gitti'], 1700, k); if (e.tas === M.LIMON) ses.cal('limon', { vol: .7, pan: pan(c) });
      const son = e.bitti, kritik = e.kilit && e.kac === G - 1; if (son) { S.yavasla(.38); S.yaklas(1, S.yer(q, c, 0).x, S.yer(q, c, 1).z); ses.kis(1900); ses.cal('son', { vol: .8 }); }
      ses.cal('surt', { vol: uz ? .3 : .5, pitch: (son ? .8 : 1) * (1 + Math.min(.3, e.zincir * .03)), pan: pan(c) });
      const x = await S.it(q, c, t, q0, { ms: 270 * d_hiz(e.zincir), vur: ne => { if (ne === 'otur') { ses.otur(e.zincir, pan(c), uz); haptic(uz ? 8 : Math.min(26, 12 + e.zincir * 2)); if (e.zincir >= 3) { const y = px(q, c, -.6); hud.zincir(e.zincir, y.x, y.y, k); } } else { ses.dus(pan(c), uz); haptic(uz ? 5 : 9); } } }); if (olu) return; S.yavasla(1); havada = x;
      if (e.kilit) { ses.cal('kilit', { vol: uz ? .6 : .85, pitch: 2 ** ((e.kac - 1) / 12), pan: pan(c) }); if (q === ben) haptic.ok(); await S.kilitle(q, c, r => ses.cal('tik1', { vol: .3, pitch: 1.4 + (3 - r) * .16 })); if (olu) return; hud.kilit(...d.kl); }
      if (e.bitti) { if (x) await S.cevir(x, x.t < 0 ? x.t : x.t, { ms: 1 }).catch(() => {}); if (x && x.f) x.f = Math.PI; return elBitti(e); }
      if (e.kilit) { const n = d.kl[q]; if (kritik && hedef) { S.stage.shake(.2, .25); at.duyur(`${G - 1}. SÜTUN`, { alt: q === ben ? 'Bir sütun daha, el senin' : `${ad(q)} bir sütun uzakta`, kim: RL[q], ton: q === ben ? 'altin' : undefined, sure: 1300 }); at.an('sontas', { kim: RL[q], onem: true }); } else if (geri[q] && d.kl[q] === d.kl[1 - q]) at.an('donus', { kim: RL[q], onem: true }); else if (e.dusenO) at.an('hediye', { kim: k }); else at.an('kilit', { kim: RL[q] }); if (n === 1) ogret('kilit', [`Dört ${c + 1} tamam! `, `${G} sütun`, ' kilitleyen eli alır'], 3000); }
      if (e.zincir === 4 && !e.kilit) at.an('zincir', { kim: k }); if (e.zincir === 7) { at.duyur('7’Lİ ZİNCİR!', { alt: uz ? `${ad(e.p)} durmuyor` : 'Durdurabilene aşk olsun', kim: k, ton: 'altin', sure: 1100 }); at.an('dev', { kim: k, onem: true }); if (!uz) haptic.big(); }
      if (e.dusen >= 0 || e.dusen === M.LIMON) await sonrasi(d, x, e.p);
    } else if (e.t === 'ac') {
      const t = havada; if (!t) return void kurGoruntu(); const q = M.sahip(e.tas), kr = q >= 0 && Math.min(M.kalan(s, 0), M.kalan(s, 1)) <= 2; ses.cal('cevir', { vol: uz ? .35 : .5, pitch: kr ? .85 : 1 + Math.min(.25, d.z * .02) }); if (kr) ses.cal('kalp', { vol: .7 });
      await S.cevir(t, e.tas, { ms: (kr ? 640 : 330) * d_hiz(d.z), vur: () => { ses.cal('tik2', { vol: uz ? .25 : .4, pitch: .8 }); if (!uz) haptic(7); if (q === e.p) S.kivilcim(t.x, t.y + .3, t.z, { n: 6, renk: S.HUE[q], s: t.s, h: 2 }); } }); if (olu) return; await sonrasi(d, t, e.p);
    } else if (e.t === 'ver') { const t = elde?.t || havada; ses.cal('ver', { vol: .55, pitch: uz ? .92 : 1.05 }); haptic(uz ? 6 : 10); if (e.zincir >= 1 && M.sahip(e.tas) === 1 - e.p) { const c = M.rakam(e.tas), dl = s.T[1 - e.p][c]; if (dl.filter(x => x === e.tas).length >= 3 && s.sira !== e.p) at.an('hediye', { kim: k }); else at.an('verdi', { kim: k }); } await eleAl(t || (() => { const x = S.al(); x.t = e.tas; x.f = 0; return x; })(), 400); hud.sira(RL[d.sira]); }
    else if (e.t === 'tk') { const t = havada; if (!t) return void kurGoruntu(); hud.hak(...d.hak); hud.ipucu([uz ? `${ad(e.p)} taşını ` : 'Taş ', uz ? 'sakladı' : 'saklandı', uz ? '' : `, ${d.hak[e.p] ? 'bir hakkın kaldı' : 'hakkın bitti'}`], 1700, k); const h = S.orta(e.p); havada = null; const y = await S.takas(e.p, e.c, e.r, t, h, ne => { ses.cal(ne === 'kal' ? 'takas' : 'tik3', { vol: uz ? .5 : .7 }); haptic(ne === 'kal' ? 10 : 18); }); if (olu) return; havada = y; at.an('takas', { kim: k }); if (uz) ogret('gordun', ['O taşın yeri artık belli, ', 'gözün üstünde olsun'], 2600); }
    // kendini onar: görüntü kayıttan ayrıldıysa yeniden kur
    if (mesgul === 1) for (let p = 0; p < 2; p++) for (let c = 0; c < K; c++) if (S.tah[p][c].length !== 4 || S.tah[p][c].some((t, r) => t.t !== s.T[p][c][r])) { console.warn('görüntü farkı', p, c, e.t, S.tah[p][c].map(t => t.t).join(), s.T[p][c].join(), s.n, e.n); return kurGoruntu(); }
  }
  const d_hiz = z => clamp(1 - (z - 2) * .05, .68, 1);
  /** Düşen taşın ardından: zincir, limon ya da rakibin taşı */
  async function sonrasi(d, t, p) {
    const q = M.sahip(d.el), sn = 340 * d_hiz(d.z); if (d.el === M.LIMON) { ses.cal('hop', { vol: .4, pitch: 1.2 }); havada = t; eldeP = 1 - p; elde = null; const y = S.orta(p); await S.havala(t, y, 420); at.an('limon', { kim: RL[p] }); }
    else if (q === p) { ses.cal('hop', { vol: p === o ? .22 : .35, pitch: 1 + Math.min(.4, d.z * .04) }); havada = null; const c = M.rakam(d.el); await S.hazirla(t, p, c, sn); eldeP = p; elde = { t, c, q: 0, hq: 0 }; }
    else { ses.cal('hop', { vol: .3, pitch: .8 }); havada = t; elde = null; await S.havala(t, S.orta(p), 330); }
  }
  function ogret(k, t, ms, r) { const x = local.get('tassur/ip', {}); if ((x[k] || 0) >= 2) return false; x[k] = (x[k] || 0) + 1; local.set('tassur/ip', x); hud.ipucu(t, ms, r); return true; }
  const parmakSutun = (p, c) => { const a = px(p, c, -1), z = px(p, c, .2); hud.parmak({ x0: a.x, y0: a.y, x1: z.x, y1: z.y }); };

  // ───────── sıra ─────────
  function tazele() {
    if (olu || !basladi) return; const son = s.faz === 'son', p = son ? -1 : s.sira; hud.sira(son ? null : RL[p]); hud.kilit(M.kilitli(s, 0), M.kilitli(s, 1)); hud.hak(...s.hak); if (bakK !== anahtar()) { bakK = anahtar(); bakS = ctx.time(); } ses.gerilim(son ? 0 : Math.min(M.kalan(s, 0), M.kalan(s, 1)) <= 5 ? 1 : 0); S.yaklas(0); hud.karar(null); S.parlat(ben, false); S.isikla(-1); if (son || s.faz === 'ac') return;
    if (s.faz === 'it') { const l = M.uygunSutunlar(s), q = M.hedefAlan(s); if (elde || havada) S.isikla(q, l); if (p !== ben) { if (s.el === M.LIMON && !hud.ipMesgul) hud.ipucu([`${ad(p)} limonu `, s.ilk ? 'kendi sütununa' : 'sana', ' itiyor'], 1600, RL[p]); return; } if (oto) return;
      if (s.el === M.LIMON) { if (s.ilk) { hud.ipucu(['Limonu ', 'bir sütuna it', ', altından taş çıksın'], 0, RL[p]); if ((local.get('tassur/ip', {}).ilk || 0) < 2) { ogret('ilk', ['Limonu ', 'bir sütuna it', ', altından taş çıksın'], 0, RL[p]); parmakSutun(ben, K / 2 | 0); } } else hud.ipucu([`Limon çıktı! ${ek(ad(o), 'in')} `, 'bir sütununa', ' it'], 0, RL[p]); }
      else { const c = M.rakam(s.el); if ((local.get('tassur/ip', {}).it || 0) < 2 && ogret('it', [`Kendi rengin! Onu `, `${c + 1}. sütuna`, ' it'], 4200, RL[p])) parmakSutun(ben, c); else if (!s.zincir && !hud.ipMesgul) hud.ipucu([`Taşın geldi, ${c + 1}. sütuna `, 'it'], 1500, RL[p]); } return; }
    // karar: rakibin taşı düştü
    const olur = M.takasOlur(s); if (p === ben) { havada && S.tasParla(havada, .35); if (olur) { if (!oto) { hud.karar({ n: s.hak[ben], ms: SURE_KARAR * 1000 }); if (!ogret('takas', [`${ek(ad(o), 'in')} taşı! `, 'Ver', ' ya da kapalı bir taşınla değiştir'], 4200)) hud.ipucu([`Bu taş ${ek(ad(o), 'in')}`], 1600, RL[o]); } } else { ogret('ver', [`${ek(ad(o), 'in')} taşı çıktı, `, 'sıra ona geçti'], 2400, RL[o]); const k = anahtar(); ctx.after(560, () => { if (anahtar() === k && !oto) gonder({ t: 'ver' }); }); } }
    else if (olur && !hud.ipMesgul) hud.ipucu([`${ad(p)} düşünüyor: `, 'verecek mi?'], 1800, RL[p]);
  }
  const LIM = () => s.faz === 'karar' ? SURE_KARAR : s.el === M.LIMON || !s.zincir ? SURE_IT0 : SURE_IT; let ek_ = 0;
  function gonder(m, sr) { const k = anahtar(); if (gonderilen === k || s.sira !== ben || !M.gecerli(s, m)) return false; gonderilen = k; tut = null; hud.parmak(null); hud.karar(null); ctx.shared.set(`m/${no}/${s.n + 1}`, { ...m, at: +ctx.time().toFixed(2), ...(sr ? { s: 1 } : {}) }); return true; }

  // ───────── dokunma: taşı parmakla it ─────────
  let tut = null; const yer = {}; const DT = {};
  function takasSec() { if (!sirBenim() || !M.takasOlur(s)) return; secim = !secim; S.parlat(ben, secim); hud.karar({ n: s.hak[ben], sec: secim }); if (secim) hud.ipucu(['Bu taş nereye girsin? ', 'Kapalı bir taşına', ' dokun'], 0, RL[ben]); else hud.ipucu(null); }
  ctx.listen(dok, 'pointerdown', e => {
    if (tut || !ctx.running) return; S.dokun(e.clientX, e.clientY, DT); const Y = e.clientY; if (!sirBenim()) return; hud.parmak(null);
    if (s.faz === 'karar') { if (!M.takasOlur(s)) return; try { dok.setPointerCapture(e.pointerId); } catch {} tut = { id: e.pointerId, y: Y, x: e.clientX, t: e.timeStamp, kr: 1, bx: havada?.x, bz: havada?.z, git: 0 }; return; }
    if (s.faz !== 'it') return; const l = M.uygunSutunlar(s), q = M.hedefAlan(s); let c = DT.p === q ? DT.c : -1; if (s.el !== M.LIMON) { const hc = l[0]; if (c >= 0 && Math.abs(c - hc) > 1 && DT.r > -.5) { hud.uyar([`${s.el === M.LIMON ? 'Limon' : `${hc + 1} numara`} `, `${hc + 1}. sütuna`, ' gider']); S.isikla(q, l); return; } c = hc; }
    else { if (c < 0) { hud.ipucu([s.ilk ? 'Kendi sütunlarından ' : `${ek(ad(o), 'in')} sütunlarından `, 'birine dokun'], 1800, RL[ben]); return; } if (!l.includes(c)) { hud.uyar(['Bu sütun ', 'kilitli', ', limon girmez']); return; } }
    try { dok.setPointerCapture(e.pointerId); } catch {} tut = { id: e.pointerId, y: Y, y0: Y, x: e.clientX, t: e.timeStamp, c, q: 0, v: 0, sonY: Y, sonT: e.timeStamp, git: 0 };
    if (s.el === M.LIMON) { const t = havada || elde?.t; if (!t) { tut = null; return; } eldeP = q; const mt = tut; if (elde?.c === c) mt.hz = 1; else { elde = null; havada = t; S.hazirla(t, q, c, 170).then(() => { if (olu || mesgul || s.el !== M.LIMON) return; elde = { t, c, q: 0, hq: 0 }; havada = null; mt.hz = 1; }); } } else tut.hz = 1; audio.sfx('tick', { vol: .25, pitch: .8 }); haptic(6);
  });
  ctx.listen(dok, 'pointermove', e => {
    if (!tut || e.pointerId !== tut.id) return; const Y = e.clientY; if (Math.hypot(e.clientX - tut.x, Y - tut.y) > 9) tut.git = 1;
    if (tut.kr) { if (tut.git && havada && !secim) { secim = true; tut.sur = 1; S.parlat(ben, true); hud.karar({ n: s.hak[ben], sec: true }); } if (tut.sur && havada) { S.dokun(e.clientX, e.clientY, DT); if (DT.wx != null) { tut.hx = DT.wx; tut.hz = DT.wz - .5; } } return; }
    const dt = Math.max(1, e.timeStamp - tut.sonT); tut.v = tut.v * .5 + (Y - tut.sonY) / dt * .5; tut.sonY = Y; tut.sonT = e.timeStamp; const b = S.T0[eldeP].s * U, q = clamp((Y - tut.y0) / (b * 1.02)); if (q > .07 !== tut.q > .07) { haptic(7); if (q > .07) ses.cal('surt', { vol: .22, pitch: 1.15, ara: 200, pan: pan(tut.c) }); } tut.q = q; if (elde) elde.hq = q; if (q >= .97) bitir(true); else ctx.state('s', { k: no + ':' + s.n, c: tut.c, q: +q.toFixed(2) });
  });
  function bitir(it) { const q = tut; tut = null; if (!q || !sirBenim()) return; if (it) { if (!gonder({ t: 'it', c: q.c })) { if (elde) elde.hq = 0; } } else { if (elde) elde.hq = 0; ctx.state('s', { k: no + ':' + s.n, c: q.c, q: 0 }); audio.sfx('back', { vol: .4 }); if (q.q > .08) hud.ipucu(['Biraz daha ', 'aşağı it'], 1300, RL[ben]); } }
  const birak = (e, iptal) => {
    if (!tut || e.pointerId !== tut.id) return; const q = tut; if (q.kr) { tut = null; if (!sirBenim() || s.faz !== 'karar') return; S.dokun(e.clientX, e.clientY, DT); const r = Math.floor(DT.r ?? 9), ic = DT.p === ben && r >= 0 && r < 4 && s.T[ben][DT.c]?.[r] === M.KAPALI; if (iptal) { if (q.sur) vazgec(); return; }
      if (secim && ic) { gonder({ t: 'tk', c: DT.c, r }); secim = false; return; } if (q.sur) { if (q.y - e.clientY > 46 && DT.p !== ben) { vazgec(); gonder({ t: 'ver' }); return; } vazgec(); if (DT.p === ben && r >= 0 && r < 4) hud.uyar(['Yalnız ', 'kapalı', ' taşların yerine']); return; } if (secim) { if (DT.p === ben && r >= 0 && r < 4) hud.uyar(['Yalnız ', 'kapalı', ' taşların yerine']); return; } if (DT.p === o) gonder({ t: 'ver' }); return; }
    if (iptal) return bitir(false); const dokunus = !q.git && e.timeStamp - q.t < 420; bitir(dokunus || q.q > .4 || (q.v > .45 && q.q > .1));
  };
  function vazgec() { secim = false; S.parlat(ben, false); if (s.faz === 'karar' && sirBenim()) hud.karar({ n: s.hak[ben] }); hud.ipucu(null); }
  ctx.listen(dok, 'pointerup', e => birak(e)); ctx.listen(dok, 'pointercancel', e => birak(e, true));
  let uzS = null; ctx.onState('s', v => { uzS = v; });

  // ───────── el sonu ─────────
  async function elBitti(e, hizli) {
    const w = s.kazanan, k = RL[w], yeni = [...sonuc.slice(0, no - 1), { k: w, n: s.ist.it[0] + s.ist.it[1], z: s.ist.zin.slice(), t: s.ist.tak.slice(), kl: [M.kilitli(s, 0), M.kilitli(s, 1)], g: geri[w] }]; sonuc = yeni; const x = puan(yeni), son = Math.max(x.A, x.B) >= hedef; hud.sira(null); hud.ipucu(null); ses.gerilim(0); S.isikla(-1); hud.kilit(M.kilitli(s, 0), M.kilitli(s, 1));
    if (!hizli) { S.stage.shake(.35, .45); haptic([30, 40, 60, 40, 90]); S.zafer(w); const y = px(w, e.c, 1.5); fx.flash?.('#ffe2a0', .30); fx.ring(y.x, y.y, { r: 200, color: '#ffd27a' }); await bekle(260); } if (olu) return; if (havada) { havada.on = false; havada = null; }
    at.duyur('EL BİTTİ!', { alt: w === ben ? geri[w] ? 'Geriden geldin, altını taktın' : `${G} sütun, hepsi altın` : `Bu el ${ek(ad(w), 'e')} yarıyor`, kim: k, ton: 'altin' }); if (w === ben) { audio.sfx('win', { vol: .7 }); fx.confetti(); } else audio.sfx('lose', { vol: .45 }); await bekle(hizli ? 300 : 1050); if (olu) return; S.yaklas(0); yazHud(); at.an(geri[w] ? 'donus' : 'kazan', { kim: k, onem: true });
    if (kurucu) { ctx.shared.set('s', sonuc); } await bekle(500); if (olu) return; if (son) { await bekle(900); if (!olu) macBitti(x); return; }
    const oncu = x.A === x.B ? -1 : x.A > x.B ? 0 : 1, enz = Math.max(...s.ist.zin); hud.elSonu({ A: x.A, B: x.B, kazanan: k, bas: w === ben ? 'Bu el senin' : `Bu eli ${ad(w)} aldı`, alt: x.A === hedef - 1 && x.B === hedef - 1 ? 'Son el, alan maçı kazanır' : Math.max(x.A, x.B) === hedef - 1 ? oncu === ben ? 'Bir el daha, maç senin' : `${ad(oncu)} maça bir el uzakta` : `En uzun zincir: ${enz} taş`, dugme: oto ? null : 'Sıradaki el' }, 8000); hud.karsiHazir(ctx.shared.get(RL[o] + '.d') === no); const bu = no; ctx.after(oto ? 900 : 8000, () => { if (no === bu && s.faz === 'son' && ctx.shared.get(RL[ben] + '.d') !== no) hazirim(); }); sonrakiMi();
  }
  function hazirim() { ctx.shared.set(RL[ben] + '.d', no); }
  const sonrakiMi = () => { if (!kurucu || s.faz !== 'son' || ctx.shared.get('s', []).length < no) return; const x = puan(sonuc); if (Math.max(x.A, x.B) >= hedef) return; if (ctx.shared.get('A.d') === no && ctx.shared.get('B.d') === no && ctx.shared.get('el').n === no) ctx.shared.set('el', { n: no + 1, t: +ctx.time().toFixed(2), b: bas(no + 1) }); };
  for (const r of RL) ctx.shared.on(r + '.d', v => { if (RL[ben] !== r) hud.karsiHazir(v === no); sonrakiMi(); });
  function macBitti(x) {
    if (sonlandi || !kurucu) return; sonlandi = true; const w = x.A > x.B ? 0 : 1, z = [0, 1].map(p => Math.max(...sonuc.map(r => r.z[p]))), zp = z[0] >= z[1] ? 0 : 1, tk = [0, 1].map(p => sonuc.reduce((a, r) => a + r.t[p], 0)), kl = [0, 1].map(p => sonuc.reduce((a, r) => a + r.kl[p], 0)), en = Math.min(...sonuc.map(r => r.n));
    const stats = [{ label: z[0] === z[1] ? 'En uzun zincir' : `En uzun zincir: ${ad(zp)}`, value: `${Math.max(...z)} taş` }, { label: 'Kilitlenen sütun', value: `${kl[0]} – ${kl[1]}` }, tk[0] + tk[1] ? { label: 'Takas', value: `${tk[0]} – ${tk[1]}` } : null, { label: 'En hızlı el', value: `${en} itiş` }].filter(Boolean);
    if (Math.max(...z) >= 9) try { ctx.memory({ key: 'zincir' + ctx.seed, title: 'Taş Sür’de dev zincir', text: `${ad(zp)} üst üste ${z[zp]} taş sürdü.`, image: S.kareAl(720) }); } catch {}
    ctx.finish({ winner: RL[w], points: x, rounds: sonuc.map(r => ({ A: r.k === 0 ? 1 : 0, B: r.k === 1 ? 1 : 0 })), stats });
  }
  ctx.shared.on('s', v => { if (Array.isArray(v) && v.length >= no - 1 && s.faz !== 'son') sonuc = v.slice(0, no - 1); });
  function yeniEl(e) {
    if (!basladi || !e || e.n <= no) return; const l = ctx.shared.get('s', []); if (l.length >= e.n - 1) sonuc = l.slice(0, e.n - 1); no = e.n; s = M.yeni({ K, G, hak: HAK, bas: e.b }); geri = [0, 0]; gonderilen = ''; tut = elde = havada = null; hud.elSonu(null); yazHud(); const sy = M.yeni({ K, G, hak: HAK, bas: e.b });
    sirayla(async () => { await S.dagit(sy, (ne, i) => { if (ne === 'diz') { if (i % 2 === 0) ses.cal('diz', { vol: .28, pitch: .9 + (i % 7) * .04, ara: 16 }); } else { ses.cal('karis', { vol: ne === 'karis' ? .8 : .5, pitch: ne === 'karis' ? 1 : 1.2 }); haptic([8, 30, 8, 30, 8]); } }); if (olu) return; acilis(); const t = S.al(); t.t = M.LIMON; t.f = 0; Object.assign(t, { x: 0, z: S.orta(e.b).z, y: 5, s: .7 }); ses.cal('limon', { vol: .8 }); havada = t; await S.havala(t, S.orta(e.b), 420); }); ilerle();
  }
  function acilis() { const x = puan(sonuc), sonEl = hedef > 1 && x.A === hedef - 1 && x.B === hedef - 1; at.duyur(sonEl ? 'SON EL' : no === 1 ? 'TAŞ SÜR!' : `${no}. EL`, { alt: sonEl ? 'Alan maçı alır' : no === 1 ? `İlk ${G} sütunu kilitleyen alır` : `${ad(e_b())} başlıyor`, ton: sonEl ? 'kirmizi' : 'altin', sure: no === 1 ? 1700 : 1200 }); if (no === 1) at.an('basla', { kim: RL[e_b()] }); }
  const e_b = () => ctx.shared.get('el')?.b ?? 0;
  ctx.shared.on('el', yeniEl); ctx.shared.on('*', k => { if (k.startsWith('m/') || k.startsWith('a/')) ilerle(); });

  // ───────── döngü ─────────
  function kare(dt) {
    if (elde && !mesgul) { if (s.sira === o && uzS?.k === no + ':' + s.n && uzS.c === elde.c) elde.hq = uzS.q; const q = elde.q; elde.q = Math.abs(elde.hq - q) < .002 ? elde.hq : damp(q, elde.hq, s.sira === o ? 16 : tut ? 60 : 13, dt); if (elde.q > 0 || q > 0) S.kaydir(eldeP, elde.c, elde.t, elde.q); else S.yuz(elde.t, S.yer(eldeP, elde.c, -1.02, yer).y + .16 * yer.s); }
    else if (havada && !mesgul && s.faz !== 'ac' && !(tut && !tut.kr)) { const y = S.orta(s.sira, yer); if (tut?.sur && tut.hx != null) { havada.x = damp(havada.x, tut.hx, 40, dt); havada.z = damp(havada.z, tut.hz, 40, dt); } else if (havada.x !== y.x || havada.z !== y.z) { havada.x = damp(havada.x, y.x, 12, dt); havada.z = damp(havada.z, y.z, 12, dt); } S.yuz(havada, y.y); }
    S.kare(dt); if (!basladi || olu || !ctx.running || mesgul || s.faz === 'son') return; const p = s.sira, L = LIM(), kal = bakS + L + ek_ - ctx.time(), otv = s.faz === 'karar' && !M.takasOlur(s); if (s.faz !== 'ac' && !otv) hud.sure(RL[p], clamp(kal / L), kal);
    const sn = Math.ceil(kal); if (p === ben && s.faz !== 'ac' && !otv && sn !== uyari && kal > 0 && kal < 3.05) { uyari = sn; audio.sfx('count', { vol: .4, pitch: 1.1 }); haptic(9); } if (s.faz === 'karar' && kal < SURE_KARAR - 4 && bekN !== anahtar()) { bekN = anahtar(); at.an('bekle', { kim: RL[p] }); }
    if (p === ben && kal <= 0 && gonderilen !== anahtar()) { tut = null; secim = false; if (s.faz === 'karar') gonder({ t: 'ver' }); else if (s.faz === 'it') { const l = M.uygunSutunlar(s); if (gonder({ t: 'it', c: elde ? elde.c : l[Math.random() * l.length | 0] }, 1)) at.an('sure', { kim: RL[ben] }); } }
  }
  ctx.loop(kare, { always: true });
  const yerles = () => {
    const w = ctx.root.clientWidth, H = ctx.root.clientHeight; if (!w || !H) return; const ustK = hud.kok.querySelector('.ts-ust').getBoundingClientRect().bottom - ctx.root.getBoundingClientRect().top; S.yerlestir(w, H, { ust: ustK + 12, alt: H - (H < 700 ? 58 : 78) }); const alt = S.ekranYer(ben, 0, 3.75, {}).y, kisa = H < 700; U = (S.ekranYer(ben, 0, 1, {}).y - S.ekranYer(ben, 0, 0, {}).y) / S.T0[ben].s; const y = S.orta(ben, {}), t = S.ekran(y.x, y.y, y.z, {}); hud.yerlestir({ ip: kisa ? alt + 27 : Math.min(alt + 40, H - 118), karar: t.y, tas: U * 1.35, sn: t.y - 30 });
    if (elde && !mesgul) S.kaydir(eldeP, elde.c, elde.t, elde.q);
  };
  const ro = new ResizeObserver(yerles); ro.observe(ctx.root);

  // ───────── dışarı ─────────
  /** Bot ve test bunu okur: yalnız iki oyuncunun da gördüğü bilgi */
  const durum = () => ({ no, s, bos: basladi && !mesgul && ctx.running, puan: puan(sonuc), sonuc }); let otoT;
  return {
    durum, skor: () => puan(sonuc),
    async preload() { yazHud(); await Promise.all([S.preload(), ses.yukle()]); if (olu) return; yerles(); const e = ctx.shared.get('el'); if (e) { sonuc = ctx.shared.get('s', []).slice(0, e.n - 1); elKur(e); kurGoruntu(); } else S.kur(s); S.kare(.016); await S.warm(); if (!olu) yerles(); },
    start() {
      ses.muzik(true); if (basladi) { bakS = ctx.time(); ilerle(); if (!mesgul) tazele(); return; } basladi = true; const e = ctx.shared.get('el');
      if (e) { sonuc = ctx.shared.get('s', []).slice(0, e.n - 1); elKur(e); kurGoruntu(); if (s.faz === 'son') sirayla(() => elBitti({ c: -1 }, true)); else sirayla(async () => { if (havada && s.faz !== 'ac') { if (s.faz === 'karar') await S.havala(havada, S.orta(s.sira), 200); else await eleAl(havada, 300); } }); if (!s.n && no === 1) acilis(); }
      else if (kurucu) ctx.shared.set('el', { n: 1, t: +ctx.time().toFixed(2), b: bas(1) });
    },
    pause() { ses.muzik(false); hud.parmak(null); if (tut) { tut = null; if (elde) elde.hq = 0; } }, resume() { ses.muzik(true); bakS = ctx.time(); },
    destroy() { olu = true; clearInterval(otoT); ro.disconnect(); oto?.destroy(); ses.destroy(); at.destroy?.(); fx.destroy?.(); hud.destroy(); S.destroy(); dok.remove(); },
    test: {
      durum, sahne: S, ses, autoplay(on, zor = 'orta') { oto?.destroy(); clearInterval(otoT); oto = null; if (!on) return; oto = createOyuncu({ p: ben, zor, d: durum, after: ctx.after, it: (c, q) => { if (elde) elde.hq = q; ctx.state('s', { k: no + ':' + s.n, c, q }); }, oyna: m => gonder(m) }); hud.karar(null); otoT = setInterval(() => { if (ctx.running) oto?.bak(); }, 110); if (s.faz === 'son' && !mesgul) hazirim(); },
      gonder, /** testte süreyi uzat */ sure(x) { ek_ = x; }, ekran: (p, c, r) => px(p, c, r),
    },
  };
}
export default { create, createBot };
