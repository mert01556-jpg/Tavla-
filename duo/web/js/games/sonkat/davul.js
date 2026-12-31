// DAVUL ZURNA: biri sırtı dönük davul çalar, öbürü halıda sahneye koşar. Müzik susunca güve kanat açar: kıpırdayan geri gider.
// Adalet: kıpırdama KOŞANIN telefonunda ölçülür. Dönüş satırı o telefona ne zaman ulaştıysa pencere ondan sonra, dönüş süresi ve hoşgörü bitince açılır.
import { h, clamp, damp, smooth } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import * as D from './davul-kural.js';
import { kosucu, davulcu } from './davul-zeka.js';
import { davulSahne, SAHNE_Z, SAHNE_Y, VARIS, zx } from './davul-sahne.js';
import { createCanli, dokun, buyuk } from './arac.js';
import { stil } from './cam.js';
import { KONUKLAR } from './konuk.js';
import { loadChibi, createChibi } from '../../shared/chibi.js';

const dig = r => r === 'A' ? 'B' : 'A', VURUS = 60 / 126, KASSN = 1.35, KASTUT = .5, yuv = x => Math.round(x * 100) / 100;
const omuzMu = K => K.tur === 'omuz', ilkDavulcu = K => K.rng('davulcu').chance?.(.5) ?? K.rng('davulcu')() < .5 ? 'A' : 'B', geriAdim = K => omuzMu(K) ? 5 : D.AYAR[K.bas].geri;
/** Masadaki konuklardan davulcu ve iki rakip */
const kadro = K => { const l = [...K.konuklar]; for (const id in KONUKLAR) if (l.length < 3 && !l.some(x => x.id === id)) l.push({ id, ...KONUKLAR[id] }); return l.slice(0, 3); };

/** Satırlardan durum. Zamanlar kat saatiyle */
function kurDurum(K) {
  const O = omuzMu(K), giris = n => D.GIRIS + (!n && (K.tek || !K.no) ? 1.4 : 0), S = { faz: 'bekle', no: -1, d: null, T0: 0, bit: 0, z: 0, hal: 'cal', halT: 0, hak: D.YALAN, yalT: -9, don: 0, donler: [], yak: { A: 0, B: 0 }, yakN: { A: -1, B: -1 }, var_: { A: null, B: null }, sonuc: {}, n: 0, O, sureT: K.sure(O ? D.OMUZ_SN : D.TUR_SN) };
  S.kosar = r => S.faz !== 'bekle' && (O || r !== S.d);
  S.isle = e => { S.n++;
    if (e.e === 'tur') Object.assign(S, { faz: 'kos', no: e.n, d: e.d, z: e.z, T0: e.z + giris(e.n), bit: e.z + giris(e.n) + S.sureT, hal: 'cal', halT: e.z + giris(e.n), hak: D.YALAN, yalT: -9, don: 0, donler: [], yak: { A: 0, B: 0 }, yakN: { A: -1, B: -1 }, var_: { A: null, B: null } });
    else if (e.e === 'don') { S.hal = 'bak'; S.halT = e.t; S.don++; S.donler.push({ t: e.t, te: null, g: e.g }); } else if (e.e === 'arka') { S.hal = 'cal'; S.halT = e.t; const d = S.donler[S.donler.length - 1]; if (d) d.te = e.t; } else if (e.e === 'yalan') { S.hak--; S.yalT = e.t; }
    else if (e.e === 'yak') { S.yak[e.r]++; S.yakN[e.r] = S.don; } else if (e.e === 'var') S.var_[e.r] = yuv(e.t - S.T0); else if (e.e === 'bit') { S.z = e.z; S.faz = S.no === 1 || O ? 'bitti' : 'ara'; if (!O) S.sonuc[e.r] = { x: e.x, sn: e.sn, yak: e.yak }; S.g = e.g; S.xs = e.xs; }
  }; return S;
}
/** Davulcunun yüzü ne kadar dönük: 0 sırtı dönük .. 1 tam bakıyor */
const donuk = (S, a, t, ek = 0) => { const u = clamp((t - S.halT) / (S.hal === 'bak' ? a.don + ek : .42)), k = S.hal === 'bak' ? smooth(u) : S.don ? 1 - smooth(u) : 0, y = (t - S.yalT) / D.YALAN_SN; return Math.max(k, y > 0 && y < 1 ? Math.sin(y * Math.PI) * .42 : 0); };

function hakemlik(K, S) {
  const a = D.AYAR[K.bas], O = S.O, son = { A: null, B: null }, xx = { A: 0, B: 0 }, vv = { A: 0, B: 0 }; let npc = null, npcNo = -1, bitir = false, kendi = 0, bitT = 0; const kd = O ? kadro(K) : null, Vk = O ? [1, 2].map(i => D.konukHiz(kd[i].huy.cesaret, K.bas)) : null;
  K.temizlik(K.ctx.onState(`sk${K.no}kos`, m => m && gor(K.o, m))); const yer = r => son[r] ?? (xx[r] || K.shared.get(`x/${S.no}${r}`)?.x || 0), gor = (r, m) => { xx[r] = m.x; vv[r] = m.v; };
  const don = t => { const fark = O ? Math.min(...['A', 'B'].map(r => S.var_[r] != null ? D.ADIM : yer(r))) - Math.min(...[0, 1].map(i => D.konukYer(t, S.donler, i, S.T0, Vk[i], a))) : 0, g = O ? [1, 2].map(i => { const z = D.konukZar(K.gizliRng, kd[i].huy.cesaret, K.bas, fark); return { gec: yuv(z.gec), tep: yuv(z.tep), yak: z.yak }; }) : undefined; K.yaz({ e: 'don', t: yuv(t + .10), ...(g ? { g } : {}) }); };
  function karar(q, r) {
    if (S.faz !== 'kos') return; const t = K.t(), g = t - S.halT; if (!O && r === S.d) { if (t < S.T0) return; if (q.e === 'don' && S.hal === 'cal' && g >= a.cal - .15 && t < S.bit) don(t); else if (q.e === 'yalan' && S.hal === 'cal' && S.hak > 0 && g > .4 && t - S.yalT > 1.1) K.yaz({ e: 'yalan', t: yuv(t + .08) }); else if (q.e === 'arka' && S.hal === 'bak' && g > a.don + .4) K.yaz({ e: 'arka', t: yuv(t) }); return; }
    if (q.e === 'yak' && S.don && S.yakN[r] !== S.don && (S.hal === 'bak' || g < 1.2)) { xx[r] = Math.max(0, +q.x || 0); K.yaz({ e: 'yak', r, x: xx[r], ...(q.b ? { b: 1 } : {}) }); } else if (q.e === 'var' && S.var_[r] == null) K.yaz({ e: 'var', r, t: yuv(clamp(+q.t || t, S.T0, t + .1)) }); else if (q.e === 'son') son[r] = clamp(+q.x || 0, 0, D.ADIM);
  }
  const konukT = i => { const t0 = S.T0; let lo = t0, hi = S.bit + 1; if (D.konukYer(hi, S.donler, i, t0, Vk[i], a) < D.ADIM) return null; if (D.konukYer(K.t(), S.donler, i, t0, Vk[i], a) < D.ADIM) return null; hi = K.t(); for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; D.konukYer(m, S.donler, i, t0, Vk[i], a) >= D.ADIM ? hi = m : lo = m; } return hi - t0; };
  function adim() {
    const t = K.t(); if (S.faz === 'bekle') { if (t > .15) K.yaz({ e: 'tur', n: 0, d: O ? null : ilkDavulcu(K) }); return; }
    if (S.faz === 'kos') {
      if (t < S.T0) return; if (S.hal === 'bak' && t > S.halT + a.don + a.bak) return K.yaz({ e: 'arka', t: yuv(t) });
      if (O) { if (npcNo !== S.no) { npcNo = S.no; npc = davulcu(kd[0].huy.cesaret > .6 ? 'zor' : 'orta', K.bas, K.gizliRng); npc.basla(Math.max(t, S.T0)); } if (t < S.bit) { const v = npc.dusun(t, Math.max(vv.A, vv.B) / a.v, S.yakN.A === S.don || S.yakN.B === S.don); if (v === 'don' && S.hal === 'cal') return don(t); if (v === 'yalan') return K.yaz({ e: 'yalan', t: yuv(t + .08) }); if (v === 'arka' && S.hal === 'bak') return K.yaz({ e: 'arka', t: yuv(t) }); }
        const v = S.var_, iki = v.A != null && v.B != null, k = [konukT(0), konukT(1)], kiki = k[0] != null && k[1] != null; if (iki || kiki || t > S.bit + 1.2) { let g; if (iki || kiki) g = iki && (!kiki || Math.max(v.A, v.B) <= Math.max(...k)); else { const biz = Math.min(...['A', 'B'].map(r => v[r] != null ? D.ADIM : yer(r))), onlar = Math.min(...[0, 1].map(i => D.konukYer(S.bit, S.donler, i, S.T0, Vk[i], a))); g = biz >= onlar; } K.yaz({ e: 'bit', g, xs: { A: yuv(v.A != null ? D.ADIM : yer('A')), B: yuv(v.B != null ? D.ADIM : yer('B')) } }); } return; }
      if (S.hal === 'cal' && t < S.bit - .5) { if (kendi !== S.halT) { kendi = S.halT; bitT = 5.5 + K.gizliRng() * 1.5; } if (t - S.halT > bitT) return don(t); } // davulcu dalarsa güve kendi uyanır
      const r = dig(S.d), v = S.var_[r]; if (v != null ? t > S.T0 + v + .9 : t > S.bit + 1.4 || (t > S.bit && son[r] != null)) K.yaz({ e: 'bit', r, x: yuv(v != null ? D.ADIM : yer(r)), sn: v, yak: S.yak[r] }); return;
    }
    if (S.faz === 'ara' && t > S.z + 2.3) { son.A = son.B = null; xx.A = xx.B = 0; K.yaz({ e: 'tur', n: 1, d: dig(S.d) }); }
    else if (S.faz === 'bitti' && !bitir && t > S.z + 1.6) { bitir = true; if (O) { const p = { A: Math.round(S.xs.A), B: Math.round(S.xs.B) }, e = { A: (S.var_.A != null ? 3 : 0) + p.A / 10 - S.yak.A, B: (S.var_.B != null ? 3 : 0) + p.B / 10 - S.yak.B }; K.bitir({ k: null, g: !!S.g, e, p, bekle: .4, not: S.g ? 'Çarşaf kopmadı, siz de.' : 'Konuklar çizgiyi önce geçti.' }); } else { const k = D.kazanan(S.sonuc), m = r => S.sonuc[r].sn != null ? `${S.sonuc[r].sn.toFixed(1).replace('.', ',')} sn` : `${Math.floor(S.sonuc[r].x)} adım`; K.bitir({ k, p: { A: Math.floor(S.sonuc.A.x), B: Math.floor(S.sonuc.B.x) }, bekle: .3, not: `${K.isim('A')} ${m('A')}, ${K.isim('B')} ${m('B')}` }); } }
  }
  K.temizlik(K.ctx.every(60, adim)); return { karar, gor };
}
/** Koşan taraf: fizik, yakalanma ölçümü, konum yayını. İnsan da bot da bunu kullanır. bas(t): basılı mı; ol: {yak(x0,x1), var()} */
function kosuMantik(K, S, bas, ol = {}, H = null) {
  const a = D.AYAR[K.bas], O = S.O, r = { x: 0, v: 0 }, es = { x: 0 }, m = { r, bas: false, cek: 0, varis: false, kas: null }; let no = -1, var0 = 0, gelT = -9, hal = 'cal', yakN = -1, yayT = -9, kayT = 0, sonY = false, cx0 = 0, cx1 = 0, varY = false;
  if (O) K.temizlik(K.ctx.onState(`sk${K.no}kos`, q => { if (q) es.x = q.x; }));
  m.adim = (t, dt) => {
    if (S.faz !== 'kos' || !S.kosar(K.ben)) { r.v = 0; m.bas = false; return; } if (no !== S.no) { no = S.no; const k = K.shared.get(`x/${no}${K.ben}`); r.x = k?.x || 0; r.v = 0; m.varis = S.var_[K.ben] != null; varY = m.varis; m.cek = 0; yakN = S.yakN[K.ben]; sonY = false; es.x = K.shared.get(`x/${no}${K.o}`)?.x || 0; hal = S.hal; m.kas = null; if (m.varis) r.x = D.ADIM; }
    if (hal !== S.hal || var0 !== S.don) { hal = S.hal; var0 = S.don; gelT = Math.max(t, S.halT); m.kas = hal === 'bak' && a.kas && !m.varis ? { t0: gelT + a.don + a.hos, tut: 0, ok: false } : null; } // satır bu telefona şimdi ulaştı
    const acik = t >= S.T0 && t < S.bit, pencere = hal === 'bak' && t > gelT + a.don + a.hos; m.pencere = pencere; m.bas = acik && !m.varis && m.cek <= 0 && !!bas(t);
    if (m.cek > 0) { m.cek = Math.max(0, m.cek - dt); const u = 1 - m.cek / .85; r.x = cx0 + (cx1 - cx0) * smooth(clamp(u)); r.v = 0; } else if (!m.varis) { D.yuru(r, a, m.bas, dt, O && r.x < es.x - .6 ? 1.12 : 1); if (O && r.x > es.x + D.HALAT) { r.x = Math.max(es.x + D.HALAT, r.x - a.v * dt * 1.5); m.gergin = true; } else m.gergin = false; }
    if (m.kas && pencere && !m.kas.ok) { if (m.kas.basili) { m.kas.tut += dt; if (m.kas.tut >= KASTUT) { m.kas.ok = true; ol.rahat?.(); } } }
    const hapsu = m.kas && !m.kas.ok && pencere && t > m.kas.t0 + KASSN; if (pencere && acik && yakN !== S.don && m.cek <= 0 && !m.varis && (r.v > D.ESIK || hapsu)) { yakN = S.don; cx0 = r.x; cx1 = Math.max(0, r.x - geriAdim(K)); m.cek = .85; r.v = 0; m.kas = null; K.iste({ e: 'yak', x: yuv(cx1), ...(hapsu ? { b: 1 } : {}) }); ol.yak?.(hapsu); }
    if (!m.varis && r.x >= D.ADIM) { m.varis = true; r.v = 0; ol.var?.(); } if (m.varis && S.var_[K.ben] == null && (!varY || t - varY > 1)) { varY = t; K.iste({ e: 'var', t: yuv(t) }); }
    if (t - yayT > .08) { yayT = t; const q = { x: yuv(r.x), v: yuv(r.v), t: yuv(t), c: m.cek > 0 ? 1 : 0 }; K.state('kos', q); H?.gor(K.ben, q); } if (t - kayT > 1) { kayT = t; K.shared.set(`x/${no}${K.ben}`, { x: yuv(m.cek > 0 ? cx1 : r.x) }); }
    if (t >= S.bit && !sonY && !m.varis) { sonY = true; K.iste({ e: 'son', x: yuv(m.cek > 0 ? cx1 : r.x) }); }
  }; return m;
}
/** Bot ve otomatik oyuncu: S'de görünenle düşünür. Koşarken bas(t) verir, davulda K.iste yapar */
function oyuncu(K, S, zeka) {
  let no = -1, R = null, Z = null, hal = '', don = 0, yal = -9, uz = 0; const kos = { x: 0, v: 0 }; K.temizlik(K.ctx.onState(`sk${K.no}kos`, q => { if (q) { kos.x = q.x; kos.v = q.v; } }));
  const kur = t => { if (no === S.no) return; no = S.no; R = kosucu(zeka, K.bas); R.gor('arka', S.T0 - .25); Z = davulcu(zeka, K.bas); Z.basla(Math.max(t, S.T0)); hal = S.hal; don = S.don; yal = S.yalT; if (hal === 'bak') R.gor('don', t); };
  return { bas(t) { kur(t); if (S.don !== don || S.hal !== hal) { don = S.don; hal = S.hal; R.gor(hal === 'bak' ? 'don' : 'arka', Math.max(t, S.halT)); uz = Math.random() < (zeka === 'kolay' ? .7 : .93) ? t + D.AYAR[K.bas].don + .35 + Math.random() * .4 : 1e9; } if (S.yalT !== yal) { yal = S.yalT; R.gor('yalan', t); } return R.bas(t); }, burun: t => S.hal === 'bak' && t > uz,
    davul(t) { kur(t); if (t < S.T0 || S.faz !== 'kos') return; const x = Z.dusun(t, kos.v / D.AYAR[K.bas].v * clamp(.35 + kos.x / D.ADIM), S.yakN[K.o] === S.don); if (x === 'yalan' && S.hal === 'cal' || x === 'don' && S.hal === 'cal' || x === 'arka' && S.hal === 'bak') K.iste({ e: x }); else if (x === 'arka' || x === 'don') Z.basla(t); } };
}

export default {
  id: 'davul', odalar: ['balo'],
  kur(K) {
    stil(); const { THREE, otel, ben, o, bas } = K, a = D.AYAR[bas], S = kurDurum(K), H = K.hakem ? hakemlik(K, S) : null, A = createCanli(), O = S.O, P = otel.parca, V = O ? [1, 2].map(i => D.konukHiz(kadro(K)[i].huy.cesaret, bas)) : null; let D3, olu = false, acik = false, parmak = 0, oto = null, burnum = false;
    let rol = O ? 'kos' : ilkDavulcu(K) === ben ? 'davul' : 'kos', no = -1, muz = null, muzT = 0, sonHal = '', sonDon = 0, yal = -9, bask = 0, vur = [0, 0], vurT = 0, vurI = 0, adimX = 0, adimO = 0, yavas = 0, gorsel = 0, isikH = 1, cizT = 0, konuk = [], kKos = [false, false], kVar = [false, false], basladi0 = false, camX = 0, sonT = null; const uz = { x: 0, v: 0, t: 0, g: 0, c: 0 }, rv = [new THREE.Vector3(), new THREE.Vector3()];
    const kosu = kosuMantik(K, S, t => oto ? oto.bas(t) : parmak > 0, { yak: yakalandim, var: vardim, rahat: () => { K.ses.cal('camtin', { vol: .4, pitch: 1.5 }); K.haptic(10); burun.classList.remove('on'); } }, H), serit = r => O ? (r === ben ? -.36 : .36) : 0;
    /* ---------- arayüz ---------- */
    const pedal = h('div.dv-pedal', {}, h('b', 'KOŞ'), h('span', 'basılı tut')), goz = h('div.dv-goz'), yol = h('div.dv-yol', {}, h('i.v'), h('i.h'), h('i.o'), h('i.b')), burun = h('button.dv-burun', { onpointerdown: e => { e.stopPropagation(); burnum = true; burun.setPointerCapture?.(e.pointerId); burun.classList.add('tut'); K.haptic(8); }, onpointerup: () => { burnum = false; burun.classList.remove('tut'); }, onpointercancel: () => { burnum = false; } }, h('i'), h('span', 'Burnun kaşındı!'));
    const bD = h('button.bas', { onclick: () => davulIs(S.hal === 'cal' ? 'don' : 'arka') }, 'DÖN'), bY = h('button', { onclick: () => davulIs('yalan') }, 'Yalandan ×2'), alt = h('div.hr-alt', { dataset: { atismaKacin: '' } }, bY, bD), kulak = h('div.dv-kulak', {}, icon('footprints', 22), h('div', {}, [0, 1, 2, 3, 4].map(() => h('i')))); K.el.append(goz, yol, pedal, burun, alt, kulak); const [, yH, yO, yB] = yol.children, kc = [...kulak.lastChild.children]; let kcN = -1, bDz = '';
    const davulIs = e => { if (rol !== 'davul' || S.faz !== 'kos' || !acik) return; const t = K.t(), g = t - S.halT; if (t < S.T0 || e === 'don' && g < a.cal || e === 'arka' && g < a.don + .4 || e === 'yalan' && (!S.hak || S.hal !== 'cal' || g < .4)) return; K.iste({ e }); K.haptic(e === 'yalan' ? 8 : 16); if (e === 'yalan') K.defter.say(ben, 'davYalan'); };
    const yolKoy = (el, x) => { el.style.transform = `translateY(${-x / D.ADIM * 100}%)`; };
    /* ---------- olaylar (koşanın telefonunda anında) ---------- */
    function yakalandim(hapsu) { K.ses.cal('yakala', { vol: 1 }); K.ses.cal('hali', { vol: .8, when: .12 }); K.haptic([60, 40, 90]); otel.stage.shake(.4, .4); K.duyur(hapsu ? 'HAPŞU!' : 'GÖRDÜM!', { alt: `${geriAdim(K)} adım geri`, ton: 'kirmizi', sure: 1200 }); const k = K.kisi[ben]; if (k.group.visible) { k.setSpeed(1); k.play('sit', { fade: .12 }); k.setEmotion('surprised', 1.4); P.duman.emit({ pos: [k.group.position.x, .1, k.group.position.z], count: 8, color: '#c9a98a', speed: [.2, .7], size: [.08, .2], life: [.4, .9], gravity: -.1 }); } burun.classList.remove('on'); }
    function vardim() { K.ses.cal('katbit', { vol: .7 }); K.haptic([20, 30, 40]); parmak = 0; const k = K.kisi[ben], z = VARIS; k.setSpeed(1); k.play('cheer', { fade: .15 }); k.setEmotion('love'); P.kon.emit({ pos: [k.group.position.x, 1.4, z], count: 40, colors: ['#ffd58a', otel.renk[ben], '#f4efe2'], speed: [.5, 1.8], size: [.03, .06], life: [1, 2], gravity: 1.6 }); }
    /* ---------- sahne ---------- */
    const DAV = O ? null : r => K.kisi[r]; let davulcum = null;
    function rolKur(d) {
      rol = O ? 'kos' : d === ben ? 'davul' : 'kos'; davulcum = O ? konuk[0] : DAV(d); for (const r of ['A', 'B']) { const k = K.kisi[r], kos = O || r !== d, gz = !(r === ben && rol === 'davul'); k.group.visible = gz; k.golge.visible = gz && kos; k.group.scale.setScalar(kos ? .86 : 1.35); k.group.rotation.set(0, kos ? Math.PI : Math.PI, 0); k.reach('L', null); k.reach('R', null); k.setEmotion(kos ? 'neutral' : 'happy'); k.setSpeed(1); k.play('idle', { fade: 0 }); if (kos) k.group.position.set(serit(r), 0, zx(0)); else k.group.position.set(0, SAHNE_Y, SAHNE_Z); }
      D3.guve.visible = D3.hl.visible = rol === 'kos'; pedal.classList.toggle('on', rol === 'kos'); yol.classList.toggle('on', rol === 'kos'); alt.classList.toggle('on', rol === 'davul'); kulak.classList.toggle('on', rol === 'davul'); burun.classList.remove('on'); K.el.classList.toggle('dv-d', rol === 'davul'); yO.hidden = !O; yB.hidden = true; yH.hidden = true; D3.bayrak.gizle(); const s = S.sonuc[dig(ben)] || S.sonuc[ben], kim = S.sonuc.A ? 'A' : S.sonuc.B ? 'B' : null; if (kim && s && rol === 'kos') { D3.bayrak.koy(Math.min(s.x, D.ADIM - .4), otel.renk[kim], .75); yB.hidden = false; yB.style.background = otel.renk[kim]; yolKoy(yB, s.x); }
      kosu.r.x = 0; Object.assign(uz, { x: 0, v: 0, t: 0, g: 0, c: 0 }); adimX = adimO = 0; camX = 0; kKos = [false, false]; kVar = [false, false]; sonHal = ''; gorsel = 0; kcN = -1; otel.kisiIsik({ hemi: 1.6, gun: 1.9, arka: 1.3, gunYer: rol === 'davul' ? [.8, 3, -14] : [1.2, 3.4, 3], arkaYer: [0, 3, rol === 'davul' ? 4 : -13] }); kam(0, true);
    }
    function kam(dt, ani) {
      if (rol === 'davul') { const y = Math.PI * (1 - gorsel), sx = Math.sin(y), cz = Math.cos(y), d = Math.max(1.5, zx(uz.g) - SAHNE_Z - .2), yat = 46 - (46 - clamp(2 * Math.atan(1.7 / d) * 57.3, 15, 46)) * clamp(gorsel * 1.6 - .6); if (ani) K.kamera.git({ p: [0, 1.98, SAHNE_Z], h: [sx * 3, 1.5, SAHNE_Z + cz * 3], yat, dik: 12 }, 0); else K.kamera.izle(0, 1.98, SAHNE_Z, sx * 3, 1.98 - (.42 + (1.35 / d * 3 - .42) * clamp(gorsel * 1.6 - .6)), SAHNE_Z + cz * 3, yat); }
      else { const x = kosu.r.x; camX = ani ? x : damp(camX, x, 9, dt); const z = zx(camX), u = camX / D.ADIM; if (ani) K.kamera.git({ p: [0, 1.75, z + 2.7], h: [0, 1.12, z - 4.6], yat: O ? 55 : 42, dik: 12 }, 0); else K.kamera.izle(0, 1.75 + .1 * u, z + 2.7 + .3 * u, 0, 1.12 + .25 * u, z - 4.6, O ? 55 : 42); }
    }
    const kosAn = (k, v, x, z, t) => { // koşu, donma, durma pozu
      const g = k.group; g.position.x = x; g.position.z = z; if (v > .25) { if (k._p !== 'run') { k._p = 'run'; k.play('run', { fade: .12, speed: 1.9 }); } k.setSpeed(clamp(v / a.v, .35, 1.15)); } else if (k._p === 'run') { k._p = 'don'; k.setSpeed(0); k._t = t; } else if (k._p === 'don' && S.hal === 'cal' && t - k._t > .5) { k._p = 'idle'; k.setSpeed(1); k.play('idle', { fade: .2 }); } };
    function muzik(ac, t) { if (ac && !muz) { muz = K.ses.cal('dz', { vol: .62, loop: true, ofset: (t - S.T0 > 0 ? (t - S.T0) : 0) % 7.6, pitch: 1 + a.tempo * clamp((t - S.T0) / S.sureT) }); muzT = t; } else if (!ac && muz) { muz.dur(.05); muz = null; } }
    function vuruslar(t, dt) { // tokmaklar müziğin vuruşunda iner
      const cal = S.faz === 'kos' && S.hal === 'cal' && t > S.T0 - 1.9; if (cal && t > vurT) { const i = Math.floor(t / (VURUS / 2)); vurT = (i + 1) * VURUS / 2; const s = i % 4 === 0 || i % 4 === 3 ? 0 : 1; vur[s] = 1; vurI = i; if (t < S.T0 && i % 2 === 0) K.ses.cal('dum', { vol: .6 }); } vur[0] = Math.max(0, vur[0] - dt * 5); vur[1] = Math.max(0, vur[1] - dt * 5);
      const d = D3.davul, y = rol === 'davul' ? Math.PI * (1 - gorsel) : davulcum ? davulcum.group.rotation.y : Math.PI, sn = Math.sin(y), cs = Math.cos(y), fp = rol === 'davul', q = 1 + .02 * vur[0], f = fp ? .72 : .44, yy = fp ? 1.36 : SAHNE_Y + .62; d.position.set(sn * f, yy, SAHNE_Z + cs * f); d.rotation.set(0, y, 0); d.scale.setScalar((fp ? .92 : 1.25) * q);
      for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, m = D3.tok[i], e = vur[i] * vur[i], yan = fp ? .50 : .54, on = fp ? .46 : .38, ac = .55 - e * .75, px = s * yan, pz = on; m.position.set(sn * pz + cs * px, yy + (fp ? .10 : .08), SAHNE_Z + cs * pz - sn * px); m.rotation.set(fp ? .12 : 0, y + Math.PI + s * -ac * 1.0, 0); m.scale.setScalar(fp ? .95 : 1.2); if (!fp && davulcum) { rv[i].copy(m.position); } }
    }
    const SAK = { onceki: '' };
    function olaylar(t) { // S'deki değişimi bu telefonda bir kez canlandır
      if (S.hal !== sonHal || S.don !== sonDon) { const ilk = sonHal === ''; sonHal = S.hal; sonDon = S.don; if (!ilk) { if (S.hal === 'bak') { muzik(false, t); K.ses.cal('dzkes', { vol: .95 }); K.ses.cal('kanat', { vol: .8, when: a.don * .55 }); K.haptic(rol === 'kos' ? 24 : 14); goz.classList.add('on'); pedal.classList.add('dur'); pedal.firstChild.textContent = 'DUR!'; pedal.lastChild.textContent = 'kıpırdama'; if (a.kas && rol === 'kos') SAK.kas = true; } else { goz.classList.remove('on'); pedal.classList.remove('dur'); pedal.firstChild.textContent = 'KOŞ'; pedal.lastChild.textContent = 'basılı tut'; burun.classList.remove('on'); K.haptic(10); K.ses.cal('kanat', { vol: .35, pitch: 1.4 }); } bDz = ''; } }
      if (S.yalT !== yal) { yal = S.yalT; if (yal > 0) { K.ses.cal('kanat', { vol: .6, pitch: 1.5 }); K.haptic(9); bDz = ''; } }
    }
    const SUN = {
      tur(e) { const d = () => { no = e.n; rolKur(e.d); K.ipucu(null); }; const an = () => { K.duyur(rol === 'davul' ? 'DAVUL SENDE' : O ? 'EL ELE KOŞUN' : 'SEN KOŞUYORSUN', { alt: rol === 'davul' ? 'Arkandan geliyor. Dön ve yakala!' : O ? 'Çarşaf sizi bağlar, ikiniz de varın' : 'Davul çalarken koş, susunca dur', kim: rol === 'davul' ? ben : ben, sure: 1700 }); K.sayac(S.bit, S.sureT); for (const r of ['A', 'B']) K.ui.son(r, O ? '' : r === e.d ? 'davulda' : 'koşuyor'); if (rol === 'davul') K.ipucu(['Ayak sesini duyunca ', h('b', 'DÖN'), ': kıpırdarsa geri gider']), K.sonra(6, () => rol === 'davul' && K.ipucu(null)); else if (e.n === 0 && bas === 4) K.ipucu(['Bakarken burnun kaşınırsa ', h('b', 'halkayı basılı tut')]), K.sonra(6, () => rol === 'kos' && K.ipucu(null)); }; if (e.n === 0) { d(); K.tek || !K.no ? K.sonra(2, () => !olu && an()) : an(); if (Math.random() < .8) K.zarif.soyle('davBas'); } else K.ui.gecis(d).then(() => !olu && (an(), K.zarif.soyle('davDegis'))); },
      yak(e) { if (e.r !== ben) { K.ses.cal('yakala', { vol: .7 }); if (rol === 'davul') { K.duyur(e.b ? 'HAPŞIRDI!' : 'YAKALADIN!', { alt: `${geriAdim(K)} adım geri gitti`, ton: 'altin', sure: 1200 }); K.haptic([20, 30, 50]); K.ses.cal('hali', { vol: .4, when: .1 }); } const k = K.kisi[e.r]; k._p = 'sit'; k.setSpeed(1); k.play('sit', { fade: .12 }); k.setEmotion('surprised', 1.4); } K.defter.say(e.r, 'davYak'); if (!O) K.an('yakaladi', dig(e.r)); if (Math.random() < .4) K.zarif.soyle('davYak', { y: e.r, k: dig(e.r) }); },
      var(e) { if (!S.yak[e.r]) K.defter.say(e.r, 'hayalet'); if (e.r !== ben) { K.ses.cal('katbit', { vol: .45 }); K.haptic(14); const k = K.kisi[e.r]; k._p = 'cheer'; k.setSpeed(1); k.play('cheer', { fade: .15 }); k.setEmotion('love'); if (rol === 'davul') K.duyur('VARDI', { alt: `${K.isim(e.r)} · ${S.var_[e.r].toFixed(1).replace('.', ',')} sn`, kim: e.r, sure: 1200 }); } else K.duyur('VARDIN', { alt: `${S.var_[e.r].toFixed(1).replace('.', ',')} saniye`, kim: ben, sure: 1200 }); if (!O) K.an('vardi', e.r); K.zarif.soyle('davSon', { k: e.r }); },
      bit(e) { muzik(false, 0); K.sayac(null); K.ipucu(null); parmak = 0; goz.classList.remove('on'); pedal.classList.remove('on', 'dur'); alt.classList.remove('on'); burun.classList.remove('on'); K.ses.cal('dzkes', { vol: .6 }); if (O) { for (const r of ['A', 'B']) { const k = K.kisi[r]; k._p = 'son'; k.setSpeed(1); k.play(e.g ? 'cheer' : 'sad', { fade: .2 }); k.setEmotion(e.g ? 'love' : 'sad'); k.group.rotation.y = 0; } K.duyur(e.g ? 'BERABER VARDINIZ' : 'KONUKLAR ÖNDE', { ton: e.g ? 'altin' : 'kirmizi', sure: 1400 }); } else if (S.no === 0) { if (e.sn == null) K.duyur(`${Math.floor(e.x)} ADIM`, { alt: `${K.isim(e.r)} buraya kadar geldi`, kim: e.r, sure: 1500 }); } else { const k = D.kazanan(S.sonuc); if (k) for (const r of ['A', 'B']) { const c = K.kisi[r]; c._p = 'son'; c.setSpeed(1); c.reach('L', null); c.reach('R', null); c.play(r === k ? 'cheer' : 'sad', { fade: .2 }); c.setEmotion(r === k ? 'love' : 'sad'); } } },
    };
    const basT = () => { if (rol !== 'kos' || !acik) return; if (!parmak) K.haptic(6); parmak = 1; }, birT = () => { parmak = 0; };
    return {
      async hazirla() {
        const l = O ? kadro(K) : [], [d] = await Promise.all([davulSahne(K), K.ses.ek(['dz', 'dzkes', 'dum', 'tek', 'kanat', 'adim', 'yakala', 'hali', 'camtin']), O ? loadChibi(['boy', 'girl']) : null]); D3 = d; for (let i = 0; i < l.length; i++) { const c = createChibi({ ...l[i].gor(), lod: 1 }); c.golge = otel.blobShadow({ size: .75, opacity: .45 }); K.kok.add(c.group, c.golge); konuk.push(c); K.temizlik(() => c.dispose?.()); }
        if (O) { konuk[0].group.scale.setScalar(1.35); konuk[0].group.position.set(0, SAHNE_Y, SAHNE_Z); konuk[0].golge.visible = false; for (let i = 1; i < 3; i++) { konuk[i].group.scale.setScalar(.86); konuk[i].group.rotation.y = Math.PI; konuk[i].group.position.set(i === 1 ? -1.18 : 1.18, 0, 0); } }
      },
      sahne() { rolKur(O ? null : ilkDavulcu(K)); if (O) for (const k of konuk) k.group.rotation.y = Math.PI; }, basla({ devam }) {
        K.muzik('yok'); K.dinle((e, n, eski) => { S.isle(e); if (!eski) SUN[e.e]?.(e); }, H?.karar || (() => {})); K.onState('kos', q => { if (!q) return; uz.x = q.x; uz.v = q.v; uz.t = q.t; uz.c = q.c; }); const c = otel.stage.canvas; K.temizlik(K.ctx.listen(c, 'pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch {} rol === 'davul' ? tikla() : basT(); })); K.temizlik(K.ctx.listen(c, 'pointerup', birT)); K.temizlik(K.ctx.listen(c, 'pointercancel', birT)); K.temizlik(K.ctx.listen(window, 'blur', birT));
        K.zamanla(0, () => { acik = true; if (S.n && (devam || no !== S.no)) { no = S.no; rolKur(S.d); if (S.faz === 'kos') { K.sayac(S.bit, S.sureT); for (const r of ['A', 'B']) K.ui.son(r, O ? '' : r === S.d ? 'davulda' : 'koşuyor'); const x = K.shared.get(`x/${no}${o}`)?.x || 0; uz.x = uz.g = x; } } });
      },
      kare(dt, t) {
        A.kare(dt, t); if (!D3 || !acik) { if (D3) { D3.kanatAc(0, t); vuruslar(t, 0); } return; } cizT += dt; olaylar(t); if (kosu.kas) kosu.kas.basili = oto ? oto.burun(t) : burnum; kosu.adim(t, sonT == null ? 0 : clamp(t - sonT, 0, .5)); sonT = t; const kos = S.faz === 'kos', K1 = donuk(S, a, t, rol === 'davul' ? .22 : 0); gorsel = kos ? K1 : damp(gorsel, S.hal === 'bak' ? 1 : 0, 5, dt); if (kos && t >= S.T0) muzik(S.hal === 'cal', t);
        // partner: son gelen konum + hız; yumuşat
        const hd = clamp(uz.x + uz.v * clamp(t - uz.t - .02, 0, .22), 0, D.ADIM); uz.g = Math.abs(hd - uz.g) > 6 && !uz.c ? hd : damp(uz.g, hd, uz.c ? 9 : 15, dt);
        const isH = kos && S.hal === 'bak' ? .6 : 1; if (isH !== isikH) { isikH = isH; otel.isik(isH * (K.kural === 'karanlik' ? .8 : 1)); }
        if (kos) for (const r of ['A', 'B']) { if (!S.kosar(r)) continue; const k = K.kisi[r], b = r === ben, x = b ? kosu.r.x : uz.g, v = b ? kosu.r.v : uz.v; if (S.var_[r] != null || b && kosu.varis) { k.group.position.x = serit(r); k.group.position.z = damp(k.group.position.z, VARIS - .12, 6, dt); } else if (b ? kosu.cek > 0 : uz.c) { k.group.position.z = zx(x); k._p = 'sit'; } else { if (k._p === 'sit') { k._p = 'idle'; k.play('idle', { fade: .2 }); } kosAn(k, v, serit(r), zx(x), t); }
          const e = b ? adimX : adimO; if (Math.abs(x - e) >= .8) { if (x > e) K.ses.cal('adim', { vol: b ? .5 : O ? .3 : .12 + .75 * (x / D.ADIM) ** 1.4, pitch: .92 + (Math.floor(x) % 3) * .07, pan: b ? 0 : O ? .2 : 0 }); b ? adimX = x : adimO = x; } }
        if (O && kos) { for (let i = 0; i < 2; i++) { const c = konuk[i + 1], x = D.konukYer(t, S.donler, i, S.T0, V[i], a), v = (x - (c._x || 0)) / Math.max(dt, .001); c._x = x; c.golge.position.set(c.group.position.x, .006, zx(x)); if (x >= D.ADIM) { if (!kVar[i]) { kVar[i] = true; c._p = 'son'; c.setSpeed(1); c.play('cheer', { fade: .15 }); K.ses.cal('katver', { vol: .35 }); } c.group.position.z = zx(x); } else if (v < -.5) { c.group.position.z = zx(x); if (c._p !== 'sit') { c._p = 'sit'; c.setSpeed(1); c.play('sit', { fade: .12 }); } } else { if (c._p === 'sit') { c._p = 'idle'; c.play('idle', { fade: .2 }); } kosAn(c, clamp(v, 0, 4), i ? 1.18 : -1.18, zx(x), t); } } const p = K.kisi[ben].group.position, q = K.kisi[o].group.position; D3.carsaf(p.x + .1, p.z, q.x - .1, q.z); if (kosu.gergin && kosu.bas && t - yavas > 2.5) { yavas = t; K.ipucu(['Çarşaf gerildi: ', h('b', K.isim(o)), ' gelsin']); K.haptic(12); K.sonra(1.6, () => K.ipucu(null)); } }
        for (const c of konuk) c.update(dt); if (davulcum && rol === 'kos' && S.faz !== 'bitti') { davulcum.group.rotation.y = Math.PI * (1 - gorsel); davulcum.group.position.set(0, SAHNE_Y, SAHNE_Z); } vuruslar(t, dt); if (rol === 'kos') { if (davulcum && S.faz === 'kos') { if (!davulcum._r) { davulcum._r = 1; davulcum.reach('L', rv[0]); davulcum.reach('R', rv[1]); } } D3.kanatAc(gorsel, cizT); }
        kam(dt); if (rol === 'kos') { yolKoy(yH, kosu.r.x); yH.hidden = false; if (O) yolKoy(yO, uz.g); const kb = kos && kosu.kas && !kosu.kas.ok && kosu.pencere; if (kb && !burun.classList.contains('on')) { burnum = false; burun.classList.add('on'); K.ses.cal('camtin', { vol: .3, pitch: .7 }); K.haptic([10, 20, 10]); } const bs = kosu.bas ? 1 : 0; if (bs !== bask) { bask = bs; pedal.classList.toggle('bas', !!bs); } }
        else { const g = t - S.halT, hz = !kos || t < S.T0 ? 'b' : S.hal === 'cal' ? (g >= a.cal ? 'd' : 'c') : g > a.don + .4 ? 'a' : 'w', y = hz + S.hak; if (y !== bDz) { bDz = y; bD.textContent = hz === 'a' || hz === 'w' ? 'ÇALMAYA DEVAM' : 'DÖN'; bD.disabled = !(hz === 'd' || hz === 'a'); bY.disabled = !(S.hak > 0) || S.hal !== 'cal' || !kos; bY.textContent = `Yalandan ×${S.hak}`; } const n = uz.v > .3 && kos ? 1 + Math.min(4, Math.floor(uz.g / D.ADIM * 5)) : 0; if (n !== kcN) { kcN = n; for (let i = 0; i < 5; i++) kc[i].classList.toggle('on', i < n); } }
        if (oto && rol === 'davul') oto.davul(t);
      },
      dur() { muzik(false, 0); parmak = 0; }, sur() { sonHal = ''; }, oto(v) { oto = v ? oyuncu(K, S, 'orta') : null; }, sok() { olu = true; muzik(false, 0); A.sil(); }, durum: () => ({ faz: S.faz, no: S.no, rol, hal: S.hal, don: S.don, x: yuv(kosu.r.x), v: yuv(kosu.r.v), o: yuv(uz.g), yak: { ...S.yak }, var: { ...S.var_ }, sonuc: S.sonuc, g: S.g, n: S.n, pencere: !!kosu.pencere, donuk: yuv(gorsel), tut: !!kosu.kas }),
    };
    function tikla() { K.ses.cal(vurI++ % 2 ? 'tek' : 'dum', { vol: .8 }); vur[vurI % 2] = 1; K.haptic(8); }
  },
  bot(K) {
    const S = kurDurum(K), Z = oyuncu(K, S, K.zeka), M = kosuMantik(K, S, t => Z.bas(t)); let son = null;
    return { basla() { K.dinle(e => S.isle(e)); K.temizlik(K.ctx.every(40, () => { const t = K.t(), dt = son == null ? 0 : Math.min(.4, Math.max(0, t - son)); son = t; if (S.faz !== 'kos') return; if (S.kosar(K.ben)) { if (M.kas) M.kas.basili = Z.burun(t); M.adim(t, dt); } else Z.davul(t); })); } };
  },
};
void buyuk; void dokun;
