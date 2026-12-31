// Çiftlik modülü: tarla, hayvanlar, dostlar, at, değirmen, mutfak, siparişler, para. Dışarı açılanlar docs/oyunlar/ada.md → “Çiftlik”.
import { h } from '../../../core/util.js';
import * as V from './veri.js';
import { createCanli } from './canli.js';
import { createEfekt } from './efekt.js';
import { createKiler } from './kiler.js';
import { tarlaYukle, createTarla } from './tarla.js';
import { createHayvan, KUMES } from './hayvan.js';
import { createDost, KULUBE } from './dost.js';
import { createBinek } from './binek.js';
import { createSahne } from './sahne.js';
import { createMutfak } from './mutfak.js';
import { createPanel } from './panel.js';
import { createUcur, createSesler, sure, kisaSure } from './gorsel.js';
document.querySelector('link[data-ciftlik]') || document.head.append(h('link', { rel: 'stylesheet', href: 'js/games/ada/ciftlik/stil.css', 'data-ciftlik': '' }));
let yuk = null;
export default {
  id: 'ciftlik',
  async yukle(ada) {
    const img = new Image(); img.src = 'assets/games/ada/ciftlik-simge.webp'; img.decode?.().catch(() => {}); const [canli, tarla] = await Promise.all([createCanli(ada), tarlaYukle(ada), ada.yerlesim.katalog('assets/games/ada/ciftlik.bin')]); yuk = { canli, tarla, img };
  },
  kur(ada) {
    const { ctx, hud, kayit: K, ben, es, yerlesim, etkilesim, gun, arazi } = ada, O = { ...yuk, hud, sure, kisaSure, t0: ctx.now() }; yuk = null;
    O.efekt = createEfekt(ada); O.ses = createSesler(ada); O.ucur = createUcur(ada, () => O.panel.cip); O.kiler = createKiler(ada, { bildir: hud.bildir, ucur: (...a) => O.ucur(...a), ses: O.ses }); O.bos = () => !ada.anaOzel && !ada.kilit; O.sahne = () => sahne; O.binek = () => binek;
    /** Elde taşınan çiftlik eşyası (partner de görür) */ O.tasi = t => { ben.esya = t ? 'cf_' + t : null; };
    const tasinan = [ben, es].map(k => ({ k, ad: null, o: null })), tasiKare = q => { const e = q.k.esya, ad = e?.startsWith?.('cf_') ? e : null; if (ad !== q.ad) { if (q.o) yerlesim.sil(q.o); q.o = ad && yerlesim.turler.has(ad) ? yerlesim.ekle({ tur: ad, x: 0, z: 0, y: -40, k: .72, engel: false }) : null; q.ad = ad; } if (q.o) { const s = Math.sin(q.k.yaw), c = Math.cos(q.k.yaw); yerlesim.tasi(q.o, q.k.x + s * .34, q.k.z + c * .34, q.k.yaw, q.k.gizli ? -40 : q.k.y + .60 + Math.abs(Math.sin(ctx.now() / 130)) * .02 * Math.min(1, q.k.hiz)); } };
    O.tarlaAc = b => { const p = V.TARLA_AC[b]; O.onay(`Bu tarlayı ${p} paraya açalım mı?`, 'Aç', () => { if (O.kiler.harcaTek('tarla' + b, p)) { tarla.ac(b); O.ses.zafer(); O.kiler.xpEkle(10); hud.bildir('Yeni tarla sizin!', 'filiz'); } }); };
    O.onay = (yazi, ad, f) => { const b = h('button.cf-b.iyi', ad), p = hud.panel({ baslik: 'Tarla', ikon: 'filiz', icerik: [h('p', { style: { margin: '4px 2px 14px' } }, yazi), b] }); hud.bas(b, () => { p.kapat(); f(); }); };
    O.arkaTasi = (x, z) => { if (O._at) O._at.tasi(x, z); }; O.binildi = (hv, yol) => { if (yol > 40) O.sevildi(hv); }; O.topAt = d => O.dost.at(d); O.tanis = d => { sahne.kapat(); O.panel.tanis(d); };
    const tarla = O.tarlaM = createTarla(ada, { ...O, tarla: O.tarla, tasi: O.tasi, tarlaAc: O.tarlaAc }), hayvan = O.hayvan = createHayvan(ada, O), dost = O.dost = createDost(ada, O), sahne = createSahne(ada, O), binek = createBinek(ada, O), mutfak = O.mutfak = createMutfak(ada, O), panel = O.panel = createPanel(ada, O);
    { const e = etkilesim.al('arka'); O._at = { tasi(x, z) { etkilesim.sil('arka'); e.x = x; e.z = z; etkilesim.ekle(e); } }; }
    // ───────── çiftliğin eşyaları ─────────
    const E = (tur, x, z, r = 0, o = {}) => yerlesim.ekle({ tur: 'cf_' + tur, x, z, r, ...o }); E('kumes', ...KUMES); E('tezgah', -7.1, 10.1); E('pano', -4.9, 9.9); /* tentenin arkasında durunca kamera üstünden bakar */ ada.kamera.kutu({ x: -7.1, z: 10.1, w: 2.5, d: 1.5, y0: ada.arazi.toprak(-7.1, 10.1) - 1, y1: ada.arazi.toprak(-7.1, 10.1) + 2.35 }); E('kulube_kopek', KULUBE[0], KULUBE[1], .25); E('minder', -10.7, 10.6, 0); E('mama', -11.6, 10.9); E('mamak', -10.2, 11.1); E('gugum', -31.4, 8.2, .4); E('gugum', -31.0, 8.6, 2); E('cuval', 8.4, -12.6, .3); E('cuval', 8.0, -12.1, 1.1); E('cuval', 8.5, -12.0, 2, { renk: '#e8d6c0' });
    etkilesim.ekle({ id: 'pano', x: -4.9, z: 10.2, r: 1.8, ad: 'Siparişler', ikon: 'mektup', oncelik: 1, git: [-4.9, 11.1], kosul: () => ben.durum === 'gez' && O.bos(), yap: () => panel.ac('bugun') }); etkilesim.ekle({ id: 'tezgah', x: -7.1, z: 10.4, r: 1.7, ad: 'Sat', ikon: 'sepet', oncelik: 1, git: [-7.1, 11.4], kosul: () => ben.durum === 'gez' && O.bos(), yap: () => panel.ac('kiler') }); etkilesim.ekle({ id: 'ahir', x: -35.6, z: 7.2, r: 2.2, ad: 'Hayvanlar', ikon: 'at', oncelik: -1, kosul: () => ben.durum === 'gez' && O.bos(), yap: () => panel.ac('hayvan') });
    // ───────── elma: ağacı silkele ─────────
    const [mx, mz] = ada.yerler.meyvelik, EL = Array.from({ length: 7 }, () => { const o = yerlesim.ekle({ tur: 'cf_yumurta', x: 0, z: 0, y: -40, k: 1.05, renk: '#e2382c', engel: false }); return o && { o, x: 0, y: 0, z: 0, vy: 0, t: -1 }; }).filter(Boolean), EA = 6 * V.SAAT; let elmaT = K.al('ciftlik/elma', 0); K.dinle('ciftlik/elma', () => { elmaT = K.al('ciftlik/elma', 0); });
    etkilesim.ekle({ id: 'elma', x: mx, z: mz, r: 3.4, ad: 'Ağacı silkele', ikon: 'elma', oncelik: 0, kosul: () => ben.durum === 'gez' && O.bos() && O.kiler.lv > 1 && ctx.now() - elmaT > EA, yap: () => { K.yaz('ciftlik/elma', Math.round(ctx.now())); O.kiler.ekle('elma', 9); O.kiler.xpEkle(3); O.kiler.is('topla', 9); ben.hareket('adaFirlat'); O.ses.topla(2); EL.forEach((e, i) => { const a = i * .9 + ben.yaw; e.x = ben.x + Math.sin(a) * (.8 + i % 3 * .4); e.z = ben.z + Math.cos(a) * (.8 + i % 3 * .4); e.y = ben.y + 2.2 + (i % 2) * .4; e.vy = -.2 * i; e.t = 0; O.efekt.yaprak(e.x, e.y, e.z, 2); }); ctx.after(1500, () => { O.ucur('elma', 9, ben.x, ben.z); O.ses.iyi(); }); } });
    const elmaKare = dt => { for (const e of EL) if (e.t >= 0) { e.t += dt; const y = arazi.yer(e.x, e.z) + .03; e.vy -= 9 * dt; e.y += e.vy * dt; if (e.y < y) { if (e.vy < -1) O.ses.dusur(); e.y = y; e.vy *= -.35; if (Math.abs(e.vy) < .4) e.vy = 0; } if (e.t > 1.6) { e.t = -1; e.y = -40; O.efekt.parla(e.x, y + .1, e.z, 2); } yerlesim.tasi(e.o, e.x, e.z, e.t * 4, e.y); } };
    // ───────── iletiler ─────────
    ctx.on('cf', m => { if (!m || typeof m !== 'object') return; const hv = m.id && (hayvan.bul(m.id) || dost.bul(m.id)); if (m.e === 'tut' && hv) { if (hv.dost) { hv.o.dur(m.d); } else hv.tut = { x: +m.x, z: +m.z, a: +m.a, d: m.d, s: ctx.now() + 60e3 }; } else if (m.e === 'birak' && hv) hv.tut = null; else if (m.e === 'hal' && hv) { hv.o.dur(m.d); if (hv.tut) hv.tut.d = m.d; } else if (m.e === 'at' || m.e === 'arka') binek.ileti(m); else mutfak.ileti(m); });
    O.efekt.isit(); O.kiler.basla(); mutfak.basla(); let yag = 0, ilk = 0, on = 0; const onar = () => K.onar('ciftlik/', id => id.startsWith('sip/') ? V.SIP_ARA : 0);
    /** Dönüşte tek cümle: seni ne bekliyor */ const karsila = () => { const a = tarla.olgun(), b = hayvan.hazir(), c = O.kiler.hazir() + mutfak.hazir(), dk = dost.L.find(d => d.v); if (!dk && !K.al('ciftlik/dost/kopek', null)) return hud.bildir('Evin önünde biri seni bekliyor', 'pati', 4); const L = []; if (a) L.push(`${a} ürün olgun`); if (b) L.push('ağılda iş var'); if (c && L.length < 2) L.push('siparişler hazır'); if (L.length) { const s = L.slice(0, 2).join(', '); hud.bildir(s[0].toLocaleUpperCase('tr') + s.slice(1), 'filiz', 3.6); } };
    ada.olay.on('birak', () => { tarla.cik(); sahne.kapat(); if (binek.biniyor) binek.in(); });
    ctx.after(2600, () => { ilk = 1; if (!ada._tur) karsila(); });
    const api = {
      para: O.kiler.para, kazan: O.kiler.kazan, harca: O.kiler.harca, kazanTek: O.kiler.kazanTek, harcaTek: O.kiler.harcaTek, mutfak: mutfak.mutfak, hayvanlar: () => hayvan.L, ekle: O.kiler.ekle, var: O.kiler.var, seviye: () => O.kiler.lv, xp: O.kiler.xpEkle, dostlar: () => dost.L, efekt: O.efekt, simge: O.simge, defter: panel.ac, test: { O, tarla, hayvan, dost, sahne, binek, mutfak, panel, V },
      kare(dt) { if (binek.biniyor || es.durum === 'poz') binek.kare(dt); hayvan.kare(dt); dost.kare(dt); sahne.kare(dt); mutfak.kare(dt); O.canli.kare(dt); tarla.kare(dt); for (let i = 0; i < 2; i++) tasiKare(tasinan[i]); elmaKare(dt); O.efekt.kare(dt); },
      yavas() { if (on++ % 40 === 0) onar(); panel.yavas(); hayvan.yavas(); dost.yavas(); binek.yavas(); mutfak.yavas(); tarla.yavas(); if (gun.yagmur > .4 && !yag) { yag = 1; if (ctx.now() - K.al('ciftlik/yagmur', 0) > 20 * V.DK) { K.yaz('ciftlik/yagmur', Math.round(ctx.now())); if (ilk) hud.bildir('Yağmur tarlayı suladı', 'yagmur'); } } else if (gun.yagmur < .1) yag = 0; },
      partner(v) { binek.partner(v); if (!v) for (const q of hayvan.L) q.tut = null; else if (O.kiler) mutfak.ciz(); }, kapat() { for (const m of [tarla, hayvan, dost, O.kiler, panel, O.efekt, O.canli]) try { m.kapat?.(); } catch (e) { console.error(e); } },
    }; return api;
  },
};
