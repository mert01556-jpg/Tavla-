// PAPAZ KAÇTI: kart salonunda karşı karşıya. Biri elini dizer ve mühürler, öbürü parmağını gezdirip birini kendine çeker. Kural ve düşünen taraf papaz-kural.js.
// Gizlilik: dizilim tutanın mührüdür (K.muhur 't<el>'); çekenin seçimi de mühürlenmeden açılmaz. Hakem bile papazın yerini önceden bilmez.
import { h, clamp, smooth, ek } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import * as P from './papaz-kural.js';
import { THREE, createCanli, dokun, eldivenKur, KUMAS, dogru, boya, birles } from './arac.js';

const TZ = .812, AN = { el: 1.0, hazir: .35, yemin: .3, soz: 1.5, ac: 4.1 }, SIRA = ['arka', 'papaz', 'anahtar', 'zil', 'bavul', 'kelebek', 'cay', 'sigorta'], KW = .19, KH = .285, anSn = e => e.e === 'ac' ? AN.ac + (e.pz ? .7 : 0) : AN[e.e] || 0, MUHUR = n => 't' + n;

/** Kayıttan durum. Görünüm de bot da bunu kullanır; tutanın dizilimi burada YOK */
function kurDurum(K) {
  const S = { s: P.yeni(K.final.bas, K.bas), faz: 'bekle', n: 0, z: 0, hazirT: 0, bitis: 0, yi: -1, kalk: -1, son: null }, A = P.AYAR[K.bas];
  S.isle = e => {
    const { s } = S; S.n++; S.z = e.z; S.hazirT = e.z + anSn(e); let x = null;
    if (e.e === 'el') { P.elAc(s); S.faz = 'diz'; S.kalk = -1; S.bitis = S.hazirT + K.sure(A.diz); } else if (e.e === 'hazir') { S.faz = 'cek'; S.bitis = S.hazirT + K.sure(A.cek); }
    else if (e.e === 'yemin') { S.faz = 'yemin'; S.yi = e.i; s.yemin[s.cek]--; S.bitis = S.hazirT + 5; } else if (e.e === 'soz') { s.soz = { i: S.yi, v: e.v }; S.faz = 'cek'; S.bitis = S.hazirT + Math.max(4, K.sure(A.cek) * .7); }
    else if (e.e === 'ac') { x = P.cekti(s, e.i, e.d); x.kalk = S.kalk; x.cek = s.cek; x.tut = s.tut; S.son = { ...e, ...x }; S.faz = s.kazanan ? 'bitti' : 'bekle'; } return x;
  }; return S;
}
function hakemlik(K, S) {
  const A = P.AYAR[K.bas]; let bitti = false, acti = -1;
  const ac = x => { const { s } = S, e = s.el; if (acti === e || S.faz === 'bitti' || S.faz === 'bekle') return; acti = e; if (S.faz === 'diz') K.yaz({ e: 'hazir' }); const d = P.gecerli(x[s.tut]?.d, K.bas, s.n) ? x[s.tut].d : P.dagit(K.bas, s.n, K.gizliRng), i = clamp((x[s.cek]?.i ?? Math.floor(K.gizliRng() * s.n)) | 0, 0, s.n - 1); K.yaz({ e: 'ac', i, d, ...(d[i] === 'papaz' ? { pz: 1 } : {}) }); };
  return {
    karar(q, r) { const { s } = S; if (q.e === 'yemin' && S.faz === 'cek' && r === s.cek && s.yemin[r] > 0 && !s.soz && q.i >= 0 && q.i < s.n && !K.muhur.durum(MUHUR(s.el))[r]) K.yaz({ e: 'yemin', i: q.i | 0 }); else if (q.e === 'soz' && S.faz === 'yemin' && r === s.tut) K.yaz({ e: 'soz', v: q.v === 'papaz' ? 'papaz' : 'temiz' }); },
    sonra() {
      const n = S.n, { s } = S, ayni = f => () => S.n === n && f(); if (S.faz === 'bitti') { if (!bitti) { bitti = true; K.zamanla(S.hazirT + .5, () => K.bitir({ k: s.kazanan, p: { ...s.mum }, bekle: .2 })); } return; }
      if (S.faz === 'bekle') return void K.zamanla(Math.max(.2, S.hazirT), ayni(() => K.yaz({ e: 'el' })));
      if (S.faz === 'diz') { const el = s.el, t = s.tut; K.muhur.bekle(MUHUR(el), x => K.zamanla(K.t(), () => S.s.el === el && ac(x)), k => { if (k[t] && S.faz === 'diz' && s.el === el) K.zamanla(Math.max(K.t(), S.hazirT), () => S.faz === 'diz' && s.el === el && K.yaz({ e: 'hazir' })); }); return void K.zamanla(S.bitis + 2.5, ayni(() => K.yaz({ e: 'hazir', gec: 1 }))); }
      if (S.faz === 'yemin') return void K.zamanla(S.bitis + 1, ayni(() => K.yaz({ e: 'soz', v: 'temiz', gec: 1 })));
      K.zamanla(S.bitis + 3.5, ayni(() => K.muhur.kapat(MUHUR(s.el), null))); // iki taraf da mühürlediyse kendiliğinden açılır
    },
  };
}
/** Bot ve otomatik oyuncu. gez(i, q): parmağını gösterir. Yalnız kendi elini, açılmış elleri ve karşının gösterdiğini bilir */
function oyuncu(K, S, zeka, hiz, yuz) {
  const m = P.hafiza(), r = Math.random; let is = -1, elim = null, elNo = -1, sonBak = 0; const gez = (i, q = 0) => K.state('p', { i, q, x: 0 });
  return {
    m, acildi(e, x) { P.ogren(m, S.s, K.ben, { i: e.i, d: e.d, kalk: x.kalk, cek: x.cek }); },
    /** Karşının parmağı kartımın üstünde: acemi yüzünü tutamaz, usta yalandan irkilir */
    izle(p) { if (!yuz || S.faz !== 'cek' || S.s.tut !== K.ben || !elim || p.i < 0 || K.t() - sonBak < .9) return; const pz = elim[p.i] === 'papaz', q = r(); sonBak = K.t(); const belli = zeka === 'kolay' ? .65 : zeka === 'orta' ? .3 : .12, blof = zeka === 'zor' ? .3 : .12; if (pz ? q < belli : q < blof) yuz('surprised'); else if (q > .82) yuz(r() < .5 ? 'happy' : 'think'); },
    gor() {
      const n = S.n, { s } = S; if (is === n) return; const ayni = f => () => S.n === n && f(), t0 = Math.max(K.t(), S.hazirT); if (S.faz === 'diz' && s.tut === K.ben) { is = n; if (K.muhur.durum(MUHUR(s.el))[K.ben]) { elim = K.muhur.benimki(MUHUR(s.el))?.d || null; return; } if (elNo !== s.el) { elNo = s.el; elim = P.dagit(K.bas, s.n, K.gizliRng); } const k = P.kaldir(elim, zeka, m, r); K.zamanla(t0 + .7 * hiz, ayni(() => K.state('k', { k: -1, d: 1 }))); K.zamanla(t0 + (1.3 + r()) * hiz, ayni(() => K.state('k', { k, d: 2 }))); K.zamanla(t0 + (2.2 + r() * 1.8) * hiz, ayni(() => K.muhur.sec(MUHUR(s.el), { d: elim }))); }
      else if (S.faz === 'yemin' && s.tut === K.ben) { is = n; K.zamanla(t0 + (.9 + r() * 1.2) * hiz, ayni(() => K.iste({ e: 'soz', v: P.yeminet(elim?.[S.yi] === 'papaz', zeka, r) }))); }
      else if (S.faz === 'cek' && s.cek === K.ben) {
        is = n; const i = P.cekSec(s.n, S.kalk, s.soz, zeka, m, r), son = Math.min(S.bitis - .8, t0 + (2.2 + r() * 2.6 + (zeka === 'zor' ? .5 : 0)) * hiz); if (K.muhur.durum(MUHUR(s.el))[K.ben]) return; if (s.yemin[K.ben] > 0 && !s.soz && s.el > 1 && r() < .45) { const j = r() < .6 ? i : Math.floor(r() * s.n); K.zamanla(t0 + .8 * hiz, ayni(() => gez(j))); return void K.zamanla(t0 + 1.9 * hiz, ayni(() => K.iste({ e: 'yemin', i: j }))); }
        const ad = 2 + Math.floor(r() * 3); for (let a = 0; a < ad; a++) K.zamanla(t0 + .3 + (son - t0 - 1.2) * a / ad, ayni(() => gez(Math.floor(r() * s.n)))); K.zamanla(son - .85, ayni(() => gez(i))); for (const q of [.2, .45, .15, .6, .9]) K.zamanla(son - .6 + q * .5, ayni(() => gez(i, q))); K.zamanla(son, ayni(() => K.muhur.sec(MUHUR(s.el), { i })));
      }
    },
  };
}

export default {
  id: 'papaz', odalar: ['salon'],
  kur(K) {
    const { otel, ben, o } = K, S = kurDurum(K), H = hakemlik(K, S), C = createCanli(), pr = otel.parca, v3 = new THREE.Vector3(); let olu = false, acik = false, isler = false, oto = null, q = [], eskiVar = false, geoK = {}, kartlar = [], havuz = [], mumlar = {}, alev, mum, bebek = [], el, dizim = [], kalkik = -1, tut = null, cek = null, muhurlu = false, par = { i: -1, q: 0, x: 0 }, parS = { q: 0, x: 0, v: 0 }, oynat = 0, acil = null, irk = 0; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), sc = new THREE.Vector3();
    /* arayüz */
    const bilgi = h('div.pp-rol'), hazirB = h('button.pp-d', { onclick: () => muhurle() }, icon('check', 20), 'Hazır'), cekB = h('button.pp-d.ana', { onclick: () => par.i >= 0 && kesin(par.i) }, icon('hand', 20), 'Bunu çek'), yemB = h('button.pp-d', { onclick: () => { if (par.i >= 0 && yeminVar()) { K.iste({ e: 'yemin', i: par.i }); K.haptic(12); } } }, icon('gavel', 20), 'Yemin et!'), sozK = h('div.pp-soz', {}, h('h3', 'Yemin istiyor: bu kart ne?'), h('p'), h('div', {}, h('button', { dataset: { v: 'temiz' }, onclick: () => sozVer('temiz') }, 'Yemin ederim temiz'), h('button', { dataset: { v: 'papaz' }, onclick: () => sozVer('papaz') }, 'Papaz o'))), damga = h('div.pp-damga'), dugme = h('div.pp-dugme', { dataset: { atismaKacin: '' } }, yemB, cekB, hazirB); K.el.append(bilgi, dugme, sozK, damga);
    const benT = () => S.s.tut === ben, yeminVar = () => S.faz === 'cek' && S.s.cek === ben && S.s.yemin[ben] > 0 && !S.s.soz && !muhurlu;
    const dug = () => { const c = S.faz === 'cek' && S.s.cek === ben && !muhurlu && !isler; hazirB.hidden = !(S.faz === 'diz' && benT() && !muhurlu && !isler); cekB.hidden = !(c && par.i >= 0 && !cek); yemB.hidden = !(c && yeminVar() && par.i >= 0); dugme.classList.toggle('on', !hazirB.hidden || !cekB.hidden || !yemB.hidden); sozK.classList.toggle('on', S.faz === 'yemin' && benT() && !isler); };
    const sozVer = v => { if (S.faz !== 'yemin' || !benT()) return; K.iste({ e: 'soz', v }); K.ses.cal('muhur', { vol: .8 }); K.haptic(14); sozK.classList.remove('on'); };
    /* ---------- yerleşim: kimin eli, kaçıncı kart ---------- */
    const Y = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
    function yer(i, n, c = Y) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = benT() ? Math.min(.182, .70 / n) : Math.min(.205, .86 / n); c.x = u * a * (n - 1) / 2; if (benT()) { c.y = 1.085 - u * u * .02; c.z = .44; c.rx = -.60; c.ry = 0; c.rz = -u * .09; c.s = 1; } else { c.y = 1.0 - u * u * .02; c.z = -.20; c.rx = -.40; c.ry = Math.PI; c.rz = u * .09; c.s = 1.08; } return c; }
    const ekran = i => { const k = kartlar[i]; return otel.ekran(v3.set(k.g.position.x, k.g.position.y, k.g.position.z)); }, enYakin = (x, y, pay = 1) => { let e = -1, m = 74 * pay; for (let i = 0; i < kartlar.length; i++) { const p = ekran(i), d = Math.abs(p.x - x) + Math.max(0, Math.abs(p.y - y) - 62) * .8; if (d < m) { m = d; e = i; } } return e; };
    const BAK = { ANA: { p: [0, 2.12, 1.56], h: [0, 1.06, -.22], yat: 45, dik: 70 }, TUT: { p: [0, 1.92, 1.50], h: [0, .985, -.02], yat: 43, dik: 66 }, CEK: { p: [0, 1.72, 1.10], h: [0, 1.03, -.42], yat: 43, dik: 66 }, AC: { p: [0, 1.86, 1.30], h: [0, 1.20, -.30], yat: 41, dik: 68 } }, kam = sn => otel.kamera.git(S.faz === 'bekle' || S.faz === 'bitti' ? BAK.ANA : benT() ? BAK.TUT : BAK.CEK, sn);
    /* ---------- kart havuzu: resim başına geometri, tek malzeme ---------- */
    const yuzVer = (k, ad) => { k.on.geometry = geoK[ad]; k.ad = ad; };
    function elKur(d, ani) { const n = S.s.n; kartlar.forEach(k => { k.g.visible = k.golge.visible = false; }); kartlar = havuz.slice(0, n); for (let i = 0; i < n; i++) { const k = kartlar[i]; yuzVer(k, d?.[i] || 'arka'); k.g.visible = true; k.i = i; k.kalk = 0; k.cek = 0; k.sars = 0; k.oy = 0; if (ani) { const a = yer(i, n); k.g.position.set(a.x, a.y, a.z); k.g.rotation.set(a.rx, a.ry, a.rz); k.g.scale.setScalar(a.s); } } kalkik = -1; }
    const mumYaz = () => { K.ui.can('A', S.s.mum.A, P.mumSay(K.bas), 'mum'); K.ui.can('B', S.s.mum.B, P.mumSay(K.bas), 'mum'); };
    const rolYaz = () => { const t = S.s.tut; K.ui.sira(S.faz === 'diz' || S.faz === 'yemin' ? t : S.s.cek); K.ui.son(t, 'kartlar onda'); K.ui.son(P.digeri(t), 'çekiyor'); };
    /* ---------- tutan: diz, kaldır ---------- */
    function kaldirKart(i) { kalkik = i; K.state('k', { k: i, d: ++oynat }); K.ses.cal('al', { vol: .35, pitch: i >= 0 ? 1.25 : 1 }); K.haptic(6); }
    function muhurle() { if (muhurlu || S.faz !== 'diz' || !benT()) return; muhurlu = true; tut = null; K.muhur.sec(MUHUR(S.s.el), { d: kartlar.map(k => k.ad) }); K.sayac(null); K.ses.cal('muhur', { vol: .8 }); K.haptic(16); K.ipucu(null); dug(); }
    /* ---------- çeken: parmak gezer, aşağı çekince kart gelir ---------- */
    const yayin = () => K.state('p', { i: par.i, q: Math.round(par.q * 50) / 50, x: Math.round(par.x * 100) / 100 });
    function kesin(i) { if (muhurlu || S.faz !== 'cek' || S.s.cek !== ben) return; muhurlu = true; cek = null; par.i = i; par.q = 1; yayin(); K.muhur.sec(MUHUR(S.s.el), { i }); K.sayac(null); K.haptic([12, 30, 20]); K.ses.cal('al', { vol: .9 }); K.ipucu(null); dug(); }
    function bas(x, y, e) {
      if (!acik || isler) return; if (benT()) { if ((S.faz !== 'diz' && S.faz !== 'cek') || tut) return; const i = enYakin(x, y); if (i < 0) return; tut = { i, x0: x, y0: y, id: e.pointerId, diz: S.faz === 'diz' && !muhurlu, sur: false, px: kartlar[i].g.position.x, py: 0 }; K.haptic(6); }
      else if (S.faz === 'cek' && !muhurlu) { const i = enYakin(x, y, 1.3); if (i < 0) return; cek = { id: e.pointerId, y0: y, x0: x, i }; if (par.i !== i) { K.ses.cal('kart', { vol: .35, pitch: 1.25 }); K.haptic(7); } par.i = i; par.q = 0; yayin(); dug(); }
    }
    function surukle(x, y, e) {
      if (tut && e.pointerId === tut.id) { const dx = x - tut.x0, dy = y - tut.y0; if (!tut.sur && Math.hypot(dx, dy) < 8) return; tut.sur = true; const p = otel.stage.pickPlane(x, y, 1.09); if (!p) return; tut.px = clamp(p.x, -.5, .5); tut.py = clamp(-dy / 700, -.03, .09); if (tut.diz) { const n = kartlar.length, a = yer(0, n).x, b = yer(n - 1, n).x, j = clamp(Math.round((tut.px - a) / ((b - a) / (n - 1))), 0, n - 1); if (j !== tut.i) { const k = kartlar.splice(tut.i, 1)[0]; kartlar.splice(j, 0, k); if (kalkik === tut.i) kalkik = j; else if (kalkik >= 0) kalkik = tut.i < kalkik && j >= kalkik ? kalkik - 1 : tut.i > kalkik && j <= kalkik ? kalkik + 1 : kalkik; tut.i = j; K.haptic(8); K.ses.cal('kart', { vol: .5 }); K.state('k', { k: kalkik, d: ++oynat }); } } return; }
      if (cek && e.pointerId === cek.id) { const qy = clamp((y - cek.y0 - 14) / 92, 0, 1); if (qy < .22) { const i = enYakin(x, cek.y0, 1.3); if (i >= 0 && i !== par.i) { par.i = i; K.haptic(7); K.ses.cal('kart', { vol: .35, pitch: 1.25 }); } } if (qy > .5 && par.q <= .5) K.haptic(10); par.q = qy; par.x = clamp((x - cek.x0) / 200, -1, 1); if (qy >= 1) return kesin(par.i); yayin(); }
    }
    function bitir(x, y, e) { if (tut && e.pointerId === tut.id) { const t = tut; tut = null; if (!t.sur || (y >= 0 && t.y0 - y > 34 && Math.abs(x - t.x0) < 60)) kaldirKart(kalkik === t.i ? -1 : t.i); else if (y >= 0 && y - t.y0 > 34 && kalkik === t.i) kaldirKart(-1); return; } if (cek && e.pointerId === cek.id) { cek = null; par.q = 0; yayin(); dug(); } }
    /* ---------- satırları oynat ---------- */
    const { yol, bekle } = C, yuz = (e, sn) => K.kisi[o]?.setEmotion(e, sn || 0), otur = () => K.kisi[o]?.play('sit', { fade: .3, seat: .44, lean: .1 });
    const SUN = {
      async el() {
        muhurlu = false; par.i = -1; par.q = 0; tut = cek = null; el.visible = false; damga.classList.remove('on'); mumYaz(); rolYaz(); elKur(benT() ? P.dagit(K.bas, S.s.n, K.gizliRng) : null); kam(.7); for (let i = 0; i < S.s.n; i++) K.ses.cal('kart', { vol: .5, pitch: .9 + i * .06, when: .05 + i * .1 }); K.duyur(benT() ? 'KARTLAR SENDE' : 'SEN ÇEKECEKSİN', { alt: S.s.el === 0 ? (benT() ? 'Papazı ona yedir' : 'Papazı çekme') : `${S.s.n} kart${P.AYAR[K.bas].papaz > 1 ? ', iki papaz' : ''}`, kim: benT() ? ben : o, sure: 900 }); if (!S.s.el) K.zarif.soyle(P.AYAR[K.bas].papaz > 1 ? 'papazIki' : 'papazGir');
        await yol(.85, u => { for (let i = 0; i < kartlar.length; i++) { const k = smooth(clamp((u * 1.35 - i * .09) / .9)), a = yer(i, kartlar.length), g = kartlar[i].g; g.position.set(a.x * k, TZ + .03 + (a.y - TZ - .03) * k + Math.sin(k * Math.PI) * .12, a.z * k); g.rotation.set(-Math.PI / 2 + (a.rx + Math.PI / 2) * k, a.ry + (benT() ? (1 - k) * Math.PI : 0), a.rz * k + (1 - k) * 2.2); g.scale.setScalar(a.s); } }, dogru);
      },
      async hazir() { K.ses.cal('muhur', { vol: .55, pitch: 1.2 }); if (benT()) { muhurlu = true; tut = null; } },
      async yemin(e) { K.ses.cal('zil2', { vol: .7 }); K.an('yemin', S.s.cek); K.duyur('YEMİN ET!', { alt: `${K.isim(S.s.cek)} soruyor`, kim: S.s.cek, sure: 800 }); par.i = e.i; if (benT()) sozK.children[1].textContent = `Yalanı yutarsa papaz iki mum götürür. Yakalanırsan bir mum senden.`; },
      async soz(e) { const p = e.v === 'papaz'; damga.replaceChildren(h('small', K.isim(S.s.tut) + ' yemin etti'), h('b', p ? 'PAPAZ O' : 'TEMİZ')); damga.className = 'pp-damga on' + (p ? ' kotu' : ''); K.ses.cal('muhur', { vol: 1 }); K.haptic(20); K.zarif.soyle('yemin'); if (S.s.tut === o) yuz(p ? 'think' : 'happy', 1.6); await bekle(1.1); },
      async ac(e, x) {
        K.sayac(null); K.ipucu(null); K.ui.sira(null); tut = cek = null; const kk = kartlar[e.i], n = kartlar.length, benC = x.cek === ben; muhurlu = true; par.i = e.i; par.q = 1; for (let i = 0; i < n; i++) if (!benT()) yuzVer(kartlar[i], e.d[i]); acil = { i: e.i, ac: 0 }; const p0 = kk.g.position.clone(), r0 = kk.g.rotation.clone(), ry0 = r0.y;
        otel.kamera.git(BAK.AC, .9); otel.isik(.5); K.ses.kis(.22, 1.9); K.ses.cal('nefes', { vol: .75 }); K.ses.cal('kalp', { vol: .8, when: .2 }); K.ses.cal('kalp', { vol: .95, when: .85 }); K.haptic(10); if (benC) K.sonra(.85, () => K.haptic(14)); yuz(benC ? 'think' : 'surprised', 1.6);
        const by = benT() ? Math.PI : 0; await yol(.5, u => { kk.g.position.set(p0.x * (1 - u), p0.y + (1.30 - p0.y) * u + Math.sin(u * 3.1) * .07, p0.z + (.12 - p0.z) * u); kk.g.rotation.set(r0.x + (-.38 - r0.x) * u, ry0 + by * u, r0.z * (1 - u)); kk.g.scale.setScalar(1 + .55 * u); }); if (olu) return;
        await yol(1.0, u => { const a = u * u * .012; kk.g.position.set(Math.sin(u * 90) * a, 1.30 + u * .03, .12); kk.g.rotation.z = Math.sin(u * 71) * a * 1.5; }, dogru); if (olu) return; K.ses.cal('kart', { vol: 1, pitch: .85 });
        await yol(.26, u => { kk.g.rotation.y = Math.PI * (1 + u); kk.g.scale.setScalar(1.55 + Math.sin(u * Math.PI) * .25); }); if (olu) return; el.visible = false; const p = { x: 0, y: 1.35, z: .3 };
        if (x.papaz) { K.defter.say(x.tut, 'papazYedi'); otel.parla(0, p, '#ff4a2a', 2.6, .9, 1.4); K.ses.cal('patla', { vol: .55, pitch: .62 }); K.ses.cal('dus', { vol: .5 }); K.haptic(benC ? [50, 40, 90] : [15, 40, 15]); otel.stage.shake(benC ? .35 : .15, .4); K.duyur('PAPAZ!', { alt: x.kayip[x.cek] > 1 ? `Yalanı yuttu: −${x.kayip[x.cek]} mum` : `${K.isim(x.cek)} · −1 mum`, ton: 'kirmizi', sure: 1500 }); irk = 1; }
        else { K.ses.cal('zil', { vol: .45, pitch: 1.2 }); otel.parla(0, p, '#8fe0c8', 1.2, .8, 1.6); K.duyur('TEMİZ', { alt: x.yalan ? `Yemin yalandı: ${K.isim(x.tut)} −1 mum` : `${K.isim(x.cek)} kurtuldu`, ton: x.yalan ? 'altin' : 'yesil', sure: 1200 }); K.haptic(benC ? 12 : 8); }
        otel.isik(K.kural === 'karanlik' ? .62 : .9, x.papaz ? .5 : 0); for (const r of 'AB') for (let k = 0; k < x.kayip[r]; k++) sondur(r, S.s.mum[r] + k - (S.s.uzat && S.s.mum[r] === 1 && x.kayip[r] ? 1 : 0), .35 + k * .3); mumYaz(); const kotu = x.papaz ? x.cek : x.yalan ? x.tut : null; K.kisi[o]?.play(kotu === o ? 'sad' : kotu === ben ? 'cheer' : 'clap', { fade: .2 }); if (kotu) yuz(kotu === o ? 'sad' : 'laugh', 2); K.an(x.papaz ? (S.s.mum[x.cek] === 1 ? 'sonMum' : 'papazCekti') : x.yalan ? 'yalanBitti' : 'temizCekti', x.papaz || !x.yalan ? x.cek : x.tut); if (x.papaz) K.zarif.soyle('papazCik', { y: x.cek, k: x.tut }); else if (Math.random() < .3) K.zarif.soyle('papazTemiz', { k: x.cek });
        await yol(.4, u => { acil.ac = u; }); await bekle(x.papaz ? 1.35 : .75); if (olu) return; if (x.son) { K.duyur('SON NEFES', { alt: `${ek(K.isim(x.tut), 'da')} çekmek zorunda`, ton: 'altin', sure: 1200 }); }
        if (S.s.uzat && S.s.mum.A === 1 && S.s.mum.B === 1 && !S.s.kazanan) K.duyur('BERABERE', { alt: 'Birer mumla devam', ton: 'altin', sure: 1200 });
        if (S.s.kazanan) { K.muzik('sus'); otel.isik(.5); return; } K.ses.cal('kart', { vol: .5, pitch: .8 }); await yol(.4, u => { for (const k of kartlar) { k.g.position.y += (TZ + .02 - k.g.position.y) * u; k.g.position.x *= 1 - u; k.g.scale.setScalar(k.g.scale.x * (1 - u * .4)); } }); kartlar.forEach(k => { k.g.visible = k.golge.visible = false; }); acil = null; otur();
      },
    };
    /* ---------- mumlar ---------- */
    const MS = P.mumSay(K.bas), mumYer = (r, i) => { const k = MS > 2 ? i : i * 2; return [(r === ben ? .47 : -.47) + (k - 1) * .125, TZ + (k === 1 ? .235 : .19), r === ben ? .33 : -.33]; };
    function sondur(r, k, ge) { K.sonra(ge, () => { const m = mumlar[r]?.[k]; if (!m || !m.yan) return; m.yan = false; m.son = 1; const [x, y, z] = mumYer(r, k); K.ses.cal('nefes', { vol: .35, pitch: 2.2 }); pr.duman.emit({ pos: [x, y + .16, z], count: 7, color: '#8b8f8e', speed: [.04, .16], size: [.05, .12], life: [.8, 1.7], gravity: -.22 }); pr.kiv.emit({ pos: [x, y + .14, z], count: 8, color: '#ffb45a', speed: [.1, .5], size: [.008, .018], life: [.2, .5], gravity: 1.5 }); }); }
    const mumAni = () => { for (const r of 'AB') for (let k = 0; k < MS; k++) { const m = mumlar[r][k]; m.yan = k < S.s.mum[r]; m.b = m.yan ? 1 : 0; } };
    function dinlen() {
      dug(); const b = S.s.cek === ben; if (S.faz === 'diz' || S.faz === 'cek' || S.faz === 'yemin') { rolYaz(); if (S.bitis > K.t()) K.sayac(S.bitis, S.bitis - S.hazirT); }
      if (S.faz === 'diz') { if (benT()) { K.haptic(10); K.ipucu(K.ogret('papazDiz', 4) ? ['Kartları ', h('b', 'sürükleyip diz'), '. Dokunduğun kart ', h('b', 'yukarı kalkar'), ': tuzak ya da iyilik.'] : null); const n = S.n; K.zamanla(S.bitis - .05, () => S.n === n && muhurle()); } else K.ipucu(`${K.isim(o)} papazı saklıyor…`); }
      else if (S.faz === 'cek') { kam(.6); if (b) { K.haptic(12); K.ses.cal('zil2', { vol: .25, pitch: 1.4 }); K.ipucu(K.ogret('papazCek', 4) ? ['Parmağını kartlarda gezdir, birini ', h('b', 'aşağı doğru çek')] : null); const n = S.n; K.zamanla(S.bitis, () => { if (S.n !== n || muhurlu) return; K.defter.say(ben, 'gec'); kesin(par.i >= 0 ? par.i : Math.floor(K.gizliRng() * S.s.n)); }); } else { muhurlu = true; K.ipucu(K.ogret('papazTut', 2) ? ['Parmağı kartlarında. ', h('b', 'Yüzünü belli etme.'), ' Kart kaldırıp kandırabilirsin.'] : null); } }
      else if (S.faz === 'yemin') { if (benT()) { K.haptic(20); const n = S.n; K.zamanla(S.bitis, () => S.n === n && sozVer(kartlar[S.yi]?.ad === 'papaz' ? 'papaz' : 'temiz')); } else K.ipucu(`${K.isim(o)} yemin edecek mi?`); } dug(); oto?.gor();
    }
    async function islet() { if (isler || !acik) return; isler = true; while (q.length && !olu) { const [e, x] = q.shift(); dug(); try { await SUN[e.e]?.(e, x); } catch (err) { console.error('papaz', e, err); } } isler = false; if (!olu) dinlen(); }
    return {
      async hazirla() {
        const [atlas, portre] = await Promise.all([otel.resim('oda/kart', { aniso: 8 }), otel.resim('oda/portre'), K.ses.ek(['kart'])]), sek = (ad, on) => { const s = new THREE.Shape(), w = KW / 2, y = KH / 2, r = .014; s.moveTo(-w + r, -y); s.lineTo(w - r, -y); s.quadraticCurveTo(w, -y, w, -y + r); s.lineTo(w, y - r); s.quadraticCurveTo(w, y, w - r, y); s.lineTo(-w + r, y); s.quadraticCurveTo(-w, y, -w, y - r); s.lineTo(-w, -y + r); s.quadraticCurveTo(-w, -y, -w + r, -y); const g = new THREE.ShapeGeometry(s, 4), u = g.attributes.uv, p = g.attributes.position, i = SIRA.indexOf(ad), cx = i % 4, cy = i / 4 | 0; for (let k = 0; k < u.count; k++) u.setXY(k, (cx + .5 + p.getX(k) / KW * .985) / 4, 1 - (cy + .5 - p.getY(k) / KH * .985) / 2); if (!on) g.rotateY(Math.PI); g.translate(0, 0, on ? .0016 : -.0016); return g; }; for (const a of SIRA) geoK[a] = sek(a, true); const arka = sek('arka', false), mal = otel.esya({ doku: atlas, parlak: .30 }), kenar = otel.esya({ renk: '#e9dab4', parlak: .2 }), kg = new THREE.BoxGeometry(KW - .012, KH - .012, .0026);
        for (let i = 0; i < 5; i++) { const g = new THREE.Group(), on = new THREE.Mesh(geoK.arka, mal); g.add(on, new THREE.Mesh(arka, mal), new THREE.Mesh(kg, kenar)); const gl = otel.blobShadow({ size: .26, opacity: .42 }); gl.position.y = TZ + .006; g.visible = gl.visible = false; K.kok.add(g, gl); havuz.push({ g, on, golge: gl, kalk: 0, cek: 0, sars: 0, oy: 0 }); }
        // mumlar ve alevler
        const mg = birles([boya(new THREE.CylinderGeometry(.0165, .019, .12, 14).translate(0, .06, 0), 'fildisi'), boya(new THREE.CylinderGeometry(.0165, .0165, .006, 14).translate(0, .121, 0), 'krem'), boya(new THREE.CylinderGeometry(.0018, .0018, .018, 5).translate(0, .132, 0), 'kara')]), ag = new THREE.SphereGeometry(.0125, 10, 10); { const p = ag.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - y / .0125 * .78; p.setXYZ(i, p.getX(i) * k, y * 2.9, p.getZ(i) * k); } } } mum = new THREE.InstancedMesh(mg, otel.esya({ doku: otel.doku.palet, parlak: .99 }), MS * 2); alev = new THREE.InstancedMesh(ag, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc163').multiplyScalar(2.1) }), MS * 2); let j = 0; for (const r of ['A', 'B']) { mumlar[r] = []; for (let k = 0; k < MS; k++) { const p = mumYer(r, k), g = otel.hale('#ffab4a', .34, .5); g.position.set(p[0], p[1] + .16, p[2]); K.kok.add(g); mum.setMatrixAt(j++, M4.makeTranslation(p[0], p[1] - .005, p[2])); mumlar[r].push({ yan: true, b: 1, son: 0, g, p }); } } mum.frustumCulled = alev.frustumCulled = false; K.kok.add(mum, alev);
        // portre: gözleri parmağı izler
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(.80, 1.06), otel.esya({ doku: portre, parlak: .16 })); pm.position.set(0, 2.02, -2.485); K.kok.add(pm); const bg = new THREE.CircleGeometry(.0225, 16), bm = new THREE.MeshBasicMaterial({ color: '#120c08' }); for (const s of [-1, 1]) { const b = new THREE.Mesh(bg, bm); b.position.set(s * .0815, 1.997, -2.48); b.userData.x = s * .0815; bebek.push(b); K.kok.add(b); }
        el = await eldivenKur(otel, KUMAS[o]); el.scale.setScalar(1.35); el.visible = false; K.kok.add(el); if (olu) return;
        dokun(K, { basla: bas, surukle, bitir }); K.onState('p', x => { if (S.s.cek !== o) return; if (x.i !== par.i) { K.haptic(5); K.ses.cal('kart', { vol: .3, pitch: 1.35 }); } par.i = x.i; par.q = x.q; par.x = x.x || 0; oto?.izle(par); }); K.onState('k', x => { if (S.s.tut !== o) return; S.kalk = x.k; if (x.d !== oynat) { oynat = x.d; const k = kartlar[Math.random() * kartlar.length | 0]; if (k) k.sars = .35; } }); K.onState('y', x => S.s.tut === o && yuz(x.e, 1.1)); mumAni(); elKur(null); kartlar.forEach(k => { k.g.visible = false; });
      },
      sahne() { otel.kisiIsik({ hemi: 1.25, gun: 2.2, arka: 1.5, gunYer: [.3, 2.6, 1.1], arkaYer: [0, 1.2, -3], gunRenk: '#ffcf96', anahtar: [0, 2.5, .1] }); const k = K.kisi[o]; if (k) { k.group.visible = true; k.group.position.set(0, .02, -1.17); k.group.rotation.set(0, 0, 0); k.group.scale.setScalar(1); otur(); k.setLook(otel.camera); k.setEmotion('neutral'); } otel.kamera.git({ p: [0, 1.72, 2.05], h: [0, 1.42, -1.2], yat: 46, dik: 74 }, 0); otel.kamera.git(BAK.ANA, 2.0); mumYaz(); mumAni(); },
      basla({ devam }) {
        if (devam) otel.kamera.git(BAK.ANA, 0); K.dinle((e, n, eski) => { const x = S.isle(e); if (e.e === 'el' && !K.hakem) K.muhur.bekle(MUHUR(S.s.el), () => {}); if (e.e === 'ac') oto?.acildi(e, x); if (eski) eskiVar = true; else { q.push([e, x]); islet(); } if (K.hakem) H.sonra(); }, H.karar);
        K.sonra(0, () => { acik = true; if (eskiVar) { mumAni(); mumYaz(); if (S.faz === 'diz' || S.faz === 'cek' || S.faz === 'yemin') { const m = K.muhur.benimki(MUHUR(S.s.el)); elKur(benT() ? m?.d || P.dagit(K.bas, S.s.n, K.gizliRng) : null, true); muhurlu = K.muhur.durum(MUHUR(S.s.el))[ben]; kam(0); } } if (K.hakem && S.s.el < 0) H.sonra(); if (q.length) islet(); else dinlen(); });
      },
      kare(dt) {
        const T = K.t(); C.kare(dt, T); const f = 1 - Math.exp(-15 * dt), y = 1 - Math.exp(-9 * dt), n = kartlar.length, tb = benT(), karsi = S.s.cek === o; parS.q += (par.q - parS.q) * f; parS.x += (par.x - parS.x) * y;
        const el_ = !isler || (acil && !acil.bitti); if (el_ && (S.faz === 'diz' || S.faz === 'cek' || S.faz === 'yemin' || acil)) for (let i = 0; i < n; i++) {
          const k = kartlar[i], g = k.g; if (acil && acil.i === i) continue; const a = yer(i, n), kl = (tb ? kalkik : S.kalk) === i ? 1 : 0, uz = par.i === i && (S.faz === 'cek' || S.faz === 'yemin') ? 1 : 0; k.kalk += (kl - k.kalk) * f; k.cek += (uz - k.cek) * f; const qq = uz ? parS.q : 0, yon = tb ? -1 : 1; let x = a.x + (uz ? parS.x * .02 : 0), yy = a.y + k.kalk * .075 + k.cek * .035 + Math.sin(T * 1.5 + i * .8) * .003, z = a.z + yon * (k.cek * .05 + qq * .24); if (par.i >= 0 && !uz && S.faz === 'cek') x += Math.sign(i - par.i) * .012 * k2(par.i, i); if (tut?.i === i && tut.sur) { x = tut.px; yy += .05 + tut.py; z += .02; }
          if (k.sars > 0) { k.sars = Math.max(0, k.sars - dt); x += Math.sin(k.sars * 40) * k.sars * .05; } let ry = a.ry; if (acil) { yy -= .05; ry = tb ? a.ry : a.ry + Math.PI * acil.ac; k.oy = 1; } const p = g.position; p.x += (x - p.x) * f; p.y += (yy - p.y) * f; p.z += (z - p.z) * f; g.rotation.x += (a.rx + yon * qq * .12 - g.rotation.x) * f; g.rotation.y += (ry - g.rotation.y) * f; g.rotation.z += (a.rz - g.rotation.z) * f; const s = a.s * (1 + k.cek * .06); g.scale.setScalar(g.scale.x + (s - g.scale.x) * f);
        }
        for (let i = 0; i < havuz.length; i++) { const k = havuz[i]; k.golge.visible = k.g.visible; if (k.g.visible) { k.golge.position.x = k.g.position.x; k.golge.position.z = k.g.position.z; } }
        // karşının eli: tuttuğum kartların üstünde canlı gezer
        const goster = tb && karsi && par.i >= 0 && (S.faz === 'cek' || S.faz === 'yemin') && !acil, kk = K.kisi[o]; if (goster) { const k = kartlar[par.i], p = k?.g.position; if (p) { const X = p.x + parS.x * .02, Yy = p.y + .150, Z = p.z - .24; if (!el.visible) { el.visible = true; el.position.set(X, Yy + .2, Z - .5); } el.position.x += (X - el.position.x) * y; el.position.y += (Yy - el.position.y) * y; el.position.z += (Z - el.position.z) * y; el.lookAt(.10, .98, -1.05); el.rotateZ(clamp((X - el.position.x) * 3, -.35, .35)); } kk?.reach('R', el.position); } else { if (el.visible) { el.position.z -= dt * 2.2; el.position.y += dt * .3; if (el.position.z < -.95) el.visible = false; } if (S.s.tut === o && S.faz !== 'bekle' && S.faz !== 'bitti') { kk?.reach('R', v3.set(.12, 1.06, -.60)); } else kk?.reach('R', null); }
        // mumlar, portrenin gözleri
        let j = 0; for (const r of RR) for (let k = 0; k < MS; k++) { const m = mumlar[r][k], h_ = m.yan ? 1 : 0; m.b += (h_ - m.b) * (m.yan ? y : Math.min(1, dt * 5)); const a = T * 9 + k * 2.1 + (r === 'A' ? 0 : 1.3), t = 1 + Math.sin(a) * .07 + Math.sin(a * 2.3) * .05, kor = S.s.mum[r] === 1 && m.yan ? .82 + .18 * Math.sin(T * 13) : 1, b = m.b * kor; E.set(Math.sin(a * .7) * .10 + (m.yan ? 0 : .9 * (1 - m.b)), 0, Math.sin(a * .5) * .12); M4.compose(v3.set(m.p[0], m.p[1] + .148, m.p[2]), Q.setFromEuler(E), sc.set(b, b * t, b)); alev.setMatrixAt(j++, M4); m.g.visible = b > .02; m.g.material.opacity = .46 * b * t; } alev.instanceMatrix.needsUpdate = true;
        irk = Math.max(0, irk - dt * .5); const bx = clamp((acil ? 0 : par.i >= 0 && kartlar[par.i] ? kartlar[par.i].g.position.x : Math.sin(T * .4) * .3) * .06, -.012, .012), by = irk > .02 ? .004 * Math.sin(T * 40) * irk : -.003; for (let i = 0; i < 2; i++) { const b = bebek[i].position; b.x += (bebek[i].userData.x + bx - b.x) * y; b.y += (1.997 + by - b.y) * y; }
      },
      oto(v) { oto = v ? oyuncu(K, S, 'orta', .5) : null; if (oto) { const g = oto.gor; oto.gor = () => { g(); }; } if (acik && !isler) oto?.gor(); }, sok() { olu = true; C.sil(); K.kisi[o]?.reach('R', null); },
      durum: () => ({ faz: S.faz, el: S.s.el, mum: { ...S.s.mum }, tut: S.s.tut, n: S.s.n, isler, muhurlu, par: { ...par }, kalkik }),
      /** Sınama: kartın ekrandaki yeri */ yerler: () => kartlar.map((k, i) => { const p = ekran(i); return [p.x, p.y, k.ad]; }),
    };
  },
  bot(K) {
    const S = kurDurum(K), O = oyuncu(K, S, K.zeka, 1, e => K.state('y', { e })), kan = a => `sk${K.no}${a}`; K.temizlik(K.ctx.onState(kan('k'), x => { if (S.s.tut !== K.ben) S.kalk = x.k; })); K.temizlik(K.ctx.onState(kan('p'), x => O.izle(x)));
    return { basla() { K.dinle(e => { const x = S.isle(e); if (e.e === 'el') K.muhur.bekle(MUHUR(S.s.el), () => {}); if (e.e === 'ac') O.acildi(e, x); O.gor(); }); K.sonra(.1, () => O.gor()); } };
  },
};
const RR = ['A', 'B'], k2 = (a, b) => 1 / Math.max(1, Math.abs(a - b));
