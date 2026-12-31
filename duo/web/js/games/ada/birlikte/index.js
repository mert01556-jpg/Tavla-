// Birlikte yapılanlar: el salla, sarıl, dans, çak, el ele yürü. Aynı zamanda modül sözleşmesinin örneğidir.
import { h } from '../../../core/util.js';
import { pair } from '../../../shared/chibi.js';
import { THREE } from '../../../shared/gfx3d.js';
import { KOS, YURU } from '../kisi.js';
const JEST = [['selam', 'Selam', 'selam'], ['saril', 'Sarıl', 'saril'], ['ele', 'El ele', 'kalp'], ['dans', 'Dans', 'dans']];
export default {
  id: 'birlikte',
  kur(ada) {
    const { ctx, hud, ben, es, etkilesim, arazi } = ada, menu = h('div.ada-jest'), v = new THREE.Vector3(); let yk = 0, uz0 = 0, acik = false, davet = null, bitis = 0, cift = null, birak = null, elele = null;
    const ac = x => { acik = x; menu.classList.toggle('on', x); dg.el.classList.toggle('on', x); }, dg = hud.dugme({ id: 'jest', ikon: 'kalp', ad: 'Birlikte', yap: () => ac(!acik), sira: 9 });
    for (const [id, ad, ik] of JEST) { const b = h('button', { html: hud.simge(ik, 24) }); b.append(ad); hud.bas(b, () => { ac(false); iste(id); }); menu.append(b); } hud.kok.append(menu);
    ctx.phrases?.(['Yanıma gel', 'Ateşin başındayım', 'Balık tutalım mı?', 'Eve gel, çay koydum', 'Tavla atalım mı?', 'Gün batımına yetiş', 'Burası çok güzel', 'Bak ne buldum!']);
    const uz = () => ctx.partnerHere ? Math.hypot(ben.x - es.x, ben.z - es.z) : 99, adi = () => ctx.partner?.name || 'Partnerin';
    function iste(t) { if (cift) { ctx.send('jest', { bitti: 1 }); bitir(); } if (ben.durum !== 'gez') ben.kalk(); if (t === 'selam') { ben.hareket('wave', { fade: .15 }); poz('wave', 1.7); return ctx.send('jest', { t }); } if (t === 'dans' && uz() > 3) return poz('dance', 6); if (uz() > 3) return hud.bildir(ctx.partnerHere ? `Biraz yaklaş, ${adi()} uzakta` : `${adi()} gelince olur`, 'kalp'); ctx.send('jest', { t, davet: 1 }); hud.bildir(`${ctx.ek ? ctx.ek('e') : adi()} soruldu`, 'kalp', 1.8); }
    /** İstenen hızın çubuk karşılığı (kisi.js yuru'nun tersi): üye, liderin yanından geri kalmasın */ const cek = [0, 0], cubuk = v => v < YURU ? v / YURU * .55 : Math.min(1, .55 + .45 * (v - YURU) / (KOS - YURU));
    let pz = 0; const poz = (ad, sn) => { ben.yerles({ durum: 'poz', poz: ad }); pz = sn; };
    /** İkili poz: konumu kabul eden belirler, iki telefonda aynı yerde kurulur */
    const kur2 = o => { bitir(); tut(null); const A = ctx.role === 'A' ? ben : es, B = ctx.role === 'A' ? es : ben; cift = o; bitis = o.t === 'saril' ? 5 : 9; uz0 = ada.kamera.uz; ada.kamera.uz = Math.min(uz0, 4); ada.kamera.don(o.a); ben.birlik = es.birlik = true; ben.durum = es.durum = 'poz'; v.set(o.x, o.y, o.z); if (o.t === 'saril') birak = pair(A.c, B.c, 'hug', { pos: v, yaw: o.a, gap: .40 }); else { const sx = Math.sin(o.a) * .55, cx = Math.cos(o.a) * .55; A.c.group.position.set(o.x - cx, o.y, o.z + sx); B.c.group.position.set(o.x + cx, o.y, o.z - sx); A.c.group.rotation.y = o.a + 1.2; B.c.group.rotation.y = o.a - 1.2; A.c.play('dance'); B.c.play('dance'); } for (const K of [A, B]) { K.x = K.g.position.x; K.y = o.y; K.z = K.g.position.z; K.yaw = K.g.rotation.y; K.hiz = 0; } ben.poz = o.t === 'saril' ? 'hug' : 'dance'; ada.kivilcim?.(o.x, o.y + 1.5, o.z); };
    const bitir = () => { if (!cift) return; cift = null; if (uz0) ada.kamera.uz = uz0; uz0 = 0; birak?.(); birak = null; ben.birlik = es.birlik = false; ben.durum = 'poz'; ben.kalk(); es.durum = 'gez'; es.c.play('adaGez', { speed: 0 }); };
    /** Oturan, tırmanan, ata ya da kayığa binen elini bırakır */ const basi = k => k.durum === 'otur' || k.durum === 'tirman' || k.durum === 'ozel';
    /** yan: üye, liderin solunda (+1, yerel +x) mı sağında (−1) mı */ let yan = 1; const tut = (on, y = 1) => { if (!!elele === !!on) return; elele = on; yan = y; ben.agir = 1; yk = 0; const f = () => { const p = ben.g.position, q = es.g.position; v.set((p.x + q.x) / 2, (p.y + q.y) / 2 + .68, (p.z + q.z) / 2); return v; }; if (on) { const l = on === 'lider' === yan > 0; ben.c.reach(l ? 'L' : 'R', f); es.c.reach(l ? 'R' : 'L', f); } else for (const K of [ben, es]) { K.c.reach('L', null); K.c.reach('R', null); } };
    ctx.on('jest', m => { if (m.t === 'selam') { hud.bildir(`${adi()} el salladı`, 'selam', 1.8); return; } if (m.davet) { davet = { t: m.t, s: 14 }; ctx.haptic?.('light'); hud.bildir(`${adi()} ${{ saril: 'sarılmak istiyor', dans: 'dansa kaldırıyor', ele: 'elini uzattı' }[m.t] || 'seni çağırıyor'}`, m.t === 'saril' ? 'saril' : m.t === 'dans' ? 'dans' : 'kalp', 3); return; } if (m.tamam) { if (m.t === 'ele') { tut(m.on ? 'lider' : null, m.yan); return; } kur2(m); } if (m.bitti) bitir(); });
    const kabul = () => { const t = davet.t; davet = null; if (t === 'ele') { const y = (ben.x - es.x) * Math.cos(es.yaw) - (ben.z - es.z) * Math.sin(es.yaw) < 0 ? -1 : 1; tut('uye', y); ctx.send('jest', { t, tamam: 1, on: 1, yan: y }); return; } const o = { t, tamam: 1, x: (ben.x + es.x) / 2, y: arazi.yer((ben.x + es.x) / 2, (ben.z + es.z) / 2), z: (ben.z + es.z) / 2, a: ada.kamera.yaw }; ctx.send('jest', o); kur2(o); };
    const AD = { saril: 'Sarıl', dans: 'Dans et', ele: 'Elini tut' }, e = etkilesim.ekle({ id: 'es', x: 0, z: 0, r: 3.4, oncelik: 6, isaret: false, kosul: () => !!davet && uz() < 3.4, ad: () => AD[davet?.t] || '', ikon: () => davet?.t === 'dans' ? 'dans' : davet?.t === 'saril' ? 'saril' : 'kalp', yap: kabul });
    return {
      /** dokunulan yer partnerse menüyü aç */ dokun(x, z) { if (ctx.partnerHere && Math.hypot(es.x - x, es.z - z) < .9) { ac(true); return true; } if (acik) ac(false); return false; },
      kare(dt) {
        if (davet && (davet.s -= dt) < 0) davet = null; if (pz > 0 && (pz -= dt) <= 0) { ben.kalk(); } const ist = ada.istek; if (pz > 0 && pz < 5.6 && ist > .3) { pz = 0; ben.kalk(); }
        if (cift) { bitis -= dt; if (bitis < 0 || ist > .4 && bitis < (cift.t === 'saril' ? 4 : 8)) { ctx.send('jest', { bitti: 1 }); bitir(); } }
        if (elele === 'lider') { // önden giden yavaşlar, geride kalanı bekler; ağ gecikmesi elleri ayırmasın diye partner çizimde yana oturur
          const d = uz(), e = 1 - Math.exp(-5 * dt), p = es.g.position; ben.agir += ((d < 1.3 ? .62 : Math.max(.12, .62 * (2.3 - d))) - ben.agir) * e; yk += ((d < 1.7 ? 1 : 0) - yk) * e; const c = Math.cos(ben.yaw) * .62 * yan, s = -Math.sin(ben.yaw) * .62 * yan, x = p.x + (ben.x + c - p.x) * yk, z = p.z + (ben.z + s - p.z) * yk; p.set(x, p.y + (arazi.yer(x, z, ben.y) - p.y) * yk, z); const w = Math.atan2(Math.sin(ben.yaw - es.g.rotation.y), Math.cos(ben.yaw - es.g.rotation.y)); es.g.rotation.y += w * yk; }
        if (elele) { if (!ctx.partnerHere || uz() > 3.2 || basi(ben) || basi(es)) { tut(null); } else if (elele === 'uye') { if (ist > .5 || ben.yolda) { ctx.send('jest', { t: 'ele', tamam: 1, on: 0 }); tut(null); } else { const tx = es.x + Math.cos(es.yaw) * .62 * yan, tz = es.z - Math.sin(es.yaw) * .62 * yan, dx = tx - ben.x, dz = tz - ben.z, d = Math.hypot(dx, dz); const m = cubuk(es.hiz + d * 4.5); if (d > .04) { cek[0] = dx / d * m; cek[1] = dz / d * m; ada.cek = cek; } else ada.cek = null; if (d <= .12 && es.hiz < .1) { ada.cek = null; const w = Math.atan2(Math.sin(es.yaw - ben.yaw), Math.cos(es.yaw - ben.yaw)); ben.yaw += w * (1 - Math.exp(-5 * dt)); } } } } else ada.cek = null;
      },
      yavas() { if (davet) e.tasi(es.x, es.z); }, partner(v) { if (!v) { davet = null; bitir(); tut(null); } }, kapat() {},
    };
  },
};
