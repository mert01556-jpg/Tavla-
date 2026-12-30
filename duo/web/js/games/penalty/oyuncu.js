// Futbolcular: çiftin chibi hâlleri, formalı. Üstüne futbol pozları (koşu, vuruş, dalış, sevinç) kemik düzeyinde bindirilir;
// durum değişince son poz saklanır ve yenisine yumuşakça karıştırılır (gec), hiçbir geçiş sıçramaz.
import { THREE, blobShadow } from '../../shared/gfx3d.js';
import { createChibi } from '../../shared/chibi.js';
import { lookOf, lookData } from '../../shared/items.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, damp, smooth, invLerp } from '../../core/util.js';
import { dalis, KOSU, CALIM } from './kural.js';
import { RENK } from './saha.js';
const { sin, cos, abs, min, max, PI, atan2, hypot, exp } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c);
export const BOY = 1.17, BAS = .80; // karakter ölçeği; baş biraz küçük: sporcu oranı, arkadan bakınca sahayı örtmez
const T1 = .208, T2 = .19, KALCA = .5;
/** Anahtar kareler: [[t, değer]…] */
const anahtar = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], smooth(invLerp(K[i - 1][0], K[i][0], t))); return K[K.length - 1][1]; };
const VUR = { // vuruş anı = 0. t: uyluk, s: baldır, f: ayak (R vuran, L basan); sx/sy/sz: gövde; w: ağırlık
  tR: [[-.44, 0], [-.22, 1.12], [-.09, .72], [0, -.42], [.11, -1.62], [.26, -1.42], [.5, -.35], [.74, 0]], sR: [[-.44, .5], [-.22, 1.75], [-.09, 1.62], [0, .20], [.10, .03], [.26, .30], [.5, .42], [.74, 0]], fR: [[-.3, 0], [-.18, .6], [.12, .55], [.46, 0]],
  tL: [[-.44, 0], [-.22, -.46], [-.05, -.22], [.12, .10], [.3, .12], [.6, 0]], sL: [[-.44, 0], [-.22, .42], [-.05, .42], [.12, .05], [.3, .35], [.6, 0]],
  sx: [[-.44, .08], [-.22, -.26], [0, .18], [.14, .10], [.32, -.10], [.7, 0]], sy: [[-.44, 0], [-.2, -.55], [.02, .10], [.16, .55], [.6, 0]], sz: [[-.44, 0], [-.16, .20], [.05, .24], [.3, .08], [.6, 0]], zip: [[.06, 0], [.2, .075], [.36, 0]], w: [[-.44, 0], [-.27, 1], [.46, 1], [.78, 0]] };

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

/** Bu oyunda saç arkadan ve yakından görünür: plastik parlaması kısılır, ince tel dokusu eklenir */
function sacDuzelt(m) { const eski = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { eski.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('hl=(cc*1.7+vB.rgb*.22+.018)', 'float te=ns(vec2(az*150.,r.y*9.))*.6+ns(vec2(az*90.+9.,r.y*22.))*.4; cc*=.74+.52*te; hl=(cc*1.2+vB.rgb*.14+.01)*(.55+.9*te)').replace('+chSpecC*(ty(1.)?.35:1.)', '+chSpecC*(ty(1.)?.35:ty(2.)?.12:1.)'); }; m.customProgramCacheKey = () => 'duo-chibi-penalti'; }
const KEM = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'], TUR = PI * 2;

export function kurOyuncu(stage, rol, look) {
  const R = RENK[rol], can = createChibi({ ...look, rim: R.a, rimPower: .8 }), G = can.group; G.scale.setScalar(BOY); G.rotation.order = 'YXZ'; stage.scene.add(G); sacDuzelt(can.material); const derin = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); can.mesh.customDepthMaterial = derin; // ortak gölge malzemesi iskeletli/iskeletsiz arasında gidip gelmesin
  const golge = blobShadow({ size: 1.0, opacity: .55 }); stage.scene.add(golge);
  const B = {}; for (const n of KEM) B[n] = can.bone(n); B.head.scale.setScalar(BAS);
  const r0 = {}, yon = {}; for (const s of 'LR') { const a = B['arm' + s].userData.r, f = B['fore' + s].userData.r, h = B['hand' + s].userData.r; yon['a' + s] = f.clone().sub(a).normalize(); yon['f' + s] = h.clone().sub(f).normalize(); r0['f' + s] = B['fore' + s].position.clone(); r0['h' + s] = B['hand' + s].position.clone(); yon['l' + s] = r0['f' + s].length() + r0['h' + s].length(); }
  // tozluk + eldiven
  const boya = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = C(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }, tm = new THREE.MeshLambertMaterial({ vertexColors: true }), tg = mergeGeometries([boya(new THREE.CylinderGeometry(.052, .043, .125, 12).translate(0, -.098, 0), R.f), boya(new THREE.CylinderGeometry(.0545, .053, .022, 12).translate(0, -.043, 0), R.b)]); for (const s of 'LR') B['shin' + s].add(new THREE.Mesh(tg, tm));
  const em = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: C('#000') }), eg = eldivenGeo('#f6f9ff', R.f), el = {}; for (const s of 'LR') { const g = new THREE.Mesh(eg, em); g.quaternion.setFromUnitVectors(V(0, 1, 0), yon['f' + s]); if (s === 'L') g.scale.x = -1; g.castShadow = true; const p = new THREE.Group(); p.add(g); B['hand' + s].add(p); el[s] = p; p.visible = false; }
  G.traverse(o => o.layers.enable(1));
  const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), e = new THREE.Euler(), v = V(), v2 = V(), v3 = V(), v4 = V(), m4 = new THREE.Matrix4(), dl = {}; let T = Math.random() * 9, mod = 'bos', S = {}, boyut = 1, sonX = 0, hizX = 0, faz = 0, ytk = 0;
  // ── poz karışımı: durum değişince son kareden yenisine ──
  const pz = new Float32Array(KEM.length * 4), pz0 = pz.slice(), hy = V(), hy0 = V(); let gt = 1, gs = 0;
  /** Son pozu sakla, `sure` sn'de yenisine geç (0: kesme) */
  const gec = (sure = .2) => { pz0.set(pz); hy0.copy(hy); gt = 0; gs = sure; };
  function karistir(dt) { if (gt < gs) { gt += dt; const w = smooth(clamp(gt / gs)); if (w < 1) { for (let i = 0; i < KEM.length; i++) { const b = B[KEM[i]].quaternion; q.fromArray(pz0, i * 4).slerp(b, w); b.copy(q); } B.hips.position.lerpVectors(hy0, B.hips.position, w); } } for (let i = 0; i < KEM.length; i++) B[KEM[i]].quaternion.toArray(pz, i * 4); hy.copy(B.hips.position); }
  const ac = (n, x, y, z, w = 1) => { q.setFromEuler(e.set(x, y, z, 'YXZ')); B[n].quaternion.slerp(q, w); }, ek = (n, x, y, z) => B[n].quaternion.multiply(q.setFromEuler(e.set(x, y, z, 'XYZ')));
  /** Kolu göğüs uzayında bir yöne uzat (buk: dirsek) */
  function kol(s, dx, dy, dz, w = 1, buk = 0) { const m = s === 'L' ? 1 : -1; v.set(dx * m, dy, dz).normalize(); q.setFromUnitVectors(yon['a' + s], v); q3.copy(B['arm' + s].quaternion).slerp(q, w); B['arm' + s].quaternion.copy(q3); if (buk) v.applyAxisAngle(v2.set(0, 0, 1), buk * m); q.setFromUnitVectors(yon['f' + s], v); q.premultiply(q2.copy(q3).invert()); B['fore' + s].quaternion.slerp(q, w); B['hand' + s].quaternion.slerp(q2.identity(), w); }
  /** Kolu dünya hedefine uzat; yetmezse biraz esner */
  function uzat(s, hedef, w = 1, enCok = 2.6) { const a = B['arm' + s]; B.chest.updateWorldMatrix(true, false); v.copy(hedef).applyMatrix4(m4.copy(B.chest.matrixWorld).invert()).sub(a.position); const L = v.length() || 1, k = clamp((L - .05) / yon['l' + s], .82, enCok); v.divideScalar(L); q.setFromUnitVectors(yon['a' + s], v); a.quaternion.slerp(q, w); q2.setFromUnitVectors(yon['f' + s], v).premultiply(q3.copy(a.quaternion).invert()); B['fore' + s].quaternion.slerp(q2, w); B['hand' + s].quaternion.slerp(q3.identity(), w); const g = lerp(1, k, w); B['fore' + s].position.copy(r0['f' + s]).multiplyScalar(g); B['hand' + s].position.copy(r0['h' + s]).multiplyScalar(g); return g; }
  const kolSifir = () => { B.foreL.position.copy(r0.fL); B.handL.position.copy(r0.hL); B.foreR.position.copy(r0.fR); B.handR.position.copy(r0.hR); };
  /** Bacak açılarına göre kalçayı indir: alttaki ayak yere bassın */
  function bacak(tL, sL, tR, sR, ac1, w = 1, fL, fR) { ac('thighL', tL, 0, ac1, w); ac('shinL', sL, 0, 0, w); ac('footL', fL ?? -(tL + sL), .1, 0, w); ac('thighR', tR, 0, -ac1, w); ac('shinR', sR, 0, 0, w); ac('footR', fR ?? -(tR + sR), -.1, 0, w); const c = cos(ac1), a = (T1 * cos(tL) + T2 * cos(tL + sL)) * c, b = (T1 * cos(tR) + T2 * cos(tR + sR)) * c; B.hips.position.y += (max(a, b) - T1 - T2 + .008) * w; }
  const diz = w => { ac('thighL', -.12, 0, .12, w); ac('thighR', -.12, 0, -.12, w); ac('shinL', 1.68, 0, 0, w); ac('shinR', 1.68, 0, 0, w); ac('footL', .9, 0, 0, w); ac('footR', .9, 0, 0, w); B.hips.position.y -= .155 * w; }, aci = a => atan2(sin(a), cos(a));

  // ── kaleci ──
  function hazirDur(dt) {
    G.position.set(S.x, 0, .02); G.rotation.set(0, 0, 0); let w = 1; if (S.sT > 0) { S.sT += dt; const u = S.sT / 1.15; w = 1 - min(1, sin(clamp(u) * PI) * 3); if (u >= 1) S.sT = 0; }
    // koşu boyunca yaylanır, vuruş anında iki ayağının üstüne konar: sıçramaya hazır
    const t = S.tau, ger = clamp((t + 1.1) * 1.4), ky = t > -.30 && t < .06 ? sin((t + .30) / .36 * PI) * .085 : 0, zp = t > -9 && t < -.30 ? abs(sin(T * 8.4)) * .03 * ger : 0, cok = t > -9 ? .16 * ger + (t > .02 ? .1 * smooth(clamp((t - .02) * 9)) : 0) : 0;
    const yr = clamp(abs(hizX) / 1.2), a = sin(faz) * yr, hv = sin(T * 2.6) * .02; B.hips.position.y += zp + ky; bacak(-.62 - cok - max(0, a) * .3, 1.02 + cok * 1.7 + max(0, a) * .4, -.62 - cok - max(0, -a) * .3, 1.02 + cok * 1.7 + max(0, -a) * .4, .24 + abs(a) * .10 + cok * .35, w); ac('spine', .20 + cok * .5, 0, -hizX * .05, w); ac('chest', .10, 0, 0, w); ek('head', (-.22 - cok * .6) * w, 0, 0); kol('L', .86, -.18 + hv + cok * .7, .52, w, .55); kol('R', .86, -.18 - hv + cok * .7, .52, w, .55);
    if (S.sT > 0) { const k = 1 - w, u = S.sT; if (S.saka === 1) { kol('L', .35, .95 + sin(u * 22) * .12, .15, k, sin(u * 22) * .3); kol('R', .35, .95 + sin(u * 22 + PI) * .12, .15, k, sin(u * 22 + PI) * .3); B.hips.position.y += abs(sin(u * 11)) * .09 * k; } else if (S.saka === 2) { ac('hips', 0, sin(u * 13) * .5, sin(u * 13) * .16, k); ac('spine', 0, 0, -sin(u * 13) * .2, k); kol('L', .9, sin(u * 13) * .5, .3, k, .6); kol('R', .9, -sin(u * 13) * .5, .3, k, .6); } else { const gd = S.saka === 3 ? 1 : -1; kol(gd > 0 ? 'L' : 'R', 1, .12, .1, k); kol(gd > 0 ? 'R' : 'L', .5, -.5, .4, k, 1.2); ac('spine', 0, gd * .25, 0, k); } }
  }
  /** Dalış: gövde uçar, göğüs topa döner, kollar uzanır; yere değince küçük bir sekme ve kayma */
  function ucusta(D) {
    dalis(D, S.tau, dl); const g = dl.g || 0, h = KALCA * BOY, r = dl.rot, k = dl.k, yer = dl.faz === 'dus' || dl.faz === 'yer' ? 1 : 0, ty = S.tau - D.t, sek = dl.faz === 'yer' ? max(0, sin((ty - .75) * 11)) * .05 * exp(-(ty - .75) * 5) : 0; G.rotation.set(0, 0, r); G.position.set(dl.bx + sin(r) * h, dl.by - cos(r) * h + sek, .06);
    if (g) { const u = clamp(ty * 3), ust = g > 0 ? 'R' : 'L', alt = g > 0 ? 'L' : 'R', m = ust === 'L' ? 1 : -1, cir = sin(ty * 15) * .16 * (1 - yer) * k; ac('hips', -.10 * k, -g * .34 * k, 0, 1); // üst dizini çeker, alt bacağı itişten sonra arkada uzatır
      ac('thigh' + ust, -.35 - .75 * k * (1 - yer * .55) + cir, 0, m * .30 * k, 1); ac('shin' + ust, .75 + .55 * k * (1 - yer * .4), 0, 0, 1); ac('thigh' + alt, lerp(-.5, .42, u) * (1 - yer * .5) - cir, 0, 0, 1); ac('shin' + alt, lerp(1.1, .16, u) + yer * .3, 0, 0, 1); ac('foot' + ust, .5, 0, 0, 1); ac('foot' + alt, .85, 0, 0, 1); ac('spine', -.10 * k, -g * .12 * k, g * .20 * k, 1); ac('chest', -.06 * k, 0, g * .10 * k, 1); }
    else { ac('hips', 0, 0, 0, 1); if (D.y > 1) bacak(-.3 * (1 - k), .5, .1, .35 + k * .5, .12, 1, .3, .3); else { bacak(-1.35, 1.9, -1.35, 1.9, .5, k); ac('spine', .55 * k, 0, 0, k); } }
    v3.set(dl.gx, dl.gy + sek, .20); if (S.top && S.tut) v3.lerp(S.top, S.tut); G.updateMatrixWorld(true); const ar = .10 * (S.dev ? 1.9 : 1); v4.set(v3.x + cos(r) * ar, v3.y + sin(r) * ar, v3.z); uzat('L', v4, min(1, k * 1.7), 3.4); v4.set(v3.x - cos(r) * ar, v3.y - sin(r) * ar, v3.z); uzat('R', v4, min(1, k * 1.7), 3.4); ek('head', -.18, -g * .2 * k, g * -.28 * k);
  }
  // ── şutör ──
  function sutorde(dt) {
    const t = S.tau, basla = t > -KOSU, u = clamp((t + KOSU) / KOSU), k = u * u * (1.55 - .55 * u); let x = lerp(S.bas[0], S.bit[0], k), z = lerp(S.bas[1], S.bit[1], k); if (t > 0) { const g = .95 * (1 - Math.exp(-t * 3.4)); x += S.il[0] * g; z += S.il[1] * g; }
    const kay = sin(u * PI) * .16 * (S.A.baraj ? .5 : 1); x += S.il[1] * kay; z -= S.il[0] * kay; // yay çizerek yaklaşır
    const hz = dt > 0 ? hypot(x - G.position.x, z - G.position.z) / dt : 0; S.hz = damp(S.hz || 0, basla ? min(hz, 5) : 0, 14, dt); const kosuyor = basla && t < -.06 && S.cal < 0; if (kosuyor !== S.ks) { S.ks = kosuyor; can.play(kosuyor ? 'run' : 'idle', { fade: kosuyor ? .14 : .2, speed: 2 }); } if (kosuyor) can.setSpeed(max(.9, S.hz / BOY)); G.position.set(x, 0, z);
    const yy = atan2(S.bit[0] - S.bas[0], S.bit[1] - S.bas[1]), df = S.yon != null ? clamp(aci(S.yon - S.a) * 2.6, -.7, .7) : 0, hyy = S.a + df, w = smooth(invLerp(-.26, -.02, t)), dy = basla ? yy + aci(hyy - yy) * w : S.a + aci(yy - S.a) * .3; G.rotation.set(0, dy, 0);
    const vw = basla ? anahtar(VUR.w, t) : 0; if (vw > 0) { const tL = anahtar(VUR.tL, t), sL = anahtar(VUR.sL, t), sy = anahtar(VUR.sy, t), sz = anahtar(VUR.sz, t); bacak(tL, sL, anahtar(VUR.tR, t), anahtar(VUR.sR, t), .10, vw, -(tL + sL), anahtar(VUR.fR, t)); B.hips.position.y += anahtar(VUR.zip, t); ac('spine', anahtar(VUR.sx, t), sy, sz * .7, vw); ac('chest', 0, sy * .5, -df * .45 * w + sz * .3, vw); ek('head', -anahtar(VUR.sx, t) * .5 * vw, -sy * .8 * vw, -sz * .8 * vw); if (df) { ek('hips', 0, 0, -df * .22 * w); ek('head', 0, df * .7 * w, 0); } /* gövde vuracağı yöne açılır: kalecinin okuyabileceği tek ipucu */ const g = smooth(invLerp(-.2, .15, t)); kol('L', lerp(.95, .7, g), lerp(.42, -.20, g), lerp(.50, -.62, g), vw, .25); kol('R', lerp(.72, .85, g), lerp(-.30, .22, g), lerp(-.68, .62, g), vw, .3); }
    if (S.cal >= 0) { const c = S.cal, k2 = sin(clamp(c) * PI) ** .6; bacak(-.55, .95, .1, .6, .14, k2); ac('spine', .18, sin(c * 9) * .22, 0, k2); kol('L', .95, .12 + sin(c * 16) * .3, .3, k2, .4); kol('R', .95, .12 - sin(c * 16) * .3, .3, k2, .4); ek('head', 0, sin(c * PI * 2) * .4, 0); }
    if (S.isaret && t < -KOSU + .05) { S.iw = min(1, (S.iw || 0) + dt * 6); v3.copy(S.isaret); G.updateMatrixWorld(true); uzat(S.isaret.x > x ? 'R' : 'L', v3, S.iw, 1.25); } else S.iw = 0;
  }
  // ── sevinç ve üzüntü ──
  function sevincte(dt) {
    S.t += dt; const t = S.t, w = clamp(t * 5), hyy = S.hy ?? 0, dn = S.yaw + aci(hyy - S.yaw) * smooth(clamp(t * 3)); G.rotation.z = damp(G.rotation.z, 0, 9, dt);
    if (S.v === 0) { G.rotation.set(0, dn, 0); const g = 2 * (1 - Math.exp(-t * 2)); G.position.set(S.x + sin(hyy) * g, 0, S.z + cos(hyy) * g); diz(smooth(clamp(t * 4.5))); ac('spine', -.28, 0, sin(t * 7) * .06, w); kol('L', .62, .8 + sin(t * 13) * .06, .1, w); kol('R', .62, .8 - sin(t * 13) * .06, .1, w); ek('head', -.3 * w, 0, 0); }
    else if (S.v === 3) { const a = t * 1.9, r = .9, yz = S.yz || 1; G.position.set(S.x + sin(a) * r, 0, S.z + (1 - cos(a)) * r * yz); G.rotation.set(0, atan2(cos(a), sin(a) * yz), 0); const y = sin(t * 3) * .2; ac('spine', .1, 0, -.22 + y * .3, w); kol('L', 1, .10 + y, 0, w); kol('R', 1, .10 - y, 0, w); }
    else if (S.v === 4) { G.position.y = damp(G.position.y, 0, 9, dt); G.rotation.y = dn; const b = sin(t * 5.2), k = smooth(clamp((t - .1) * 3.4)); B.hips.position.y += abs(b) * .035 * k; kol('L', .52, .84, .16, k, 1.42); kol('R', .52, .84, .16, k, 1.42); ac('spine', -.05, 0, b * .09, k); ek('head', -.05 * k, 0, b * .10 * k); } // iki koluyla kalp
    else if (S.v === 5 && t < 1.05) { const c = smooth(clamp(t / .22)) * (1 - smooth(clamp((t - .2) / .1))), a = clamp((t - .26) / .62), kn = smooth(invLerp(.86, .94, t)) * (1 - smooth(invLerp(.94, 1.05, t))), do_ = -TUR * smooth(a) , h = KALCA * BOY, y = 4 * a * (1 - a) * .95; G.rotation.set(do_, dn, 0); // geriye takla: kalça çevresinde döner
      G.position.set(S.x - sin(dn) * sin(do_) * h, y + h - cos(do_) * h, S.z - cos(dn) * sin(do_) * h); const tk = sin(a * PI); bacak(-.7 * c - .6 * kn - 1.5 * tk, 1.3 * c + 1.1 * kn + 1.8 * tk, -.7 * c - .6 * kn - 1.5 * tk, 1.3 * c + 1.1 * kn + 1.8 * tk, .12, clamp(t * 8), .2, .2); if (tk > .01) B.hips.position.y += .1 * tk; ac('spine', .3 * c + .25 * tk, 0, 0, w); kol('L', .4, .9 - c * 1.6 - tk * .7, .3, w); kol('R', .4, .9 - c * 1.6 - tk * .7, .3, w); }
    else if (S.v === 6) { G.position.y = damp(G.position.y, 0, 9, dt); G.rotation.y = dn + sin(t * 1.6) * .3; const p = max(0, sin(t * 8.5)), k = smooth(clamp(t * 4)); bacak(-.45, .8, -.45, .8, .3, k); kol('L', .5, -.25 + p * .3, .75, k, 1.1); kol('R', .5, -.25 + (1 - p) * .3, .75, k, 1.1); ac('spine', .16 - p * .22, 0, 0, k); ek('head', -.12 * p * k, 0, 0); } // yumruk sıkıp kükrer
    else { if (S.v === 5 && !S.k5) { S.k5 = true; can.play('cheer', { emotion: false }); gec(.16); G.rotation.x = 0; G.position.set(S.x, 0, S.z); } G.position.y = damp(G.position.y, 0, 9, dt); G.rotation.y = dn; }
  }
  function uzgun(dt) { S.t += dt; const t = S.t, k = smooth(clamp((t - .1) * 2)); G.rotation.z = S.r0 * (1 - k); G.position.y = S.y0 * (1 - k); if (S.v === 0) { diz(k); ac('spine', .35, 0, 0, k); kol('L', .35, -.85, .4, k, .3); kol('R', .35, -.85, .4, k, .3); } else { kol('L', .52, .86, .10, k, 1.15); kol('R', .52, .86, .10, k, 1.15); ac('spine', -.08, sin(t * 2.2) * .18, 0, k); } }

  const O = {
    rol, can, G, golge, el, get mod() { return mod; }, get S() { return S; }, gec,
    eldiven(v) { el.L.visible = el.R.visible = v; }, dev(v) { S.dev = v; ytk = v ? 1 : 0; boyut = 1; em.emissive.set(v ? '#ffb03a' : '#000000').multiplyScalar(v ? .55 : 0); }, gizle(v) { G.visible = !v; golge.visible = !v; },
    // ── durumlar ──
    bekle(x, z, yaw, anim = 'idle', o) { mod = 'bos'; S = { x, z, yaw, dev: S.dev }; G.position.set(x, 0, z); G.rotation.set(0, yaw, 0); gs = 0; can.play(anim, o); },
    kaleci(x = 0) { if (mod !== 'kaleci') { mod = 'kaleci'; S = { x, d: null, tau: -9, saka: 0, sT: 0, dev: S.dev }; can.play('idle', { fade: .2 }); G.position.set(x, 0, .02); G.rotation.set(0, 0, 0); sonX = x; hizX = 0; gs = 0; } return S; },
    sutor(A) { mod = 'sutor'; S = { A, tau: -9, yon: null, cal: -1, bx: A.bx, bz: A.bz }; const a = atan2(-A.bx, -A.bz), il = [sin(a), cos(a)], sol = [cos(a), -sin(a)]; // il: kaleye doğru, sol: şutörün solu
      S.a = a; S.bas = [A.bx - il[0] * 2 + sol[0] * .78, A.bz - il[1] * 2 + sol[1] * .78]; S.bit = [A.bx - il[0] * .10 + sol[0] * .23, A.bz - il[1] * .10 + sol[1] * .23]; S.il = il; can.play('idle', { fade: .25 }); gs = 0; G.rotation.set(0, a, 0); return S; },
    /** 0 dizde kayma · 1 dans · 2 zıplama · 3 uçak · 4 kalp · 5 geriye takla · 6 yumruk */
    sevin(v = 0, o = {}) { gec(.24); mod = 'sevin'; S = { v, t: 0, x: G.position.x, z: G.position.z, yaw: G.rotation.y, dev: S.dev, ...o }; can.setEmotion(v === 2 || v === 4 ? 'love' : 'laugh', 0); if (v === 1) can.play('dance', { emotion: false }); else if (v === 2) can.play('cheer', { emotion: false }); else if (v === 3) can.play('run', { speed: 2.6 }); else can.play('idle'); },
    uzul(v = 0) { gec(.3); mod = 'uzul'; S = { v, t: 0, x: G.position.x, z: G.position.z, yaw: G.rotation.y, r0: G.rotation.z, y0: G.position.y, dev: S.dev }; can.play('sad', { emotion: false }); can.setEmotion('sad', 0); },
    saka(k) { if (mod === 'kaleci') { S.saka = k; S.sT = .001; } }, bak(t) { can.setLook(t); }, yuz(n, s = 0) { can.setEmotion(n, s); },
    kafa: o => can.headTop(o),
    update(dt) {
      T += dt; can.update(dt); kolSifir(); boyut = damp(boyut, ytk ? 2.05 : 1.16, 7, dt); const bb = boyut * (ytk ? 1 + sin(T * 9) * .03 : 1); el.L.scale.setScalar(bb); el.R.scale.setScalar(bb); let gx = 0, gy = 0, gb = 1, uc = false;
      if (mod === 'kaleci') { const D = S.d; uc = !!D && D.t != null && S.tau > D.t; hizX = damp(hizX, dt > 0 ? clamp((S.x - sonX) / dt, -4, 4) : 0, 12, dt); sonX = S.x; faz += abs(hizX) * dt * 7; if (uc !== !!S.uc) { S.uc = uc; if (uc) gec(.10); } uc ? ucusta(D) : hazirDur(dt); if (uc) { gy = dl.by - .2; gx = dl.bx; gb = 1.2; } }
      else if (mod === 'sutor') sutorde(dt); else if (mod === 'sevin') { sevincte(dt); gy = G.position.y; } else if (mod === 'uzul') uzgun(dt);
      karistir(dt); golge.position.x = uc ? gx : G.position.x; golge.position.z = G.position.z; golge.material.opacity = .55 * clamp(1 - gy * .5); golge.scale.setScalar(gb);
    },
    dispose() { can.dispose(); eg.dispose(); em.dispose(); tm.dispose(); tg.dispose(); derin.dispose(); golge.removeFromParent(); golge.geometry.dispose(); golge.material.dispose(); },
  };
  return O;
}
