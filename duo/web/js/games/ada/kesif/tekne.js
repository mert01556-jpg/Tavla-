// Tekne turu: iki kişilik kürekli kayık. Süren çubukla yön verir, öteki yanında oturur; açıkta durunca iki kişi de olta atabilir.
// Süren 'kb' kanalından tekneyi yayınlar; iki telefon da oturanları kendi teknesinin üstüne koyar (yolcu kayıkta kaymaz).
import { THREE } from '../../../shared/gfx3d.js';
import { ys, aciF } from './araclar.js';
const { sin, cos, min, max, hypot, abs, PI, random: R } = Math, YER = [[0, .34, -.62], [0, .34, .42]], VM = 5.6, SINIR = 80;
const SER = { pos: [0, .08, 0], count: 3, color: '#e6f4fa', dir: [0, 1, 0], speed: [.5, 1.3], size: [.05, .12], life: [.3, .6], gravity: 5 };
export const FOK = [51.5, 25.5];

export function tekneci(X) {
  const { ada, ctx, stage } = X, { ben, es, kamera, kumanda, arazi, gun, dunya, veri, hud, etkilesim } = ada;
  const T = veri.tekne.map((q, i) => { const g = dunya.kayik[i], kr = [X.ag('kayikkurek'), X.ag('kayikkurek')]; for (const k of kr) { k.removeFromParent(); k.visible = true; k.rotation.order = 'YZX'; g.add(k); } return { i, g, kr, x: q[0], z: q[1], yaw: q[2] * PI / 180, ev: [q[0], q[1], q[2] * PI / 180], v: 0, dv: 0, evre: 0, bos: 9, A: -1, B: -1, k: 0, X: q[0], Z: q[1], W: q[2] * PI / 180, V: 0, tt: 0 }; });
  // dümen suyu: arkada açılan iki kol, tek ağ
  const wg = new THREE.BufferGeometry(), wp = new Float32Array(24 * 3), wc = new Float32Array(24 * 4), wi = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) { const a = k * 12 + i * 2; wi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } wg.setAttribute('position', new THREE.BufferAttribute(wp, 3)); wg.setAttribute('color', new THREE.BufferAttribute(wc, 4)); wg.setIndex(wi); const su = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); su.frustumCulled = false; su.renderOrder = 6; su.visible = false; stage.scene.add(su);
  let bm = null, kip = null, son = 0, uz0 = 6, t = 0, kork = 0, geceT = 0, ses = 0; const c1 = { x: 0, z: 0, yaw: 0 };
  const sur = b => b && b[ctx.role] === 0, dolu = (b, k) => b.A === k || b.B === k;
  const kati = (x, z) => { let h = max(arazi.toprak(x, z), arazi.yer(x, z)); const d = hypot(x - FOK[0], z - FOK[1]); if (d < 4.4) h = max(h, 4.4 - d); return h; };
  const yaz = () => ctx.send('ks', { t: 'bin', i: bm ? bm.i : -1, k: bm ? bm[ctx.role] : -1, p: bm && sur(bm) ? [bm.x, bm.z, bm.yaw] : 0 });
  function bin(b) { const k = dolu(b, 0) ? 1 : 0; if (dolu(b, k)) return; bm = b; b[ctx.role] = k; b.bos = 0; b.g.userData.serbest = true; uz0 = kamera.uz; kamera.uz = 8.6; kamera.pit = max(kamera.pit, .30); ben.yerles({ x: b.x, y: .4, z: b.z, yaw: b.yaw, durum: 'otur', oturak: .02 }); surKip(); yaz(); ctx.audio.sfx('thud', { vol: .5 }); if (k === 0) X.adim?.('tekne'); }
  function surKip() { const s = sur(bm); kip = X.kip({ ad: '', ipucu: s ? 'Çubukla yön ver' : `Kürekte ${X.adi()}, sen keyfine bak`, sinif: 'deniz' }); yanlar(); t = 0; }
  const yanlar = () => { if (!kip || !bm) return; kip.yanlar([X.manzara.fokYakin(bm) && ['kalp', 'Balık ver', X.manzara.besle], bm.v < .7 && acikta() && ['olta', 'Olta at', () => { X.kipKapat(); kip = null; X.balik.basla('acik'); }], ['kalk', kiyi() ? 'İn' : 'Dön', in_]]); };
  const acikta = () => arazi.toprak(bm.x, bm.z) < -1.2;
  /** Basılabilecek en yakın kıyı ya da iskele */ function kiyi() { let e = null, ed = 5; for (let i = 0; i < 20; i++) for (let r = 1.2; r < 4.6; r += .55) { const a = i * PI / 10, x = bm.x + sin(a) * r, z = bm.z + cos(a) * r, h = arazi.yer(x, z); if (h > .02 && h < 1.7 && arazi.acik(x, z) > .34 && r < ed) { ed = r; e = [x, z]; } } return e; }
  function in_() { const p = kiyi(); if (p) return cik(p); X.ortu(() => { const b = bm; if (!b) return; evine(b); cik([29.2, 24.8]); kamera.atla(); }); }
  function evine(b) { [b.x, b.z, b.yaw] = b.ev; b.v = b.dv = 0; b.X = b.x; b.Z = b.z; b.W = b.yaw; b.V = 0; b.k = 0; }
  function cik(p) { const b = bm; if (!b) return; if (sur(b)) yayin(b, true); b[ctx.role] = -1; bm = null; const k = kip; kip = null; k?.kapat(); ada.kilit = false; kamera.uz = uz0; ben.durum = 'otur'; ben.kalk(p[0], p[1]); ben.g.rotation.set(0, ben.yaw, 0); kamera.atla(); yaz(); }
  const yayin = (b, z) => { const n = performance.now(); if (!z && n - son < 60) return; son = n; ctx.state('kb', [b.i, +b.x.toFixed(2), +b.z.toFixed(2), +b.yaw.toFixed(3), +b.v.toFixed(2), +b.dv.toFixed(2), Math.round(ctx.now())]); };
  ctx.onState('kb', a => { const b = T[a?.[0]]; if (!b || sur(b)) return; [, b.X, b.Z, b.W, b.V, b.dV] = a; b.tt = clampG((ctx.now() - a[6]) / 1000); }); const clampG = v => max(0, min(.4, v));
  X.al.bin = m => { const o = ctx.partnerRole; for (const b of T) if (b[o] >= 0 && b.i !== m.i) { b[o] = -1; if (b === bm && b[ctx.role] === 1) { b[ctx.role] = 0; surKip(); yaz(); hud.bildir('Kürek sende', 'kayik'); } } es.birlik = m.i >= 0; if (m.i >= 0) { const b = T[m.i]; b[o] = m.k; b.bos = 0; b.g.userData.serbest = true; if (m.p) { [b.x, b.z, b.yaw] = m.p; [b.X, b.Z, b.W] = m.p; b.V = 0; } if (b === bm && b[ctx.role] === m.k) { if (ctx.role === 'B') { b.B = 1 - m.k; surKip(); } yaz(); } else if (b === bm) hud.bildir(`${X.adi()} yanına oturdu`, 'kalp'); es.c.play('sit', { seat: .02, fade: .3 }); } else { es.durum = 'gez'; es.c.play('adaGez', { speed: 0 }); es.g.rotation.set(0, es.yaw, 0); } };
  const bag = T.map(b => etkilesim.ekle({ id: 'tekne' + b.i, x: b.x, z: b.z, r: 2.75, ad: () => dolu(b, 0) || dolu(b, 1) ? 'Yanına bin' : 'Tekneye bin', ikon: 'kayik', oncelik: .6, git: b.i ? [28.75, 24.9] : [28.0, 27.4], kosul: () => ben.durum === 'gez' && !ben.esya && b.v < 1.2 && !(dolu(b, 0) && dolu(b, 1)), yap: () => bin(b) }));
  const yer3 = new THREE.Vector3();
  function oturt(K, b, k) { const s = YER[k]; yer3.set(s[0], s[1], s[2]).applyEuler(b.g.rotation).add(b.g.position); K.x = yer3.x; K.y = yer3.y; K.z = yer3.z; const w = b.g.rotation.y; K.yaw = w + ((K === ben ? X.balik.suda : X.balik.esTutar) ? (k ? 1.1 : -1.1) : 0); K.g.position.copy(yer3); K.g.rotation.set(b.g.rotation.x, K.yaw, b.g.rotation.z, 'YXZ'); K.bas.set(K.x, K.y + 1.1, K.z); }
  /** ellerin tuttuğu iki nokta */ const kt = [new THREE.Vector3(), new THREE.Vector3()];
  function kurek(b, dt) { const K = b.A === 0 ? (ctx.role === 'A' ? ben : es) : b.B === 0 ? (ctx.role === 'B' ? ben : es) : null, v = K ? min(1, b.v / 3.2) : 0; b.evre += dt * (1.2 + b.v * .62) * (v > .05 ? 1 : 0); const f = b.evre * PI, al = v * sin(f), ka = v * cos(f);
    for (let s = 0; s < 2; s++) { const m = b.kr[s], y = s ? -1 : 1; m.position.set(y * .50, .53, .02); m.rotation.set(0, s ? PI + al * .55 : -al * .55, (v > .05 ? -.20 + max(0, ka) * .34 : .16)); }
    if (K && !(K === ben && X.balik.suda) && !(K === es && X.balik.esTutar)) { for (let s = 0; s < 2; s++) { const y = s ? -1 : 1, o = kt[s]; o.set(y * (.50 - .42), .60 - ka * .05 * v, -.26 + al * .16).applyEuler(b.g.rotation).add(b.g.position); } if (!K._kr) { K._kr = 1; K.c.reach('L', () => kt[0]); K.c.reach('R', () => kt[1]); } if (v > .3 && ka < -.9 && (ses -= dt) < 0) { ses = .4; ada.ses.ton(240, 130, .22, 0, .05, 'sine'); for (const y of [1.4, -1.4]) { SER.pos[0] = b.x + cos(b.yaw) * y; SER.pos[2] = b.z - sin(b.yaw) * y; X.p.emit(SER); } } }
    for (const Q of [ben, es]) if (Q._kr && Q !== K) { Q._kr = 0; Q.c.reach('L', null); Q.c.reach('R', null); } else if (Q._kr && (Q === ben && X.balik.suda)) Q._kr = 0; }
  function suyu(b) { const k = min(1, b.v / 4) * .5, s = sin(b.yaw), c = cos(b.yaw); su.visible = k > .02; if (!su.visible) return; const gece = gun.gece; for (let y = 0; y < 2; y++) { const sg = y ? -1 : 1; for (let i = 0; i < 6; i++) { const u = i / 5, a = (y * 12 + i * 2), l = -1.0 - u * (2.4 + b.v * .95), w0 = .42 + u * (.6 + b.v * .24), w1 = w0 + .16 + u * .5, d = b.dv * u * u * -1.6 * sg * sg; for (let j = 0; j < 2; j++) { const w = (j ? w1 : w0) * sg + d, o = (a + j) * 3, q = (a + j) * 4; wp[o] = b.x + s * l + c * w; wp[o + 1] = .055; wp[o + 2] = b.z + c * l - s * w; const f = k * (1 - u) ** 1.3 * (j ? .35 : 1) * (i ? 1 : .4); wc[q] = f * (.85 - gece * .55); wc[q + 1] = f * (.95 - gece * .15); wc[q + 2] = f; wc[q + 3] = 1; } } } wg.attributes.position.needsUpdate = wg.attributes.color.needsUpdate = true; }

  return {
    get binik() { return !!bm; }, get surucu() { return sur(bm); }, T, yanim: () => (bm?.[ctx.role] === 1 ? 1 : -1), neresi() { c1.x = bm?.x ?? ben.x; c1.z = bm?.z ?? ben.z; c1.yaw = bm?.yaw ?? ben.yaw; return c1; }, bin: i => bin(T[i]),
    /** Olta bitince küreğe dön */ don() { if (!bm) return ben.kalk(); ben.yerles({ durum: 'otur', oturak: .02, yaw: bm.yaw }); surKip(); },
    partner(v) { if (v) { if (bm) yaz(); } else { es.birlik = false; es.g.rotation.set(0, 0, 0); for (const b of T) b[ctx.partnerRole] = -1; if (bm && bm[ctx.role] === 1) { bm[ctx.role] = 0; surKip(); } } },
    yavas() { for (let i = 0; i < 2; i++) { const b = T[i], uz = hypot(b.x - b.ev[0], b.z - b.ev[1]); bag[i].tasi(b.x, b.z); bag[i].o.git = uz < 2 ? (i ? [28.75, 24.9] : [28.0, 27.4]) : undefined; if (b.A < 0 && b.B < 0 && b.bos > 25 && b.bos < 1e3) { evine(b); b.bos = 1e4; b.g.userData.serbest = false; b.g.position.set(b.x, .1, b.z); b.g.rotation.set(0, b.yaw, 0); } } if (kip && bm) { if (kip.o.sinif === 'deniz') yanlar(); if (t > 7) kip.ipucu(''); } },
    kare(dt) {
      let any = false; for (const b of T) {
        const var_ = b.A >= 0 || b.B >= 0; if (!var_) { b.bos += dt; if (!b.g.userData.serbest) continue; b.v *= Math.exp(-1.5 * dt); } any = true;
        if (sur(b)) {
          let ix = 0, iz = 0; if (!X.balik.suda && !ada.sinema) { const y = kumanda.yon(); ix = y.x; iz = y.z; } const m = min(1, hypot(ix, iz)), h = m > .12 ? aciF(Math.atan2(ix, iz), b.yaw) : 0, dh = max(-1, min(1, h * 1.8)) * (m > .12 ? (.55 + min(1, b.v / 3) * .75) : 0); b.dv += (dh - b.dv) * ys(4, dt); b.yaw += b.dv * dt; const hv = m > .12 ? VM * m * max(.18, cos(min(PI / 2, abs(h) * .8))) : 0; b.v += (hv - b.v) * ys(hv > b.v ? .9 : .7, dt);
          const nx = b.x + sin(b.yaw) * b.v * dt, nz = b.z + cos(b.yaw) * b.v * dt; b.x = nx; b.z = nz; let vur = 0; for (let k = -1; k <= 1; k++) { const px = b.x + sin(b.yaw) * k * 1.2, pz = b.z + cos(b.yaw) * k * 1.2, q = kati(px, pz); if (q > -.30) { const e = .3, gx = kati(px + e, pz) - kati(px - e, pz), gz = kati(px, pz + e) - kati(px, pz - e), l = hypot(gx, gz) || 1, it = min(1.2 * dt + .02, (q + .30) * .5); b.x -= gx / l * it; b.z -= gz / l * it; vur = 1; } } if (vur && b.v > 1.4 && (kork -= dt) < 0) { kork = 1; ctx.haptic(18); ctx.audio.sfx('thud', { vol: .4 }); } if (vur) b.v *= Math.exp(-2.2 * dt);
          const r = hypot(b.x, b.z); if (r > SINIR) { const w = aciF(Math.atan2(-b.x, -b.z), b.yaw); b.yaw += w * ys(1.4, dt); b.x -= b.x / r * (r - SINIR) * ys(2, dt); b.z -= b.z / r * (r - SINIR) * ys(2, dt); if ((b.uy = (b.uy || 0) - dt) < 0) { b.uy = 9; hud.bildir('Buradan ötesi açık deniz, dönelim', 'kayik'); } }
          yayin(b);
        } else if (var_) { b.tt += dt; const p = min(.45, b.tt), hx = b.X + sin(b.W) * b.V * p, hz = b.Z + cos(b.W) * b.V * p, d = hypot(hx - b.x, hz - b.z), e = d > 8 ? 1 : ys(7, dt); b.x += (hx - b.x) * e; b.z += (hz - b.z) * e; b.yaw += aciF(b.W + (b.dV || 0) * p, b.yaw) * e; b.v += (b.V - b.v) * ys(6, dt); b.dv += ((b.dV || 0) - b.dv) * ys(6, dt); }
        t += dt; const g = b.g, z = performance.now() / 1000; g.position.set(b.x, .07 + sin(z * .9 + b.i * 2) * .045 + b.v * .008, b.z); g.rotation.set(sin(z * .83 + b.i * 3) * .02 - b.v * .011, b.yaw, sin(z * .7 + b.i) * .03 - b.dv * b.v * .022, 'YXZ'); kurek(b, dt);
        if (b[ctx.role] >= 0) { oturt(ben, b, b[ctx.role]); ben.hiz = b.v; } if (b[ctx.partnerRole] >= 0 && !es.gizli) oturt(es, b, b[ctx.partnerRole]);
        if (b === bm || !bm && b.v > .1) suyu(b);
      }
      if (!any) { if (su.visible) su.visible = false; for (const Q of [ben, es]) if (Q._kr) { Q._kr = 0; Q.c.reach('L', null); Q.c.reach('R', null); } }
      if (bm) { // gece yakamoz
        if (gun.gece > .75 && bm.v > 1.2 && (geceT += dt) > .07) { geceT = 0; X.p.emit({ pos: [bm.x - sin(bm.yaw) * (1 + R()), .06, bm.z - cos(bm.yaw) * (1 + R())], count: 2, colors: ['#58f0ff', '#8affea', '#4fc4ff'], speed: [.1, .5], size: [.05, .15], life: [.9, 2], jitter: 1.7 }); if ((bm.yk = (bm.yk || 0) + 1) === 70) X.sirBul('yakamoz'); } }
    },
  };
}
