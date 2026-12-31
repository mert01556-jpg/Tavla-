// Üçüncü kişi kamerası: kritik sönümlü takip, parmakla çevirme, iki parmakla yakınlaşma. Yapı kutuları ve toprak kamerayı yumuşakça öne alır; ağaçlar kamerayı itmez, saydamlaşır.
import { THREE } from '../../shared/gfx3d.js';
import { clamp } from '../../core/util.js';
const { sin, cos, exp, abs, max, min } = Math;
export function createKamera(stage, arazi) {
  const c = stage.camera, f = new THREE.Vector3(), poz = new THREE.Vector3(), bak = new THREE.Vector3(), g = new THREE.Vector3(), Y = [], Kt = []; let yaw = 0, pit = .30, uz = 5.6, d = 5.6, hy = 0, hp = 0, bek = 9, kis = 0, ilk = true, ozel = null, ok = 0, sf = 40;
  let A0 = 0, B0 = 0; const ek = (p, u, lo, hi) => { if (abs(u) < 1e-6) { if (p < lo || p > hi) B0 = -1; return; } const a = (lo - p) / u, b = (hi - p) / u; if (a > b) { if (b > A0) A0 = b; if (a < B0) B0 = a; } else { if (a > A0) A0 = a; if (b < B0) B0 = b; } };
  const kutuCarp = (ox, oy, oz, dx, dy, dz, L) => { let m = L; for (let i = 0; i < Y.length; i++) { const k = Y[i], ax = ox - k.x, az = oz - k.z; if (ax * ax + az * az > 400) continue; const x = ax * k.c - az * k.s, z = ax * k.s + az * k.c, hw = k.w / 2 + .3, hd = k.d / 2 + .3; if (abs(x) < hw && abs(z) < hd && oy < k.y1) continue; A0 = 0; B0 = m; ek(x, dx * k.c - dz * k.s, -hw, hw); if (B0 >= A0) ek(z, dx * k.s + dz * k.c, -hd, hd); if (B0 >= A0) ek(oy, dy, k.y0, k.y1); if (B0 >= A0 && A0 < m) m = max(.9, A0 - .15); } return m; };
  const K = {
    get yaw() { return yaw; }, set yaw(v) { yaw = v; }, get pit() { return pit; }, set pit(v) { pit = v; }, get uz() { return uz; }, set uz(v) { uz = clamp(v, 2.6, 13); }, get d() { return d; }, poz, bak, f, kis: 0, /** Ev içi gibi yerlerde en az eğim ve en çok uzaklık; yazan modül yumuşatır */ enAz: -9, uzEn: 99,
    /** Kameranın içine giremeyeceği yapı: {x,z,w,d,aci,y0,y1}. Dönen işlevle kalkar */ kutu(k) { k.c = cos(k.aci || 0); k.s = sin(k.aci || 0); Y.push(k); return () => { const i = Y.indexOf(k); if (i >= 0) Y.splice(i, 1); }; },
    /** Bölgede en fazla uzaklık/en az eğim: {x,z,r,uz,pit}. Örn. mağara, ev içi */ bolge(b) { Kt.push(b); return () => { const i = Kt.indexOf(b); if (i >= 0) Kt.splice(i, 1); }; },
    cevir(dx, dy) { yaw -= dx; pit = clamp(pit + dy, -.12, 1.25); hy = -dx; hp = dy; bek = 0; }, savur(vx, vy) { hy = -vx; hp = vy; }, yakin(k) { uz = clamp(uz * k, 2.6, 13); },
    /** Sinematik/özel kadraj: {poz:v3, bak:v3, fov?} ya da her kare çağrılan işlev; null: takibe yumuşakça dön */ ozel(o, sn = .9) { ozel = o; ok = o && sn > 0 ? ok : o ? 1 : ok; K.gs = sn > 0 ? 3.2 / sn : 99; }, get ozelde() { return !!ozel; },
    atla() { ilk = true; },
    kare(dt, k) {
      bek += dt; if (abs(hy) + abs(hp) > 1e-5 && bek > .02) { yaw += hy * dt * 60; pit = clamp(pit + hp * dt * 60, -.12, 1.25); const s = exp(-6.5 * dt); hy *= s; hp *= s; }
      // yürürken arkaya usulca hizalan; yalnız parmak kameraya bir süredir dokunmuyorsa ve oyuncu yana/ileri gidiyorsa
      if (bek > 1.1 && k.hiz > .6) { const h = Math.atan2(sin(k.yaw + Math.PI - yaw), cos(k.yaw + Math.PI - yaw)), a = abs(h); if (a < 2.35) yaw += h * (1 - exp(-dt * .85 * min(1, k.hiz / 3) * (1 - a / 2.6))); pit += (.27 - pit) * (1 - exp(-dt * .5)); }
      const e = ilk ? 1 : 1 - exp(-13 * dt), ey = ilk ? 1 : 1 - exp(-7 * dt); g.set(k.x, k.y + 1.16, k.z); f.x += (g.x - f.x) * e; f.z += (g.z - f.z) * e; f.y += (g.y - f.y) * ey;
      let mu = min(uz, K.uzEn), mp = -9; for (let i = 0; i < Kt.length; i++) { const b = Kt[i], s = Math.hypot(k.x - b.x, k.z - b.z); if (s < b.r) { mu = min(mu, b.uz); if (b.pit !== undefined) mp = b.pit; } } const p = max(K.enAz, mp > -9 ? min(pit, mp) : pit), cp = cos(p), dx = sin(yaw) * cp, dy = sin(p), dz = cos(yaw) * cp; let L = kutuCarp(f.x, f.y, f.z, dx, dy, dz, mu);
      for (let t = .8; t < L; t += .45) { const y = f.y + dy * t, h = arazi.toprak(f.x + dx * t, f.z + dz * t); if (y < h + .18 && h - k.y > 1.1) { L = max(1.1, t - .35); break; } }
      d += (L - d) * (ilk ? 1 : 1 - exp(-(L < d ? 14 : 2.6) * dt)); poz.set(f.x + dx * d, f.y + dy * d, f.z + dz * d); const zy = max(arazi.toprak(poz.x, poz.z), .1) + .34; if (poz.y < zy) { kis += (zy - poz.y - kis) * (ilk ? 1 : 1 - exp(-16 * dt)); poz.y += max(kis, 0); if (poz.y < zy - .12) poz.y = zy - .12; } else { kis *= exp(-8 * dt); poz.y += kis; }
      bak.set(f.x, f.y + .10 + d * .035, f.z); ilk = false;
      const v = K.gs || 3.5; ok += ((ozel ? 1 : 0) - ok) * (1 - exp(-v * dt)); if (ozel || ok > .002) { const o = typeof ozel === 'function' ? ozel(dt) : ozel; if (o) { K.op ||= new THREE.Vector3(); K.ob ||= new THREE.Vector3(); K.op.copy(o.poz); K.ob.copy(o.bak); K.of = o.fov || 40; } if (K.op) { const s = ok * ok * (3 - 2 * ok); poz.lerp(K.op, s); bak.lerp(K.ob, s); sf = 40 + (K.of - 40) * s; } } else sf = 40;
      stage.setFov(sf); c.position.copy(poz); c.lookAt(bak);
    },
  };
  return K;
}
