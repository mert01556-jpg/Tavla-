// İki kahraman: yürüyüş pozu (ayak kaymaz, yokuşa basar), hareket fiziği, partnerin ara değerlemesi.
import { THREE, blobShadow } from '../../shared/gfx3d.js';
import { createChibi } from '../../shared/chibi.js';
import { POSES, CH, N } from '../../shared/chibi-anim.js';
import { lookOf } from '../../shared/items.js';
import { clamp } from '../../core/util.js';
import { store } from '../../core/store.js';
export const BOY = 1.14, KOS = 4.3, YURU = 1.75; // karakter ölçeği; m/sn
const { sin, cos, PI, max, min, abs, exp } = Math, T2 = PI * 2, L = CH.lx, R = CH.rx, FL = CH.fl, FR = CH.fr, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const el = (P, s, x, y, z, px = .6, py = -.3, pz = -1) => { const o = s ? R : L, m = s ? -1 : 1; P[o] = x * m; P[o + 1] = y; P[o + 2] = z; P[o + 3] = px * m; P[o + 4] = py; P[o + 5] = pz; P[o + 6] = P[o + 7] = P[o + 8] = 0; };
const ayak = (P, s, x, y, z, pitch) => { const o = s ? FR : FL, m = s ? -1 : 1; P[o] = x * m; P[o + 1] = y; P[o + 2] = z; P[o + 3] = pitch; P[o + 4] = .07 * m; P[o + 5] = .04; P[o + 6] = 0; };
const Q = new Float32Array(N), AD = { w: 0, yere: 0, A: 0 }, adimla = v => { const w = sm(1.35, 2.9, v); AD.w = w; AD.yere = mix(.58, .30, w); AD.A = mix(mix(.07, .165, sm(0, 1.3, v)), .215, w); return AD; };
/** Duruş → yürüyüş → koşu tek pozdur: hız sürekli değişir, geçiş ve ayak kayması olmaz. o: speed (birim/sn), yan (viraj), ivme, egF/egY (zemin eğimi), tasi (0..1) */
POSES.adaGez = { cycle: o => { const v = o.speed || 0; if (v < .02) return 0; adimla(v); return v * AD.yere / (2 * AD.A); }, fn(P, p, o, T, kind) {
  const v = o.speed || 0, k = sm(.02, .5, v); POSES.idle.fn(P, 0, o, T); const t = o.tasi || 0;
  if (k > 0) { Q.set(P); const { w, yere, A } = adimla(v), f = p * T2, g = kind === 'girl', yk = mix(.055, .15, w);
    for (let s = 0; s < 2; s++) { let u = p + s * .5; u -= Math.floor(u); const st = u < yere, a = st ? u / yere : (u - yere) / (1 - yere), e = a * a * (3 - 2 * a), z = st ? mix(A, -A, a) : mix(-A, A, e); ayak(P, s, mix(g ? -.016 : -.006, -.018, w), st ? sm(.7, 1, a) * .022 : sin(a * PI) * yk + (1 - a) * .022, z - w * .02, st ? mix(-.28, 0, sm(0, .25, a)) + sm(.62, 1, a) * .55 : mix(mix(.55, 1.05, w), -.28, sm(0, .92, a))); }
    const b = abs(sin(f + .35 * w)), c = cos(f); P[CH.y] = mix(-.014 + b * .014, -.030 + b * .046, w); P[CH.x] = 0; P[CH.hx] = .09 * w; P[CH.sx] = .035 + .10 * w; P[CH.hy] = c * mix(.10, .16, w); P[CH.cy] = -c * mix(.17, .28, w); P[CH.hz] = sin(f) * .035 * (1 - w); P[CH.sz] = -sin(f) * .04 * (1 - w); P[CH.nx] = mix(.01, -.13, w) + sin(f * 2) * .02; P[CH.ny] = c * .07; P[CH.nz] = sin(f) * .03 * (1 - w);
    for (let s = 0; s < 2; s++) { const q = s ? c : -c; el(P, s, mix(.088, .080 - max(0, q) * .045, w), mix(-.236 + abs(q) * .014, -.150 + abs(q) * .035, w), mix(.022 + q * .105, .055 + q * .150, w), .55, -.28, -1); }
    if (k < 1) for (let i = 0; i < N; i++) P[i] = mix(Q[i], P[i], k); }
  if (t > 0) for (let s = 0; s < 2; s++) { const i = s ? R : L, m = s ? -1 : 1; P[i] = mix(P[i], -.045 * m, t); P[i + 1] = mix(P[i + 1], -.115, t); P[i + 2] = mix(P[i + 2], .235, t); P[i + 3] = mix(P[i + 3], 1 * m, t); P[i + 4] = mix(P[i + 4], -.6, t); }
  P[CH.hz] -= (o.yan || 0) * .16; P[CH.sz] -= (o.yan || 0) * .06; P[CH.sx] += (o.ivme || 0) * .10; const eF = o.egF || 0, eY = o.egY || 0; if (eF || eY) { let e = 0; for (let s = 0; s < 2; s++) { const i = s ? FR : FL, d = eF * P[i + 2] + eY * (s ? -.075 : .075); P[i + 1] += d; P[i + 3] -= eF * .7 * (1 - min(1, P[i + 1] * 12)); e = min(e, d); } P[CH.y] += e; P[CH.sx] += eF * .10; }
} };
/** merdiven: eller ve ayaklar sırayla */
POSES.adaTirman = { cycle: o => (o.speed || 0) / .36, fn(P, p, o, T) { const f = p * T2; for (let s = 0; s < 2; s++) { const q = sin(f + s * PI), h = cos(f + s * PI); el(P, s, .02, .13 + q * .075, .20, .9, -.8, -.1); const i = s ? FR : FL; P[i] = (s ? .02 : -.02); P[i + 1] = .06 - q * .075; P[i + 2] = .12 - max(0, h) * .05; P[i + 3] = .1; } P[CH.nx] = -.22; P[CH.hy] = sin(f) * .05; P[CH.hz] = sin(f) * .05; void T; } };
/** kürek/olta gibi iki elle öne tutuş */
POSES.adaTut = { fn(P, t, o, T) { POSES.idle.fn(P, 0, o, T); for (let s = 0; s < 2; s++) el(P, s, s ? -.01 : .02, -.10 + (s ? .05 : 0), .20 + (s ? .06 : 0), 1, -.5, -.2); P[CH.sx] = .06; } };
/** eğilip toprağa / yere uzanma (tek seferlik): ekme, toplama, okşama */
POSES.adaEgil = { loop: false, dur: .95, fn(P, t) { const k = sm(0, .28, t) * (1 - sm(.62, .95, t)), q = sin(clamp((t - .25) / .4) * PI * 2) * .03 * k; P[CH.y] = -.006 - .15 * k; P[CH.sx] = .46 * k; P[CH.cx] = .20 * k; P[CH.nx] = -.25 * k; P[CH.z] = -.05 * k; for (let s = 0; s < 2; s++) el(P, s, mix(.092, .03, k), mix(-.246, -.27, k), mix(.022, .21 + q, k), .8, -.2, -.8); const o = FR; P[o + 2] = -.10 * k; P[o + 3] = .5 * k; P[FL + 2] = .07 * k; } };

function govde(ctx, stage, role) {
  const av = role === ctx.role ? ctx.me.avatar : ctx.partner.avatar, bak = () => lookOf(store, role, av), c = createChibi({ ...bak(), lod: role === ctx.role ? 0 : 1 /* partner küçük görünür */, rim: role === 'A' ? '#ffd9b0' : '#ffd0c8', rimPower: .35 }); c.group.scale.setScalar(BOY); if (!stage.renderer.shadowMap.enabled) { const b = blobShadow({ size: 1.05, opacity: .42 }); b.position.y = .03; c.group.add(b); } /* düşük ayarda gölge yok: ayak altı lekesi */ stage.scene.add(c.group); c.play('adaGez', { speed: 0 }); let imza = JSON.stringify(bak());
  return { c, tazele() { const l = bak(), s = JSON.stringify(l); if (s !== imza) { imza = s; c.setOutfit(l); } } };
}
/** Ortak yüz: {c (chibi), g (group), x, y, z, yaw, hiz, durum, tasinan} */
function ortak(ctx, stage, arazi, role) {
  const { c, tazele } = govde(ctx, stage, role), K = { role, c, g: c.group, x: 0, y: 0, z: 0, yaw: 0, hiz: 0, yan: 0, ivme: 0, durum: 'gez', oturak: .44, poz: 'adaGez', esya: null, tasi: 0, tazele, bas: new THREE.Vector3(), gizli: false };
  /** Pozu uygula + kemikleri güncelle */
  K.ciz = dt => {
    const o = K.c, s = 1 / BOY; if (K.durum === 'gez') { if (o.anim !== 'adaGez') { if (!['adaEgil', 'jump'].includes(o.anim)) o.play('adaGez', { fade: .22 }); } const p = o.anim === 'adaGez' ? K.po ||= {} : null; if (p) { const sy = sin(K.yaw), cy = cos(K.yaw), h = .16, F = clamp((arazi.yer(K.x + sy * h, K.z + cy * h, K.y) - arazi.yer(K.x - sy * h, K.z - cy * h, K.y)) / (2 * h), -.7, .7), Y = clamp((arazi.yer(K.x + cy * h, K.z - sy * h, K.y) - arazi.yer(K.x - cy * h, K.z + sy * h, K.y)) / (2 * h), -.7, .7), e = 1 - exp(-14 * dt); p.egF = (p.egF || 0) + (F - (p.egF || 0)) * e; p.egY = (p.egY || 0) + (Y - (p.egY || 0)) * e; p.speed = K.hiz * s; p.yan = K.yan; p.ivme = K.ivme; p.tasi = K.tasi; o.play('adaGez', p); } }
    else if (K.durum === 'tirman') o.setSpeed(K.hiz * s);
    K.tasi += ((K.esya ? 1 : 0) - K.tasi) * (1 - exp(-10 * dt)); K.g.position.set(K.x, K.y, K.z); K.g.rotation.y = K.yaw; K.g.visible = !K.gizli; if (!K.gizli) o.update(dt); K.bas.set(K.x, K.y + 1.32, K.z);
  };
  /** Kısa hareket: eğil, zıpla, el salla… Bitince yürüyüşe döner */
  K.hareket = (ad, o = {}) => { K.c.play(ad, { restart: true, ...o }); };
  return K;
}

/** Bu telefondaki oyuncu */
export function createBen(ctx, stage, arazi) {
  const K = ortak(ctx, stage, arazi, ctx.role); let vx = 0, vz = 0, yol = null, yi = 0, varis = null, takil = 0, sx = 0, sz = 0, py = 0;
  Object.assign(K, {
    get yolda() { return !!yol; }, get hedef() { return yol ? yol[yol.length - 1] : null; },
    koy(x, z, yaw, y) { const o = arazi.it(x, z, .3, y); x = o.x; z = o.z; K.x = x; K.z = z; K.y = arazi.yer(x, z, y); if (yaw !== undefined) K.yaw = yaw; vx = vz = K.hiz = 0; yol = null; },
    /** Noktalara yürü (yol.js çıktısı); varınca fn */ git(L, fn) { yol = L?.length ? L : null; yi = 0; varis = fn || null; takil = 0; if (!yol) { const f = varis; varis = null; f?.(false); } },
    dur() { yol = null; varis = null; },
    /** Serbest gezinmeden çıkıp bir yere yerleş (otur, tırman…). durum: 'otur'|'poz'|'tirman'|'ozel' */
    yerles({ x = K.x, y = K.y, z = K.z, yaw = K.yaw, durum = 'otur', oturak = .44, poz, ...o }) { yol = null; vx = vz = K.hiz = K.yan = K.ivme = 0; Object.assign(K, { x, y, z, yaw, durum, oturak }); K.poz = poz || (durum === 'otur' ? 'sit' : 'idle'); K.c.play(K.poz, durum === 'otur' ? { seat: oturak / BOY, fade: .3, ...o } : { fade: .25, ...o }); },
    /** Yerleşmeden kalk; konum verilirse oraya */ kalk(x, z) { if (K.durum === 'gez') return; K.durum = 'gez'; K.poz = 'adaGez'; if (x !== undefined) { K.x = x; K.z = z; } const p = arazi.it(K.x, K.z, .3, K.y); K.x = p.x; K.z = p.z; K.y = arazi.yer(K.x, K.z, K.y); K.c.play('adaGez', { fade: .25 }); },
    /** her kare: (ix, iz) dünya yönünde istek, boyu 0..1 (0,55'ten sonrası koşu) */
    yuru(ix, iz, dt) {
      if (K.durum !== 'gez') { K.hiz = 0; return; } let m = Math.hypot(ix, iz); if (m > .01 && yol) { yol = null; varis = null; }
      if (yol) { let h = yol[yi], dx = h[0] - K.x, dz = h[1] - K.z, d = Math.hypot(dx, dz); const son = yi === yol.length - 1; if (d < (son ? .16 : .38)) { if (son) { yol = null; const f = varis; varis = null; f?.(true); } else yi++; } else { let kal = d; for (let i = yi; i < yol.length - 1; i++) kal += Math.hypot(yol[i + 1][0] - yol[i][0], yol[i + 1][1] - yol[i][1]); m = clamp(kal / 1.4, .32, 1); ix = dx / d * m; iz = dz / d * m; } if (yol) { py += dt; if (py > .5) { py = 0; const g = Math.hypot(K.x - sx, K.z - sz); sx = K.x; sz = K.z; if (g < .12 && ++takil > 2) { yol = null; const f = varis; varis = null; f?.(false); } } } }
      if (!yol && m <= .01) ix = iz = m = 0; if (m > 1) { ix /= m; iz /= m; m = 1; } const hz = (m < .02 ? 0 : m < .55 ? YURU * m / .55 : mix(YURU, KOS, (m - .55) / .45)) * (K.agir ?? 1); const kx = m ? ix / m * hz : 0, kz = m ? iz / m * hz : 0, e = 1 - exp(-(m ? 13 : 17) * dt), ox = vx, oz = vz; vx += (kx - vx) * e; vz += (kz - vz) * e; const v0 = Math.hypot(vx, vz); if (v0 < .015 && !m) vx = vz = 0;
      if (vx || vz) { const n = max(1, Math.ceil(v0 * dt / .12)), h = dt / n, ax = K.x, az = K.z; for (let i = 0; i < n; i++) { const p = arazi.it(K.x + vx * h, K.z + vz * h, .3, K.y), yy = arazi.yer(p.x, p.z, K.y), dy = yy - arazi.yer(K.x, K.z, K.y); if (abs(dy) > .55) break; K.x = p.x; K.z = p.z; } const g = dt > 0 ? Math.hypot(K.x - ax, K.z - az) / dt : 0; K.hiz += (min(g, v0) - K.hiz) * (1 - exp(-20 * dt)); if (m > .02 && v0 > .1) { const hy = Math.atan2(kx, kz), dy = Math.atan2(sin(hy - K.yaw), cos(hy - K.yaw)), q = dy * (1 - exp(-(12 + 3 * (KOS - min(KOS, v0))) * dt)); K.yaw += q; const yn = dt > 0 ? clamp(q / dt * K.hiz * .05, -1, 1) : 0; K.yan += (yn - K.yan) * (1 - exp(-9 * dt)); } else K.yan *= exp(-9 * dt); } else { K.hiz *= exp(-22 * dt); if (K.hiz < .02) K.hiz = 0; K.yan *= exp(-9 * dt); }
      const iv = dt > 0 ? clamp((Math.hypot(vx, vz) - Math.hypot(ox, oz)) / dt / 14, -1, 1) : 0; K.ivme += (iv - K.ivme) * (1 - exp(-10 * dt)); const y = arazi.yer(K.x, K.z, K.y); K.y += (y - K.y) * (1 - exp(-24 * dt)); if (abs(y - K.y) > .25) K.y = y - Math.sign(y - K.y) * .25;
    },
  });
  let son = 0; const sirala = () => [Math.round(ctx.now()), +K.x.toFixed(3), +K.y.toFixed(3), +K.z.toFixed(3), +K.yaw.toFixed(3), +K.hiz.toFixed(2), K.durum === 'gez' ? 0 : K.durum === 'otur' ? 1 : K.durum === 'tirman' ? 2 : 3, K.poz, +K.oturak.toFixed(2), K.esya || 0];
  /** Partnere yayınla (30 Hz; duruyorken 4 Hz) */ K.yayinla = (t, zorla) => { if (zorla) son = 0; const ara = K.hiz > .01 || K.durum !== 'gez' ? 33 : 250; if (t - son < ara) return; son = t; ctx.state('k', sirala()); };
  return K;
}

/** Partner: gelen konumlar arasında ara değer; kopukluk olursa hızıyla biraz sürdürür */
export function createEs(ctx, stage, arazi) {
  const K = ortak(ctx, stage, arazi, ctx.partnerRole), N_ = 16, T = new Float64Array(N_), V = new Float32Array(N_ * 5); let n = 0, bas = 0, gec = 140, ara = 50, son = 0, ilk = true, mod = 0; K.gizli = true; K.var = false; K.gecikme = () => gec;
  ctx.onState('k', a => {
    if (!Array.isArray(a) || !Number.isFinite(a[0])) return; const t = a[0]; if (n && t < T[(bas + n - 1) % N_] - 3000) n = 0; /* saat düzeldi: eski sıra geçersiz */ if (n && t <= T[(bas + n - 1) % N_]) return; const now = ctx.now(); if (son) { const d = clamp(now - son, 5, 400); ara += (d - ara) * .1; } son = now; const g = clamp(now - t, 0, 600), ist = clamp(g + ara * 1.25 + 18, 70, 420); gec += (ist - gec) * (ist > gec ? .25 : .03);
    if (n === N_) { bas = (bas + 1) % N_; n--; } const i = (bas + n++) % N_; T[i] = t; for (let k = 0; k < 5; k++) V[i * 5 + k] = +a[k + 1] || 0; if (ilk) { ilk = false; K.x = a[1]; K.y = a[2]; K.z = a[3]; K.yaw = a[4]; } K.var = true; K.esya = a[9] || null;
    const m = a[6]; if (m !== mod || m && a[7] !== K.poz) { mod = m; K.durum = m === 0 ? 'gez' : m === 1 ? 'otur' : m === 2 ? 'tirman' : 'poz'; K.poz = a[7]; K.oturak = a[8]; if (!K.birlik) K.c.play(m === 0 ? 'adaGez' : a[7], m === 1 ? { seat: a[8] / BOY, fade: .3 } : { fade: .25 }); }
  });
  K.kare = dt => {
    const g = ctx.partnerHere && K.var; K.gizli = !g; if (!ctx.partnerHere) { K.var = false; ilk = true; n = 0; } if (!g) { K.g.visible = false; /* ayrılan partnerin gövdesi adada dikili kalmasın */ K.hiz = 0; return; } const t = ctx.now() - gec; while (n > 2 && T[(bas + 1) % N_] < t) { bas = (bas + 1) % N_; n--; }
    if (!K.birlik) { const a = bas, b = (bas + 1) % N_, x0 = K.x, z0 = K.z; let X, Y, Z, W; if (n < 2) { X = V[a * 5]; Y = V[a * 5 + 1]; Z = V[a * 5 + 2]; W = V[a * 5 + 3]; } else { const s = T[b] - T[a]; let k = (t - T[a]) / s; if (T[b] < t) k = 1 + min(180, t - T[b]) / s * (V[b * 5 + 4] > .05 ? 1 : 0); k = max(0, k); const dx = V[b * 5] - V[a * 5], dz = V[b * 5 + 2] - V[a * 5 + 2]; if (dx * dx + dz * dz > 16) k = 1; X = V[a * 5] + dx * k; Y = V[a * 5 + 1] + (V[b * 5 + 1] - V[a * 5 + 1]) * k; Z = V[a * 5 + 2] + dz * k; const w = V[b * 5 + 3] - V[a * 5 + 3]; W = V[a * 5 + 3] + Math.atan2(sin(w), cos(w)) * min(k, 1.3); }
      const uz = Math.hypot(X - K.x, Z - K.z), e = uz > 4 ? 1 : 1 - exp(-26 * dt); K.x += (X - K.x) * e; K.z += (Z - K.z) * e; const hy = mod === 0 ? arazi.yer(K.x, K.z, Y) : Y; K.y += ((abs(hy - Y) > .8 ? Y : hy) - K.y) * (uz > 4 ? 1 : 1 - exp(-20 * dt)); const dw = Math.atan2(sin(W - K.yaw), cos(W - K.yaw)); K.yaw += dw * (1 - exp(-16 * dt)); const v = dt > 0 ? Math.hypot(K.x - x0, K.z - z0) / dt : 0; K.hiz += (min(v, 6) - K.hiz) * (1 - exp(-12 * dt)); if (K.hiz < .04) K.hiz = 0; K.yan += (clamp(dw * K.hiz * .5, -1, 1) - K.yan) * (1 - exp(-6 * dt)); }
    K.ciz(dt);
  };
  return K;
}
