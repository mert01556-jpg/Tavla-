// Kamera yönetmeni: şutör arkası (uzak ve dar açı: şutör sahayı örtmez), kale arkası, vuruşta yaklaşma, topu izleme, ağır çekim açıları, sevinç turu.
// Bütün geçişler kritik sönümlü yaydır: hız da süreklidir, hedef değişince kamera sıçramaz; kare hızından bağımsızdır.
import { THREE } from '../../shared/gfx3d.js';
import { clamp, lerp, smooth } from '../../core/util.js';
const { tan, atan, sin, cos, max, min, exp } = Math, rad = THREE.MathUtils.degToRad, deg = THREE.MathUtils.radToDeg;

export function kurKamera(stage) {
  const { camera } = stage, L = new THREE.Vector3(), n = 7; // 0-2 yer, 3-5 bakış, 6 yatay açı
  const x = new Float64Array([0, 2, 13, 0, 1, 0, 23]), h = x.slice(), v = new Float64Array(n); let w = 6, ad = '', sal = 0, onc = '', on = null;
  const or = () => stage.height / stage.width, kisa = () => clamp((2.08 - or()) / .35); // 0: uzun ekran … 1: kısa ekran
  /** kes: 1 → plan değiştiyse kes, 2 → her durumda kes; kay: kesmeden sonra hafifçe yerine süzülür */
  const git = (isim, px, py, pz, lx, ly, lz, f, hiz = 6, kes = 0, kay = 0) => { const yeni = isim !== ad; ad = isim; h[0] = px; h[1] = py; h[2] = pz; h[3] = lx; h[4] = ly; h[5] = lz; h[6] = f; w = hiz; if (kes && yeni || kes === 2) { x.set(h); v.fill(0); if (kay) { const d = [px - lx, py - ly, pz - lz]; for (let i = 0; i < 3; i++) x[i] += d[i] * kay; x[1] += kay * 3; } } };
  /** Yan görüş sabitken yakındaki nokta (yükseklik a, uzaklık da) ekranın fa'sına, uzaktaki (b, db) fb'sine düşsün: kamera yüksekliği + bakış eğimi */
  function cerceve(f, a, da, fa, b, db, fb) { const t = tan(rad(f) / 2) * or(), A = atan((fa - .5) * 2 * t), B = atan((fb - .5) * 2 * t); let lo = .9, hi = 11; for (let i = 0; i < 22; i++) { const y = (lo + hi) / 2; atan((y - a) / da) - atan((y - b) / db) > A - B ? hi = y : lo = y; } const y = (lo + hi) / 2; return { y, e: tan(atan((y - a) / da) - A) }; } // e: birim uzaklıkta aşağı iniş
  /** Şutör planı atış başına bir kez hesaplanır */
  function sutPlani(A) { const k = A.n + '|' + stage.width + '|' + stage.height; if (onc === k) return on; onc = k; const uz = Math.hypot(A.bx, A.bz), s = -A.bx / uz, c = -A.bz / uz, g = A.baraj ? 8.2 : 9, D = uz + g, q = kisa(), f = 2 * deg(atan((A.baraj ? 2.86 : 2.66) / D)), C = cerceve(f, .13, g, .765 - q * .055, 1, D, (A.baraj ? .41 : .44) + q * .01); // s,c: toptan kaleye
    return on = { s, c, g, D, f, y: C.y, e: C.e, px: A.bx - s * g - c * (.42 - q * .14), pz: A.bz - c * g + s * (.42 - q * .14) }; }
  return {
    get ad() { return ad; }, get P() { return { x: x[0], y: x[1], z: x[2] }; },
    /** Şutör planında topun ekrandaki yüksekliği (px) */ topY: () => stage.height * (.765 - kisa() * .055),
    /** u: koşu ilerlemesi 0..1 → yavaşça sokulur */
    sut(A, kes, u = 0) { const o = sutPlani(A), i = smooth(u) * 1.1, D = o.D - i; git('sut', o.px + o.s * i, o.y - i * .10, o.pz + o.c * i, A.bx * .06, o.y - o.e * D - i * .10, 0, o.f, 5.5, kes, .05); },
    /** Topun peşinden: şutörün yanından geçmeden yaklaşır. t: top, u: uçuş 0..1, z: sonuçtan sonra ek yakınlaşma 0..1 */
    vur(A, t, u, z = 0) { const o = sutPlani(A), k = clamp(u * 1.25), i = 1.1 + k * 2.1 + z * 1.5, D = o.D - i, hw = lerp(A.baraj ? 2.86 : 2.66, 2.3, k) - z * .42; git('vur', o.px + o.s * i + t.x * .12 * k + k * .35, lerp(o.y, 2.35, k * .75), o.pz + o.c * i, t.x * (.24 * k + .22 * z), lerp(o.y - o.e * o.D, 1.12, k * .85) + (t.y - 1) * .12 * k, 0, 2 * deg(atan(hw / D)), 7); },
    /** Kale arkası: kaleci ve ağ önde, şutör karşıda */
    kale(A, kes, px = 0, u = 0) { const k = 'k' + A.n + '|' + stage.width + '|' + stage.height; if (onc !== k) { onc = k; const q = kisa(), z = 13, f = 2 * deg(atan((2.4 + q * .1) / z)); on = { f, z, ...cerceve(f, 0, z, .77 - q * .05, .13, z + A.bz, A.baraj ? .44 : .535) }; } const o = on; git('kale', px * .28, o.y - u * .4, -o.z + u * .3, px * .16, o.y - o.e * (o.z + 3), 3, o.f, 5.5, kes, .05); },
    /** Ağır çekim açıları; c: çizgi geçiş noktası, b: topun şimdiki yeri */
    tekrar(i, c, b, A) { const s = c.x < 0 ? -1 : 1, u = clamp(1 - b.z / A.bz);
      if (i === 9) git('t9', A.bx + 1.15 - u * .5, .42 + u * 1.1, A.bz + 1.95 - u * 1.6, lerp(A.bx - .12, b.x, clamp(u * 3)), lerp(.62, b.y, clamp(u * 3) * .7), b.z - .4 - u * 3, 46, 9, 1); // ayak hizası: kramponun topa değdiği an
      else if (i === 0) git('t0', c.x * .55 - s * .9, .62, -3.7, lerp(c.x, b.x, .5) * .8, lerp(.95, b.y, .55), min(b.z * .35, 1.2), 47, 8, 1);
      else if (i === 1) git('t1', s * 4.5, 1.05, 2.7, lerp(c.x * .5, b.x, .5), lerp(1, b.y, .5), .2, 50, 8, 1);
      else if (i === 2) git('t2', b.x * .8 - s * .35, max(.75, b.y + .42), max(1.55, b.z + 2.3), lerp(b.x, c.x, .6), lerp(1, b.y, .4), -.4, 44, 12, 1);
      else git('t3', -s * 2.9, 3.4, 4.8, c.x * .55, .8, 0, 42, 8, 1); },
    /** Sevinen oyuncunun çevresinde yavaşça döner. t: sevinç süresi */
    sevinc(o, yaw, i = 0, kes = 1, t = 0) { const g = o.G.position, y = i % 2 ? 1 : -1, a = yaw + y * (.62 - t * .24), q = kisa(), r = 4.1 - min(.7, t * .4); git('sev' + i, g.x + sin(a) * r, 1.15 + t * .12, g.z + cos(a) * r, g.x, .95 + q * .1, g.z, 32 + q * 3, 6, kes, .06); },
    giris(t) { const u = smooth(t / 2.4), a = lerp(-.85, -.1, u); git('giris', sin(a) * lerp(11, 9, u), lerp(5.2, 3.9, u), 5 + cos(a) * lerp(9.5, 11, u), 0, lerp(3.6, 1.2, u), 0, lerp(40, 27, u), 4, t ? 0 : 2); },
    /** Vuruş anında açı hafifçe tepki verir */ tekme(g = 1) { v[6] += 26 * g; v[1] -= .5 * g; },
    update(dt) {
      const e = exp(-w * dt); for (let i = 0; i < n; i++) { const d = x[i] - h[i], a = (v[i] + w * d) * dt; x[i] = h[i] + (d + a) * e; v[i] = (v[i] - w * a) * e; }
      sal += dt; camera.position.set(x[0] + sin(sal * .7) * .022, x[1] + sin(sal * .9 + 1) * .016, x[2]); camera.lookAt(L.set(x[3], x[4], x[5])); stage.hfov = x[6]; stage.setFov(2 * deg(atan(tan(rad(x[6]) / 2) * or()))); },
  };
}
