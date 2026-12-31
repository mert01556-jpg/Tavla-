// Keşif modülünün ortak araçları: ayrı ağlar, tek parçacık havuzu, "uğraş" katmanı (basılı tutulan büyük düğme), küçük resimler, buluş kartı, para.
import { h, clamp } from '../../../core/util.js';
import { THREE, createParticles } from '../../../shared/gfx3d.js';
import { OLCEK } from '../paket.js';
import { SIMGE, simge } from '../simge.js';
const y = (d, o = '') => `<path d="${d}" ${o}/>`, S = 'fill="currentColor" fill-opacity=".28"', D = 'fill="currentColor" stroke="none"';
Object.assign(SIMGE, {
  olta: y('M5 20L17.500 3.500M17.500 3.500c2.500 3 3 7 2.500 11') + y('M20 14.500a2.300 2.300 0 1 1-4.500.4', S) + y('M7.500 14.500l2 1.600'),
  durbun: y('M3.500 9.500l12-5.500 2.500 5.500-12 5.500z', S) + y('M15.500 4l3-1.200 3 6.400-3.500 1.300M10.500 13l-3 8M11.500 12.600L16 21'),
  kayik: y('M3 13.500h18c-1 4-3.500 6-6.500 6h-5c-3 0-5.500-2-6.500-6z', S) + y('M12 13.500V4l6 6.500h-6M4 22c1.500-1 3-1 4.500 0s3 1 4.500 0 3-1 4.500 0'),
  fener: y('M9 9h6l1.500 12h-9z', S) + y('M9.500 9V5.500L12 3l2.500 2.500V9M8 9h8M2.500 5l4 1.200M21.500 5l-4 1.200M8.200 14h7.600'),
  zar: y('M4.500 8.500L12 4.500l7.500 4v8L12 20.500l-7.500-4zM4.500 8.500L12 12.500l7.500-4M12 12.500v8', S) + y('M12 8.400v.1M8.200 13.500v.1M15.800 15.500v.1M15.800 12.800v.1', 'stroke-width="2.600"'),
  ates: y('M12 3c.5 3.500 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 1.800-4.200.6 1.200 1.200 1.700 2 1.900C10.500 8 10.500 5.500 12 3z', S) + y('M5 21l14-2.500M19 21L5 18.500'),
  sekerleme: y('M4 20.500L14 10.500') + y('M12.500 7.500l4-4 4 4-4 4z', S), kamera: y('M4 8h3.500L9 5.500h6L16.500 8H20v11H4z', S) + y('M12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z'),
  defter: y('M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2z', S) + y('M6 17.500a2 2 0 0 1 2-1.500h11M10 8.500h5'), hazine: y('M4 11.500h16V19H4z', S) + y('M4 11.500C4 8 6 6 8.500 6h7C18 6 20 8 20 11.500M10.500 10.500h3v3.500h-3z'),
  zarf: y('M3.500 6.500h17v11.500h-17z', S) + y('M3.500 7l8.500 6.500L20.500 7'), kurek: y('M12 3v9M9.500 3h5M8.500 12h7v4.500L12 21l-3.500-4.500z', S), kristal: y('M12 3l4.500 6L12 21 7.500 9zM7.500 9h9', S) + y('M4 12l1.500 5M20 12l-1.500 5'),
  mantar: y('M4 12c0-5 3.600-8 8-8s8 3 8 8z', S) + y('M9.500 12l-.8 8h6.600l-.8-8M9 8.200v.1M14.500 7.500v.1'), piknik: y('M5 11h14l-1.500 8.500h-11z', S) + y('M7 11c0-4 2-6.500 5-6.500s5 2.500 5 6.500M9.500 11v8M14.500 11v8'), gramofon: y('M5 15.500h12V20H5z', S) + y('M12 15.500c-1-4 1-6 3-7M13 9.500L20 4l.5 8.500z'),
  havai: y('M12 21v-8', 'stroke-dasharray="2 3"') + y('M12 3.500v3M12 10.500v.1M6 6l2.200 2.200M18 6l-2.200 2.200M4.500 11h3M16.500 11h3'), dilek: y('M8 9c0-3 1.500-5 4-5s4 2 4 5l-1.500 8h-5z', S) + y('M9.500 17h5M12 20v1.500M12 9.500v3'), kabuk: y('M12 20L4 11c.5-4 4-6.500 8-6.500s7.500 2.500 8 6.500z', S) + y('M12 20V5M12 20L7.500 6.500M12 20l4.500-13.500'),
  kalem: y('M5 19l1-4L16.500 4.500l3 3L9 18z', S) + y('M14.500 6.500l3 3'), dondur: y('M5 12a7 7 0 1 0 2-5M7 3.500V7.500h4'), masa: y('M4 9h16v3H4z', S) + y('M6.500 12v7M17.500 12v7M12 9V6.500M10 6.500h4'), sag: y('M5 12h13M13 6.500l5.500 5.500-5.500 5.500'), iyi: y('M5 12.500l4.500 4.500L19 7.500'), goz: y('M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6z', S) + y('M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z'), marti: y('M2.500 11c3-3.500 6.500-3.500 9.500 1 3-4.500 6.500-4.500 9.500-1'),
});
document.querySelector('link[data-ks]') || document.head.append(h('link', { rel: 'stylesheet', href: 'js/games/ada/kesif/stil.css', 'data-ks': '' }));

export function araclar(ada, P, atlas) {
  const { ctx, stage, dunya, hud, kayit } = ada, kok = hud.kok, G = new Map(), dg = document.querySelector('.game') || kok;
  const geo = ad => { let g = G.get(ad); if (!g) G.set(ad, g = P.geo(ad + '.k')); return g; };
  const X = {
    ada, ctx, kayit, stage, geo, OLCEK, ben0: ctx.role, o0: ctx.partnerRole, adi: () => ctx.partner?.name || 'Partnerin', ek: t => ctx.partner?.name ? ctx.ek(t) : { in: 'Partnerinin', i: 'Partnerini', e: 'Partnerine', le: 'Partnerinle', da: 'Partnerin de' }[t],
    /** Ayrı ağ (eğilebilen, elde taşınan, uzakta duran şeyler). Paylaşılan malzemeyi kullanır */ ag(ad, { v = false, k = 1, golge = false } = {}) { const m = new THREE.Mesh(geo(ad), dunya.M.kati); m.scale.setScalar(OLCEK * k); m.visible = v; m.castShadow = golge; stage.scene.add(m); return m; },
    /** Tek parçacık havuzu: bütün keşif ışıltıları buradan */ p: createParticles(stage, { max: 420 }), kalp: createParticles(stage, { max: 60, map: 'heart', additive: false }),
    para(n, x, z) { ada.modul('ciftlik')?.kazan?.(n, x, z); return !!ada.modul('ciftlik')?.kazan; }, paraVar: () => !!ada.modul('ciftlik')?.kazan,
    /** Ömürde bir kez verilen para: iki telefon ayrıyken ikisi de bulsa tek sayılır */ odul: (k, n, x, z) => !!ada.modul('ciftlik')?.kazanTek?.(k, n, x, z),
    /** Günde bir kez verilen para. Tek anahtar: kayıt günden güne büyümez */ odulGun(k, n) { const g = X.gunNo(); if (kayit.al('kesif/gun/' + k, null) === g) return false; kayit.yaz('kesif/gun/' + k, g); X.para(n); return true; },
    gunNo: () => Math.floor((ctx.now() + 3 * 3600e3) / 864e5), ilkGun: () => { const v = kayit.al('kesif/ilk', null), g = X.gunNo(); if (v && v <= g) return v; kayit.yaz('kesif/ilk', g); return g; },
    ucgen: (f, sn = .12, ge = 0, vol = .1, tip = 'triangle') => ada.ses.ton(f, f, sn, ge, vol, tip),
    /** Atlas resmi */ resim(ad, px = 72, sinif = '') { const i = atlas.sira.indexOf(ad), a = atlas.sutun, b = atlas.satir; return h('i.ks-rs' + (sinif ? '.' + sinif : ''), { style: { width: px + 'px', height: px + 'px', backgroundSize: `${a * 100}% ${b * 100}%`, backgroundPosition: `${i % a / (a - 1) * 100}% ${(i / a | 0) / Math.max(1, b - 1) * 100}%` } }); },
    simge, h, clamp,
  };
  ada.kivilcim = (x, yy, z, n = 10) => X.kalp.emit({ pos: [x, yy, z], count: n, colors: ['#ff8fb4', '#ff6f96', '#ffd0dc'], speed: [.5, 1.3], size: [.12, .26], life: [.9, 1.7], gravity: -.5, jitter: .5, grow: .5, spin: .6 });

  // ───────── buluş kartı ─────────
  const kart = h('div.ks-kart', { role: 'status' }); kok.append(kart); let kt = 0;
  /** {resim, ust, ad, alt, sn}: altta kısa süre görünen kart */
  X.kart = ({ resim, ikon, ust, ad, alt, sn = 3 }) => { kart.replaceChildren(resim ? X.resim(resim, 76) : h('i.ks-ki', { html: simge(ikon || 'yildiz', 38) }), h('div', ust && h('small', ust), h('b', ad), alt && h('span', alt))); kart.classList.toggle('yuk', yan.childElementCount > 1); kart.classList.remove('on'); void kart.offsetWidth; kart.classList.add('on'); clearTimeout(kt); kt = setTimeout(() => kart.classList.remove('on'), sn * 1000); }; X.kartKapat = () => kart.classList.remove('on');

  const yk = { poz: new THREE.Vector3(), bak: new THREE.Vector3(), fov: 42 };
  /** Yandan kadraj: a solda, b sağda durur */ X.yandan = (ax, az, bx, bz, { u = 3.2, h: yh = 1.7, b = .7, fov = 42, sn = .8 } = {}) => { const y = Math.atan2(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2, bos = s => { let m = 9; for (let i = 1; i < 5; i++) m = Math.min(m, ada.arazi.acik(mx - Math.cos(y) * u * s * i / 4, mz + Math.sin(y) * u * s * i / 4)); return m; }, s = bos(1) < .25 && bos(-1) > bos(1) ? -1 : 1 /* direk, ağaç araya girerse öbür yandan */, px = mx - Math.cos(y) * u * s, pz = mz + Math.sin(y) * u * s, t = ada.arazi.toprak(mx, mz); yk.poz.set(px, Math.max(t + yh, ada.arazi.toprak(px, pz) + .8), pz); yk.bak.set(mx, t + b, mz); yk.fov = fov; ada.kamera.ozel(yk, sn); };

  // ───────── uğraş katmanı ─────────
  const ust = h('div.ks-ust', h('b'), h('span')), tus = h('button.ks-tus', { hidden: true }), yan = h('div.ks-yan'), yn = h('div.ks-yon', { html: simge('sag', 30) }), kat = h('div.ks-kip', { hidden: true }, ust, yn, h('div.ks-alt', yan, tus));
  tus.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="z"/><circle cx="50" cy="50" r="46" class="g" pathLength="100"/></svg><i></i><b></b>'; const cem = tus.querySelector('.g'); kok.append(kat); let K = null, basan = null;
  const bas = v => { if (!K || K.basili === v) return; K.basili = v; tus.classList.toggle('bas', v); if (v) { ctx.haptic(9); K.o.bas?.(); } else K.o.birak?.(); };
  tus.addEventListener('pointerdown', e => { e.stopPropagation(); basan = e.pointerId; try { tus.setPointerCapture(e.pointerId); } catch {} bas(true); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) tus.addEventListener(t, e => { if (e.pointerId === basan) { basan = null; bas(false); } });
  ctx.listen(window, 'keydown', e => { if (K && !e.repeat && (e.code === 'Space' || e.code === 'KeyE') && !tus.hidden && !e.target.closest?.('input,textarea')) bas(true); }); ctx.listen(window, 'keyup', e => { if (e.code === 'Space' || e.code === 'KeyE') bas(false); }); ctx.listen(window, 'blur', () => bas(false));
  const metin = (e, t) => { t ||= ''; if (e._t !== t) { e._t = t; e.textContent = t; e.hidden = !t; } };
  /** Uğraş aç: {ad, ipucu, tus: [ikon, yazı]|null, bas, birak, yan: [[ikon, yazı, fn]…], kilit=true, sinif, ortu}. Döner: K {basili, ipucu(t), tus(ikon, yazı), gosterge(0..1, renk), yon(−1|0|1), parla(bool), yanlar(L), kapat()} */
  X.kip = o => {
    K?.kapat(); const k = { o, basili: false, _g: -1, ipucu: t => metin(ust.lastChild, t), ad: t => metin(ust.firstChild, t),
      tus(ik, yz) { tus.hidden = !ik; if (!ik) { bas(false); return; } if (tus._i !== ik) { tus._i = ik; tus.children[1].innerHTML = simge(ik, 34); } if (tus._a !== yz) { tus._a = yz; tus.children[2].textContent = yz; } },
      gosterge(v, r = '') { v = clamp(v); if (Math.abs(v - k._g) > .012 || (v === 0 && k._g)) { k._g = v; cem.setAttribute('stroke-dasharray', `${(v * 100).toFixed(1)} 100`); cem.style.opacity = v ? 1 : 0; } if (k._r !== r) { k._r = r; tus.dataset.r = r; } },
      yon(v) { if (k._y === v) return; k._y = v; yn.className = 'ks-yon' + (v ? ' on' : '') + (v < 0 ? ' sol' : ''); }, parla: v => { if (k._p !== v) { k._p = v; tus.classList.toggle('parla', v); } },
      yanlar(L) { const im = L.filter(Boolean).map(q => q[1]).join('|'); if (yan._t === im) { yan._f = L.filter(Boolean); return; } yan._t = im; yan._f = L.filter(Boolean); yan.replaceChildren(...yan._f.map(([ik, yz], i) => { const b = h('button.ks-yb', h('i', { html: simge(ik, 22) }), yz); hud.bas(b, () => { ctx.haptic(9); yan._f[i]?.[2](); }); return b; })); },
      kapat() { if (K !== k) return; bas(false); K = null; kat.hidden = true; kok.classList.remove('ks-kipte'); yan._t = null; yan.replaceChildren(); if (o.kilit !== false) ada.kilit = false; o.kapaninca?.(); } };
    K = k; kat.hidden = false; kat.className = 'ks-kip' + (o.sinif ? ' ' + o.sinif : ''); kok.classList.add('ks-kipte'); if (o.kilit !== false) ada.kilit = true; k.ad(o.ad); k.ipucu(o.ipucu); k.gosterge(0); k.yon(0); k.parla(false); k.tus(...(o.tus || [null])); k.yanlar(o.yan || []); return k;
  };
  Object.defineProperty(X, 'kipte', { get: () => !!K }); X.kipKapat = () => K?.kapat();

  // ───────── yumuşak örtü (asla siyah değil) ─────────
  const ortu = h('div.ks-ortu'); kok.append(ortu); X.ortu = (fn, renk = '#f7c795') => { ortu.style.background = renk; ortu.classList.add('on'); setTimeout(() => { if (X.olu) return; try { fn(); } catch (e) { console.error(e); } setTimeout(() => ortu.classList.remove('on'), 160); }, 340); };
  X.kok = kok; X.oyun = dg; return X;
}
/** Yumuşak yaklaşma katsayısı */ export const ys = (k, dt) => 1 - Math.exp(-k * dt);
export const aciF = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
