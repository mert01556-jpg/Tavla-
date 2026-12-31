// Rüya Adamız: açılış, kare döngüsü ve modüllerin gördüğü `ada` nesnesi. Belgesi: docs/oyunlar/ada.md
import { h, Emitter, clamp } from '../../core/util.js';
import { store } from '../../core/store.js';
import { createStage, THREE } from '../../shared/gfx3d.js';
import { loadChibi } from '../../shared/chibi.js';
import { paketYukle, nefes } from './paket.js';
import { createArazi } from './arazi.js';
import { createYol } from './yol.js';
import { createDunya } from './dunya.js';
import { createGun } from './gun.js';
import { createKayit } from './kayit.js';
import { createBen, createEs, BOY } from './kisi.js';
import { createKamera } from './kamera.js';
import { createKumanda } from './kumanda.js';
import { createEtkilesim } from './etkilesim.js';
import { createHud } from './hud.js';
import { createYerlesim } from './yerlesim.js';
import { createSes } from './ses.js';
import { saatli } from './saat.js';
import { MODULLER } from './modul.js';

document.querySelector('link[data-ada]') || document.head.append(h('link', { rel: 'stylesheet', href: 'js/games/ada/stil.css', 'data-ada': '' }));

export default {
  create(ctx0) {
    const ctx = saatli(ctx0), kok = h('div.ada'); ctx.root.append(kok); const perde = h('div.ada-giris'), stage = createStage(ctx, { fov: 40, far: 340, near: .18, bloom: .55, threshold: .92, vignette: .16, saturation: 1.10, contrast: .10, exposure: 1.02 }); kok.append(perde);
    let ada = null, mod = [], olu = false, t8 = 0, t4 = 0, evre = 0, adim = 0, once = false; const p2 = {};

    async function preload() {
      const [P] = await Promise.all([paketYukle('assets/games/ada/dunya.bin'), loadChibi()]); if (olu) return; await nefes();
      const kayit = createKayit(ctx), dunya = await createDunya({ ctx, stage, P }); if (olu) return; const { veri, U } = dunya, arazi = createArazi(P), yol = createYol(arazi), gun = createGun({ ctx, stage, U, kayit }), ben = createBen(ctx, stage, arazi), es = createEs(ctx, stage, arazi), kamera = createKamera(stage, arazi), hud = createHud(ctx, kok), etkilesim = createEtkilesim({ ben }), olay = new Emitter();
      dunya.toprak = arazi.toprak; const kumanda = createKumanda(ctx, kok, { kamera, dokun, ana: () => hud.anaBas() }), yerlesim = createYerlesim({ stage, dunya, arazi, isik: dunya.isik }), ses = createSes({ ctx, arazi, gun, veri });
      /** Modüllerin gördüğü nesne */
      ada = { ctx, stage, THREE, dunya, arazi, yol, gun, kayit, ben, es, kamera, kumanda, hud, etkilesim, yerlesim, isik: dunya.isik, ses, olay, veri, yerler: veri.yerler, store, istek: 0, cek: null, git, otur, kalk, modul: id => mod.find(m => m.id === id), tikDur: false, /** kareDisi(fn): işi kareler arasına yay */ dilim };
      yapilar(); yerIsleri();
      for (const y of MODULLER) { try { const m = (await y()).default; await m.yukle?.(ada); if (olu) return; mod.push(Object.assign(m.kur(ada) || {}, { id: m.id })); } catch (e) { console.error('ada modülü', e); } await nefes(); }
      const [bx, bz] = kayit.al('son/' + ctx.role, null) || [veri.yerler.ev[0] + (ctx.role === 'A' ? -.6 : .6), veri.yerler.ev[1] + 1.6]; ben.koy(arazi.acik(bx, bz) > .3 ? bx : -11.6, arazi.acik(bx, bz) > .3 ? bz : 5.4, .4); kamera.yaw = .55; kamera.pit = .24; kamera.kare(0, ben); ben.ciz(0); es.g.position.set(0, -60, 0); const eg = es.gizli; es.g.visible = true; stage.camera.updateMatrixWorld();
      if (!kayit.al('gun', null) || !ctx.partnerHere && kayit.al('ilk', 0) === 0) { gun.atla(17.5); kayit.yaz('ilk', 1); }
      dunya.kare(0, ben, es, kamera.poz); await stage.warm(); es.g.visible = !eg; if (olu) return;
      ctx.loop(kare, { always: true }); hud.saatBas(saatPanel); hud.esBas(() => { if (ctx.partnerHere && !es.gizli) git(es.x, es.z, null, 1.1); });
      ctx.on('#here', () => { hud.bildir(`${ctx.partner.name} adada`, 'kalp'); ben.yayinla(performance.now(), true); for (const m of mod) m.partner?.(true); olay.emit('partner', true); }); ctx.on('#left', () => { hud.bildir(`${ctx.partner.name} ayrıldı`, 'kalp'); for (const m of mod) m.partner?.(false); olay.emit('partner', false); });
      const kes = store.on('change', k => { if (k === '*' || k?.startsWith?.('isl/look/')) { ben.tazele(); es.tazele(); } }); ctx.onCleanup(kes);
    }

    // ───────── yapılar: kamera kutuları, evin geçici engeli ─────────
    function yapilar() {
      const { kamera, arazi, dunya, veri } = ada, y = (x, z, w, d, b, aci = 0, alt = -1) => kamera.kutu({ x, z, w, d, aci, y0: arazi.toprak(x, z) + alt, y1: arazi.toprak(x, z) + b }); y(-35.6, 2.6, 8.8, 6.6, 6.6); y(10.7, -15.4, 4.6, 4.3, 6.4); y(49.6, -10.2, 4.2, 4.2, 11); y(46.5, -10, 3.8, 3.6, 4); y(26.6, -1.3, 5.6, 5.6, 5.4, 0, 2.7); y(11.6, -34.6, 3.8, 3.8, 8, 0, 3.9);
      kamera.bolge({ x: -.5, z: -24, r: 3.6, uz: 3.0, pit: .16 }); /* ahırın içi: atla girince kamera duvarın dışında kalmasın */ kamera.bolge({ x: -35.6, z: 1.4, r: 3.6, uz: 5.0, pit: .15 }); const [kx, kz, kw, kd] = veri.ev.kulube, k1 = arazi.engel({ x: kx, z: kz, w: kw, d: kd }), k2 = y(kx, kz, kw, kd, 4.4);
      /** Ev modülü kendi evini koyunca çağırır: başlangıç kulübesi, engeli ve kamera kutusu kalkar */ ada.kulubeKaldir = () => { dunya.kulube.visible = false; k1(); k2(); };
    }

    // ───────── yerlerin kendi işleri: oturaklar, bakış noktaları ─────────
    const oturuyor = { yer: null };
    function otur(o, ek = {}) { const { ben } = ada; oturuyor.yer = o; ben.yerles({ x: o[0], y: o[1], z: o[2], yaw: o[3], oturak: o[4], durum: 'otur', lean: 0, ...ek }); ada.olay.emit('otur', o); }
    function kalk() { const o = oturuyor.yer, { ben, arazi } = ada; oturuyor.yer = null; if (ben.durum === 'gez') return; if (o) { let e = null, ed = -1; for (let i = 0; i < 8; i++) { const a = o[3] + i * .785, x = o[0] + Math.sin(a) * .85, z = o[2] + Math.cos(a) * .85, d = Math.min(arazi.acik(x, z), .5) - i % 7 * .01; if (d > ed && Math.abs(arazi.yer(x, z) - o[1]) < .7) { ed = d; e = [x, z]; } } ben.kalk(e?.[0], e?.[1]); } else ben.kalk(); ada.olay.emit('kalk'); }
    function yerIsleri() {
      const { veri, etkilesim, ben, es, kamera, arazi, ctx: c } = ada, dolu = o => c.partnerHere && !es.gizli && es.durum !== 'gez' && Math.hypot(es.x - o[0], es.z - o[2]) < .35;
      veri.otur.forEach((o, i) => { const s = Math.sin(o[3]), k = Math.cos(o[3]); let gx = o[0] + s * .7, gz = o[2] + k * .7; if (arazi.acik(gx, gz) < .3) { gx = o[0] - s * .7; gz = o[2] - k * .7; } etkilesim.ekle({ id: 'otur' + i, x: o[0], z: o[2], y: o[1], r: 1.35, ad: 'Otur', ikon: 'otur', git: [gx, gz], kosul: () => ben.durum === 'gez' && !ben.esya && !dolu(o), yap: () => otur(o) }); });
      // seyir kulesi ve fener balkonu: merdiven + manzara
      const K = veri.kule, ky = K[2]; etkilesim.ekle({ id: 'kule', x: K[0], z: K[1] + 2.9, r: 1.5, ad: 'Kuleye çık', ikon: 'tirman', oncelik: 1, git: [K[0], K[1] + 3.2], kosul: () => ben.durum === 'gez', yap: () => tirman([[K[0], arazi.yer(K[0], K[1] + 2.75), K[1] + 2.45], [K[0], ky + .1, K[1] + 1.75], [K[0], ky, K[1] + .5]], Math.PI, () => manzara([K[0] + 0, ky, K[1] + .1], Math.PI)) });
    }
    /** yol: [[x,y,z]…] boyunca tırman, sonra fn */
    function tirman(L, yaw, fn, hiz = 1.5) { const { ben } = ada; ben.yerles({ x: L[0][0], y: L[0][1], z: L[0][2], yaw, durum: 'tirman', poz: 'adaTirman', speed: hiz / BOY }); ada.tir = { L, i: 1, hiz, fn }; } 
    function manzara(o, yaw) { const { ben, kamera } = ada; ben.yerles({ x: o[0], y: o[1], z: o[2], yaw, durum: 'ozel', poz: 'idle' }); ada.inis = () => { const { veri, arazi } = ada, K = veri.kule; tirman([[K[0], K[2], K[1] + .5], [K[0], K[2] + .05, K[1] + 1.75], [K[0], arazi.yer(K[0], K[1] + 2.75), K[1] + 2.45]], Math.PI, () => { ben.kalk(K[0], K[1] + 3.1); }); }; kamera.uz = Math.max(kamera.uz, 6.5); hudAna(); }

    // ───────── dokunuş ve yürüme ─────────
    function git(x, z, fn, dur = 0) { const { ben, yol } = ada; if (ben.durum !== 'gez') { kalk(); } const L = ben.y - ada.arazi.yer(ben.x, ben.z) > 1 ? ada.arazi.gorur(ben.x, ben.z, x, z, .32, ben.y) ? [[x, z]] : null : yol.bul(ben.x, ben.z, x, z); if (!L) { fn?.(false); return false; } if (dur) { const n = L.length, a = n > 1 ? L[n - 2] : [ben.x, ben.z], b = L[n - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > dur) L[n - 1] = [b[0] - (b[0] - a[0]) / d * dur, b[1] - (b[1] - a[1]) / d * dur]; else if (n > 1) L.pop(); else L.length = 0; } ben.git(L, fn); return true; }
    const nokt = new THREE.Vector3(), yon = new THREE.Vector3();
    /** Ekran noktası → yer (yürüme yüzeyi boyunca ışın) */
    function yerBul(cx, cy) { const r = stage.ray(cx, cy).ray; nokt.copy(r.origin); yon.copy(r.direction); let o = null; for (let t = 0; t < 70;) { const y = nokt.y - ada.arazi.yer(nokt.x, nokt.z, nokt.y); if (y < .04) { o = nokt; break; } const s = Math.max(.1, Math.min(1.6, y * .5)); t += s; nokt.addScaledVector(yon, s); } return o; }
    function dokun(cx, cy) {
      if (!ada || ada.tikDur) return; const o = yerBul(cx, cy); for (const m of mod) if (m.dokun?.(o?.x ?? 1e3, o?.z ?? 1e3, cx, cy, o)) return; if (!o) return; const { etkilesim, ben, arazi } = ada; if (ben.durum !== 'gez') return; const e = etkilesim.noktada(o.x, o.z);
      if (e && e.id !== 'es') { const [x, z] = e.git || [e.x, e.z]; hedefKoy(e.x, e.z); git(x, z, iyi => { if (iyi || Math.hypot(ben.x - e.x, ben.z - e.z) < e.r) { const a = Math.atan2(e.x - ben.x, e.z - ben.z); if (Math.hypot(ben.x - e.x, ben.z - e.z) > .15) ben.yaw = a; if (!e.kosul || e.kosul()) e.yap(e); } }, e.git ? 0 : .7); return; }
      if (arazi.toprak(o.x, o.z) < -.2 && arazi.acik(o.x, o.z) < -2) return; hedefKoy(o.x, o.z); git(o.x, o.z);
    }
    let halka = null, ht = 0; function hedefKoy(x, z) { halka.position.set(x, ada.arazi.yer(x, z, ada.ben.y) + .05, z); ht = 1; halka.visible = true; }
    { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2ac').multiplyScalar(1.25), transparent: true, depthWrite: false }); halka = new THREE.Mesh(new THREE.RingGeometry(.26, .34, 28).rotateX(-Math.PI / 2), m); halka.visible = false; halka.renderOrder = 7; stage.scene.add(halka); }

    function hudAna() { const { ben, hud, etkilesim } = ada; if (ada.anaOzel) return hud.ana(...ada.anaOzel); if (ben.durum !== 'gez') { if (ben.birlik || ben.durum === 'tirman' || ben.durum === 'poz') return hud.ana(null, '', null); return ada.inis ? hud.ana('tirman', 'İn', () => { const f = ada.inis; ada.inis = null; f(); }) : hud.ana('kalk', 'Kalk', kalk); } const e = etkilesim.bak(); if (e) hud.ana(etkilesim.ikon(e), etkilesim.ad(e), () => { ben.dur(); if (Math.hypot(e.x - ben.x, e.z - ben.z) > .2) ben.yaw = Math.atan2(e.x - ben.x, e.z - ben.z); e.yap(e); hudAna(); }); else hud.ana(null, '', null); }
    function saatPanel() { const { hud, gun } = ada, L = [['sabah', 'Sabah', 'gunes', 7.6], ['gunduz', 'Öğle', 'gunes', 12], ['aksam', 'Gün batımı', 'gunes', 17.8], ['gece', 'Gece', 'ay', 22]]; const p = hud.panel({ baslik: 'Günün hangi vakti?', ikon: 'gunes', icerik: [h('div.ada-saatler', ...L.map(([e, ad, ik, s]) => { const b = h('button' + (gun.evre === e ? '.on' : ''), h('i', { html: hud.simge(ik, 22) }), ad); hud.bas(b, () => { p.kapat(); vakit(s); }); return b; })), h('p.ada-not', 'Ada kendi hızıyla akşam olur. İsterseniz vakti birlikte seçin, ikinizde de aynı görünür.')] }); }
    /** Vakti yumuşak örtüyle değiştir */ function vakit(s) { perde.style.transition = 'opacity .35s'; perde.classList.remove('bye'); setTimeout(() => { if (olu) return; ada.gun.atla(s); setTimeout(() => { perde.style.transition = ''; perde.classList.add('bye'); }, 120); }, 380); }
    const isler = []; function dilim(fn) { isler.push(fn); }

    /** Bir modülün hatası ötekileri ve çizimi durdurmasın; aynı hata bir kez yazılır */ const hata = (m, e) => { if (m._h !== e?.message) { m._h = e?.message; console.error('ada', m.id, e); } };

    // ───────── kare ─────────
    function kare(dt, gt) {
      const { ben, es, kamera, kumanda, dunya, gun, hud, arazi, ses } = ada, s = performance.now(); if (!once) { once = true; requestAnimationFrame(() => perde.classList.add('bye')); }
      const y = kumanda.yon(); let ix = y.x, iz = y.z; const ist = Math.hypot(ix, iz); ada.istek = ist; if (ist > .3 && ben.durum !== 'gez' && !ada.tir && !ada.inis && !ben.birlik && !ada.kilit) kalk(); if (ada.cek && ist < .3 && !ben.yolda) { ix = ada.cek[0]; iz = ada.cek[1]; } if (ada.kilit) ix = iz = 0;
      ben.yuru(ix, iz, dt); const tr = ada.tir; if (tr) { const h0 = tr.L[tr.i], dx = h0[0] - ben.x, dy = h0[1] - ben.y, dz = h0[2] - ben.z, d = Math.hypot(dx, dy, dz), a = tr.hiz * dt; ben.hiz = tr.hiz; if (d <= a) { ben.x = h0[0]; ben.y = h0[1]; ben.z = h0[2]; if (++tr.i >= tr.L.length) { ada.tir = null; ben.hiz = 0; tr.fn?.(); hudAna(); } } else { ben.x += dx / d * a; ben.y += dy / d * a; ben.z += dz / d * a; } }
      if (!ben.birlik) ben.ciz(dt); else ben.c.update(dt); es.kare(dt); ben.yayinla(s);
      for (let i = 0; i < mod.length; i++) try { mod[i].kare?.(dt, gt); } catch (e) { hata(mod[i], e); }
      kamera.kare(dt, ben); p2.v = (p2.v ?? 1) + (dunya.gunesli(ben.x, ben.z) - (p2.v ?? 1)) * (1 - Math.exp(-8 * dt)); gun.kare(dt, ben.g.position, p2.v); const l = gun.lamba; if ((t8 += dt) > .125) { t8 = 0; hudAna(); let e = null, ed = 7; if (gun.gece > .05) for (const q of dunya.isik.L) { const d = Math.hypot(q.x - ben.x, q.z - ben.z); if (d < ed && Math.abs(q.y - ben.y) < 5) { ed = d; e = q; } } ada._l = e; }
      /* partnerin kafası kameranın dibine girip görüşü kapatmasın */ if (es.g.visible || p2.k && !es.gizli) { const c = stage.camera.position, e = p2.k, a = Math.hypot(c.x - es.x, c.y - es.y - 1.05, c.z - es.z); p2.k = a < (p2.k ? 1.75 : 1.6) && a + .6 < Math.hypot(c.x - ben.x, c.y - ben.y - 1.05, c.z - ben.z); if (p2.k) es.g.visible = false; else if (e) es.g.visible = true; }
      { const e = ada._l; if (e) { l.position.set(e.x, e.y - .2, e.z); } l.intensity += ((e ? 9 * gun.gece * (e.guc ?? 1) : 0) - l.intensity) * (1 - Math.exp(-5 * dt)); }
      if (ht > 0) { ht -= dt * 1.7; const k = clamp(ht); halka.scale.setScalar(1.5 - k * .5); halka.material.opacity = k * .9; halka.visible = ht > 0; }
      // adım sesi: yürüyüş evresinin yarım turlarında
      evre += dt * (ben.hiz > .3 && ben.durum === 'gez' ? ben.hiz / BOY * (ben.hiz > 2.8 ? .70 : 1.55) * 2 : 0); if (evre - adim > 1) { adim = evre | 0; evre = adim; const q = ben.y - arazi.toprak(ben.x, ben.z); ses.ayak(q > .06 ? 'tahta' : arazi.toprak(ben.x, ben.z) < 1.1 ? 'kum' : ben.x > 22 && ben.z > -13 && ben.z < 0 ? 'tas' : 'cim', clamp(ben.hiz / 4, .35, 1)); }
      ses.kare(dt, ben); dunya.kare(dt, ben, es, kamera.poz);
      if ((t4 += dt) > .25) { t4 = 0; const e = gun.evre; hud.saat(e, gun.yagmur); for (let i = 0; i < mod.length; i++) try { mod[i].yavas?.(); } catch (e) { hata(mod[i], e); } if (ctx.partnerHere && !es.gizli) { const dx = es.x - ben.x, dz = es.z - ben.z; hud.es(ctx.partner.name, Math.hypot(dx, dz), -(Math.atan2(dx, dz) - kamera.yaw + Math.PI)); } else hud.es(null); if (ben.durum === 'gez' && ben.hiz < .05 && (p2.x !== ben.x || p2.z !== ben.z) && (p2.n = (p2.n || 0) + 1) > 16) { p2.n = 0; p2.x = ben.x; p2.z = ben.z; ada.kayit.yaz('son/' + ctx.role, [+ben.x.toFixed(1), +ben.z.toFixed(1)]); } }
      if (isler.length) { const s1 = performance.now(); while (isler.length && performance.now() - s1 < 2) { try { isler.shift()(); } catch (e) { console.error(e); } } }
      stage.render(dt);
    }

    return {
      preload,
      destroy() { olu = true; for (const m of mod) try { m.kapat?.(); } catch (e) { console.error(e); } mod = []; stage.dispose(); ada = null; },
      /** Testler ve ölçüm: autoplay(true) → adayı dolaşır */
      get test() { return ada && { ada, autoplay(on, ...a) { return gezdir(ada, on, ...a); } }; },
    };
  },
};

/** Ölçüm turu: yerleri sırayla koşar (tools/ada-olc.mjs, olc.mjs) */
const TUR = ['kavsak', 'kopru', 'teras', 'fener', 'cardak', 'kumsal', 'iskeleucu', 'ates', 'tarla', 'kuyu', 'agil', 'ahir', 'gunbatimi', 'orman', 'ustkopru', 'kule', 'selale', 'magara', 'degirmen', 'ev'];
function gezdir(ada, on) { ada._tur = on ? { i: 0 } : null; const ad = () => { if (!ada._tur) return; const [x, z] = ada.yerler[TUR[ada._tur.i++ % TUR.length]]; setTimeout(() => ada._tur && ada.git(x, z, ad), 60); }; if (on) ad(); else ada.ben.dur(); }
