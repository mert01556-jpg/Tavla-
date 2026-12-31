// Mini Golf: dokuz delik, üç dünya. Kurallar kural.js, fizik fizik.js, olay günlüğü mac.js, sahne sahne.js. Vuran telefon vuruşu yazar; iki telefon aynı fiziği oynatır.
import { clamp, damp } from '../../core/util.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { createFx } from '../../shared/fx.js';
import { R, HZ, Vurus } from './fizik.js';
import { topYeri, sahne as sahneD, park, delik, toplamPar, toplamVurus } from './kural.js';
import { Mac, girdi, kodla, kur, coz } from './mac.js';
import { kurSahne } from './sahne.js';
import { kurHud, SAKALAR } from './hud.js';
import { cal, sesYukle, muzik, ortam, ortamKis, ortamBitir } from './ses.js';
import { SOZLER, YELPAZE } from './sozler.js';
import { Oyuncu } from './oyuncu.js';
const PERDE = { bahce: '#fff1d2', fener: '#3a3a86', cati: '#f3e2f6' }, CM = 35, OLU = 15;

const kasa = r => ({ oku: () => local.get('golf/muhur' + r), yaz: x => local.set('golf/muhur' + r, x) });

function olustur(ctx) {
  const ben = ctx.role === 'A' ? 0 : 1, benRol = ctx.role, oRol = benRol === 'A' ? 'B' : 'A', ad = r => ctx.players[r].name, RL = ['A', 'B'], sln = () => ctx.solo ? .6 : 1;
  let S, D, olu = false, basladi = false, bitti = false, dolu = 0, sira = Promise.resolve(), oynar = null, anahtar = '', oto = null, botMac = null, kus = false, tur = null, gecik = 0, sc = 0, sapma = 0, perdeV = 0, perdeH = 0, sonAt = -9;
  const niy = { c: 0, s: -1, g: 0, j: 0, b: 0, w: 0, yok: true }, gel = { i: -1, c: 0, s: -1, g: 0, j: 0 }, gn = { c: 0, s: -1, g: 0 }; let parmak = null, cek = null, sirada = null, sec = 0, idd = 0, yaw = 0, kilKey = ['', ''], sonYayin = '';
  const hud = kurHud(ctx, { kus: () => kusla(), saka: k => sakaSec(k) }), fx = createFx(ctx, { zIndex: 8 }), at = createAtisma(ctx, { sozler: SOZLER, y: 38, capa: () => hud.pl[oRol].av, capaYon: 'alt', alt: 88 }); ctx.phrases(YELPAZE);
  const mac = new Mac(ctx, (e, once, d, an) => { if (e) sirala(() => olayOyna(e, once, d, an)); else ortakDegisti(once); }, kasa(benRol)); D = mac.D;
  const sirala = f => { dolu++; sira = sira.then(async () => { if (!olu) try { await f(); } catch (e) { console.error(e); } }).finally(() => { dolu--; if (!dolu && !olu) hazirla(); }); return sira; };
  const bekle = ms => new Promise(r => ctx.after(ms * sln(), r)), bosta = () => basladi && !dolu && !oynar && !olu, benim = () => bosta() && mac.D.i === D.i && mac.benimSira;
  const ogr = k => local.get('golf/ogr/' + k, 0), ogrArt = k => local.set('golf/ogr/' + k, ogr(k) + 1), tb = p => D.mod === 'tek' ? 0 : p;
  /** Nişan alınabilir mi: sıram geldiyse ya da onun topu yuvarlanırken (bana dokunmayacaksa) önceden */
  const nisanOlur = () => { const d = mac.D; return basladi && !bitti && !tur && S && ctx.running && mac.benimSira && d.no === D.no && !!d.altin === !!D.altin && D.evre === 'oyun' && !(oynar && (oynar.etki[tb(ben)] || d.mod !== 'sira')); };

  // ---------- görünen durum ----------
  function toplar(d) { const s = d.mod === 'tek' ? [d.bit[0] ? null : topYeri(d, 0), null] : d.altin && d.mod === 'sira' ? [0, 1].map(q => d.alt[q] == null && d.sira === q ? topYeri(d, q) : null) : [0, 1].map(q => d.bit[q] ? null : d.mod === 'sira' && !d.top[q] && d.sira !== q ? null : topYeri(d, q)); for (const i of [0, 1]) { const q = s[i]; if (!q) S.topYok(i); else { const b = S.top[i], yeni = !b.var || Math.hypot(b.x - q.x, b.z - q.z) > .02; if (yeni && b.var === false) b.hOlcek = .01; if (yeni) S.topYer(i, q.x, q.y, q.z, true); } } }
  function goster(d) { D = d; toplar(d); hud.skor(d); hud.delik(d); }
  function hazirla() {
    if (olu || !basladi || bitti) return; hud.skor(D); hud.delik(D); const key = D.i + ':' + D.no; sakaYaz(); if (anahtar === key) return durumYaz(); anahtar = key; toplar(D); hud.sira(D, kilitli()); if (D.evre !== 'oyun') return; durumYaz(); if (mac.benimSira) { if (!cek && !sirada) { yawKur(); ctx.haptic(16); } ipucuVer(); }
    if (!kus && !cek && !sirada) odakla(); isaret();
  }
  const kilitli = () => D.mod === 'birden' ? RL.map(r => !!ctx.shared.get(`n/${D.i}/${r}`)) : null, bakan = () => D.mod === 'sira' || D.mod === 'tek' ? D.sira : ben;
  function yawKur() { const q = topYeri(mac.D, tb(ben)); yaw = S.yonBul(q.x, q.z); }
  function odakla(k = 3.6) { const p = bakan(), q = topYeri(D, tb(p)); if (D.bit[tb(p)]) return; S.odak = tb(p); S.nisanKam(q.x, q.y, q.z, p === ben ? (yawKur(), yaw) : S.yonBul(q.x, q.z), k); }
  function isaret() { for (const i of [0, 1]) S.halkaTop(i, D.evre === 'oyun' && S.topGor(i) && (D.mod === 'birden' ? i === ben : i === tb(D.sira)) ? .9 : 0); }
  function durumYaz() {
    if (D.evre !== 'oyun' || !basladi) return hud.durum(''); const p = ctx.partner.name, bn = mac.benimSira && mac.D.i === D.i; let t, c = bn ? 'ben' : '';
    if (sirada) { t = 'Hazır! Sıra gelince top kendiliğinden gider'; c = 'hazir'; }
    else if (D.mod === 'birden') { const k = kilitli(); t = D.bit[ben] ? `Sen bitirdin, ${ctx.ek('i')} izle` : k[ben] ? `Hazırsın. ${ctx.ek('da')} çekince toplar fırlar` : k[1 - ben] ? `${p} hazır, seni bekliyor` : 'İkiniz de çekin, birlikte fırlasın'; c = !D.bit[ben] && !k[ben] ? 'ben' : ''; }
    else if (D.altin) t = bn ? 'Tek vuruş: deliğe en yakın kalan kazanır' : `Altın vuruş sırası ${ctx.ek('de')}`;
    else if (D.mod === 'tek') t = bn ? 'Sıra sende: ortak topu ilerlet' : `Sıra ${ctx.ek('de')}, topu sana bırakacak`;
    else { const o = 1 - D.sira, sonS = D.bit[o] === 1 && D.vur[D.sira] === D.vur[o] - 1; t = bn ? sonS ? 'Son şans: bu girerse eşitsiniz' : D.vur[ben] ? 'Sıra sende' : 'Sıra sende: çek ve bırak' : sonS ? `${p} için son şans` : `${p} nişan alıyor`; }
    hud.durum(t, c);
  }
  function sakaYaz() { const d = mac.D, b = nisanOlur() || benim(), o = 1 - d.sira; hud.saka({ benim: b && mac.saka && !d.altin, jok: d.jok[ben], id: !!d.id[ben] && d.mod === 'sira' && d.no === D.no, sec, b: idd, bekle: mac.saka && d.mod === 'sira' && d.evre === 'oyun' && d.sira !== ben && !!d.jok[ben].r && !d.altin && !ctx.shared.get('r/' + d.i) && !oynar && basladi && d.i === D.i && !tur, o }); }
  function ipucuVer() { if (oto) return; if (!ogr('cek')) return ip('cek', 'Parmağını geriye çek ve bırak: top, çektiğin yönün tersine gider', 0); if (ogr('cek') >= 1 && !ogr('gor') && D.no === 0 && D.vur[ben] === 1) { ogrArt('gor'); return ip('gor', 'Yukarıdaki delik adına dokun: bütün parkuru görürsün'); } if (mac.saka && D.no >= 1 && !ogr('saka') && D.vur[ben] === 0) { ogrArt('saka'); return ip('saka', 'Alttaki şakalar üç delikte bir dolar: dokun, sonra vur'); } if (D.mod === 'sira' && D.vur[ben] === 1 && !ogr('on')) { ogrArt('on'); return ip('on', 'Beklemek yok: onun topu yuvarlanırken nişanını alabilirsin'); } }
  const ip = (k, t, sure) => { hud.ipucu(t, sure); hud.kok.classList.toggle('gf-elo', k === 'cek'); };
  function ortakDegisti(k) { if (olu || !basladi) return; if (k[0] === 'r' && mac.D.i === +k.slice(2) && !mac._r?.has(k)) { (mac._r ||= new Set()).add(k); const v = mac.ruzgar; if (v) { cal('ruzgar', { vol: .7 }); ruzT = 2.6; ruzA = Math.atan2(v[0], -v[1]); at.an('ruzgar', { kim: RL[1 - D.sira] }); if (mac.benimSira) { hud.ipucu(`${ctx.partner.name} rüzgâr üfledi: noktalar kavisi gösterir`, 3200); } } } if (k[0] === 'n') { hud.sira(D, kilitli()); durumYaz(); if (k.endsWith(oRol)) cal('saka', { vol: .3, pitch: 1.2 }); } sakaYaz(); } let ruzT = 0, ruzA = 0, ruzS = 0;

  // ---------- şakalar ----------
  function sakaSec(k) {
    if (k === 'rl' || k === 'rr') { const q = topYeri(D, D.sira), y = S.yonBul(q.x, q.z), a = -y + (k === 'rl' ? -1 : 1) * Math.PI / 2; if (mac.ruzgarIste(a)) { ctx.haptic.tap(); hud.ipucu(`Rüzgâr esiyor: ${ctx.ek('in')} topu yana kayacak`, 2600); } sakaYaz(); return; }
    if (!nisanOlur()) return; ctx.haptic.tap(); if (k === 'b') { idd = idd ? 0 : 1; if (idd) hud.ipucu('İddia: bu vuruş girerse +1 puan senin, girmezse onun', 3600); } else { sec = sec === k ? 0 : k; if (sec) hud.ipucu(SAKALAR[k].d, 3200); } if (sec || idd) cal('saka', { vol: .5 }); sakaYaz(); kilKey[ben] = '';
  }
  function kusla(z) { kus = z ?? !kus; if (tur) turBitir(); if (!S) return; if (kus) S.kusKam(); else { S.odak = tb(bakan()); if (!oynar) (cek || sirada || mac.benimSira) ? benKam() : odakla(); } hud.ust.classList.toggle('kus', kus); }
  function benKam(k = 5) { const q = topYeri(mac.D, tb(ben)); S.odak = tb(ben); if (!kus) S.nisanKam(q.x, q.y, q.z, yaw, k); }

  // ---------- çekme ----------
  const canvasMi = e => !e.target.closest?.('button,.at-c,.gf-alt button');
  const iki = new Map(); let ikiA = null;
  ctx.listen(ctx.root, 'pointerdown', e => {
    if (!canvasMi(e) || !basladi || olu) return; if (hud.kart.classList.contains('on')) { gecIste(); return; } if (tur) turBitir(); iki.set(e.pointerId, [e.clientX, e.clientY]); if (iki.size === 2) { if (cek) cekIptal(); parmak = null; const [a, b] = [...iki.values()]; ikiA = { a: Math.atan2(b[1] - a[1], b[0] - a[0]), x: (a[0] + b[0]) / 2, y0: yaw }; return; }
    if (iki.size > 2) return; parmak = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; try { ctx.root.setPointerCapture?.(e.pointerId); } catch {} if (nisanOlur()) cekBasla();
  });
  ctx.listen(window, 'pointermove', e => { if (iki.has(e.pointerId)) iki.set(e.pointerId, [e.clientX, e.clientY]); if (ikiA && iki.size >= 2) { const [a, b] = [...iki.values()], q = Math.atan2(b[1] - a[1], b[0] - a[0]); yaw = ikiA.y0 + Math.atan2(Math.sin(q - ikiA.a), Math.cos(q - ikiA.a)) + ((a[0] + b[0]) / 2 - ikiA.x) * .006; if (mac.benimSira && !oynar) benKam(12); return; } if (parmak?.id === e.pointerId) { parmak.x = e.clientX; parmak.y = e.clientY; } });
  const birak = (e, ip2) => { iki.delete(e.pointerId); if (iki.size < 2) ikiA = null; if (parmak?.id !== e.pointerId) return; if (!ip2) { parmak.x = e.clientX; parmak.y = e.clientY; } parmak = null; if (!cek) return; if (!ip2) { cek.x = e.clientX; cek.y = e.clientY; cekHesap(); } if (ip2 || niy.yok || niy.g < .01) cekIptal(); else atesle(); };
  ctx.listen(window, 'pointerup', e => birak(e)); ctx.listen(window, 'pointercancel', e => birak(e, true));
  function cekBasla() { if (sirada) { sirada = null; } hud.kok.classList.add('gf-ceker'); hud.ipucu(null); hud.kok.classList.remove('gf-elo'); benKam(5); const h = ctx.root.clientHeight; cek = { x0: parmak.x0, y0: parmak.y0, x: parmak.x, y: parmak.y, boy: clamp(h - parmak.y0 - 12, 118, 225), i: mac.D.i, w: mac.ruzgar, ad: 0 }; niy.yok = true; niy.g = 0; niy.w = cek.w; durumYaz(); at.kapat?.(); }
  const e0 = {}, e1 = {}, e2 = {};
  function cekHesap() { // parmak vektörünü, topun altındaki zemine geri izdüşür: çektiğin yerin tam tersine gider
    const q = topYeri(mac.D, tb(ben)), dx = cek.x - cek.x0, dy = cek.y - cek.y0, d = Math.hypot(dx, dy); niy.yok = d < OLU; hud.iptal(niy.yok && cek.cik); if (d < OLU) { niy.g = 0; if (d < 4) return; } else cek.cik = true;
    S.stage.camera.updateMatrixWorld(); S.ekrana(q.x, q.y, q.z, e0); S.ekrana(q.x + .1, q.y, q.z, e1); S.ekrana(q.x, q.y, q.z + .1, e2); const a = e1.x - e0.x, b = e2.x - e0.x, c = e1.y - e0.y, f = e2.y - e0.y, det = a * f - b * c; if (Math.abs(det) < 1e-6) return; const wx = -(f * dx - b * dy) / det, wz = -(-c * dx + a * dy) / det, L = Math.hypot(wx, wz); if (L < 1e-6) return; niy.c = wx / L; niy.s = wz / L; niy.g = niy.yok ? 0 : clamp((d - OLU) / (cek.boy - OLU)); const k = Math.floor(niy.g * 10); if (k !== cek.ad) { cek.ad = k; ctx.haptic(k === 10 ? 26 : 9); if (k > 0) ctx.audio.sfx('tick', { pitch: .8 + k * .06, vol: .28 }); }
  }
  function cekIptal() { cek = null; niy.g = 0; niy.yok = true; hud.kok.classList.remove('gf-ceker'); hud.iptal(false); hud.guc(0); durumYaz(); yayinla(true); }
  function atesle() { const v = { c: niy.c, s: niy.s, g: niy.g, j: sec, b: idd, w: niy.w }; cek = null; hud.kok.classList.remove('gf-ceker'); hud.guc(0); hud.iptal(false); if (benim()) vur(v); else { sirada = { ...v, i: mac.D.i }; ctx.haptic(20); cal('saka', { vol: .35 }); durumYaz(); } }
  const hsaat = () => D.mod === 'birden' ? D.hs : sc;
  function vur(v) { if (!mac.benimSira || mac.D.i !== D.i) return null; sirada = null; const e = mac.vur({ ...v, w: v.w && mac.ruzgar ? v.w : 0 }, sc + .07); if (!e) return null; sonAt = ctx.time(); if (!ogr('cek')) ogrArt('cek'); hud.ipucu(null); hud.kok.classList.remove('gf-elo'); sec = idd = 0; niy.g = 0; niy.yok = true; if (D.mod === 'birden') { ctx.haptic(18); hud.sira(D, kilitli()); durumYaz(); } sakaYaz(); return e; }
  function sureDoldu() { if (cek && niy.g > .06) return parmak = null, atesle(); if (cek) { parmak = null; cekIptal(); } if (sirada) return vur(sirada); const q = topYeri(D, tb(ben)), y = S.yonBul(q.x, q.z), k = Math.min(3.4, park(D).kalan(q.x, q.z)); hud.ipucu('Süre doldu: top usulca itildi', 2400); vur({ c: -Math.sin(y), s: -Math.cos(y), g: .2 + k * .1, j: 0, b: 0, w: 0 }); }
  function yayinla(zorla) { if (D.mod === 'birden') return; const a = [mac.D.i, Math.round(niy.c * 1000), Math.round(niy.s * 1000), Math.round((cek || sirada ? sirada?.g ?? niy.g : 0) * 1000), sec], k = a.join(); if (k === sonYayin && !zorla) return; sonYayin = k; ctx.state('n', a); }
  ctx.onState('n', a => { if (!Array.isArray(a)) return; gel.i = a[0]; gel.c = a[1] / 1000; gel.s = a[2] / 1000; gel.g = a[3] / 1000; gel.j = a[4]; });
  /** Kısa kılavuz: aynı fizikle ilk adımlar; güçle uzar, ilk sekmeden az sonra biter */
  const KL = new Float32Array(S0()); function S0() { return 40 * 3; }
  function kilavuz(i, v, dd) { const k = [dd.i, v.c.toFixed(3), v.s.toFixed(3), v.g.toFixed(2), v.w ? 1 : 0, sc * (park(dd).har.length ? 4 : 0) | 0].join(); if (k === kilKey[i]) return; kilKey[i] = k; const P = park(dd), p = i, u = tb(p), gi = [null, null]; gi[u] = girdi(kodla({ c: v.c, s: v.s, g: v.g, j: v.j, w: v.w || 0 })); const sm = new Vurus(P, sahneD(dd, p), gi, D.mod === 'birden' ? dd.hs : sc, { kayit: true, enuzun: 1.6 }), hed = .35 + 1.2 * v.g; let yol = 0, n = 0, kr, x, y, z, so = 0, kes = 9e9; for (let t = 0; t < 14 && n < 39; t++) { sm.ilerle(24); kr = sm.kare[u]; for (; so < kr.length; so += 3) { if (so === 0) { x = kr[0]; y = kr[1]; z = kr[2]; continue; } const X = kr[so], Y = kr[so + 1], Z = kr[so + 2]; if (Y < -9) break; let L = Math.hypot(X - x, Z - z); yol += L; x = X; y = Y; z = Z; if (yol >= .13 * (n + 1) + .04 && n < 39) { KL[n * 3] = X; KL[n * 3 + 1] = Y; KL[n * 3 + 2] = Z; n++; } if (yol > hed || yol > kes) { t = 99; break; } } const o = sm.olay.find(q => q.k === 'd' && q.i === u); if (o && kes > 1e8) kes = yol + .35; if (sm.bitti) break; } S.kilavuz(i, KL, n); }

  // ---------- vuruşu oynat ----------
  async function olayOyna(e, once, d, an) {
    if (e.k === 'y') return yeniDelik(d);
    const sm = kur(once, e, true); sm.ilerle(); const son = sm.son(), uygun = son.every((b, i) => !b === !e.f[i] && (!b || b.d === e.f[i][3] && Math.hypot(b.x - e.f[i][0], b.z - e.f[i][2]) < .03)); let kare = sm.kare, olay = sm.olay, sure = sm.sure; if (!uygun) { const k = ctx.shared.get('kk'); sapma++; console.warn('golf: yol farkı, ana kareler kullanılıyor'); if (k?.i === once.i) { kare = k.p.map((p, i) => p ? coz(p, e.su) : sm.kare[i]); sure = e.su; olay = []; } }
    if (olu) return; const v = e.k === 'b' ? e.v : D.mod === 'tek' ? [e, 0] : [0, 1].map(q => q === e.p ? e : 0), kim = e.k === 'b' ? ben : e.p; for (const i of [0, 1]) if (kare[i]?.length) { const b = S.top[i]; if (!b.var) S.topYer(i, kare[i][0], kare[i][1], kare[i][2], true); }
    const izle = e.k === 'b' ? (v[ben] ? ben : 1 - ben) : tb(e.p); oynar = { e, bas: Mac.bas(e), once, d, kare, olay, sure, k: -1, oi: 0, kay: 0, izle, etki: [0, 1].map(i => (e.o?.u?.[i] || 0) > .02), basla: false, yv: null, kim, v }; hud.durum(e.j ? `${ad(RL[e.p])}: ${SAKALAR[e.j].ad}` : e.b ? `${ad(RL[e.p])} iddialı: girecek diyor` : ''); sakaYaz(); if (e.b || e.j) at.an('saka', { kim: RL[e.p] });
    await new Promise(r => { oynar.bit = r; }); const izledi = oynar; oynar = null; if (olu) return; for (const i of [0, 1]) S.top[i].izG = 0; goster(d); isaret(); await anlat(an, e, once, d, izledi);
  }
  function oynat(dt) { // her karede: 120 Hz kayıttan ara değer
    const o = oynar; let t = sc - o.bas; if (!o.basla) { if (t < -.07) return; o.basla = true; if (t > 0) o.kay = t; for (const i of [0, 1]) if (o.v[i]) { const p = D.mod === 'tek' ? o.e.p : i, g = o.v[i].g / 1000; S.savur(p, g); } S.nisan(0, null); S.nisan(1, null); } o.kay = Math.max(0, o.kay - dt * .25); t -= o.kay;
    if (!o.vurdu && t >= 0) { o.vurdu = true; for (const i of [0, 1]) if (o.v[i]) { const g = o.v[i].g / 1000; cal('vur', { vol: .35 + g * .65, pitch: 1.05 - g * .12 }); if (o.v[i].j === 'a') cal('agir', { vol: .7 }); S.top[i].olcek = o.v[i].j === 'a' ? 1.35 : 1; S.top[i].izG = .35 + g * .65; } if (o.kim === ben) ctx.haptic(o.v.some(x => x && x.g > 600) ? 34 : 18); }
    const f = Math.max(0, t) * HZ, i0 = Math.floor(f), u = f - i0; for (const i of [0, 1]) { const K = o.kare[i]; if (!K?.length) continue; const n = K.length / 3 - 1, a = Math.min(n, i0) * 3, b = Math.min(n, i0 + 1) * 3; if (K[a + 1] < -20 || K[b + 1] < -20) { S.topYok(i); continue; } const x = K[a] + (K[b] - K[a]) * u, y = K[a + 1] + (K[b + 1] - K[a + 1]) * u, z = K[a + 2] + (K[b + 2] - K[a + 2]) * u; if (Math.hypot(K[b] - K[a], K[b + 2] - K[a + 2]) > .3) { S.topYer(i, x, y, z, true); continue; } S.topYer(i, x, y, z); if (i === o.izle) { o.h = Math.hypot(K[b] - K[a], K[b + 2] - K[a + 2]) * HZ; } }
    while (o.oi < o.olay.length && o.olay[o.oi].t <= t) olaySes(o.olay[o.oi++], o);
    if (!kus && !(cek || sirada)) { const b = S.top[o.izle]; if (b.var) { S.odak = o.izle; o.yT = (o.yT || 0) - dt; if (o.yT <= 0) { o.yT = .12; o.yv = S.yonBul(b.x, b.z, 1.6); } S.izleKam(b.x, Math.max(-.3, Math.min(.6, b.y)), b.z, t > .25 ? o.yv : null, o.h || 0); } }
    if (t >= o.sure + .1) { for (const b of S.top) b.olcek = 1; if (o.kay) gecik += o.kay; const r = o.bit; o.bit = null; r?.(); }
  }
  const pt = {}; function olaySes(q, o) { const pan = (S.ekrana(q.x, q.y, q.z, pt).x / (S.stage.width || 390) - .5) * 1.2, g = clamp(q.v / 4), i = q.i, bn = i === tb(ben) || o.kim === ben;
    if (q.k === 'd') { if (q.v > .15) { cal('duvar', { vol: .12 + g * .7, pitch: 1.1 - g * .15, pan }); if (g > .2) { S.sek(q.x, q.y, q.z, g); if (bn) ctx.haptic(6 + g * 14); } } } else if (q.k === 'z') { if (q.v > .4) cal('duvar', { vol: .1 + g * .5, pitch: .7, pan }); } else if (q.k === 't') { cal('top', { vol: .3 + g * .7, pan }); S.carp(q.x, q.y, q.z, g); ctx.haptic(16 + g * 24); } else if (q.k === 'c') { cal('delik', { vol: .95, pan }); S.girdi(D.mod === 'tek' ? o.e.p : i); ctx.haptic.big(); } else if (q.k === 'l') { cal('dudak', { vol: .7, pan }); if (bn) ctx.haptic(24); } else if (q.k === 's') { S.suya(q.x, q.z); S.uzul(i); cal(S.W.G.su ? 'su' : 'kar', { vol: .85, pan }); if (bn) ctx.haptic.bad(); } else if (q.k === 'p') { cal('kanat', { vol: .5, pan }); cal('duvar', { vol: .5, pitch: .8, pan }); S.sek(q.x, q.y, q.z, .5); if (bn) ctx.haptic(26); } else if (q.k === 'r') { cal('ray', { vol: .55, pan, pitch: 1 + g * .3 }); if (bn) ctx.haptic(14); } else if (q.k === 'o') cal('kanat', { vol: .4, pitch: 1.3, pan }); }

  // ---------- anlatım ----------
  let ilanT = 0; const ilan = (t, o = {}) => { ilanT = performance.now() + (o.sure || 1400); at.duyur(t, o); };
  async function anlat(an, e, once, d, o) {
    const su = S.W.G.su, say = {}; let soz = null; const soyle = (k, kim, onem) => { if (!soz) { soz = k; at.an(k, { kim: RL[kim], onem }); } }; for (const a of an) {
      const kim = a.kim != null ? RL[a.kim] : null; switch (a.k) {
        case 'ace': ilan('TEK VURUŞTA!', { alt: `${ad(kim)} ilk vuruşta soktu`, ton: 'altin', sure: 1700 }); fx.confetti(); soyle('ace', a.kim, true); S.sevin(a.kim, true); if (ctx.isHost && !say.ani) { say.ani = 1; const foto = await resim(); ctx.memory({ key: 'ace', title: `${ad(kim)} tek vuruşta soktu`, text: `Mini Golf, ${delik(once).ad}: ilk vuruş, doğru deliğe.`, image: foto }); } await bekle(1300); break;
        case 'altpar': ilan(D.mod === 'tek' ? 'PAR TAMAM!' : 'PARIN ALTINDA!', { alt: `${a.n} vuruşta deliğe`, kim, sure: 1300 }); soyle('altpar', a.kim, true); await bekle(900); break;
        case 'girdi': ilan('DELİKTE!', { alt: `${a.n} vuruşta`, kim, sure: 1200 }); soyle('girdi', a.kim); await bekle(700); break;
        case 'su': ilan(su ? 'SUYA DÜŞTÜ' : 'ÇATIDAN UÇTU', { alt: 'Bir ceza vuruşu, eski yerinden', ton: 'kirmizi', sure: 1300 }); soyle('su', a.kim); await bekle(500); break;
        case 'itsu': ilan(su ? 'SUYA YOLLADI!' : 'ÇATIDAN ATTI!', { alt: `${ad(RL[1 - a.kim])} için bir ceza vuruşu`, kim, sure: 1600 }); soyle('itsu', a.kim, true); await bekle(900); break;
        case 'itgir': ilan('ELİYLE SOKTU!', { alt: `${ad(RL[1 - a.kim])} sevinsin`, kim: RL[1 - a.kim], sure: 1500 }); soyle('itgir', a.kim, true); await bekle(800); break;
        case 'itti': soyle('itti', a.kim, a.m > 1); break; case 'dudak': ilan('DUDAKTAN DÖNDÜ', { alt: 'Kupayı öptü, girmedi', ton: 'kirmizi', sure: 1200 }); soyle('dudak', a.kim); break; case 'kilpayi': soyle('kilpayi', a.kim); break;
        case 'sinir': ilan('YETER BU KADAR', { alt: 'Yedi vuruş doldu, sekiz sayıldı', ton: 'kirmizi', sure: 1400 }); soyle('sinir', a.kim, true); await bekle(900); break;
        case 'iddia': ilan(a.ok ? 'İDDİA TUTTU! +1' : 'İDDİA YATTI', { alt: a.ok ? `${ad(kim)} sözünü tuttu` : `Bir puan ${ad(RL[1 - a.kim])} için`, ...(a.ok ? { ton: 'altin' } : { ton: 'kirmizi' }), sure: 1500 }); soyle(a.ok ? 'iddia' : 'iddiasiz', a.kim, true); await bekle(900); break;
        case 'olcu': ilan(a.m === 0 ? 'DELİKTE!' : a.m >= 99 ? 'KAYBOLDU' : `${Math.round(a.m * CM)} CM`, { alt: a.m === 0 ? undefined : 'deliğe kalan', kim, sure: 1400 }); await bekle(1000); break;
        case 'altinesit': ilan('YİNE EŞİT!', { alt: 'Bir vuruş daha', ton: 'altin' }); await bekle(1200); break;
        case 'delik': await delikSonu(a, d, an.find(x => x.k === 'altin')); break; case 'bitti': return macSonu(d);
      } if (olu) return;
    } }
  async function delikSonu(a, d, altin) {
    if (a.kim != null) { a.kim === ben ? ctx.audio.sfx('win', { vol: .6 }) : ctx.audio.sfx('lose', { vol: .5 }); if (a.kim === ben) fx.confetti(); } await bekle(500); { const k = ilanT - performance.now(); if (k > 0) await new Promise(r => ctx.after(k, r)); } hud.karart(true); const p = a.kim != null && ad(RL[a.kim]), f = d.puan[0] - d.puan[1], kal = d.delikler.length - 1 - d.no; let b, t;
    if (d.mod === 'tek') { b = a.fark < 0 ? `Parın ${-a.fark} altında!` : a.fark === 0 ? 'Tam par!' : `Parın ${a.fark} üstünde`; t = a.fark <= 0 ? 'Harika bir ikilisiniz' : 'Sıradaki delikte toparlarsınız'; } else if (a.kim == null) { b = 'Eşit bitti!'; t = altin ? 'Maç altın vuruşa kaldı' : kal ? `Puan devrediyor: sıradaki delik ${d.devir + 1} puan` : 'Puan devrediyor'; } else { b = a.kim === ben ? `Delik senin! +${a.n}` : `Delik ${ctx.ek('in')}: +${a.n}`; t = altin ? 'Maç altın vuruşa kaldı' : d.evre === 'bitti' ? `Maçı ${p} aldı` : f === 0 ? 'Puanlar eşit' : kal === 1 ? 'Son delik geliyor' : `${kal} delik kaldı`; }
    hud.kartAc(d, b, t, a.kim); if (d.mod !== 'tek') at.an(a.kim == null ? 'devret' : 'delikal', { kim: a.kim == null ? benRol : RL[a.kim] }); if (d.evre === 'bitti') { await bekle(2600); hud.kartKapat(); hud.karart(false); return; }
    if (ctx.isHost || ctx.solo) sonrakine(ctx.solo ? 3000 : 3600);
  }
  let sonT = null; const sonrakine = ms => { sonT?.(); sonT = ctx.after(ms, () => { if (!olu && mac.D.evre === 'arasi') (ctx.isHost ? mac : botMac)?.sonraki(); }); }, gecIste = () => { if (mac.D.evre !== 'arasi') return; if (ctx.isHost || ctx.solo) sonrakine(0); else ctx.send('gec', 1); }; ctx.on('gec', () => { if (ctx.isHost && hud.kart.classList.contains('on')) sonrakine(0); });
  const perde = async on => { perdeH = on ? 1 : 0; S.stage.composer.fadeColor.set(PERDE[S.W.T.tema]); await new Promise(r => ctx.after(on ? 230 : 60, r)); };
  async function yeniDelik(d) { hud.kartKapat(); hud.karart(true); sirada = null; sec = idd = 0; if (cek) cekIptal(); S.stage.composer.fadeColor.set(PERDE[delik(d).tema]); perdeH = 1; await new Promise(r => ctx.after(260, r)); if (olu) return; kus = false; hud.ust.classList.remove('kus'); sahneKur(d); goster(d); perdeH = 0; await tanitim(); }
  function sahneKur(d) { S.delik(d.delikler[d.no]); for (const i of [0, 1]) { S.topYok(i); S.nisan(i, null); } ortam(delik(d).tema); kilKey = ['', '']; }
  async function tanitim() { hud.karart(true); hud.tanit(D); const sure = ctx.solo && oto ? .5 : 2.5; await new Promise(r => { let bit = false; const son = () => { if (bit) return; bit = true; iptal?.(); zam?.(); tur = null; hud.tanit(null); hud.karart(false); r(); }; const iptal = S.tanit(sure, son), zam = ctx.after(sure * 1000 + 700, son); tur = son; }); }
  const turBitir = () => tur?.(), resim = () => new Promise(r => { // kodlama ana işin dışında: kutlama takılmaz
    try { S.stage.render(0); const k = S.stage.renderer.domElement, c = document.createElement('canvas'); c.width = 600; c.height = Math.round(600 * k.height / k.width); c.getContext('2d').drawImage(k, 0, 0, c.width, c.height); c.toBlob(b => { if (!b) return r(undefined); const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(undefined); f.readAsDataURL(b); }, 'image/webp', .84); } catch { r(undefined); } });
  async function macSonu(d) {
    if (bitti) return; bitti = true; hud.durum(''); hud.saka({ benim: false, jok: {}, bekle: false }); hud.sure(-1, 1); await bekle(d.mod === 'tek' ? 900 : 300); if (!ctx.isHost && !ctx.solo) return; const [A, B] = d.ist, iki = (l, f) => ({ label: l, value: `${f(A)} – ${f(B)}` }), v = f => f(A) || f(B), mt = x => (x * CM / 100).toFixed(1).replace('.', ',');
    if (d.mod === 'tek') { const top = toplamVurus(d, 0), par = toplamPar(d), f = top - par; return ctx.finish({ winner: null, title: f < 0 ? `Parın ${-f} altında!` : f === 0 ? 'Tam par!' : `${top} vuruşta tamam`, text: `${d.delikler.length} deliği birlikte ${top} vuruşta bitirdiniz (par ${par}).`, stats: [{ label: 'Birlikte vuruş', value: String(top) }, { label: 'Par', value: String(par) }, iki('Vuruş', x => x.vur), v(x => x.tek) && iki('Tek vuruşta', x => x.tek), v(x => x.su) && iki('Suya düşen', x => x.su)].filter(Boolean) }); }
    const w = d.puan[0] === d.puan[1] ? null : d.puan[0] > d.puan[1] ? 'A' : 'B', alt = d.kart.at(-1)?.altin; ctx.finish({ winner: w, points: { A: d.puan[0], B: d.puan[1] }, rounds: d.kart.map(k => ({ A: k.w === 0 ? k.n : 0, B: k.w === 1 ? k.n : 0 })), stats: [{ label: 'Toplam vuruş', value: `${toplamVurus(d, 0)} – ${toplamVurus(d, 1)}` }, iki('Tek vuruşta', x => x.tek), { label: 'En uzun isabet', value: `${mt(A.uzun)} – ${mt(B.uzun)} m` }, v(x => x.it) && iki('Partneri itti', x => x.it), v(x => x.su) && iki('Suya düştü', x => x.su), v(x => x.iddia) && iki('Tutan iddia', x => x.iddia)].filter(Boolean), text: alt ? 'Altın vuruşla biten bir maç.' : undefined });
  }

  // ---------- kare ----------
  let sonSn = 99, sonKare = 0, saatS = 0; const o0 = {}, o1 = {};
  function kare(dt) {
    if (olu || !S) return; const now = performance.now(), gdt = Math.min(.7, (now - sonKare) / 1000); sonKare = now; if (gdt > dt) dt = Math.min(gdt, .25); const run = ctx.running, T = ctx.time();
    const hg = basladi && !ctx.solo && D.evre === 'oyun' && D.mod !== 'birden' && !mac.benimSira ? .35 : 0; gecik += clamp(hg - gecik, -dt * .12, dt * .12); sc = T - gecik; perdeV = perdeH > perdeV ? Math.min(perdeH, perdeV + dt * 4.6) : Math.max(perdeH, perdeV - dt * 3.2); S.stage.composer.fade = perdeV * perdeV * (3 - 2 * perdeV);
    if (oynar) { if (run) oynat(dt); S.hareketT = oynar ? oynar.e.z + Math.max(D.mod === 'birden' ? 0 : -.07, sc - oynar.bas - oynar.kay) : hsaat(); } else S.hareketT = hsaat(); S.saat(S.hareketT);
    if (parmak && !cek && nisanOlur()) cekBasla(); if (cek) { if (cek.i !== mac.D.i || !nisanOlur()) cekIptal(); else { cek.x = parmak ? parmak.x : cek.x; cek.y = parmak ? parmak.y : cek.y; cekHesap(); } } if (sirada && (sirada.i !== mac.D.i)) sirada = null; if (sirada && benim() && run) vur(sirada);
    if (basladi && run && !oynar && D.evre === 'oyun' && !tur) {
      const bn = mac.benimSira || D.mod === 'birden'; for (const p of [0, 1]) {
        const u = tb(p), q = topYeri(D, u); if (D.mod !== 'birden' && p !== D.sira || D.bit[u]) { if (!(p === ben && (cek || sirada))) S.nisan(p, null); continue; } if (p === ben) continue; if (D.mod === 'birden') { S.nisan(p, null); continue; }
        const v = gel.i === D.i ? gel : null; if (!v || v.g <= .005) { gn.g = damp(gn.g, 0, 14, dt); if (gn.g < .02) { S.nisan(p, null); if (v) { gn.c = v.c; gn.s = v.s; } continue; } } else { if (gn.g < .02) { gn.c = v.c; gn.s = v.s; } const k = 1 - Math.exp(-dt * 15); gn.c += (v.c - gn.c) * k; gn.s += (v.s - gn.s) * k; const L = Math.hypot(gn.c, gn.s) || 1; gn.c /= L; gn.s /= L; gn.g = damp(gn.g, v.g, 13, dt); } S.nisan(p, { x: q.x, y: q.y, z: q.z, c: gn.c, s: gn.s, g: gn.g, a: .8 }); kilavuz(p, { c: gn.c, s: gn.s, g: gn.g, j: v?.j, w: mac.ruzgar }, D);
      }
      const sr = mac.sure, k = mac.kalanSure, az = k < 6; hud.sure(D.mod === 'birden' ? (mac.benimSira ? ben : -1) : D.sira, Math.min(1, k / sr), az); const sn = Math.ceil(k); if (sn !== sonSn) { sonSn = sn; if (az && sn > 0 && mac.benimSira) { ctx.audio.sfx('tick', { pitch: 1 + (6 - sn) * .06 }); if (sn <= 3) ctx.haptic(20); } if (!bn && sn === 9) at.an('bekle', { kim: RL[D.sira] }); }
      if (k <= 0 && benim() && T - sonAt > 1) { sonAt = T; sureDoldu(); }
    } else if (oynar) hud.sure(-1, 1);
    // benim nişanım (önceden alınırken de görünür)
    const nv = cek ? niy : sirada || (D.mod === 'birden' && kilitN()); if (nv && !(oynar && oynar.v[tb(ben)] && oynar.basla)) { const q = topYeri(mac.D, tb(ben)); S.nisan(ben, { x: q.x, y: q.y, z: q.z, c: nv.c, s: nv.s, g: nv.g, a: sirada || !cek ? .6 : 1, ipt: niy.yok && cek ? 1 : 0 }); if (nv.g > .01) kilavuz(ben, { ...nv, j: sec }, mac.D); if (cek) { S.ekrana(q.x, q.y, q.z, o0); hud.guc(niy.g, clamp(o0.x + 62, 40, S.stage.width - 40), o0.y - 34); } } else if (!oynar || !oynar.basla) S.nisan(ben, null); if (run && !oynar) yayinla();
    if (ruzT > 0 && run) { ruzT -= dt; ruzS -= dt; if (ruzS <= 0) { ruzS = .16; S.ruzgar(1, ruzA); } }
    S.guncelle(dt); if ((saatS += dt) > .2) { saatS = 0; sakaYaz(); }
    const et = !tur && basladi && !bitti && D.mod !== 'tek' && !hud.kart.classList.contains('on'); for (const i of [0, 1]) { const b = S.top[i]; hud.ad(RL[i], et && b.var && !(i === ben && cek) && !(oynar && oynar.etki[i]) && (i !== ben || kus) ? S.ekrana(b.x, b.y, b.z, i ? o1 : o0) : null); }
  }
  const kn = { c: 0, s: 0, g: 0, i: -1 }; function kilitN() { if (kn.i === D.i) return kn; const v = mac.gizli?.v; if (!v || !ctx.shared.get(`n/${D.i}/${benRol}`) || D.bit[ben] || D.evre !== 'oyun') return null; const q = girdi(v); kn.c = q.c; kn.s = q.s; kn.g = q.g; kn.i = D.i; return kn; }

  const elim = { hazir: () => benim() && !cek && !tur, goster(v) { if (!benim()) return; if (v) { niy.c = v.c; niy.s = v.s; niy.g = v.g; niy.yok = false; sec = v.j && mac.D.jok[ben][v.j] ? v.j : 0; S.nisan(ben, { ...topYeri(D, tb(ben)), c: v.c, s: v.s, g: v.g }); } }, vur: v => vur(v) };
  return {
    async preload() { [S] = await Promise.all([kurSahne(ctx, D.delikler, tb(ben)), sesYukle(), document.fonts?.load('800 32px "Baloo 2"', 'Değirmen0123')]); if (olu) { S.birak(); return; } await S.hazirla(); sahneKur(D); S.saat(0); S.odak = tb(ben); toplar(D); S.kusKam(30); S.kamAni(); ctx.loop(kare, { always: true }); S.stage.render(0); ctx.loop(dt => { if (!olu) S.stage.render(dt); }, { always: true }); },
    start({ resumed } = {}) {
      mac.basla(); basladi = true; muzik(); if (D !== mac.D) { const d = mac.D; if (S.W.no !== d.delikler[d.no]) sahneKur(d); D = d; } goster(D); ortam(delik(D).tema); hud.durum('');
      sirala(async () => { if (D.evre === 'bitti') return macSonu(D); if (D.evre === 'arasi') { await bekle(600); if (ctx.isHost || ctx.solo) sonrakine(300); return; } if (!resumed || !D.i) { await tanitim(); if (D.mod === 'sira' && !D.i) { at.duyur(D.sira === ben ? 'SEN BAŞLIYORSUN' : '{ad} BAŞLIYOR'.replace('{ad}', ctx.partner.name.toLocaleUpperCase('tr-TR')), { ton: 'altin', sure: 1100 }); at.an('basla', { kim: benRol }); } } });
    },
    pause() { parmak = null; iki.clear(); ikiA = null; if (cek) cekIptal(); ortamKis(true); }, resume() { ortamKis(false); if (!dolu) hazirla(); },
    destroy() { olu = true; oto?.destroy(); fx.destroy?.(); ortamBitir(); oynar?.bit?.(); S?.birak(); },
    bosta, botBagla: m => { botMac = m; },
    test: { autoplay(on = true, o = {}) { oto?.destroy(); oto = on ? new Oyuncu(ctx, mac, elim, { zor: 'zor', hiz: 1, ...o }) : null; if (on) hud.ipucu(null), hud.kok.classList.remove('gf-elo'); }, mac, vur, niy, gel, benim, nisanOlur, hud, at, get D() { return D; }, get S() { return S; }, get sapma() { return sapma; }, get oynar() { return oynar; }, get dolu() { return dolu; }, get sirada() { return sirada; }, get cek() { return cek; }, durum: () => ({ i: mac.D.i, no: D.no, evre: D.evre, sira: D.sira, puan: D.puan, vur: D.vur, benim: benim(), sapma }) },
  };
}

export default {
  create: olustur,
  createBot(ctx, view) {
    let o, m, ruz; return {
      start() {
        m = new Mac(ctx, null, kasa(ctx.role)); m.basla(); view.botBagla(m); const zor = ctx.params.bot || 'orta';
        o = new Oyuncu(ctx, m, { hazir: () => view.bosta() && view.test.D.i === m.D.i, goster(v) { ctx.state('n', [m.D.i, Math.round(v.c * 1000), Math.round(v.s * 1000), Math.round(v.g * 1000), v.j || 0]); }, vur: v => m.vur(v) }, { zor });
        // arada bir rüzgâr üfler (yalnız kendi hakkıyla)
        let bak = -1; ruz = ctx.every(1200, () => { const D = m.D; if (!m.saka || D.mod !== 'sira' || D.evre !== 'oyun' || D.sira === m.ben || D.altin || !view.bosta() || bak === D.i || ctx.time() - D.at < 1.6) return; bak = D.i; if (Math.random() < (zor === 'zor' ? .3 : .14)) { const y = view.test.S.yonBul((D.top[D.sira] || { x: 0 }).x, (D.top[D.sira] || { z: 0 }).z); m.ruzgarIste(-y + (Math.random() < .5 ? -1 : 1) * Math.PI / 2); } });
      }, pause() {}, resume() {}, destroy() { o?.destroy(); ruz?.(); },
    };
  },
};
