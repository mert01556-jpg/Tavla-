// Ev: planı kurar, ışığını hesaplar, içeri girince duvarı ve tavanı açar, kapıları, lambaları, eşyayı ve ev işlerini yürütür. Belge: docs/oyunlar/ada-ev.md
import { esyaGocu } from './goc.js';
import { h } from '../../../core/util.js';
import { nefes } from '../paket.js';
import { planKur, EVRE, katY, KH, DH, Y0, ARSA } from './plan.js';
import { yapiKur } from './yapi.js';
import { dunyayaEkle, isikDokusu, evU, evGereci, EW, ED, PM, NK } from './gerec.js';
import { isinci, koseIsik, evDokusu, bahceIsigi } from './isikev.js';
import { DUVAR, ZEMIN, DIS, KAPI as KRENK, bul } from './katalog.js';
import { KATMAN } from './yapi.js';
import { createEsya } from './esya.js';
import { createHavuz } from './havuz.js';
import { createKullan } from './kullan.js';
import { createInsa } from './insa.js';
import { createDoseme } from './doseme.js';
import { createUsta } from './usta.js';
const { sin, cos, exp, hypot, abs, min, max, PI, sign } = Math;
document.querySelector('link[data-ada-ev]') || document.head.append(h('link', { rel: 'stylesheet', href: 'js/games/ada/ev/stil.css', 'data-ada-ev': '' }));
let on = null; // yukle → kur arası

/** Ortak kayıttan yalnız geçerli çatı türleri okunur */ const CATILAR = ['duz', 'besik', 'tek', 'yok', 'teras'];
export default {
  id: 'ev',
  async yukle(ada) {
    const { dunya, stage, THREE, kayit, yerlesim } = ada, U = dunya.U; dunyayaEkle(dunya); const paket = await yerlesim.katalog('assets/games/ada/ev.bin'); await nefes();
    const doku = isikDokusu(); U.uEvS.value = doku.S.t; U.uEvB.value = doku.B.t; const EU = evU(U), bahce = await bahceIsigi(dunya, stage); await nefes();
    // yağmur ve toz evin içine girmez
    U.uEvK = { value: new THREE.Vector4(1, 1, 0, 0) }; stage.scene.traverse(o => { if (o.isLineSegments && o.material.vertexShader?.includes('uYag') && !o.material._ev) { o.material._ev = 1; o.material.vertexShader = 'uniform vec4 uEvK; ' + o.material.vertexShader.replace(/\}\s*$/, ' if(p.x>uEvK.x&&p.x<uEvK.z&&p.z>uEvK.y&&p.z<uEvK.w) gl_Position=vec4(2.,2.,2.,1.); }'); } });
    const E = on = { simitGeo: paket.geo('simit.k'), cekicGeo: paket.geo('cekic.k'), ada, EU, doku, bahce, mat: null, mesh: null, P: null, Y: null, kes: [], ic: null, uzak: 99, tav: 99, kapi: new Float32Array(NK), kapiH: new Float32Array(NK), isci: null }; E.mat = evGereci(dunya.M, U, EU); E.ek = () => { const o = { odalar: [], kenar: {} }; for (const { id, v } of kayit.liste('ev/u/o/')) if (v && [v.x0, v.z0, v.x1, v.z1].every(Number.isInteger) && v.x1 > v.x0 && v.z1 > v.z0 && v.x1 - v.x0 < 20 && v.z1 - v.z0 < 20) o.odalar.push({ ...v, id: 'u' + id, k: v.k ? 1 : 0, c: CATILAR.includes(v.c) ? v.c : 'duz' }); for (const { id, v } of kayit.liste('ev/u/k/')) if (typeof v === 'string' && /^[01][xz]-?\d+,-?\d+$/.test(id)) o.kenar[id] = v; o.odalar.sort((a, b) => a.id < b.id ? -1 : 1); return o; };
    /** Dışarıdayken kamera evin içine giremez, damın üstünden bakar; içerideyken kutular kalkar */ let kk = []; E.kutuAc = (v = E.kutuVar) => { kk.forEach(f => f()); kk = []; if ((E.kutuVar = v) && E.kutular) kk = E.kutular.map(k => ada.kamera.kutu({ ...k })); };
    /** Planı yapıya çevirir: ağ hemen değişir, ışık dilim dilim gelir (hepsi: yüklemede bekler) */
    E.kur = function (evre, { hepsi } = {}) { const H = E.hazir; E.hazir = null; const P = H?.P || planKur(evre, E.ek()), Y = H?.Y || yapiKur(P), geo = H?.geo || Y.O.bitir(), m = new THREE.Mesh(geo, E.mat); m.name = 'ev'; m.matrixAutoUpdate = false; m.renderOrder = 0; m.castShadow = m.receiveShadow = false; const eski = E.mesh; E.eski = { P: E.P, Y: E.Y }; E.P = P; E.Y = Y; E.mesh = m; stage.scene.add(m); if (eski) { stage.scene.remove(eski); eski.geometry.dispose(); } if (!hepsi && !H) geo.attributes.s.array.fill(150); E.boya(); E.bagla(); E.havuz?.kur(P); return E.isikla(P, Y, geo, !!H); };
    E.isikla = function* (P, Y, geo, hazir) { const isin = isinci(Y); if (!hazir) { yield* koseIsik(geo, isin); geo.attributes.s.needsUpdate = true; } yield* evDokusu(P, isin, doku); yield* bahce(P, isin, P.havuz); };
    E.boya = () => { const P = E.P, S = P.stil, B = EU.uBoy.value, c = new THREE.Color(), yaz = (g, a, b, desen, o) => { c.set(a); B[g * 2].set(c.r, c.g, c.b, typeof desen === 'number' ? 16 + desen : KATMAN[desen] ?? 5); c.set(b || a); B[g * 2 + 1].set(c.r, c.g, c.b, o || 1); }; for (const q of E.Y.GR) { if (q.t === 'd') { const s = bul(DUVAR, E.deneme?.[q.oda.id + '/d'] || kayit.al('ev/boya/' + q.oda.id + '/d') || q.oda.d || 'siva'); yaz(q.g, s.a, s.b, s.desen, s.o); } else if (q.t === 'z') { const s = bul(ZEMIN, E.deneme?.[q.oda.id + '/z'] || kayit.al('ev/boya/' + q.oda.id + '/z') || q.oda.z || 'bal'); yaz(q.g, s.a, s.b, s.desen, s.o); } else if (q.t === 'dis') { const s = bul(DIS, E.deneme?.dis || kayit.al('ev/boya/dis') || 'asama'); yaz(q.g, s.a || S.dis, null, S.lay, S.us); } else if (q.t === 'kapi') { const s = bul(KRENK, E.deneme?.kapi || kayit.al('ev/boya/kapi') || 'asama'); yaz(q.g, s.a || S.kapi, null, 'WOOD', .7); } else if (q.t === 'tas') yaz(q.g, '#b9ada0', null, 'WALL', .8); else yaz(q.g, '#9d7b59', null, 'PLANK', .6); } };
    E.bagla = () => { E.kes.forEach(f => f()); const K = E.kes = [], { Y, P } = E; for (const e of Y.ENG) K.push(ada.arazi.engel(e)); for (const z of Y.ZEM) K.push(ada.arazi.zemin(z)); for (const l of Y.LAM) K.push(ada.isik.ekle({ ...l, guc: l.guc * .66 })); for (const c of Y.CAM) K.push(ada.isik.ekle({ x: c.x + (c.ex ? 0 : c.dn * .5), z: c.z + (c.ex ? c.dn * .5 : 0), y: c.k ? Y0 + 1.6 : c.y - .9, r: 2.3 + c.w * .5, guc: c.k ? .09 : .13, renk: '#ff9f52', hale: 0 })); EU.uKapi.value.forEach((v, i) => { const k = Y.KAPI[i]; v.set(k?.x || 0, k?.z || 0, 0, 0); }); E.kapi.fill(0); E.kapiH.fill(0); let a = 99, b = 99, c = -99, d = -99; for (const o of P.odalar) { a = min(a, o.x0); b = min(b, o.z0); c = max(c, o.x1); d = max(d, o.z1); } if (P.E.harabe) U.uEvK.value.set(99, 99, -99, -99); else U.uEvK.value.set(a, b, c, d); E.kutular = P.E.harabe ? [] : P.odalar.map(o => { const cat = P.cati.find(q => q.k === o.k && q.x0 < o.x1 && q.x1 > o.x0 && q.z0 < o.z1 && q.z1 > o.z0); return { x: (o.x0 + o.x1) / 2, z: (o.z0 + o.z1) / 2, w: o.x1 - o.x0 - .3, d: o.z1 - o.z0 - .3, y0: katY(o.k) - .5, y1: katY(o.k) + KH + (cat ? cat.h * .7 : .1) }; }); E.kutuAc(); E.sinir = [a, b, c, d]; /* harabede çim maskesi boş, uzaklık yine gerçek */ };
    const g = E.kur(kayit.enCok('ev/asama', 0), { hepsi: 1 }); let t = performance.now(); while (!g.next().done) if (performance.now() - t > 10) { await nefes(); t = performance.now(); } ada.kulubeKaldir();
    // ev içinde güneş kesilir: karakterin gerçek ışığı da bunu bilir
    const g0 = dunya.gunesli.bind(dunya); dunya.gunesli = (x, z) => { const v = g0(x, z), i = (x - ARSA.x0) * PM | 0, j = (z - ARSA.z0) * PM | 0; if (x < ARSA.x0 || z < ARSA.z0 || i >= EW || j >= ED) return v; const k = E.P.kat(ada.ben.y), o = (j * EW * 2 + i + k * EW) * 4, S = doku.S.a, w = U.uSv.value; return v * (S[o] * w.x + S[o + 1] * w.y + S[o + 2] * w.z + S[o + 3] * w.w) / 255 / max(.01, w.x + w.y + w.z + w.w); };
  },

  kur(ada) {
    const E = on, { ben, es, kamera, dunya, etkilesim, kayit, ctx, ses, THREE } = ada; ada.ev = E; if (!ada.stage.scene.getObjectByName('yerlesim-k')) console.warn('ev: yerleşim yok');
    E.havuz = createHavuz(ada, E); E.havuz.kur(E.P); E.esya = createEsya(ada, E); E.kullan = createKullan(ada, E); E.insa = createInsa(ada, E); E.doseme = createDoseme(ada, E); E.usta = createUsta(ada, E); { const n = esyaGocu(kayit); if (n) ctx.after(9000, () => ada.hud.bildir(`Eski adanızdan ${n} eşya depoda`, 'depo', 4)); } E.esya.esitle();
    // ışık işini kareler arasına yay
    const surdur = () => { if (!E.isci) return; const s = performance.now(); while (performance.now() - s < 1.6) if (E.isci.next().done) { E.isci = null; return; } ada.dilim(surdur); };
    /** Evi yeniden kur (usta modu, yeni evre). Işığı arkadan gelir */ E.yenile = (evre = E.P.evre) => { const vardi = !!E.isci; E.isci = E.kur(evre); E.esya.boz(); if (!vardi) ada.dilim(surdur); E.merdivenIsi(); };
    ada.olay.on('birak', () => { E.havuz.cik?.(); E.doseme.kapat?.(); });
    const boyaD = kayit.dinle('ev/boya/*', () => E.boya()), ustaD = kayit.dinle('ev/u/*', () => { E.ustaKirli = true; });
    // merdiven: düğmeyle ya da çubukla
    let mk = []; E.merdivenIsi = () => { mk.forEach(e => e.sil()); mk = []; for (const m of E.P.merdiven) { const a = [m.x - .45, m.z + .5], b = [m.x + m.n + .5, m.z + .5], y = katY(m.k); mk.push(etkilesim.ekle({ id: 'ev-cik', x: a[0], z: a[1], y, r: 1.1, ad: 'Yukarı çık', ikon: 'tirman', oncelik: -.6, kosul: () => ben.durum === 'gez' && abs(ben.y - y) < .6, yap: () => ben.git([a, [m.x + .2, a[1]], b]) }), etkilesim.ekle({ id: 'ev-in', x: b[0], z: b[1], y: y + KH, r: 1.1, ad: 'Aşağı in', ikon: 'tirman', oncelik: -.6, kosul: () => ben.durum === 'gez' && ben.y > y + KH - .5, yap: () => ben.git([b, [m.x + m.n - .2, a[1]], a]) })); } }; E.merdivenIsi();
    const EU = E.EU, v = new THREE.Vector3(); let ks = 0, sonOda = null;
    /** Ekrandan kat düzlemine */ E.duzlem = (cx, cy, y) => { const r = ada.stage.ray(cx, cy).ray; if (r.direction.y > -.02) return null; const t = (y - r.origin.y) / r.direction.y; return v.copy(r.origin).addScaledVector(r.direction, t); };
    const git = (x, z) => { const k = E.P.kat(ben.y); if (k === 0 && abs(ben.y - Y0) < 1.2) return ada.git(x, z); return ben.git([[x, z]]); };
    // ev düğmesi: evin yanındayken; döşe, boya, usta modu, büyüt
    let evD = null; const menu = h('div.ev-menu.kal', ...[['ev', 'Döşe', () => E.doseme.ac('doseme')], ['firca', 'Boya', () => E.doseme.ac('boya')], ['plan', 'Usta', () => E.doseme.ac('usta')], ['cekic', 'Büyüt', () => E.insa.panel()]].map(([ik, ad, f]) => { const b = h('button', h('i', { html: ada.hud.simge(ik, 26) }), ad); ada.hud.bas(b, () => { menuAc(false); f(); }); return b; })); menu.addEventListener('pointerdown', e => e.stopPropagation()); ada.hud.kok.append(menu); const menuAc = v => { menu.classList.toggle('on', v); evD?.el.classList.toggle('on', v); }; ctx.listen(ada.kumanda.alan, 'pointerdown', () => menuAc(false));
    const dugme = () => { const v = E.uzak < 11 && ben.durum !== 'ozel' && !E.doseme.acik && !E.insa.film; if (v === !!evD) return; if (v) evD = ada.hud.dugme({ id: 'ev', ikon: 'ev', ad: 'Ev', sira: 1, yap: () => { if (E.P.E.harabe) return E.insa.panel(); menuAc(!menu.classList.contains('on')); } }); else { menuAc(false); evD.sil(); evD = null; } };
    const D = {
      kare(dt) {
        const P = E.P, b = E.sinir, od = E.serbest || ben; EU.uKh.value.set(od.x, od.y + 1.05, od.z); E.uzak = max(b[0] - ben.x, ben.x - b[2], b[1] - ben.z, ben.z - b[3]); const o = E.uzak < 3 ? P.icinde(ben.x, ben.z, ben.y) : null; E.ic = o && !o.veranda && !P.E.harabe && !E.dis ? o : null; const ic = E.ic, e = 1 - exp(-9 * dt); { const v = !ic && !E.serbest && !E.dis; if (v !== !!E.kutuVar) E.kutuAc(v); }
        const hed = E.serbest ? E.serbest.tav : ic ? katY(ic.k) + DH + .008 : 13.5; if (abs(hed - E.tav) > .001) { if (E.tav > 13.4 && hed < 13) E.tav = min(E.tav, katY(ic?.k || 0) + DH + 3.4); E.tav += (hed - E.tav) * (1 - exp(-(hed > E.tav ? 5 : 9) * dt)); if (abs(hed - E.tav) < .012) E.tav = hed; } EU.uTav.value = E.tav > 13.4 ? 99 : E.tav; EU.uIc.value += ((ic || E.serbest?.duvar ? 1 : 0) - EU.uIc.value) * e; if (ic) EU.uKat.value = katY(ic.k); if (E.serbest) EU.uKat.value = katY(E.serbest.k);
        ks += ((ic ? 1 : 0) - ks) * (1 - exp(-3.2 * dt)); kamera.enAz = ks > .01 ? -.2 + (ic?.k ? .66 : .62) * ks : -9; kamera.uzEn = ks > .01 ? 13 - 7.9 * ks : 99;
        // kapılar
        const L = E.Y.KAPI; for (let i = 0; i < L.length && i < NK; i++) { const k = L[i]; let h = 0; for (let q = 0; q < 2; q++) { const c = q ? es : ben; if (q && c.gizli || abs(c.y - k.y) > 1) continue; const dx = c.x - k.cx, dz = c.z - k.cz, u = k.ex ? dz : dx, w = k.ex ? dx : dz; if (abs(u) < 1.25 && abs(w) < .8) h = E.kapiH[i] || (u > 0 ? 1.75 : -1.75) * 1; } if (h && !E.kapiH[i]) ses.ton?.(180, 130, .16, 0, .05, 'triangle', 0); E.kapiH[i] = h; E.kapi[i] += (h - E.kapi[i]) * (1 - exp(-7.5 * dt)); EU.uKapi.value[i].z = E.kapi[i]; }
        if (!es.gizli && ic && es.y > katY(ic.k) + 1.6 && P.icinde(es.x, es.z, es.y)) es.g.visible = false;
        E.kullan.kare(dt); E.havuz.kare(dt); E.insa.kare(dt); E.doseme.kare(dt); E.usta.kare(dt);
        if (ic !== sonOda) { sonOda = ic; }
      },
      yavas() { dugme(); if (E.ustaKirli && !E.usta.acik) { E.ustaKirli = false; E.yenile(); } if (E.esya.kirli) E.esya.esitle(); E.esya.goster(); E.kullan.yavas(); E.insa.yavas(); E.havuz.yavas(); E.doseme.yavas(); },
      dokun(x, z, cx, cy, o) {
        if (E.doseme.dokun?.(cx, cy)) return true; if (E.uzak > 14 && (!o || o.y < Y0 + 1)) return false; if (ben.durum !== 'gez') return false; const k = E.P.kat(ben.y), y = katY(k), p = E.duzlem(cx, cy, y); if (!p) return false; const q = E.P.kapali.some(r => r.k === k && p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1) || k && E.P.teras.some(r => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1); if (!q) { if (E.ic && !k || k && o && o.y < y - 1) { if (k) return true; } if (!(o && o.y > Y0 + 1 && !k)) return false; }
        const e = etkilesim.noktada(p.x, p.z), X = p.x, Z = p.z; if (e && e.id !== 'es' && (e.y === undefined || abs(e.y - y) < 1.6)) { const [gx, gz] = e.git || [e.x, e.z], yap = () => { if (hypot(ben.x - e.x, ben.z - e.z) < e.r + .3) { ben.yaw = Math.atan2(e.x - ben.x, e.z - ben.z); if (!e.kosul || e.kosul()) e.yap(e); } }; if (k) ben.git([[gx, gz]], yap); else ada.git(gx, gz, yap, e.git ? 0 : .7); return true; } git(X, Z); return true;
      },
      partner(var_) { E.doseme.partner?.(var_); }, kapat() { E.kutuAc(false); boyaD(); ustaD(); E.kes.forEach(f => f()); E.doseme.kapat?.(); E.kullan.kapat?.(); },
      evre: () => E.P.evre, plan: () => E.P, E,
    };
    // mağazadan “Adaya yerleştir” ile gelindi
    if (ctx.params?.place) ctx.after(1400, () => { const id = String(ctx.params.place), v = kayit.al('esya/' + id, null); if (!v?.t) return; ben.koy(-11.7, 5.6, PI); E.doseme.ac('doseme'); ctx.after(700, () => { if (v.x == null) E.doseme.al(v.t, [id, v]); }); });
    void dunya; void ctx; void cos; void sin; void sign; void PI; void EVRE; on = null; /* ada kapanınca bellekte kalmasın */ return D;
  },
};
