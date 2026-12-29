// Kamera yönetmeni: şutör arkası, kale arkası, top takibi, ağır çekim açıları, sevinç yakın planı.
import { THREE } from '../../shared/gfx3d.js';
import { damp, clamp, lerp } from '../../core/util.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rad = THREE.MathUtils.degToRad, deg = THREE.MathUtils.radToDeg;
export function kurKamera(stage) {
  const P = V(0, 2, 13), L = V(0, 1, 0), p = V(), l = V(); let hf = 23, h = 23, k = 5, ad = '', yaz = 0; const { camera } = stage; let sal = 0;
  const git = (n, a, b, f, hiz = 5, kes) => { const yeni = n !== ad; ad = n; p.set(...a); l.set(...b); h = f; k = hiz; if (kes && yeni || kes === 2) { P.copy(p); L.copy(l); hf = h; } }, or = () => stage.height / stage.width, kisa = () => clamp((2.08 - or()) / .35); // 0: uzun ekran … 1: kısa ekran
  return {
    get ad() { return ad; }, P,
    sut(A, kes) { const a = Math.atan2(-A.bx, -A.bz), s = Math.sin(a), c = Math.cos(a), g = A.baraj ? 6.9 : 6.4, q = kisa(); git('sut', [A.bx - s * g + c * .34, 2.85 - q * .2, A.bz - c * g - s * .34], [A.bx * .10, .72 - q * .06, 0], (A.baraj ? 23.4 : 22.6) + q * 1.6, 4.2, kes); },
    vur(A, t, u) { const k = clamp(u * 1.15); git('vur', [lerp(A.bx + .5, .75 + t.x * .12 + A.bx * .25, k), lerp(2.75, 2.1, k), lerp(A.bz + 5.4, 6.2, k)], [t.x * .42, lerp(.8, clamp(t.y, .7, 1.7), .4), 0], lerp(24, 43, clamp(u * 1.2)), 5.5); },
    /** Kale arkası: uzak ve dar açı, şutör küçülmesin */
    kale(A, kes, x = 0) { const q = kisa(), f = A.baraj; git('kale', [x * .3, f ? 7.3 : 7.5, -16], [x * .14, (f ? 2.25 : 2.12) - q * .04, 3.2], 18.4 + q * 1.6, 4.5, kes); },
    /** Ağır çekim açıları; c: çizgi geçiş noktası, b: topun şimdiki yeri */
    tekrar(i, c, b, dt, A) { const s = c.x < 0 ? -1 : 1; if (i === 9) git('t9', [b.x * .55 + (A.baraj ? 1.1 : .95), Math.max(1.15, b.y * .6 + 1), b.z + 3.3], [lerp(b.x, c.x, .55), lerp(.75, b.y, .5), b.z - 4], 41, 12, true); else if (i === 0) git('t0', [c.x * .55 - s * .9, .62, -3.7], [lerp(c.x, b.x, .5) * .8, lerp(.95, b.y, .55), Math.min(b.z * .35, 1.2)], 47, 9, true); else if (i === 1) git('t1', [s * 4.5, 1.05, 2.7], [lerp(c.x * .5, b.x, .5), lerp(1, b.y, .5), .2], 50, 9, true); else if (i === 2) git('t2', [b.x * .8 - s * .35, Math.max(.75, b.y + .42), Math.max(1.55, b.z + 2.3)], [lerp(b.x, c.x, .6), lerp(1.0, b.y, .4), -.4], 44, 13, true); else git('t3', [-s * 2.9, 3.4, 4.8], [c.x * .55, .8, 0], 42, 8, true); },
    sevinc(o, yaw, i = 0, kes = true) { const g = o.G.position, a = yaw + (i % 2 ? .42 : -.42), q = kisa(); git('sev', [g.x + Math.sin(a) * 3.7, 1.42, g.z + Math.cos(a) * 3.7], [g.x, .88 + q * .1, g.z], 32 + q * 3, 6, kes); },
    giris(t) { const a = -.7 + t * .32; git('giris', [Math.sin(a) * 9.5, 3.4 - t * .35, 5.5 + Math.cos(a) * 9], [0, 1.5, 0], 40, 3, true); },
    update(dt, t) { P.x = damp(P.x, p.x, k, dt); P.y = damp(P.y, p.y, k, dt); P.z = damp(P.z, p.z, k, dt); L.x = damp(L.x, l.x, k, dt); L.y = damp(L.y, l.y, k, dt); L.z = damp(L.z, l.z, k, dt); hf = damp(hf, h, k, dt); sal += dt; camera.position.set(P.x + Math.sin(sal * .7) * .018, P.y + Math.sin(sal * .9 + 1) * .014, P.z); camera.lookAt(L); stage.hfov = hf; stage.setFov(2 * deg(Math.atan(Math.tan(rad(hf) / 2) * or()))); },
  };
}
