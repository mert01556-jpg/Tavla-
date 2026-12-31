// XOX, yalnız “Kaybolan” türü: her oyuncunun üç işareti durur, dördüncüde en eskisi uçar. Kalıcı doğru: el {n,t,b}, s [el sonuçları], m/<el>/<sıra> hamleler.
import { h, clamp, ek } from '../../core/util.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { createFx } from '../../shared/fx.js';
import * as M from './motor.js';
import { createSahne } from './sahne.js';
import { createHud } from './hud.js';
import { createSes } from './ses.js';
import { createOyuncu } from './oyuncu.js';
import { createBot } from './bot.js';
import { SOZLER, YELPAZE } from './sozler.js';

if (!document.querySelector('link[data-xox]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { xox: 1 } }));
const RL = ['A', 'B'], TAVAN = 4; // TAVAN: berabere biten eller sınırı (maç uzamasın)

function create(ctx) {
  const P0 = ctx.params, hedef = [1, 3, 5].includes(+P0.tur) ? +P0.tur : 3, SURE = P0.tempo === 'hizli' ? 5 : 10, SURE_GECE = Math.min(5, SURE), ben = ctx.role === 'A' ? 0 : 1, o = 1 - ben, ad = p => ctx.players[RL[p]].name, kurucu = ctx.isHost || ctx.solo;
  const { audio, haptic } = ctx, S = createSahne(ctx), ses = createSes(audio), dok = h('div', { style: { position: 'absolute', inset: 0, zIndex: 5, touchAction: 'none' } }); ctx.root.append(dok);
  const hud = createHud(ctx, { hedef, gece: M.GECE, onDevam: hazirim }), fx = createFx(ctx, { zIndex: 7 }), at = createAtisma(ctx, { sozler: SOZLER, capa: () => hud.avatar, capaYon: 'alt' }); ctx.phrases(YELPAZE);
  let no = 0, s = M.yeni(0), sonuc = [], kuyruk = Promise.resolve(), mesgul = 0, olu = false, basladi = false, gonderilen = '', oto = null, sonlandi = false, bakS = 0, bakK = '', uyari = 0, ek_ = 0, tut = null, uz = -1, kes = [0, 0], cat = [0, 0];
  const kayit = i => ctx.shared.get(`m/${no}/${i}`), bas = n => { const w = sonuc[n - 2]?.k; return n > 1 && w != null && w >= 0 ? 1 - w : (ctx.seed + n) & 1; }, puan = l => l.reduce((a, x) => (x.k >= 0 && a[RL[x.k]]++, a), { A: 0, B: 0 }), bekle = ms => new Promise(r => setTimeout(r, ms)), anahtar = () => no + ':' + s.n, sirBenim = () => basladi && !mesgul && ctx.running && !s.bitti && s.sira === ben && gonderilen !== anahtar(), biter = (l, x = puan(l)) => Math.max(x.A, x.B) >= hedef || l.filter(r => r.k < 0).length >= TAVAN;
  const LIM = () => M.gece(s) ? SURE_GECE : s.n < 2 ? SURE + 4 : SURE;
  function elKur(e) { no = e.n; s = M.yeni(e.b); kes = [0, 0]; cat = [0, 0]; let m; while (!s.bitti && (m = kayit(s.n + 1)) && M.gecerli(s, m.c)) say(M.uygula(s, m)); }
  const say = e => { if (e.kesti) kes[e.p]++; if (e.uc > 1) cat[e.p]++; return e; };
  const yazHud = () => { const x = puan(sonuc); hud.puan(x.A, x.B, hedef > 1 ? `${no}. el` : 'Tek el'); hud.gece(s.n, !s.bitti && no > 0); };
  const solacak = () => s.bitti ? [] : [M.uctu(s, s.sira)].filter(c => c >= 0);

  const sirayla = f => { mesgul++; kuyruk = kuyruk.then(() => olu ? 0 : f()).catch(e => console.error(e)).then(() => { mesgul--; if (!mesgul && !olu) tazele(); }); return kuyruk; };
  function ilerle() { if (!basladi || olu) return; const l = []; let m; while (!s.bitti && (m = kayit(s.n + 1))) { if (!M.gecerli(s, m.c)) { console.warn('geçersiz hamle', no, s.n + 1, m); break; } const e = say(M.uygula(s, m)); l.push([e, { L: s.L.map(x => x.slice()), n: s.n, bitti: s.bitti, sira: s.sira }]); } if (!l.length) return; if (l.length > 3) return void sirayla(async () => { S.kur(s); yazHud(); if (s.bitti) await elBitti(true); }); for (const [e, d] of l) sirayla(() => oynat(e, d)); }

  async function oynat(e, d) {
    const k = RL[e.p], uzak = e.p === o; hud.sure(null, 0, 99); hud.parmak(null); hud.ipucu(null); S.hayalet(-1); if (e.git >= 0) { S.uc(e.git); ses.cal('uc', { vol: .5, pan: (e.git % 3 - 1) * .3 }); if (e.git !== e.c) await S.bekle(90); }
    if (e.s) hud.ipucu([uzak ? `${ad(e.p)} aya daldı, ` : 'Aya daldın, ', 'kare kendi seçildi'], 1700, k); ses.nota(e.c, e.p, uzak ? .6 : .85);
    await S.koy(e.p, e.c, i => { ses.cal('ciz', { vol: uzak ? .3 : .45, pitch: (e.p ? .9 : 1) + i * .12, pan: (e.c % 3 - 1) * .3 }); haptic(uzak ? 6 : [9, 20, 7][i] || 9); }); if (olu) return; hud.gece(d.n, !d.bitti); S.soldur({ L: d.L }, d.bitti ? [] : [d.L[d.sira].length === 3 ? d.L[d.sira][0] : -1]);
    if (e.bitti) return elBitti();
    if (e.gece) { ses.cal('can'); haptic([20, 60, 20]); S.gece(1); at.duyur('GECE YARISI', { alt: 'Uçacak işaretin yeri artık kapalı', ton: 'mavi', sure: 1500 }); at.an('gece', { kim: k, onem: true }); return; }
    if (e.uc > 1) { at.duyur('ÇATAL!', { alt: uzak ? `${ad(e.p)} iki yerden geliyor` : 'İki yerden geliyorsun', kim: k, ton: uzak ? undefined : 'altin', sure: 1000 }); at.an('catal', { kim: k, onem: true }); if (!uzak) haptic.big(); }
    else if (e.kacti) at.an('kacti', { kim: k }); else if (e.kesti) { const p = S.ekran(e.c); fx.ring(p.x, p.y, { r: 46, color: S.HUE[e.p] }); at.an('kesti', { kim: k }); } else if (e.s) at.an('sure', { kim: k }); else if (e.uc) at.an('iki', { kim: k }); else if (e.git >= 0 && d.n > 7) at.an(d.L[e.p].length === 3 && M.hatBul([e.git, ...d.L[e.p].slice(1)]) ? 'unuttu' : 'uctu', { kim: k });
  }
  function ogret(k, t, ms, r) { const x = local.get('xox/ip', {}); if ((x[k] || 0) >= 2) return false; x[k] = (x[k] || 0) + 1; local.set('xox/ip', x); hud.ipucu(t, ms, r); return true; }

  function tazele() {
    if (olu || !basladi) return; const p = s.bitti ? -1 : s.sira; hud.sira(p < 0 ? null : RL[p]); S.gece(!s.bitti && M.gece(s) ? 1 : 0); if (bakK !== anahtar()) { bakK = anahtar(); bakS = ctx.time(); } if (p < 0) return; S.soldur(s, solacak()); const tb = M.tehdit(s, 0).length + M.tehdit(s, 1).length; ses.gerilim(M.gece(s) ? 1 : tb ? .55 : 0); uz = -1; if (tut) S.hayalet(M.gecerli(s, tut.c) && p === ben ? tut.c : -1, ben);
    if (p === ben && !oto) { const u = M.uctu(s, ben); if (!s.n || s.n === 1) { if (ogret('ilk', ['Bir kareye dokun, ', 'üçünü yan yana', ' getir'], 5200, RL[ben])) { const c = s.L[o].includes(4) ? 0 : 4, q = S.ekran(c); hud.parmak(q); } else hud.ipucu('Sıra sende', 1300, RL[ben]); } else if (u >= 0 && s.n < 9 && ogret('uc', ['Titreyen işaret ', 'en eskin', ': yenisini koyunca uçar'], 5000, RL[ben])); else if (u >= 0 && M.gece(s) && ogret('gece', ['Gece yarısı: ', 'titreyen kareye', ' konamaz'], 3600, RL[ben])); else if (M.tehdit(s, ben).length && ogret('bitir', ['İki tamam, ', 'üçüncüyü', ' koy bitir'], 2600, RL[ben])); else if (M.tehdit(s, o).length && ogret('kes', [`${ad(o)} ikiledi, `, 'önünü kes'], 2600, RL[o])); else if (!hud.ipMesgul && s.n < 5) hud.ipucu('Sıra sende', 1100, RL[ben]); }
    else if (p === o && u_(s) && ogret('ouc', [`${ek(ad(o), 'in')} titreyen işareti `, 'birazdan uçacak'], 3400, RL[o])); else if (p === o && !hud.ipMesgul && s.n < 4) hud.ipucu(`${ad(o)} düşünüyor`, 1400, RL[o]);
  }
  const u_ = s => M.uctu(s, s.sira) >= 0;
  function gonder(m, sr) { const k = anahtar(); if (gonderilen === k || s.bitti || s.sira !== ben || !M.gecerli(s, m.c)) return false; gonderilen = k; tut = null; hud.parmak(null); ctx.state('n', { k: '', c: -1 }); ctx.shared.set(`m/${no}/${s.n + 1}`, { c: m.c, at: +ctx.time().toFixed(2), ...(sr ? { s: 1 } : {}) }); return true; }

  // ───────── dokunma ─────────
  const goster = c => { const g = sirBenim() && c >= 0 && M.gecerli(s, c); S.hayalet(g ? c : -1, ben); ctx.state('n', { k: anahtar(), c: g ? c : -1 }); };
  ctx.listen(dok, 'pointerdown', e => { if (tut || !ctx.running) return; const c = S.kare(e.clientX, e.clientY); if (c < 0) return; tut = { id: e.pointerId, c }; try { dok.setPointerCapture(e.pointerId); } catch {} hud.parmak(null); if (sirBenim()) { haptic(5); goster(c); } });
  ctx.listen(dok, 'pointermove', e => { if (!tut || e.pointerId !== tut.id) return; const c = S.kare(e.clientX, e.clientY); if (c !== tut.c) { tut.c = c; if (sirBenim()) { if (c >= 0) haptic(4); goster(c); } } });
  const birak = (e, iptal) => { if (!tut || e.pointerId !== tut.id) return; const c = tut.c; tut = null; if (iptal || c < 0 || !sirBenim()) { S.hayalet(-1); if (!iptal && c >= 0 && !mesgul && !s.bitti && s.sira === o) hud.ipucu([`Sıra `, ad(o), ek(ad(o), 'de').slice(ad(o).length)], 1200, RL[o]); return; } if (!gonder({ c })) { S.hayalet(-1); hud.uyar(s.L[o].includes(c) ? [`Orası ${ek(ad(o), 'in')}, `, 'boş kare', ' seç'] : c === M.uctu(s, ben) ? ['Gece yarısı geçti, ', 'titreyen kare', ' kapalı'] : 'Orada işaretin var'); } };
  ctx.listen(dok, 'pointerup', e => birak(e)); ctx.listen(dok, 'pointercancel', e => birak(e, true));
  ctx.onState('n', v => { if (olu || mesgul || s.bitti || s.sira !== o || v?.k !== anahtar()) return; if (uz !== v.c) { uz = v.c; S.hayalet(v.c >= 0 && M.gecerli(s, v.c) ? v.c : -1, o); } });

  // ───────── el sonu ─────────
  async function elBitti(hizli) {
    const w = s.kazanan, yeni = [...sonuc.slice(0, no - 1), { k: w, n: s.n, ks: kes.slice(), ct: cat.slice() }], eski = puan(sonuc.slice(0, no - 1)); sonuc = yeni; const x = puan(yeni), son = biter(yeni); hud.sira(null); hud.gece(s.n, false); ses.gerilim(0); hud.sure(null, 0, 99);
    if (w >= 0) { if (!hizli) { S.yavasla(.55); ses.kis(1600); await S.kazan(w, s.hat, i => { if (i < 0) ses.cal('hop', { vol: .5 }); else { ses.nota(s.hat[i], w, .8); haptic(14); } }); S.yavasla(1); } if (olu) return; ses.cal('kazan', { vol: .8 }); at.duyur(w === ben ? 'ÜÇ YAN YANA!' : 'ÜÇÜ BULDU!', { alt: w === ben ? 'Işıkların dizildi' : `Bu el ${ek(ad(w), 'e')} parladı`, kim: RL[w], ton: 'altin', sure: 1500 }); if (w === ben) { audio.sfx('win', { vol: .55 }); fx.confetti(); haptic([30, 40, 60]); } else { audio.sfx('lose', { vol: .4 }); haptic(20); } yazHud(); hud.gece(s.n, false); const geri = eski[RL[1 - w]] - eski[RL[w]]; at.an(geri >= 1 && x.A === x.B ? 'donus' : hedef > 1 && !son && x[RL[w]] === hedef - 1 ? 'mac' : 'kazan', { kim: RL[w], onem: true }); }
    else { S.sabah(1); ses.cal('can', { vol: .6, pitch: 1.5 }); at.duyur('GÜN AĞARDI', { alt: `${M.SABAH} hamle, kazanan yok`, ton: 'altin', sure: 1700 }); at.an('sabah', { kim: RL[(ctx.seed + no) & 1], onem: true }); yazHud(); hud.gece(s.n, false); }
    if (kurucu) ctx.shared.set('s', sonuc); await bekle(hizli ? 300 : 1500); if (olu) return; if (son) { await bekle(500); if (!olu) macBitti(x); return; }
    const oncu = x.A > x.B ? 0 : 1, y = 1 - Math.max(0, w); hud.elSonu({ A: x.A, B: x.B, kazanan: w < 0 ? null : RL[w], bas: w < 0 ? 'Kimse alamadı' : w === ben ? 'Bu el senin' : `Bu eli ${ad(w)} aldı`, alt: Math.max(x.A, x.B) === hedef - 1 ? x.A === x.B ? 'Son el, alan maçı kazanır' : oncu === ben ? 'Bir el daha, maç senin' : `${ad(oncu)} maça bir el uzakta` : `Sıradaki eli ${w < 0 ? 'öteki' : y === ben ? 'sen' : ad(y)} başlatır`, dugme: oto ? null : 'Sıradaki el' }, 5000); hud.karsiHazir(ctx.shared.get(RL[o] + '.d') === no); const bu = no; ctx.after(oto ? 700 : 5000, () => { if (no === bu && s.bitti && ctx.shared.get(RL[ben] + '.d') !== no) hazirim(); }); sonrakiMi();
  }
  function hazirim() { ctx.shared.set(RL[ben] + '.d', no); }
  const sonrakiMi = () => { if (!kurucu || !s.bitti || ctx.shared.get('s', []).length < no || biter(sonuc)) return; if (ctx.shared.get('A.d') === no && ctx.shared.get('B.d') === no && ctx.shared.get('el').n === no) ctx.shared.set('el', { n: no + 1, t: +ctx.time().toFixed(2), b: bas(no + 1) }); };
  for (const r of RL) ctx.shared.on(r + '.d', v => { if (RL[ben] !== r) hud.karsiHazir(v === no); sonrakiMi(); });
  function macBitti(x) {
    if (sonlandi || !kurucu) return; sonlandi = true; const w = x.A === x.B ? null : x.A > x.B ? 'A' : 'B', top = k => [0, 1].map(p => sonuc.reduce((a, r) => a + r[k][p], 0)), ks = top('ks'), ct = top('ct'), kz = sonuc.filter(r => r.k >= 0), en = kz.length ? Math.min(...kz.map(r => r.n)) : 0, uz = Math.max(...sonuc.map(r => r.n));
    ctx.finish({ winner: w, points: x, rounds: sonuc.map(r => ({ A: r.k === 0 ? 1 : 0, B: r.k === 1 ? 1 : 0 })), stats: [en ? { label: 'En hızlı el', value: `${en} hamle` } : null, uz > en ? { label: 'En uzun el', value: `${uz} hamle` } : null, { label: 'Kesilen üçlü', value: `${ks[0]} – ${ks[1]}` }, ct[0] + ct[1] ? { label: 'Çatal', value: `${ct[0]} – ${ct[1]}` } : null].filter(Boolean) });
  }
  ctx.shared.on('s', v => { if (Array.isArray(v) && v.length >= no - 1 && !s.bitti) sonuc = v.slice(0, no - 1); });
  function yeniEl(e) { if (!basladi || !e || e.n <= no) return; const l = ctx.shared.get('s', []); if (l.length >= e.n - 1) sonuc = l.slice(0, e.n - 1); const ilk = !no; no = e.n; s = M.yeni(e.b); kes = [0, 0]; cat = [0, 0]; gonderilen = ''; tut = null; hud.elSonu(null); yazHud(); S.gece(0); S.sabah(0); sirayla(async () => { if (!ilk) { ses.cal('uc', { vol: .6, pitch: .85 }); await S.temizle(); } if (olu) return; acilis(); if (ilk) await S.tahta(360, i => ses.cal('ciz', { vol: .35, pitch: .8 + i * .06 })); else await S.bekle(260); }); ilerle(); }
  function acilis() { const x = puan(sonuc), sonEl = hedef > 1 && x.A === hedef - 1 && x.B === hedef - 1, b = ctx.shared.get('el')?.b ?? 0; ses.cal('tahta', { vol: .6 }); if (no === 1) { at.duyur('ÜÇ IŞIK', { alt: 'Dördüncüde en eskisi uçar', ton: 'altin', sure: 1700 }); at.an('basla', { kim: RL[b] }); } else at.duyur(sonEl ? 'SON EL' : `${no}. EL`, { alt: sonEl ? 'Alan maçı alır' : `${ad(b)} başlıyor`, ton: sonEl ? 'kirmizi' : 'mavi', sure: 1000 }); }
  ctx.shared.on('el', yeniEl); ctx.shared.on('*', k => { if (k.startsWith('m/')) ilerle(); });

  function kare(dt) {
    S.kare_(dt); if (!basladi || olu || !ctx.running || mesgul || s.bitti) return; const p = s.sira, L = LIM(), kal = bakS + L + ek_ - ctx.time(); hud.sure(RL[p], clamp(kal / L), kal); const sn = Math.ceil(kal); if (p === ben && sn !== uyari && kal > 0 && kal < 3.05) { uyari = sn; audio.sfx('count', { vol: .4, pitch: 1.1 }); haptic(9); }
    if (p === ben && kal <= 0 && gonderilen !== anahtar()) { const l = M.hamleler(s), t = M.tehdit(s, o); gonder({ c: tut && l.includes(tut.c) ? tut.c : t.length && Math.random() < .5 && l.includes(t[0]) ? t[0] : l[Math.random() * l.length | 0] }, 1); }
  }
  ctx.loop(kare, { always: true });
  const yerles = () => { const w = ctx.root.clientWidth, H = ctx.root.clientHeight; if (!w || !H) return; const kart = hud.kok.querySelector('.xo-ust').getBoundingClientRect().bottom - ctx.root.getBoundingClientRect().top, kisa = H < 700, ust = kart + (kisa ? 58 : 96), boy = Math.min(w - 26, H - ust - (kisa ? 150 : 250)); S.yerlestir(w, H, { ust, alt: ust + boy }); hud.yerlestir({ dar: kisa, yol: kart + (kisa ? 10 : 9), ip: ust + boy + (kisa ? 34 : 52), sn: kart + 26 }); };
  const ro = new ResizeObserver(yerles); ro.observe(ctx.root);

  const durum = () => ({ no, s, bos: basladi && !mesgul && ctx.running, puan: puan(sonuc), sonuc }); let otoT;
  return {
    durum, skor: () => puan(sonuc),
    async preload() { yazHud(); await Promise.all([S.preload(), ses.yukle()]); if (olu) return; yerles(); const e = ctx.shared.get('el'); if (e) { sonuc = ctx.shared.get('s', []).slice(0, e.n - 1); elKur(e); S.kur(s); yazHud(); } S.kare_(.016); await S.warm(); },
    start() { ses.muzik(true); if (basladi) { bakS = ctx.time(); ilerle(); if (!mesgul) tazele(); return; } basladi = true; const e = ctx.shared.get('el'); if (e) { sonuc = ctx.shared.get('s', []).slice(0, e.n - 1); elKur(e); S.kur(s); yazHud(); if (s.bitti) sirayla(() => elBitti(true)); else sirayla(async () => { if (!s.n && no === 1) acilis(); }); } else if (kurucu) ctx.shared.set('el', { n: 1, t: +ctx.time().toFixed(2), b: bas(1) }); },
    pause() { ses.muzik(false); hud.parmak(null); tut = null; S.hayalet(-1); }, resume() { ses.muzik(true); bakS = ctx.time(); },
    destroy() { olu = true; clearInterval(otoT); ro.disconnect(); oto?.destroy(); ses.destroy(); at.destroy?.(); fx.destroy?.(); hud.destroy(); S.destroy(); dok.remove(); },
    test: { durum, sahne: S, ses, autoplay(on, zor = 'orta') { oto?.destroy(); clearInterval(otoT); oto = null; if (!on) return; oto = createOyuncu({ p: ben, zor, d: durum, after: ctx.after, nisan: c => { if (sirBenim()) goster(c); }, oyna: m => gonder(m) }); otoT = setInterval(() => { if (ctx.running) oto?.bak(); }, 110); if (s.bitti && !mesgul) hazirim(); }, gonder, /** testte süreyi uzat */ sure(x) { ek_ = x; } },
  };
}
export default { create, createBot };
