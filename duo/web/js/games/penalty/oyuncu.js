// Futbolcular: çiftin chibi hâlleri, formalı. Üstüne futbol pozları (koşu, vuruş, dalış, sevinç) kemik düzeyinde bindirilir.
import { THREE, blobShadow } from '../../shared/gfx3d.js';
import { createChibi } from '../../shared/chibi.js';
import { lookOf, lookData } from '../../shared/items.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, damp, smooth, invLerp } from '../../core/util.js';
import { dalis, KOSU, CALIM } from './kural.js';
import { RENK } from './saha.js';
const { sin, cos, abs, min, max, PI, atan2, hypot } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c);
export const BOY = 1.1; // karakter ölçeği
const T1 = .208, T2 = .19, KALCA = .5;
/** Anahtar kareler: [[t, değer]…] */
const anahtar = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], smooth(invLerp(K[i - 1][0], K[i][0], t))); return K[K.length - 1][1]; };
const VUR = { // vuruş anı = 0
  tR: [[-.42, 0], [-.21, 1.0], [-.09, .6], [0, -.38], [.12, -1.45], [.3, -1.2], [.6, -.15], [.8, 0]], sR: [[-.42, .5], [-.21, 1.65], [-.09, 1.55], [0, .22], [.12, .04], [.3, .25], [.6, .3], [.8, 0]], fR: [[-.3, 0], [-.18, .55], [.12, .5], [.5, 0]],
  tL: [[-.42, 0], [-.2, -.34], [0, -.16], [.2, .05], [.6, 0]], sL: [[-.42, 0], [-.2, .55], [0, .34], [.14, .06], [.6, 0]], sx: [[-.42, .05], [-.2, -.2], [0, .14], [.16, -.05], [.6, 0]], sy: [[-.42, 0], [-.2, -.42], [.14, .42], [.6, 0]], w: [[-.42, 0], [-.27, 1], [.45, 1], [.8, 0]] };

function eldivenGeo(c1, c2) {
  const L = [], ek = (g, c, m) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), k = C(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); if (m) g.applyMatrix4(m); L.push(g); }, M = (x, y, z, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), V(sx, sy, sz));
  ek(new THREE.SphereGeometry(.062, 16, 12), c1, M(0, .045, 0, 0, 1.08, 1.05, .62)); ek(new THREE.CylinderGeometry(.046, .052, .05, 16), c2, M(0, -.022, 0, 0, 1, 1, .8)); ek(new THREE.TorusGeometry(.048, .009, 8, 20).rotateX(PI / 2), '#ffd27a', M(0, .003, 0, 0, 1, 1, .8));
  for (const [x, l, r] of [[-.045, .040, .16], [-.016, .052, .05], [.015, .050, -.06], [.043, .036, -.18]]) ek(new THREE.CapsuleGeometry(.0165, l, 4, 10), c1, M(x + sin(-r) * .03, .115 + l * .3, 0, r)); ek(new THREE.CapsuleGeometry(.018, .036, 4, 10), c1, M(.072, .055, .006, -.75)); ek(new THREE.SphereGeometry(.040, 14, 10), c2, M(0, .052, .022, 0, 1, 1, .6)); return mergeGeometries(L);
}
/** Oyuncunun forması: mağazadaki yüz/saç korunur, üstü başı futbolcu */
export function forma(store, rol, avatar) {
  const l = lookOf(store, rol, avatar), R = RENK[rol], acc = (l.accessory || []).filter(a => ['gozluk', 'bere', 'kurdele', 'kedi', 'cicek', 'tac'].includes(a.type || a)); if (l.kind === 'girl' && l.hairStyle === 'uzun' && !store.get('isl/look/' + rol)?.hairStyle) l.hairStyle = 'atkuyrugu'; // koşarken saç toplu
  return { ...l, accessory: acc, top: { type: 'tisort', color: R.f, color2: R.b, trim: R.b, pattern: 'bant', print: 'yildiz' }, bottom: { type: 'sort', color: R.k, trim: R.f, belt: R.k, pattern: 'yok' }, shoes: { type: 'spor', color: '#f7f9ff', sole: '#ffd27a', accent: R.a, trim: R.a } };
}
export const cinsi = (store, rol, avatar) => lookData(store, rol, avatar).kind;

export function kurOyuncu(stage, rol, look) {
  const R = RENK[rol], can = createChibi({ ...look, rim: R.a, rimPower: .95 }), G = can.group; G.scale.setScalar(BOY); stage.scene.add(G); const golge = blobShadow({ size: 1.0, opacity: .55 }); stage.scene.add(golge);
  const B = {}; for (const n of ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR']) B[n] = can.bone(n);
  const r0 = {}, yon = {}; for (const s of 'LR') { const a = B['arm' + s].userData.r, f = B['fore' + s].userData.r, h = B['hand' + s].userData.r; yon['a' + s] = f.clone().sub(a).normalize(); yon['f' + s] = h.clone().sub(f).normalize(); r0['f' + s] = B['fore' + s].position.clone(); r0['h' + s] = B['hand' + s].position.clone(); yon['l' + s] = r0['f' + s].length() + r0['h' + s].length(); }
  // tozluk + eldiven
  const tm = new THREE.MeshLambertMaterial({ color: R.f }), tb = new THREE.MeshLambertMaterial({ color: R.b }), tg = new THREE.CylinderGeometry(.052, .043, .125, 14), tg2 = new THREE.CylinderGeometry(.0545, .053, .022, 14); for (const s of 'LR') { const a = new THREE.Mesh(tg, tm), b = new THREE.Mesh(tg2, tb); a.position.y = -.098; b.position.y = -.043; a.castShadow = true; B['shin' + s].add(a, b); }
  const em = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: C(R.a).multiplyScalar(.0) }), eg = eldivenGeo('#f6f9ff', R.f), el = {}; for (const s of 'LR') { const g = new THREE.Mesh(eg, em); g.quaternion.setFromUnitVectors(V(0, 1, 0), yon['f' + s]); if (s === 'L') g.scale.x = -1; g.castShadow = true; const p = new THREE.Group(); p.add(g); B['hand' + s].add(p); el[s] = p; p.visible = false; }
  G.traverse(o => o.layers.enable(1));
  const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), e = new THREE.Euler(), v = V(), v2 = V(), v3 = V(), m4 = new THREE.Matrix4(), dl = {}; let T = Math.random() * 9, mod = 'bos', S = {}, boyut = 1, esne = 1, sonX = 0, hizX = 0, faz = 0, ytk = 0;
  const ac = (n, x, y, z, w = 1) => { q.setFromEuler(e.set(x, y, z, 'YXZ')); B[n].quaternion.slerp(q, w); };
  /** Kolu göğüs uzayında bir yöne düz uzat (bukum: dirsek), uz: dünya hedefi verilirse kol oraya kadar esner */
  function kol(s, dx, dy, dz, w = 1, buk = 0) { const m = s === 'L' ? 1 : -1; v.set(dx * m, dy, dz).normalize(); q.setFromUnitVectors(yon['a' + s], v); q3.copy(B['arm' + s].quaternion).slerp(q, w); B['arm' + s].quaternion.copy(q3); if (buk) v.applyAxisAngle(v2.set(0, 0, 1), buk * m); q.setFromUnitVectors(yon['f' + s], v); q.premultiply(q2.copy(q3).invert()); B['fore' + s].quaternion.slerp(q, w); B['hand' + s].quaternion.slerp(q2.identity(), w); }
  function uzat(s, hedef, w = 1, enCok = 2.6) { const a = B['arm' + s]; B.chest.updateWorldMatrix(true, false); v.copy(hedef).applyMatrix4(m4.copy(B.chest.matrixWorld).invert()).sub(a.position); const L = v.length() || 1, k = clamp((L - .05) / yon['l' + s], .82, enCok); v.divideScalar(L); q.setFromUnitVectors(yon['a' + s], v); a.quaternion.slerp(q, w); q2.setFromUnitVectors(yon['f' + s], v).premultiply(q3.copy(a.quaternion).invert()); B['fore' + s].quaternion.slerp(q2, w); B['hand' + s].quaternion.slerp(q3.identity(), w); const g = lerp(1, k, w); B['fore' + s].position.copy(r0['f' + s]).multiplyScalar(g); B['hand' + s].position.copy(r0['h' + s]).multiplyScalar(g); return g; }
  const kolSifir = () => { for (const s of 'LR') { B['fore' + s].position.copy(r0['f' + s]); B['hand' + s].position.copy(r0['h' + s]); } };
  /** Bacak açılarına göre kalçayı indir: alttaki ayak yere bassın */
  function bacak(tL, sL, tR, sR, ac1, w = 1, fL, fR) { ac('thighL', tL, 0, ac1, w); ac('shinL', sL, 0, 0, w); ac('footL', fL ?? -(tL + sL), .1, 0, w); ac('thighR', tR, 0, -ac1, w); ac('shinR', sR, 0, 0, w); ac('footR', fR ?? -(tR + sR), -.1, 0, w); const u = (a, b) => (T1 * cos(a) + T2 * cos(a + b)) * cos(ac1); B.hips.position.y += (max(u(tL, sL), u(tR, sR)) - T1 - T2 + .008) * w; }
  const diz = w => { ac('thighL', -.12, 0, .12, w); ac('thighR', -.12, 0, -.12, w); ac('shinL', 1.68, 0, 0, w); ac('shinR', 1.68, 0, 0, w); ac('footL', .9, 0, 0, w); ac('footR', .9, 0, 0, w); B.hips.position.y -= .155 * w; };

  const O = {
    rol, can, G, golge, el, get mod() { return mod; }, get S() { return S; },
    eldiven(v) { el.L.visible = el.R.visible = v; }, dev(v) { S.dev = v; ytk = v ? 1 : 0; boyut = 1; em.emissive.copy(C(v ? '#ffb03a' : '#000000')).multiplyScalar(v ? .55 : 0); }, gizle(v) { G.visible = !v; golge.visible = !v; },
    // ── durumlar ──
    bekle(x, z, yaw, anim = 'idle', o) { mod = 'bos'; S = { x, z, yaw, dev: S.dev }; G.position.set(x, 0, z); G.rotation.set(0, yaw, 0); can.play(anim, o); },
    /** yürüyerek yerine git */ git(x, z, yaw, sure = 1) { S = { x0: G.position.x, z0: G.position.z, x, z, yaw, t: 0, sure, dev: S.dev }; mod = 'git'; const h = hypot(x - S.x0, z - S.z0) / sure / BOY; can.play(h > 1.3 ? 'run' : 'walk', { speed: h }); },
    kaleci(x = 0) { if (mod !== 'kaleci') { mod = 'kaleci'; S = { x, d: null, tau: -9, saka: 0, sT: 0, dev: S.dev }; can.play('idle', { fade: .2 }); G.position.set(x, 0, .02); sonX = x; } return S; },
    sutor(A) { mod = 'sutor'; S = { A, tau: -9, yon: null, cal: -1, bx: A.bx, bz: A.bz }; const a = atan2(-A.bx, -A.bz), il = [sin(a), cos(a)], sol = [cos(a), -sin(a)]; // il: kaleye doğru, sol: şutörün solu
      S.a = a; S.bas = [A.bx - il[0] * 1.8 + sol[0] * .56, A.bz - il[1] * 1.8 + sol[1] * .56]; S.bit = [A.bx - il[0] * .10 + sol[0] * .23, A.bz - il[1] * .10 + sol[1] * .23]; S.il = il; can.play('idle', { fade: .25 }); return S; },
    sevin(v = 0, o = {}) { mod = 'sevin'; S = { v, t: 0, x: G.position.x, z: G.position.z, yaw: G.rotation.y, dev: S.dev, ...o }; can.setEmotion(v === 2 ? 'love' : 'laugh', 0); if (v === 1) can.play('dance', { emotion: false }); else if (v === 2) can.play('cheer', { emotion: false }); else if (v === 3) can.play('run', { speed: 2.6 }); else can.play('idle'); },
    uzul(v = 0) { mod = 'uzul'; S = { v, t: 0, x: G.position.x, z: G.position.z, yaw: G.rotation.y, r0: G.rotation.z, y0: G.position.y, dev: S.dev }; can.play('sad', { emotion: false }); can.setEmotion('sad', 0); },
    saka(k) { if (mod === 'kaleci') { S.saka = k; S.sT = .001; } }, bak(t) { can.setLook(t); }, yuz(n, s = 0) { can.setEmotion(n, s); },
    kafa: o => can.headTop(o),
    update(dt) {
      T += dt; if (mod === 'kaleci' && S.d && S.tau > S.d.t) can.play('idle'); can.update(dt); kolSifir(); boyut = damp(boyut, ytk ? 2.05 : 1.12, 7, dt); for (const s of 'LR') el[s].scale.setScalar(boyut * (ytk ? 1 + sin(T * 9) * .03 : 1)); let gy = 0, gx = G.position.x, gz = G.position.z, gb = 1;
      if (mod === 'git') { S.t += dt; const u = clamp(S.t / S.sure), k = smooth(u); G.position.set(lerp(S.x0, S.x, k), 0, lerp(S.z0, S.z, k)); const dy = atan2(S.x - S.x0, S.z - S.z0), son = invLerp(.75, 1, u); G.rotation.set(0, dy + atan2(sin(S.yaw - dy), cos(S.yaw - dy)) * son, 0); if (u >= 1) { mod = 'bos'; can.play('idle', { fade: .2 }); } }
      else if (mod === 'kaleci') {
        const D = S.d, uc = D && D.t != null && S.tau > D.t; hizX = damp(hizX, dt > 0 ? (S.x - sonX) / dt : 0, 12, dt); sonX = S.x; faz += abs(hizX) * dt * 7;
        if (!uc) { G.position.set(S.x, 0, .02); G.rotation.set(0, 0, 0); let w = 1; if (S.sT > 0) { S.sT += dt; const u = S.sT / 1.15; w = 1 - min(1, sin(clamp(u) * PI) * 3); if (u >= 1) S.sT = 0; }
          const zp = S.tau > -9 ? abs(sin(T * 9)) * .030 * clamp((S.tau + 1.2) * 1.2) : 0, yr = clamp(abs(hizX) / 1.2), a = sin(faz) * yr, hv = sin(T * 2.6) * .02; B.hips.position.y += zp; bacak(-.62 - max(0, a) * .3, 1.02 + max(0, a) * .4, -.62 - max(0, -a) * .3, 1.02 + max(0, -a) * .4, .24 + abs(a) * .10, w); ac('spine', .20, 0, -hizX * .05, w); ac('chest', .10, 0, 0, w); B.head.quaternion.multiply(q.setFromEuler(e.set(-.22 * w, 0, 0))); kol('L', .86, -.18 + hv, .52, w, .55); kol('R', .86, -.18 - hv, .52, w, .55);
          if (S.sT > 0) { const k = 1 - w, u = S.sT; if (S.saka === 1) { kol('L', .35, .95 + sin(u * 22) * .12, .15, k, sin(u * 22) * .3); kol('R', .35, .95 + sin(u * 22 + PI) * .12, .15, k, sin(u * 22 + PI) * .3); B.hips.position.y += abs(sin(u * 11)) * .09 * k; } else if (S.saka === 2) { ac('hips', 0, sin(u * 13) * .5, sin(u * 13) * .16, k); ac('spine', 0, 0, -sin(u * 13) * .2, k); kol('L', .9, sin(u * 13) * .5, .3, k, .6); kol('R', .9, -sin(u * 13) * .5, .3, k, .6); } else { const gd = S.saka === 3 ? 1 : -1; kol(gd > 0 ? 'L' : 'R', 1, .12, .1, k); kol(gd > 0 ? 'R' : 'L', .5, -.5, .4, k, 1.2); ac('spine', 0, gd * .25, 0, k); } } }
        else { // dalış: gövde uçar, kollar topa kadar esner
          dalis(D, S.tau, dl); const g = dl.g || 0, h = KALCA * BOY, r = dl.rot; G.rotation.set(0, 0, r); G.position.set(dl.bx + sin(r) * h, dl.by - cos(r) * h, .06); const k = dl.k; ac('hips', 0, 0, 0, 1);
          if (g) { const yer = dl.faz === 'dus' || dl.faz === 'yer' ? 1 : 0, ust = g > 0 ? 'R' : 'L', alt = g > 0 ? 'L' : 'R'; ac('thigh' + ust, -.25 - .5 * k * (1 - yer * .5), 0, (ust === 'L' ? 1 : -1) * .28 * k, 1); ac('shin' + ust, .55 + .5 * k, 0, 0, 1); ac('thigh' + alt, .25 * k, 0, 0, 1); ac('shin' + alt, .28, 0, 0, 1); ac('foot' + ust, .4, 0, 0, 1); ac('foot' + alt, .5, 0, 0, 1); ac('spine', .05, g * .18 * k, 0, 1); }
          else if (D.y > 1) bacak(-.3 * (1 - k), .5, .1, .35 + k * .5, .12, 1, .3, .3); else { bacak(-1.35, 1.9, -1.35, 1.9, .5, k); ac('spine', .55 * k, 0, 0, k); }
          v3.set(dl.gx, dl.gy, .20); if (S.top && S.tut) v3.lerp(S.top, S.tut); G.updateMatrixWorld(true); const ar = .10 * (S.dev ? 1.9 : 1); v2.set(-cos(r) * ar, -sin(r) * ar, 0); uzat('L', v3.clone().sub(v2), min(1, k * 1.6), 3.4); uzat('R', v3.clone().add(v2), min(1, k * 1.6), 3.4); B.head.quaternion.multiply(q.setFromEuler(e.set(-.15, 0, g * -.25 * k))); gy = dl.by - .2; gx = dl.bx; gb = 1.2; } }
      else if (mod === 'sutor') {
        const t = S.tau, A = S.A, basla = t > -KOSU, u = clamp((t + KOSU) / (KOSU - .06)), k = u * u * (1.55 - .55 * u); let x = lerp(S.bas[0], S.bit[0], k), z = lerp(S.bas[1], S.bit[1], k); if (t > 0) { const g = .62 * (1 - Math.exp(-t * 3.2)); x += S.il[0] * g; z += S.il[1] * g; }
        const hz = dt > 0 ? hypot(x - G.position.x, z - G.position.z) / dt : 0; S.hz = damp(S.hz || 0, basla ? min(hz, 5) : 0, 14, dt); const kosuyor = basla && t < -.06 && S.cal < 0; if (kosuyor !== S.ks) { S.ks = kosuyor; can.play(kosuyor ? 'run' : 'idle', { fade: kosuyor ? .14 : .16, speed: 2 }); } if (kosuyor) can.setSpeed(max(.9, S.hz / BOY)); G.position.set(x, 0, z);
        const yy = atan2(S.bit[0] - S.bas[0], S.bit[1] - S.bas[1]), df = S.yon != null ? clamp(atan2(sin(S.yon - S.a), cos(S.yon - S.a)) * 2.6, -.7, .7) : 0, hy = S.a + df, w = smooth(invLerp(-.26, -.02, t)), dy = basla ? yy + atan2(sin(hy - yy), cos(hy - yy)) * w : S.a + atan2(sin(yy - S.a), cos(yy - S.a)) * .3; G.rotation.set(0, dy, 0);
        const vw = anahtar(VUR.w, t); if (vw > 0 && basla) { const f = n => anahtar(VUR[n], t); bacak(f('tL'), f('sL'), f('tR'), f('sR'), .10, vw, -(f('tL') + f('sL')), f('fR')); ac('spine', f('sx'), f('sy'), 0, vw); ac('chest', 0, f('sy') * .5, -df * .45 * w, vw); if (df) { B.hips.quaternion.multiply(q.setFromEuler(e.set(0, 0, -df * .22 * w))); B.head.quaternion.multiply(q.setFromEuler(e.set(0, df * .7 * w, 0))); } /* gövde vuracağı yöne açılır: kalecinin okuyabileceği tek ipucu */ const g = smooth(invLerp(-.2, .15, t)); kol('L', lerp(.9, .8, g), lerp(.30, -.12, g), lerp(.45, -.55, g), vw, .25); kol('R', lerp(.7, .8, g), lerp(-.35, .1, g), lerp(-.6, .6, g), vw, .3); }
        if (S.cal >= 0) { const c = S.cal, k2 = sin(clamp(c) * PI) ** .6; bacak(-.55, .95, .1, .6, .14, k2); ac('spine', .18, sin(c * 9) * .22, 0, k2); kol('L', .95, .12 + sin(c * 16) * .3, .3, k2, .4); kol('R', .95, .12 - sin(c * 16) * .3, .3, k2, .4); B.head.quaternion.multiply(q.setFromEuler(e.set(0, sin(c * PI * 2) * .4, 0))); }
        if (S.isaret && t < -KOSU + .05) { S.iw = min(1, (S.iw || 0) + dt * 6); v3.copy(S.isaret); G.updateMatrixWorld(true); const sg = S.isaret.x > x ? 'R' : 'L'; uzat(sg, v3, S.iw, 1.25); } else S.iw = 0; }
      else if (mod === 'sevin') { S.t += dt; const t = S.t, w = clamp(t * 5); G.rotation.z = damp(G.rotation.z, 0, 9, dt); if (S.v === 0) { const yw = S.hy ?? 0; G.rotation.set(0, S.yaw + atan2(sin(yw - S.yaw), cos(yw - S.yaw)) * smooth(clamp(t * 3)), 0); const g = 1.7 * (1 - Math.exp(-t * 2.2)); G.position.set(S.x + sin(yw) * g, .0, S.z + cos(yw) * g); diz(smooth(clamp(t * 4.5))); ac('spine', -.28, 0, sin(t * 7) * .06, w); kol('L', .62, .8 + sin(t * 13) * .06, .1, w); kol('R', .62, .8 - sin(t * 13) * .06, .1, w); B.head.quaternion.multiply(q.setFromEuler(e.set(-.3 * w, 0, 0))); }
        else if (S.v === 3) { const a = t * 1.9, r = .9; G.position.set(S.x + sin(a) * r, 0, S.z + (1 - cos(a)) * r * (S.yz || 1)); G.rotation.set(0, atan2(cos(a), sin(a) * (S.yz || 1)), 0); const y = sin(t * 3) * .2; ac('spine', .1, 0, -.22 + y * .3, w); kol('L', 1, .10 + y, 0, w); kol('R', 1, .10 - y, 0, w); }
        else { G.position.y = damp(G.position.y, 0, 9, dt); G.rotation.y = S.yaw + atan2(sin((S.hy ?? 0) - S.yaw), cos((S.hy ?? 0) - S.yaw)) * smooth(clamp(t * 3)); } }
      else if (mod === 'uzul') { S.t += dt; const t = S.t, k = smooth(clamp((t - .1) * 2.2)); G.rotation.z = S.r0 * (1 - k); G.position.y = S.y0 * (1 - k); if (S.v === 0) { diz(k); ac('spine', .35, 0, 0, k); kol('L', .35, -.85, .4, k, .3); kol('R', .35, -.85, .4, k, .3); } else { kol('L', .52, .86, .10, k, 1.15); kol('R', .52, .86, .10, k, 1.15); ac('spine', -.08, sin(t * 2.2) * .18, 0, k); } }
      golge.position.x = gx === G.position.x ? G.position.x : gx; golge.position.z = gz; if (mod !== 'kaleci' || !S.d) { golge.position.x = G.position.x; golge.position.z = G.position.z; } golge.material.opacity = .55 * clamp(1 - gy * .5); golge.scale.setScalar(gb);
    },
    dispose() { can.dispose(); eg.dispose(); em.dispose(); tm.dispose(); tb.dispose(); tg.dispose(); tg2.dispose(); golge.removeFromParent(); golge.geometry.dispose(); golge.material.dispose(); },
  };
  return O;
}
