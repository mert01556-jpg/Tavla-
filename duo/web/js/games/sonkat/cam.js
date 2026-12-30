// CAM KORİDOR: iki cam köprü yan yana, altı dört kat boşluk. Önce gizlice onun yolundaki çürük camları seçersin; sonra sıra sıra birlikte basarsınız.
// Gizlilik: yerleşim yalnız bu telefonda durur (mühür özeti ortaktır). Her sıranın tuzağı, iki oyuncu da bastıktan sonra mühürden açılır.
import { h, clamp, damp } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import * as G from './cam-kural.js';
import * as Z from './cam-zeka.js';
import { camSahne, okYap, sx, sz, en, PIT, LX } from './cam-sahne.js';
import { createCanli, dokun, buyuk } from './arac.js';

const KUR = 20, ADIMSN = .5, NEFES = 1.6, KAPAT = 2.5, dig = G.digeri, NOTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const acSn = x => x.A.dus || x.B.dus ? 4.7 : 3.5;
export const stil = () => { if (!document.querySelector('link[data-hareket]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./hareket.css', import.meta.url).href, dataset: { hareket: 1 } })); };

/** Satırlardan durum: insan ve bot ortak */
function kurDurum(K) {
  const S = { s: G.yeni(), faz: 'kur', kur: {}, i: -1, z: 0, bit: 0, fen: { A: null, B: null }, n: 0, hazirT: 0 };
  S.isle = e => {
    S.n++; S.hazirT = e.z; if (e.e === 'kur') S.kur[e.r] = 1; else if (e.e === 'yuru') { S.faz = 'yuru'; S.hazirT = e.z + 1.6; } else if (e.e === 'sira') { S.faz = 'sira'; S.i = e.i; S.z = e.z; S.fen = { A: null, B: null }; S.bit = e.z + K.sure(G.AYAR[K.bas].sn + (e.i ? 0 : 3) + (e.i >= G.SIRA ? 3 : 0)); }
    else if (e.e === 'fener') { S.s.fener[e.r]--; S.fen[e.r] = {}; S.bit += 2.5; } else if (e.e === 'isik') S.fen[e.y] = { t: e.t }; else if (e.e === 'ac') { const x = G.ac(S.s, K.bas, e); S.faz = S.s.k === undefined ? 'ac' : 'bitti'; S.hazirT = e.z + acSn(x); return x; } return null;
  }; return S;
}
const duzenim = K => K.muhur.benimki('k' + K.ben), tuzagim = (K, i) => duzenim(K)?.[i];
/** Partnerin feneri benim camımı aydınlattı: tuzağımı söyle (kendi telefonum yanıtlar) */
function cevapla(K, S) { const i = S.i, bak = () => { const f = S.fen[K.o]; if (S.faz === 'sira' && S.i === i && f && !f.t) { K.iste({ e: 'isik', t: tuzagim(K, i) || G.tuzakDuzelt(null, K.bas, i, Math.random) }); K.sonra(1.2, bak); } }; K.sonra(.35, bak); }
const muhurle = (K, S, s, e, t) => K.muhur.sec('r' + S.i, { t: t || tuzagim(K, S.i) || G.tuzakDuzelt(null, K.bas, S.i, Math.random), s, ...(e ? { e: 1 } : {}) });

function hakemlik(K, S) {
  let bitir = false; const d = (t, i) => G.tuzakDuzelt(t, K.bas, i, K.gizliRng);
  function karar(q, r) { if (q.e === 'kur' && S.faz === 'kur' && !S.kur[r]) K.yaz({ e: 'kur', r }); else if (S.faz !== 'sira') return; else if (q.e === 'fener' && S.i < G.SIRA && S.s.fener[r] > 0 && !S.fen[r] && !K.muhur.durum('r' + S.i)[r]) K.yaz({ e: 'fener', r, i: S.i }); else if (q.e === 'isik') { const y = dig(r); if (S.fen[y] && !S.fen[y].t) K.yaz({ e: 'isik', y, t: d(q.t, S.i) }); } }
  function sonra() {
    const n = S.n, ayni = f => () => S.n === n && f(), i = S.i;
    if (S.faz === 'kur') { if (S.kur.A && S.kur.B) K.zamanla(S.hazirT + .4, ayni(() => K.yaz({ e: 'yuru' }))); else K.zamanla(K.sure(KUR) + 4, ayni(() => K.yaz({ e: 'yuru' }))); }
    else if (S.faz === 'yuru') K.zamanla(S.hazirT, ayni(() => K.yaz({ e: 'sira', i: 0 })));
    else if (S.faz === 'sira') K.zamanla(S.bit + KAPAT, ayni(() => K.muhur.kapat('r' + i, null)));
    else if (S.faz === 'ac') K.zamanla(S.hazirT, ayni(() => K.yaz({ e: 'sira', i: S.s.i })));
    else if (!bitir) { bitir = true; const c = S.s.can, k = S.s.k; K.zamanla(S.hazirT + .5, () => K.bitir({ k, p: { ...c }, bekle: .9, not: k ? `${c[k]} lambaya ${c[dig(k)]}. ${S.s.dus[k] ? '' : K.isim(k) + ' hiç düşmedi!'}` : 'Beş sır da, dört ani cam da ayıramadı.' })); }
  }
  /** İki mühür de açıldı */ const acildi = (i, v) => { if (S.faz !== 'sira' || S.i !== i) return; const y = {}; for (const r of ['A', 'B']) { const x = v[r] || {}, n = G.camSay(K.bas, i); y[r] = { t: S.fen[dig(r)]?.t || d(x.t, i), s: Number.isInteger(x.s) && x.s >= 0 && x.s < n ? x.s : Math.floor(K.gizliRng() * n), ...(x.e ? { e: 1 } : {}), ...(S.fen[r] ? { f: 1 } : {}) }; } K.yaz({ e: 'ac', i, ...y }); };
  return { karar, sonra, acildi };
}
/** Bot ve otomatik oyuncu: açılmış sıralar, kendi tuzağı ve ona gösterilen işaret dışında bir şey bilmez */
function oyuncu(K, S, zeka, hiz = 1) {
  let is = -1, isaret = null; const gecmis = []; K.temizlik(K.ctx.onState(`sk${K.no}isaret`, x => { isaret = x; }));
  return { gor(e) {
    if (e?.e === 'ac') { if (isaret?.i === e.i) gecmis.push({ dogru: !e[K.o].t.includes(isaret.c) }); isaret = null; } if (is === S.n) return; const n = S.n, i = S.i, r = Math.random, ayni = f => () => S.faz === 'sira' && S.i === i && !K.muhur.durum('r' + i)[K.ben] && f();
    if (S.faz === 'kur' && !S.kur[K.ben] && is < 0) { is = n; const t = K.t(); for (let k = 1; k <= G.SIRA; k++) K.zamanla(t + (1.2 + k * (.9 + r() * .3)) * hiz, () => S.faz === 'kur' && K.state('kur', k)); K.zamanla(t + (8.6 + r() * 2.5) * hiz, () => { if (S.faz === 'kur') { K.muhur.sec('k' + K.ben, Z.duzen(K.bas, zeka)); K.iste({ e: 'kur' }); } }); }
    else if (e?.e === 'sira' || (!e && S.faz === 'sira')) {
      is = n; if (K.muhur.durum('r' + i)[K.ben]) return; const t = Math.max(K.t(), S.z), top = S.bit - t, ani = i >= G.SIRA, tz = ani ? G.tuzakDuzelt(null, K.bas, i, r) : tuzagim(K, i), g = !ani && tz ? Z.goster(tz, K.bas, i, zeka) : null; if (g != null) K.zamanla(t + (.8 + r() * 1.4) * hiz, ayni(() => K.state('isaret', { i, c: g })));
      let sn = Math.min(top - 1, (2.2 + r() * 2.6) * hiz), fen = false; if (!ani && S.s.fener[K.ben] > 0 && zeka !== 'kolay' && (S.s.can[K.ben] < S.s.can[K.o] || r() < .16)) { fen = true; K.zamanla(t + 1.1 * hiz, ayni(() => K.iste({ e: 'fener' }))); sn = Math.min(top, sn + 1.6); }
      const sec = () => { const f = S.fen[K.ben]?.t; if (f) return { s: [0, 1, 2].find(c => !f.includes(c)), guven: 2 }; return Z.sec(S.s.sonuc, i, K.bas, K.ben, isaret?.i === i ? isaret.c : null, gecmis, zeka); };
      K.zamanla(t + sn * .45, ayni(() => K.state('sec', { i, s: r() * G.camSay(K.bas, i) | 0 }))); K.zamanla(t + sn - .5 * hiz, ayni(() => K.state('sec', { i, s: sec().s }))); K.zamanla(t + sn, ayni(() => { const x = sec(); K.state('sec', { i, s: x.s }); muhurle(K, S, x.s, Z.eminMi(S.s, K.ben, x.guven, fen, zeka), tz); }));
    }
  } };
}

export default {
  id: 'cam', odalar: ['kuyu'],
  kur(K) {
    stil(); const { otel, ben, o, bas } = K, S = kurDurum(K), H = hakemlik(K, S), A = createCanli(), yol = A.yol, renk = { [ben]: otel.renk[ben], [o]: otel.renk[o] }, ser = r => r === ben ? 0 : 1, U = G.AYAR[bas], P = otel.parca;
    let D, olu = false, acik = false, isler = false, q = [], oto = null, cerB, cerO, okB, okO, kurL = [], kurI = 0, secim = -1, aniT = null, emin = false, onSec = null, isaret = null, benIsaret = null, gor = false, uz = 0, kar = 1; const yer = { A: { x: 0, y: 0, z: 0 }, B: { x: 0, y: 0, z: 0 } }, geri = [], egil = { A: 0, B: 0 }, egH = { A: 0, B: 0 };
    /* ---------- arayüz ---------- */
    const bB = h('button.bas', { onclick: () => gonder() }, 'BAS'), bF = h('button', { onclick: () => { if (secebilir() && S.s.fener[ben] > 0 && !S.fen[ben] && S.i < G.SIRA) { K.iste({ e: 'fener' }); K.ses.cal('fener'); K.haptic(12); bF.disabled = true; emin = false; } } }, icon('flashlight', 20), 'Fener'), bE = h('button', { onclick: () => { if (!secebilir()) return; emin = !emin; bE.classList.toggle('sec', emin); K.haptic(emin ? [12, 30, 12] : 8); K.ses.cal('kapak', { vol: .6, pitch: emin ? 1.5 : 1 }); K.ipucu(emin ? ['Sağlamsa ', h('b', '+1 lamba'), ', çürükse ', h('b', '2 lamba'), ' gider'] : null); } }, 'Eminim'), alt = h('div.hr-alt', { dataset: { atismaKacin: '' } }, bF, bE, bB);
    const kG = h('button', { onclick: () => { if (S.faz !== 'kur' || S.kur[ben]) return; const l = kurL[kurI] || []; if (l.length) kurL[kurI] = []; else if (kurI > 0) kurL[--kurI] = []; kurCiz(); K.ses.cal('kapak', { vol: .5, pitch: .8 }); } }, icon('undo-2', 20), 'Geri al'), kR = h('button', { onclick: () => { if (S.faz !== 'kur' || S.kur[ben]) return; kurL = G.duzenKur(bas, Math.random); kurI = G.SIRA; kurCiz(); K.ses.cal('camadim', { vol: .8 }); } }, icon('shuffle', 20), 'Karışık'), kB = h('button.bas', { onclick: () => kurBitir() }, 'HAZIRIM'), altK = h('div.hr-alt', { dataset: { atismaKacin: '' } }, kG, kR, kB);
    const kol = h('div.cm-kol', {}, Array.from({ length: G.SIRA }, (_, i) => h('i', { class: G.camSay(bas, i) === 3 ? 'uc' : '' }, Array.from({ length: G.camSay(bas, i) }, () => h('u'))))); K.el.append(kol, alt, altK);
    const secebilir = () => acik && !isler && S.faz === 'sira' && !K.muhur.durum('r' + S.i)[ben], canYaz = () => { const c = S.s.can, m = Math.max(G.SIRA, c.A, c.B); K.ui.can('A', c.A, m, 'lam'); K.ui.can('B', c.B, m, 'lam'); };
    /* ---------- kamera ---------- */
    const BAK = i => ({ p: [0, 3.75, sz(i) + 2.95], h: [0, -.15, sz(i) - 1.25], yat: bas > 2 ? 52 : 48, dik: 66 }), YAKIN = i => ({ p: [0, 2.35, sz(i) + 2.35], h: [0, .45, sz(i) - .5], yat: bas > 2 ? 51 : 47, dik: 62 }), KURK = i => ({ p: [LX, 2.7, sz(i) + 1.75], h: [LX, 0, sz(i) - .12], yat: 42, dik: 62 });
    /* ---------- çürük seçme ---------- */
    function izYaz() { const l = [], t = duzenim(K) || kurL, sakli = U.karanlik && S.faz !== 'kur'; for (let i = 0; i < G.SIRA; i++) for (const c of t?.[i] || []) if (i >= S.s.i && !sakli) l.push({ s: 1, i, q: c, renk: '#ff4a3a', k: 1.5 }); if (aniT != null) l.push({ s: 1, i: G.SIRA, q: aniT, renk: '#ff4a3a', k: 1.5 }); if (S.fen[ben]?.t && S.faz === 'sira') for (const c of S.fen[ben].t) l.push({ s: 0, i: S.i, q: c, renk: '#ffcf6a', k: 1.6 }); for (const g of geri) l.push(g); D.izler(l); }
    function kurCiz() { [...kol.children].forEach((e, i) => { e.classList.toggle('sim', i === kurI); [...e.children].forEach((u, c) => u.classList.toggle('k', !!kurL[i]?.includes(c))); }); izYaz(); kB.disabled = kurI < G.SIRA; kG.disabled = !kurI && !(kurL[0]?.length); K.kamera.git(kurI >= G.SIRA ? { p: [LX * .8, 4.6, .9], h: [LX * .8, -.6, -3.6], yat: 46, dik: 66 } : KURK(kurI), .5); K.state('kur', kurI); if (kurI < G.SIRA) cerO.goster(1, kurI, 0), cerO.o.visible = false; }
    function kurDokun(x, y) { if (kurI >= G.SIRA || S.kur[ben]) return; const p = otel.stage.pickPlane(x, y, 0); if (!p) return; const i = kurI, n = G.camSay(bas, i), c = enYakin(p.x, 1, n); if (Math.abs(p.z - sz(i)) > PIT * .75 || Math.abs(p.x - LX) > 1) return; const l = kurL[i] ||= [], j = l.indexOf(c); if (j >= 0) l.splice(j, 1); else l.push(c); K.ses.cal('camadim', { vol: .9, pitch: .75 }); K.ses.cal('camgicir', { vol: .25, sn: .3, ofset: .9 }); K.haptic(12); izYaz(); if (l.length >= G.curukSay(bas, i)) { kurI++; A.bekle(.22).then(() => !olu && S.faz === 'kur' && kurCiz()); [...kol.children[i].children].forEach((u, k) => u.classList.toggle('k', l.includes(k))); if (kurI === G.SIRA) K.ipucu(['Çürükler hazır. ', h('b', 'Hazırım'), ' de, birlikte yürüyün.']); else if (kurI === 1) K.ipucu(null); } }
    const enYakin = (x, s, n) => { let e = 0, m = 9; for (let c = 0; c < n; c++) { const d = Math.abs(sx(s, n, c) - x); if (d < m) { m = d; e = c; } } return e; };
    function kurBitir() { if (S.faz !== 'kur' || S.kur[ben] || duzenim(K)) return kurIste(); const l = Array.from({ length: G.SIRA }, (_, i) => G.tuzakDuzelt(kurL[i], bas, i, Math.random)); K.muhur.sec('k' + ben, l); K.ses.cal('muhur', { vol: .8 }); K.haptic(18); K.state('kur', G.SIRA); altK.classList.remove('on'); kol.classList.remove('on'); K.sayac(null); izYaz(); kurIste(); K.ipucu(`${K.isim(o)} senin yolunu kuruyor…`); K.kamera.git({ p: [0, 3.9, 3.2], h: [0, .1, -2.4], yat: 48, dik: 66 }, .9); }
    const kurIste = () => { if (S.faz === 'kur' && !S.kur[ben] && duzenim(K)) { K.iste({ e: 'kur' }); K.sonra(1.5, kurIste); } };
    /* ---------- sıra: seç, işaret et, bas ---------- */
    function secYap(c) { if (secim === c) return; secim = c; cerB.goster(0, S.i, c); egH[ben] = clamp((sx(0, G.camSay(bas, S.i), c) + LX) * .7, -.3, .3); bB.disabled = S.i >= G.SIRA && aniT == null; K.ses.cal('camadim', { vol: .45, pitch: 1.25 }); K.haptic(8); K.state('sec', { i: S.i, s: c }); if (!emin) K.ipucu(null); }
    function goster(c) { if (benIsaret?.c === c && benIsaret.i === S.i) return; benIsaret = isaretler[o] = { i: S.i, c }; okKoy(okB, 1, c); K.state('isaret', benIsaret); K.ses.cal('al', { vol: .5, pitch: 1.2 }); K.haptic(10); K.kisi[ben]?.setLook(K.kisi[o].group); }
    const okKoy = (e, s, c) => { e.visible = true; e.userData.x = sx(s, G.camSay(bas, S.i), c); e.userData.z = sz(S.i); };
    function dok(x, y) { if (!acik) return; if (S.faz === 'kur') return kurDokun(x, y); if (!secebilir()) return; const p = otel.stage.pickPlane(x, y, 0); if (!p || Math.abs(p.z - sz(S.i)) > PIT * .95) return; const n = G.camSay(bas, S.i); if (p.x < 0) secYap(enYakin(p.x, 0, n)); else if (S.i >= G.SIRA) { aniT = enYakin(p.x, 1, n); izYaz(); bB.disabled = secim < 0; K.ses.cal('camgicir', { vol: .4, sn: .4, ofset: .8 }); K.haptic(12); K.ipucu(secim < 0 ? ['Şimdi ', h('b', 'kendi camını'), ' seç'] : null); } else if (!S.fen[o]) goster(enYakin(p.x, 1, n)); }
    function gonder(gec) { if (!secebilir()) return; if (secim < 0) { if (!gec) return; secYap(Math.random() * G.camSay(bas, S.i) | 0); } muhurle(K, S, secim, emin && S.s.emin[ben] > 0 && !S.fen[ben], S.i >= G.SIRA && aniT != null ? [aniT] : null); if (gec) K.defter.say(ben, 'gec'); K.ses.cal('muhur', { vol: .6, pitch: 1.1 }); K.haptic(16); K.sayac(null); alt.classList.remove('on'); if (K.muhur.durum('r' + S.i)[o]) K.ipucu(null); else K.ipucu(`${K.isim(o)} hangi cama basacak?`); }
    function siraAc() { const i = S.i; if (S.faz !== 'sira') return; secim = -1; emin = false; bE.classList.remove('sec'); aniT = null; onSec = onSec?.i === i ? onSec : null; bB.disabled = true; const ani = i >= G.SIRA; bF.hidden = ani || !(S.s.fener[ben] > 0); bE.hidden = ani || !(S.s.emin[ben] > 0) || !!S.fen[ben]; bF.disabled = !!S.fen[ben]; K.ui.sira(null); K.ui.son('A', ''); K.ui.son('B', ''); cerB.gizle(); if (!onSec) cerO.gizle(); okB.visible = false; if (isaret?.i !== i) okO.visible = false; benIsaret = null; izYaz();
      K.muhur.bekle('r' + i, v => K.hakem && H.acildi(i, v), k => { if (S.i === i && S.faz === 'sira') { K.ui.son(o, k[o] ? 'karar verdi' : ''); if (k[o] && secebilir()) K.haptic(6); } }); if (K.muhur.durum('r' + i)[ben]) { K.ipucu(K.muhur.durum('r' + i)[o] ? null : `${K.isim(o)} hangi cama basacak?`); return; }
      alt.classList.add('on'); K.sayac(S.bit, S.bit - S.z); if (i === 0) K.ipucu(['Sol köprü senin: ', h('b', 'sağlam sandığın cama'), ' dokun, sonra BAS']); else if (i === 1 && K.ogret('camIsaret', 2)) K.ipucu(['Onun camına dokunursan ', h('b', '“buraya bas”'), ' dersin. Doğru mu, sana kalmış.']); else if (ani) K.ipucu(['Beraberlik camı: önce ', h('b', 'onun camını'), ' çürüt']); else K.ipucu(null);
      const n = i; K.zamanla(S.bit, () => S.i === n && gonder(true)); if (onSec) onSecti(onSec); if (isaret?.i === i) isaretGeldi(isaret); }
    const onSecti = x => { onSec = x; if (S.faz !== 'sira' || x?.i !== S.i || isler) return; if (!(x.s >= 0 && x.s < G.camSay(bas, x.i))) return; cerO.goster(1, x.i, x.s); egH[o] = clamp((sx(1, G.camSay(bas, x.i), x.s) - LX) * .7, -.3, .3); };
    const isaretGeldi = x => { isaret = x; if (S.faz !== 'sira' || x?.i !== S.i || isler || !(x.c >= 0 && x.c < G.camSay(bas, x.i))) return; okKoy(okO, 0, x.c); K.ses.cal('al', { vol: .5, pitch: 1.4 }); K.kisi[o]?.play('point', { fade: .15 }); K.kisi[o]?.setLook(K.kisi[ben].group); };
    /* ---------- kişiler ---------- */
    const kisiKoy = (r, x, y, z) => { const k = K.kisi[r], v = yer[r]; v.x = x; v.y = y; v.z = z; k.group.position.set(x, y, z); k.golge.visible = y > -.02 && y < .3 && k.group.visible; }, dur0 = r => [ser(r) ? LX : -LX, sz(-1)];
    const durak = r => { const n = S.s.sonuc.length; if (!n || n > G.SIRA && S.faz === 'sira') return n > G.SIRA ? [ser(r) ? LX : -LX, sz(G.SIRA) + PIT] : dur0(r); const x = S.s.sonuc[n - 1][r]; return [sx(ser(r), G.camSay(bas, n - 1), x.dogru), sz(n - 1)]; };
    function yerles() { for (const r of ['A', 'B']) { const k = K.kisi[r]; if (!k) continue; k.group.visible = k.golge.visible = true; k.group.scale.setScalar(.8); k.golge.scale.setScalar(.8); k.group.rotation.set(0, Math.PI, 0); const [x, z] = durak(r); kisiKoy(r, x, 0, z); k.play('idle', { fade: .2 }); k.setEmotion('neutral'); } geri.length = 0; S.s.sonuc.forEach((x, i) => { for (const r of ['A', 'B']) { const s = ser(r), e = x[r]; D.boya(s, i, e.dogru, '#bfffe9', i >= G.SIRA ? .82 : 1.15); if (i < G.SIRA) for (const c of e.t) if (e.dus && c === e.s) D.kaldir(s, i, c); else geri.push({ s, i, q: c, renk: '#cfd8d6', k: .8 }); } }); izYaz(); canYaz(); }
    const an = (l, r) => K.an(l, r), kisi = (r, ad, emo, sn) => { const k = K.kisi[r]; if (!k) return; if (ad) k.play(ad, { fade: .15 }); if (emo) k.setEmotion(emo, sn || 0); };
    /* ---------- düşüş: ip yakalar, sağlam cama asar ---------- */
    async function dus(r, i, e) {
      const s = ser(r), n = G.camSay(bas, i), x0 = sx(s, n, e.s), x1 = sx(s, n, e.dogru), z = sz(i), k = K.kisi[r]; kisi(r, 'jump', 'surprised'); k.golge.visible = false; k.setLook(null);
      await yol(.52, u => { const y = -4.6 * (u * .52) ** 2 * 1.35; kisiKoy(r, x0, y, z); k.group.rotation.z = Math.sin(u * 9) * .16; D.ip(s, x0, y + .62, z, u > .55); }, u => u); if (olu) return; const y0 = yer[r].y; K.ses.cal('ip', { vol: .9, pan: s ? .3 : -.3 }); if (r === ben) K.haptic([30, 40, 20]);
      await yol(.75, u => { const y = y0 - .55 * Math.sin(Math.min(1, u * 1.35) * Math.PI) * (1 - u * .4); kisiKoy(r, x0, y, z); k.group.rotation.z = Math.sin(u * 8) * .22 * (1 - u); D.ip(s, x0, y + .62, z, true); }, u => u); if (olu) return; kisi(r, 'sit', 'sad', 2);
      await yol(1.05, u => { const y = y0 + (.32 - y0) * Math.min(1, u * 1.25), x = x0 + (x1 - x0) * clamp((u - .45) / .45); kisiKoy(r, x, y, z); k.group.rotation.z = Math.sin(u * 11) * .10 * (1 - u); D.ip(s, x, y + .62, z, true); }); if (olu) return; kisi(r, 'idle'); await yol(.2, u => { const y = .32 * (1 - u); kisiKoy(r, x1, y, z); D.ip(s, x1, y + .62, z, u < .6); }, u => u * u); k.group.rotation.z = 0; K.ses.cal('camadim', { vol: .7 });
    }
    /* ---------- satırlar ---------- */
    const SUN = {
      async kur(e) { if (e.r === o && !S.kur[ben]) { K.ui.son(o, 'hazır'); K.haptic(8); } },
      async yuru() { for (const r of ['A', 'B']) K.kisi[r].group.visible = K.kisi[r].golge.visible = true; altK.classList.remove('on'); kol.classList.remove('on'); K.sayac(null); K.ipucu(null); K.ui.son('A', ''); K.ui.son('B', ''); cerO.gizle(); izYaz(); if (U.karanlik) kar = .55; if (K.kural === 'karanlik') kar *= .8; otel.isik(kar); if (U.karanlik) K.ses.cal('salter', { vol: .7 }); K.zarif.soyle('camBas', {}, { onem: true }); K.kamera.git(BAK(0), 1.3); await A.bekle(1.2); },
      async sira(e) { if (e.i >= G.SIRA) { for (const s of [0, 1]) D.camKoy(s, e.i); if (e.i === G.SIRA) { K.duyur('BERABERLİK CAMI', { alt: 'Bir adım, bir çürük', ton: 'altin', sure: 1300 }); K.muzik('bitis'); K.zarif.soyle('camAni', {}, { onem: true }); } const b = ['A', 'B'].map(r => [r, { ...yer[r] }]); for (const [r] of b) K.kisi[r].group.rotation.y = e.i > G.SIRA ? 0 : Math.PI, kisi(r, 'walk'); K.kamera.git(BAK(G.SIRA), .7); await yol(.7, u => { for (const [r, v] of b) kisiKoy(r, v.x + ((ser(r) ? LX : -LX) - v.x) * u, 0, v.z + (sz(G.SIRA) + PIT - v.z) * u); }); for (const [r] of b) { K.kisi[r].group.rotation.y = Math.PI; kisi(r, 'idle'); } } else K.kamera.git(BAK(e.i), .55); },
      async fener(e) { if (e.r === o) { K.duyur('FENER', { alt: `${K.isim(o)} bu sırada camın içini gördü`, kim: o, sure: 1100 }); K.ses.cal('fener'); okB.visible = false; } bE.hidden = true; emin = false; bE.classList.remove('sec'); },
      async isik(e) { otel.parla(0, { x: e.y === ben ? -LX : LX, y: .9, z: sz(S.i) }, '#fff0c4', 2.2, 1.6, 1.6); if (e.y === ben) { izYaz(); K.ses.cal('camgicir', { vol: .4, sn: .5, ofset: .7 }); K.haptic(14); okO.visible = false; K.ipucu(['Çatlağı gördün: ', h('b', 'öbürüne bas')]); } },
      async ac(e, x) {
        const i = e.i, r2 = ['A', 'B']; gor = true; alt.classList.remove('on'); K.sayac(null); K.ipucu(null); K.ui.son('A', ''); K.ui.son('B', ''); okB.visible = okO.visible = false; egH.A = egH.B = 0; cerB.goster(0, i, x[ben].s); cerO.goster(1, i, x[o].s);
        const em = r2.filter(r => x[r].e); if (em.length) { K.duyur('EMİN!', { alt: em.length > 1 ? 'İkiniz de: +1 ya da −2' : `${K.isim(em[0])}: +1 ya da −2`, kim: em[0], sure: 1100 }); for (const r of em) K.ui.son(r, 'emin'); }
        // adım: ikisi birden camın üstüne
        for (const r of r2) { K.kisi[r].setLook(null); kisi(r, 'walk'); } const b = { A: { ...yer.A }, B: { ...yer.B } }; K.kamera.git(YAKIN(i), ADIMSN + NEFES * .8); await yol(ADIMSN, u => { for (const r of r2) { const s = ser(r), hx = sx(s, G.camSay(bas, i), x[r].s); kisiKoy(r, b[r].x + (hx - b[r].x) * u, Math.sin(u * Math.PI) * .05, b[r].z + (sz(i) - b[r].z) * u); } }); if (olu) return; for (const r of r2) kisi(r, 'idle', 'surprised'); K.ses.cal('camadim', { vol: 1 }); K.haptic(16);
        // nefes: iki camda da aynı kıl çatlak yürür, hiçbir ipucu yok
        otel.isik(kar * .42); K.ses.kis(.22, NEFES + .4); K.ses.cal('camgicir', { vol: .85 }); K.ses.cal('kalp', { vol: .85, when: .15 }); K.ses.cal('kalp', { vol: 1, when: .85 }); let ht = 0; await yol(NEFES, u => { for (const s of [0, 1]) D.kilcal(s, i, x[s ? o : ben].s, .05 + u * .95); if (u - ht > .24) { ht = u; K.haptic(5 + 9 * u); } for (const r of r2) K.kisi[r].group.rotation.z = Math.sin(u * 46) * .012 * u; }, u => u); if (olu) return;
        for (const s of [0, 1]) D.kilcal(s, i, 0, 0); for (const r of r2) K.kisi[r].group.rotation.z = 0; cerB.gizle(); cerO.gizle(); otel.isik(kar); gor = false;
        const dusen = r2.filter(r => x[r].dus), s0 = S.s.sonuc.length, dizi = r => { let n = 0; for (let j = s0 - 1; j >= 0 && !S.s.sonuc[j][r].dus; j--) n++; return n; };
        for (const r of r2) { const s = ser(r), p = { x: yer[r].x, y: .5, z: sz(i) }; if (x[r].dus) { D.kaldir(s, i, x[r].s); D.kiriklar[s].patlat(s, i, x[r].s); otel.parla(s, p, '#c8fff4', 3, .45, 1.6); K.ses.cal('camkir', { vol: r === ben ? 1 : .8, pan: s ? .35 : -.35, pitch: r === ben ? 1 : 1.08 }); P.cam.emit({ pos: [p.x, 0, p.z], count: 26, colors: ['#eafffb', '#a9e6dc', '#ffffff'], speed: [.4, 2.1], size: [.008, .024], life: [.4, 1.1], gravity: 6 }); } else { D.boya(s, i, x[r].s, '#bfffe9', 1.5); otel.parla(s, { x: p.x, y: .25, z: p.z }, '#59ffd0', 1.9, .8, 2.4); K.ses.cal('camtin', { vol: r === ben ? .8 : .45, pan: s ? .35 : -.35, pitch: 2 ** (NOTA[Math.min(10, dizi(r) - 1)] / 12), when: s * .09 }); } }
        if (dusen.length) { otel.stage.shake(dusen.includes(ben) ? .45 : .2, .45); K.haptic(dusen.includes(ben) ? [50, 40, 80] : 20); } else K.haptic([8, 40, 8]); canYaz();
        const kand = r => isaretler[r]?.i === i && x[r].t.includes(isaretler[r].c) && x[r].s === isaretler[r].c; // r, partnerinin gösterdiği çürüğe bastı
        for (const r of dusen) { K.defter.say(r, 'camDus'); if (kand(r)) K.defter.say(dig(r), 'camYalan'); if (x[r].e) K.defter.say(r, 'eminYandi'); }
        const tek = dusen.length === 1 ? dusen[0] : null; if (dusen.length === 2) K.duyur('İKİNİZ DE UÇTUNUZ', { alt: 'Çamaşır ipi sağ olsun', ton: 'kirmizi', sure: 1400 }); else if (tek) K.duyur(kand(tek) ? 'KANDIN!' : 'ÇÜRÜK!', { alt: `${K.isim(tek)} · −${-x[tek].fark} lamba`, ton: 'kirmizi', sure: 1400 }); else if (em.length) K.duyur('+1 LAMBA', { alt: em.map(r => K.isim(r)).join(' ve ') + ' emindi, haklıydı', ton: 'altin', sure: 1300 }); else if (i === G.SIRA - 2 && S.s.can.A === S.s.can.B) K.duyur('SON ADIM', { alt: 'Lambalar eşit', ton: 'altin', sure: 1100 });
        for (const r of r2) if (!x[r].dus) kisi(r, tek ? 'clap' : null, tek ? 'laugh' : 'happy', 1.8); if (tek) { an(kand(tek) ? 'camYalan' : 'camDus', kand(tek) ? dig(tek) : dig(tek)); if (Math.random() < .55) K.zarif.soyle(kand(tek) ? 'camYalan' : 'camDus', { y: tek, k: dig(tek) }); } else if (!dusen.length && Math.random() < .3) K.zarif.soyle('camSag');
        if (dusen.length) { K.kamera.git({ p: [tek ? (ser(tek) ? .5 : -.5) : 0, 2.7, sz(i) + 2.4], h: [tek ? (ser(tek) ? .62 : -.62) : 0, -.75, sz(i) - .1], yat: 47, dik: 64 }, .45); await Promise.all(dusen.map(r => dus(r, i, x[r]))); } else await A.bekle(1.0); if (olu) return;
        for (const r of r2) { const s = ser(r); D.boya(s, i, x[r].dogru, '#bfffe9', 1.15); if (i < G.SIRA) for (const c of x[r].t) if (!(x[r].dus && c === x[r].s)) geri.push({ s, i, q: c, renk: '#cfd8d6', k: .8 }); kisi(r, 'idle'); } izYaz(); isaretler.A = isaretler.B = null;
        if (S.s.k !== undefined) await son();
      },
    };
    const isaretler = { A: null, B: null }; // hangi oyuncuya hangi cam gösterildi
    async function son() { const k = S.s.k; for (const r of ['A', 'B']) { K.kisi[r].group.rotation.y = 0; kisi(r, k === r ? 'cheer' : k ? 'sad' : 'wave', k === r ? 'love' : k ? 'sad' : 'happy'); } if (!k) return; const v = yer[k], g = K.kisi[k]; K.ses.cal('camtin', { vol: .8, pitch: 1.5 }); K.ses.cal('camtin', { vol: .8, pitch: 2, when: .14 }); K.kamera.git({ p: [v.x * .72, 1.5, v.z + 2.5], h: [v.x * .84, .62, v.z], yat: 40, dik: 58 }, .9); P.kon.emit({ pos: [v.x, 1.7, v.z], count: 46, colors: ['#ffd58a', '#59e0c8', otel.renk[k]], speed: [.4, 1.6], size: [.03, .06], life: [1.2, 2.2], gravity: 1.4 }); g.setLook(null); }
    async function islet() { if (isler || !acik) return; isler = true; let sira = false; while (q.length && !olu) { const [e, x] = q.shift(); if (e.e === 'sira') sira = true; try { await SUN[e.e]?.(e, x); } catch (err) { console.error('cam', e, err); } } isler = false; if (!olu && sira) siraAc(); }
    return {
      async hazirla() { const [d] = await Promise.all([camSahne(K), K.ses.ek(['camtin', 'camadim', 'camgicir', 'camkir', 'ip'])]); D = d; cerB = D.cerceve(renk[ben]); cerO = D.cerceve(renk[o]); okB = okYap('Buraya bas', renk[ben]); okO = okYap('Buraya bas', renk[o]); K.kok.add(okB, okO); },
      sahne() { otel.kisiIsik({ hemi: 1.75, gun: 1.9, arka: 1.8, gunYer: [1.4, 4, 3], arkaYer: [-1.2, 3, -3] }); yerles(); K.kamera.git({ p: [0, 4.3, 3.1], h: [0, -.4, -3.4], yat: 50, dik: 68 }, 0); },
      basla({ devam }) {
        K.dinle((e, n, eski) => { const x = S.isle(e); if (!eski) { q.push([e, x]); islet(); } if (e.e === 'fener' && e.r === o && !eski) cevapla(K, S); if (K.hakem) H.sonra(); oto?.gor(e); }, H.karar); if (K.hakem) H.sonra();
        K.onState('sec', onSecti); K.onState('isaret', x => { if (!x) return; isaretler[ben] = x; isaretGeldi(x); }); K.onState('kur', k => { if (S.faz === 'kur' && !S.kur[o]) K.ui.son(o, k >= G.SIRA ? 'bakınıyor' : `${k}/${G.SIRA}`); }); dokun(K, { basla: dok });
        K.zamanla(0, () => { acik = true; if (devam || S.n) { yerles(); if (S.faz !== 'kur') otel.isik(kar = U.karanlik ? .55 : 1); if (S.faz === 'sira') { K.kamera.git(BAK(S.i), .6); siraAc(); if (S.fen[o] && !S.fen[o].t) cevapla(K, S); } else if (S.faz === 'ac') K.kamera.git(BAK(S.s.i), .6); }
          if (S.faz === 'kur') { for (const r of ['A', 'B']) K.kisi[r].group.visible = K.kisi[r].golge.visible = false; /* yükleme karesinde çizildiler: dokuları kartta hazır */ if (duzenim(K)) kurBitir(); else { altK.classList.add('on'); kol.classList.add('on'); kurCiz(); K.sayac(K.sure(KUR), K.sure(KUR)); K.ipucu([h('b', `${K.isim(o)} yürüyecek:`), ` her sırada bir çürük cam seç`]); K.zamanla(K.sure(KUR), kurBitir); } } oto?.gor(); });
      },
      kare(dt, t) { A.kare(dt, t); if (!D) return; D.kiriklar[0].kare(dt); D.kiriklar[1].kare(dt); uz += dt; const zip = Math.abs(Math.sin(uz * 4.2)) * .09; for (const e of [okB, okO]) if (e.visible) e.position.set(e.userData.x, .52 + zip, e.userData.z); if (!isler) for (const r of ['A', 'B']) { egil[r] = damp(egil[r], egH[r], 7, dt); K.kisi[r].group.rotation.z = -egil[r] * .35; } },
      oto(v) { oto = v ? oyuncu(K, S, 'orta', .45) : null; if (acik || v) oto?.gor(); }, sok() { olu = true; A.sil(); }, durum: () => ({ faz: S.faz, i: S.i, can: { ...S.s.can }, dus: { ...S.s.dus }, n: S.n, isler, k: S.s.k, gor, y: Math.min(yer.A.y, yer.B.y) }),
    };
  },
  bot(K) { const S = kurDurum(K), O = oyuncu(K, S, K.zeka); return { basla() { K.dinle((e, n, eski) => { S.isle(e); if (e.e === 'fener' && e.r === K.o) cevapla(K, S); if (!eski) O.gor(e); }); K.sonra(.1, () => O.gor()); } }; },
};
