// 3B tavla: çerçeve, alan, pullar, zarlar, ışık halkaları, kamera. Kural bilmez; index.js ne derse onu gösterir. Birim = bir hane genişliği.
// Tahta uzayı (kok): z haneler boyunca, x mızraklar boyunca, y yukarı. Dik ekranda olduğu gibi durur (iki ev altta, benimki sağ altta).
// Yan ekranda kok çeyrek tur döner: haneler alt ve üst kenarda uzanır, z sağa bakar; evim yine sağ altta kalsın diye x'in işareti (`A`) çevrilir.
// Dışarıya verilen ve dışarıdan alınan bütün konumlar tahta uzayındadır; `ekran`, `nokta` ve `parcacik` çevirir.
import { createStage, THREE, createParticles, disposeTree } from '../../shared/gfx3d.js';
import { clamp, damp } from '../../core/util.js';
import { TEMA } from './takim.js';
import { alanDokusu, cerceveDokusu, barDokusu, pulDokusu, zarDokusu, tuval } from './doku.js';
import { createMasa } from './masa.js';
import { zarGeometri, etiket, durus, yuvarla } from './zar.js';

export const BH = 1.1, R = .46, KAL = .2, FS = .42, ZH = .37; // bar, pul yarıçapı/kalınlığı, çerçeve, zar yarı kenarı
const TZ0 = BH / 2 + 6 + .16, TZ1 = TZ0 + 1.0, BARY = .3, UST = -(BH / 2 + 6 + FS), ALT = TZ1 + .4;
export const BOYU = ALT - UST;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), kolay = t => t * t * (3 - 2 * t), cikis = t => 1 - (1 - t) ** 3;
const isaret = (c, n = 256) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };

export function createTahta(ctx, { ben, V }) {
  const stage = createStage(ctx, { bloom: .5, threshold: 1.02, shadows: true, fov: 24, tone: 'soft', vignette: .3, near: 2, far: 170, saturation: 1.08, contrast: .1 }), { scene, camera } = stage, kok = new THREE.Group(); scene.add(kok);
  let Y = false, A = 1, hw = 3, T, W = 390, H = 844, yer = {}, cam = { p: v3(0, 40, 6), t: v3(0, 0, 0) }, vista = { p: v3(0, 6, 17), t: v3(0, 2, 0), f: 34 }, girisK = null, kirli = 3, P, gercek; const ref = {}, dis = [];
  // ---------- ışık ----------
  const gokIsik = new THREE.HemisphereLight('#cfd6ff', '#4a2c3a', 1.25), gunes = stage.sun({ pos: [-5.5, 13, -5.5], color: '#ffe6c4', intensity: 2.5, size: 9.4, map: 2048, normalBias: .02, bias: -.0004 }), lamba = new THREE.PointLight('#ffb566', 24, 24, 1.5), serin = new THREE.PointLight('#8f7bff', 12, 20, 1.7); scene.add(gokIsik, lamba, serin); let lambaG = 24;
  const masa = createMasa(stage, ben ? ['#ff8fc4', '#6fdcf5'] : ['#6fdcf5', '#ff8fc4']);
  /** Masa takımı ve onun ışığı: 'cardak' batan güneş karşıdan, 'kilim' gece lambası */
  async function masaKur(tur) {
    if (masa.tur === tur) return; await masa.kur(tur); const c = tur === 'cardak'; gokIsik.color.set(c ? '#ffe0d2' : '#cfd6ff'); gokIsik.groundColor.set(c ? '#5a3324' : '#4a2c3a'); gokIsik.intensity = c ? 1.3 : 1.25; gunes.color.set(c ? '#ffd3a0' : '#ffe6c4'); gunes.intensity = c ? 2.7 : 2.5; gunes.position.set(...(c ? [3.4, 11.5, -7.6] : [-5.5, 13, -5.5])); serin.color.set(c ? '#a9b6ff' : '#8f7bff'); serin.intensity = c ? 7 : 12; lambaG = c ? 15 : 24;
    stage.env(c ? { top: '#8f8fb8', mid: '#c98a6a', bottom: '#1c1010', intensity: .5, panels: [{ dir: [.25, .75, -1], color: '#ffc27a', size: .75, power: 5 }, { dir: [-.9, .8, .6], color: '#b9c4ff', size: .5, power: 2.2 }] } : { top: '#4a4f86', mid: '#6a4a5c', bottom: '#120d1c', intensity: .55, panels: [{ dir: [-.7, 1, -.8], color: '#ffd9a0', size: .5, power: 5 }, { dir: [.9, .8, .7], color: '#9fb4ff', size: .4, power: 2.4 }] }); kirli = 4;
  }

  // ---------- tahta ----------
  /** Köşeleri gönye birleşen çerçeve: profil [[dışa uzaklık, yükseklik, v]…] */
  function cerceveGeo(x0, z0, x1, z1, prof) {
    const pos = [], uv = [], ix = [], kose = (d, k) => [[x0 - d, z0 - d], [x1 + d, z0 - d], [x1 + d, z1 + d], [x0 - d, z1 + d]][k % 4]; for (let k = 0; k < 4; k++) { const b = pos.length / 3; for (const [d, y, v] of prof) for (const e of [0, 1]) { const [x, z] = kose(d, k + e), [ox, oz] = kose(0, k); pos.push(x, y, z); uv.push((k % 2 ? z - oz : x - ox) / 4 * (k > 1 ? -1 : 1), v); }
      for (let i = 0; i < prof.length - 1; i++) { const a = b + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const mesh = (g, m, golge = 3) => { const o = new THREE.Mesh(g, m); o.castShadow = !!(golge & 1); o.receiveShadow = !!(golge & 2); return o; };
  async function kur(tema) {
    T = TEMA[tema] || TEMA.sedef; const S = Math.min(128, Math.round(clamp((stage.width || 390) / 390, .9, 1.3) * 112)), [alan, cer, bar] = await Promise.all([alanDokusu(T, hw, BH, S), cerceveDokusu(T), barDokusu(T, hw, BH, S)]); if (gercek) { kok.remove(gercek); disposeTree(gercek); } gercek = new THREE.Group(); kok.add(gercek);
    const mat = (map, o = {}) => new THREE.MeshStandardMaterial({ map: map && isaret(map), roughness: .42, metalness: 0, ...o });
    const f = mesh(new THREE.PlaneGeometry(hw * 2, 12 + BH).rotateX(-Math.PI / 2), mat(alan, { roughness: T.zemin.cuha ? .92 : T.zemin.sir ? .25 : .38 }), 2); gercek.add(f);
    const cm = mat(cer, { roughness: .34 }); cm.map.wrapS = THREE.RepeatWrapping; cm.map.wrapT = THREE.ClampToEdgeWrapping;
    const top = .5, prof = [[0, -.02, 0], [.02, top - .1, .1], [.05, top - .03, .16], [.09, top, .22], [FS - .1, top, .78], [FS - .04, top - .04, .84], [FS, top - .14, .9], [FS + .02, -.4, 1]];
    gercek.add(mesh(cerceveGeo(-hw, -(BH / 2 + 6), hw, TZ1, prof), cm));
    // bar
    const bm = mat(bar, { roughness: .34 }), bg = new THREE.BoxGeometry(hw * 2, BARY, BH); { const u = bg.attributes.uv; for (let i = 0; i < 24; i++) if (i < 8 || i > 11) u.setXY(i, u.getX(i), .02 + u.getY(i) * .06); } const b = mesh(bg, bm); b.position.y = BARY / 2 - .005; gercek.add(b);
    // toplama gözü: ara duvar + çuha tabanlı iki yuva
    const [tc, tg] = tuval(512, 96); tg.fillStyle = T.tepsi; tg.fillRect(0, 0, 512, 96); const yv = tg.createLinearGradient(0, 0, 0, 96); yv.addColorStop(0, 'rgba(0,0,0,.6)'); yv.addColorStop(.4, 'rgba(0,0,0,.12)'); yv.addColorStop(1, 'rgba(0,0,0,.3)'); tg.fillStyle = yv; tg.fillRect(0, 0, 512, 96); for (const [x, c] of [[256 - A * 128, ben ? '#6fdcf5' : '#ff8fc4'], [256 + A * 128, ben ? '#ff8fc4' : '#6fdcf5']]) { tg.strokeStyle = c; tg.globalAlpha = .5; tg.lineWidth = 3; tg.beginPath(); tg.roundRect(x - 118, 10, 236, 76, 12); tg.stroke(); tg.globalAlpha = 1; }
    const taban = mesh(new THREE.PlaneGeometry(hw * 2, TZ1 - TZ0).rotateX(-Math.PI / 2), mat(tc, { roughness: .9 }), 2); taban.position.set(0, .015, (TZ0 + TZ1) / 2); gercek.add(taban);
    const dm = cm.clone(); dm.map = cm.map; const duvar = (w, h, d, x, z) => { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(w, d) / 4, .02 + u.getY(i) * .16); const o = mesh(g, dm); o.position.set(x, h / 2, z); gercek.add(o); }; duvar(hw * 2, .34, .16, 0, TZ0 - .08); duvar(.16, .34, TZ1 - TZ0, 0, (TZ0 + TZ1) / 2);
    pullariKur(); zarlariKur(); kirli = 4;
  }
  // ---------- pullar ----------
  const pulGeo = () => { const p = [[0, 0], [R * .9, 0], [R * .985, .03], [R, .07], [R, KAL - .07], [R * .985, KAL - .03], [R * .93, KAL], [R * .87, KAL], [R * .84, KAL - .018], [R * .8, KAL - .02], [R * .3, KAL - .026], [0, KAL - .03]].map(([x, y]) => new THREE.Vector2(x, y)), g = new THREE.LatheGeometry(p, 44), q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, .5 + q.getX(i) / R * .495, .5 - q.getZ(i) / R * .495); g.computeVertexNormals(); return g; };
  const pullar = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 15; i++) pullar.push({ side: k, i, yer: null, k: 0, p: v3(0, 0, 0), eg: 0, don: (i * 2.4) % 6.28, dk: 0, a: null, vis: true });
  const obj = new THREE.Object3D(); let IM = [];
  function pullariKur() { IM.forEach(m => { kok.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); m.dispose(); }); const g = pulGeo(); IM = T.pul.map((p, k) => { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: isaret(pulDokusu(p)), roughness: .3, metalness: .02, envMapIntensity: 1.2 }), 15); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; kok.add(m); return m; }); yaz(true); }
  function yaz() { for (const c of pullar) { obj.position.copy(c.p); obj.rotation.set(0, c.don, 0); if (c.dk) { obj.rotation.set(c.dk, c.don, 0, 'XYZ'); } else if (c.eg) obj.rotation.set(0, 0, c.eg, 'XYZ'), obj.rotateY(c.don); obj.updateMatrix(); IM[c.side]?.setMatrixAt(c.i, obj.matrix); } for (const m of IM) m.instanceMatrix.needsUpdate = true; }
  /** Hane merkezi (benim gözümden r): {s: sağ/sol, z} */
  const hane = r => r < 6 ? { s: A, z: BH / 2 + 5.5 - r } : r < 12 ? { s: A, z: -BH / 2 - .5 - (r - 6) } : r < 18 ? { s: -A, z: -BH / 2 - 5.5 + (r - 12) } : { s: -A, z: BH / 2 + .5 + (r - 18) };
  const gozum = (side, r) => side === ben ? r : 23 - r;
  const adim = n => Math.min(.62, (hw - R * 2 - .2) / Math.max(1, Math.max(5, n) - 1));
  /** Yuva konumu: yer = 'h<r>' (r: sahibinin uzaklığı) | 'p<r>' hapiste | 'b' kırık | 'o' toplanan */
  function yuva(side, yr, k, n, alt = 0) {
    const benim = side === ben; if (Y) return yuvaYan(benim, side, yr, k, n, alt); if (yr === 'b') return { x: (benim ? -1 : 1) * (hw - R - .16 - k * Math.min(.62, 1.9 / Math.max(1, n - 1))), y: BARY + k * .05, z: 0, eg: 0 };
    if (yr === 'o') return { x: (benim ? 1 : -1) * (hw - .2 - k * Math.min(.19, (hw - .44) / 14)), y: .015 + R, z: (TZ0 + TZ1) / 2, dk: 0, yan: 1 };
    const r = +yr.slice(1), { s, z } = hane(gozum(side, r)), q = k + alt, sp = adim(n + alt); return { x: s * (hw - R - .1 - q * sp), y: q ? .02 + Math.min(q, 6) * .055 : 0, z, eg: q ? s * .085 : 0 };
  }
  /** Yan ekran: gerçek tahtadaki gibi. İlk beş pul yan yana, sonrakiler üstlerine piramit (4, 3, 2, 1); kırıklar barın girecekleri ucunda üst üste */
  function yuvaYan(benim, side, yr, k, n, alt) {
    if (yr === 'b') return { x: (benim ? -A : A) * (hw - R - .14 - k * Math.min(.5, (hw - 3.2) / Math.max(1, n - 1))), y: BARY + k * KAL * .8, z: 0, eg: 0 };
    if (yr === 'o') return { x: (benim ? A : -A) * (hw - .2 - k * Math.min(.21, (hw - .5) / 14)), y: .015 + R, z: (TZ0 + TZ1) / 2, dk: 0, yan: 1 };
    const { s, z } = hane(gozum(side, +yr.slice(1))), sp = Math.min(.94, (hw - R * 2 - .16) / 4), ust = sp < R * 2; let q = k + alt, kat = 0; for (let b = 5; q >= b && b > 1; b--) { q -= b; kat++; }
    return { x: s * (hw - R - .07 - (q + kat * .5) * sp), y: kat ? kat * (KAL + .012) + (ust ? .1 : 0) : ust && q ? .015 + q * .03 : 0, z, eg: !kat && ust && q ? s * .06 : 0 };
  }
  const hedefKoy = (c, u, { gec = 0, yay, sure, ani } = {}) => { const h = { x: u.x, y: u.y, z: u.z, eg: u.yan ? Math.PI / 2 : u.eg || 0 }; if (ani) { c.p.set(h.x, h.y, h.z); c.eg = h.eg; c.dk = 0; c.a = null; return; } const d = Math.hypot(h.x - c.p.x, h.z - c.p.z); if (d < .004 && Math.abs(h.y - c.p.y) < .01 && Math.abs(h.eg - c.eg) < .01 && !c.a) return; c.a = { t: -gec, s: sure ?? clamp(.17 + d * .032, .15, .44), p0: c.p.clone(), e0: c.eg, h, yay: yay ?? (d > .8 ? .7 + d * .12 : .06), d, onVar: null }; return c.a; };
  let elde = null, halkaListe = [];
  /** Konumu göster: yerleri fark alarak doldurur. {ani, son:(pul)=>…, kir} */
  function diz(s, { ani, son, tut } = {}) {
    for (let side = 0; side < 2; side++) {
      const is = new Map(), o = side * 25; for (let r = 0; r < 24; r++) { if (s[o + r]) is.set('h' + r, s[o + r]); if (s[50 + side * 24 + r]) is.set('p' + r, 1); } if (s[o + 24]) is.set('b', s[o + 24]); if (s[98 + side]) is.set('o', s[98 + side]);
      const gr = new Map(), bosta = []; for (const c of pullar) if (c.side === side) { if (!c.yer) bosta.push(c); else (gr.get(c.yer) || gr.set(c.yer, []).get(c.yer)).push(c); }
      // hapse giren/çıkan pul aynı hanede kalır
      for (let r = 0; r < 24; r++) for (const [a, b] of [['h' + r, 'p' + r], ['p' + r, 'h' + r]]) { const A = gr.get(a), n = is.get(a) || 0; while (A && A.length > n && (gr.get(b)?.length || 0) < (is.get(b) || 0)) { const c = A.pop(); c.yer = b; (gr.get(b) || gr.set(b, []).get(b)).push(c); } }
      for (const [y, l] of gr) { l.sort((a, b) => a.k - b.k); const n = is.get(y) || 0; if (tut && tut.side === side && tut.yer === y && l.length > n) { l.splice(l.indexOf(tut), 1); l.push(tut); } while (l.length > n) bosta.push(l.pop()); }
      for (const [y, n] of is) { const l = gr.get(y) || gr.set(y, []).get(y); while (l.length < n) { const c = bosta.shift(); c.yeni = c.yer !== y; c.eski = c.yer; c.yer = y; l.push(c); } }
      for (const [y, l] of gr) { const alt = y[0] === 'h' && s[50 + (1 - side) * 24 + 23 - +y.slice(1)] ? 1 : 0; l.forEach((c, k) => { c.k = k; c.n = l.length; const u = yuva(side, y, k, l.length, alt); if (y[0] === 'p') u.y = 0; const yeni = c.yeni; c.yeni = false; if (c === elde && !yeni) return; const kirildi = yeni && y === 'b', an = hedefKoy(c, u, { ani, gec: kirildi ? .2 : 0, yay: kirildi ? 2.2 : undefined, sure: kirildi ? .5 : undefined }); if (an && yeni) an.onVar = () => son?.(c, y); }); }
    }
    kirli = 3; if (ani) yaz();
  }
  const ustPul = (side, yr) => pullar.filter(c => c.side === side && c.yer === yr).sort((a, b) => b.k - a.k)[0];

  // ---------- parlayan halkalar ve hedefler ----------
  const doku = (n, f) => { const [c, g] = tuval(n, n); f(g, n); const t = isaret(c); dis.push(t); return t; };
  const halkaT = doku(128, (g, n) => { for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(255,255,255,${.05 + i * .035})`; g.lineWidth = 18 - i * 1.7; g.beginPath(); g.arc(n / 2, n / 2, n * .395, 0, 7); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 3.6; g.beginPath(); g.arc(n / 2, n / 2, n * .395, 0, 7); g.stroke(); });
  const lekeT = doku(64, (g, n) => { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, '#fff'); q.addColorStop(.5, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); });
  const mizrakT = doku(256, (g, n) => { const q = g.createLinearGradient(0, 0, n, 0); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.75, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.shadowColor = '#fff'; g.shadowBlur = 16; g.fillStyle = q; g.beginPath(); g.moveTo(6, n * .1); g.bezierCurveTo(n * .3, n * .15, n * .68, n * .36, n * .97, n * .5); g.bezierCurveTo(n * .68, n * .64, n * .3, n * .85, 6, n * .9); g.fill(); });
  const ucT = doku(128, (g, n) => { g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([16, 15.4]); g.beginPath(); g.arc(n / 2, n / 2, n * .4, 0, 7); g.stroke(); });
  const isik = (map, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.NormalBlending, opacity: 0, side: THREE.DoubleSide, forceSinglePass: true })); m.visible = false; m.renderOrder = 5; kok.add(m); return m; };
  const havuz = { halka: Array.from({ length: 24 }, () => isik(halkaT, 1.2, 1.2)), mizrak: Array.from({ length: 10 }, () => isik(mizrakT, 1, .98)) }; const tepsiI = isik(lekeT, 1, 1), izler = Array.from({ length: 8 }, (_, i) => isik(i < 4 ? halkaT : ucT, i < 4 ? 1.14 : .9, i < 4 ? 1.14 : .9));
  const GOLD = new THREE.Color('#ffd27a').multiplyScalar(1.35), BEYAZ = new THREE.Color('#ffffff').multiplyScalar(1.2);
  let parlak = { pul: [], hedef: [], secili: null };
  let izL = [];
  /** Son hamlenin izi: kalktığı yer kesikli, vardığı pul düz halka. l: [{side, r0, r1, k}] | [] */
  function iz(l = []) {
    izL = []; const say = {}; for (const { side, r0, r1 } of l) { const y0 = r0 === 24 ? 'b' : 'h' + r0, dolu = pullar.filter(c => c.side === side && c.yer === y0).length; let a = null, c = null; if (r0 !== 24) a = yuva(side, y0, dolu + (say['k' + r0] = (say['k' + r0] || 0) + 1) - 1, dolu + 1); if (r1 >= 0) { const n = say['v' + r1] = (say['v' + r1] || 0) + 1; c = pullar.filter(q => q.side === side && q.yer === 'h' + r1).sort((p, q) => q.k - p.k)[n - 1]; } izL.push({ a, c, side }); }
    kirli = 3; izKoy();
  }
  const izR = [new THREE.Color('#6fdcf5').multiplyScalar(1.1), new THREE.Color('#ff8fc4').multiplyScalar(1.1)];
  function izKoy() { for (let i = 0; i < 4; i++) { const q = izL[i], h = izler[i], u = izler[i + 4]; h.visible = !!q?.c && !q.c.a && q.c !== elde; u.visible = !!q?.a; if (h.visible) { h.position.set(q.c.p.x, q.c.p.y + KAL + .015, q.c.p.z); h.material.color.copy(izR[q.side]); h.material.opacity = .95; } if (u.visible) { u.position.set(q.a.x, q.a.y + .03, q.a.z); u.material.color.copy(izR[q.side]); u.material.opacity = .8; } } }
  function isaretle(o) { parlak = { pul: [], hedef: [], secili: null, ...o }; kirli = 3; }
  function isikYaz(t) {
    izKoy();
    const n = Math.sin(t * 4.2) * .5 + .5; let hi = 0; const koy = (p, c, op, s = 1) => { const m = havuz.halka[hi++]; if (!m) return; m.visible = true; m.position.set(p.x, p.y + KAL + .02, p.z); m.scale.setScalar(s); m.material.color.copy(c); m.material.opacity = op; };
    for (const c of parlak.pul) if (c !== parlak.secili && !c.a && c !== elde) koy(c.p, GOLD, .5 + n * .4, 1); if (parlak.secili) koy(parlak.secili.p, BEYAZ, 1, 1.06 + n * .05); for (const h of parlak.hedef) if (h.p) koy(h.p, h.kir ? KIR : GOLD, (h.uzak ? .5 : .85) + (h.ustunde ? .15 : 0), h.ustunde ? 1.12 + n * .06 : .94); for (; hi < havuz.halka.length; hi++) havuz.halka[hi].visible = false;
    let mi = 0; tepsiI.visible = false; for (const h of parlak.hedef) { if (h.r === -1) { tepsiI.visible = true; tepsiI.position.set((h.side === ben ? A : -A) * hw / 2, .05, (TZ0 + TZ1) / 2); tepsiI.scale.set(hw * 1.05, 1, 1.3); tepsiI.material.color.copy(GOLD); tepsiI.material.opacity = .4 + n * .3 + (h.ustunde ? .3 : 0); continue; }
      const m = havuz.mizrak[mi++]; if (!m) break; const { s, z } = hane(gozum(h.side, h.r)), L = hw * .9; m.visible = true; m.position.set(s * (hw - L / 2), .035, z); m.scale.set(s * -L, 1, 1); m.material.color.copy(h.kir ? KIR : GOLD); m.material.opacity = (h.uzak ? .3 : .55) + n * .18 + (h.ustunde ? .3 : 0); } for (; mi < havuz.mizrak.length; mi++) havuz.mizrak[mi].visible = false;
  }
  const KIR = new THREE.Color('#ff7a5c').multiplyScalar(1.3);

  // ---------- zarlar ----------
  let zar = [], zGeo, atisNo = 0, bitti_ = false; const zarT = [], birakZar = z => { const a = z.a; z.a = null; a?.bit?.(); }; // yarıda kesilen yuvarlanma da sözünü tutar: akış kilitlenmez
  function zarlariKur() { const once = zar.map(z => ({ p: z.m.position.clone(), q: z.m.quaternion.clone(), v: z.m.visible, s: z.m.scale.x, o: z.sol })); zar.forEach(z => { birakZar(z); kok.remove(z.m); z.m.material.map.dispose(); z.m.material.dispose(); }); zGeo ||= zarGeometri(ZH * 2, .16); const t = isaret(zarDokusu(T.zar)); zar = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(zGeo, new THREE.MeshStandardMaterial({ map: t, roughness: .22, envMapIntensity: 1.3 })); m.castShadow = m.receiveShadow = true; m.visible = false; kok.add(m); const z = { m, a: null, sol: 1 }; if (once[i]) { m.position.copy(once[i].p); m.quaternion.copy(once[i].q); m.visible = once[i].v; m.scale.setScalar(once[i].s); } return z; }); }
  const tepsi = new THREE.Group(); kok.add(tepsi);
  /** Dik ekranda zarların durduğu yan kap (yan ekranda zarlar barın ortasında durur) */
  function tepsiKur() { disposeTree(tepsi); tepsi.clear(); if (Y) return; const w = Math.min(1.16, yer.yanW - .1), h = 4.15, s = new THREE.Shape(), r = .3, x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const ic = new THREE.Path(), k = .09, X = x + k, Yk = y + k, q = w - k * 2, u = h - k * 2, c = r - .06; ic.moveTo(X + c, Yk); ic.lineTo(X + q - c, Yk); ic.quadraticCurveTo(X + q, Yk, X + q, Yk + c); ic.lineTo(X + q, Yk + u - c); ic.quadraticCurveTo(X + q, Yk + u, X + q - c, Yk + u); ic.lineTo(X + c, Yk + u); ic.quadraticCurveTo(X, Yk + u, X, Yk + u - c); ic.lineTo(X, Yk + c); ic.quadraticCurveTo(X, Yk, X + c, Yk); s.holes.push(ic);
    const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 10 }).rotateX(-Math.PI / 2), m = mesh(g, new THREE.MeshStandardMaterial({ color: T.altin, roughness: .32, metalness: .55 })); m.position.y = -.36; const f = mesh(new THREE.PlaneGeometry(w - .1, h - .1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: T.tepsi, roughness: .95 }), 2); f.position.y = -.33; tepsi.add(m, f); tepsi.position.set(yer.yanX, 0, yer.tepsiZ); }
  const TB = 1.22, yuvaZ = (i, n) => { const a = 1.0; return Y ? v3((i - (n - 1) / 2) * a * A, BARY + ZH * 1.2, 0) : v3(yer.yanX, -.33 + ZH * 1.08, yer.tepsiZ + (i - (n - 1) / 2) * a); };
  const engel = () => { const N = 14, w = Math.ceil(hw * 2 * N), h = Math.ceil((12 + BH) * N), a = new Float32Array(w * h), z0 = -(BH / 2 + 6), rr = Math.ceil(R * N); for (let i = 0; i < w; i++) for (let j = Math.floor(6 * N); j < Math.ceil((6 + BH) * N); j++) a[j * w + i] = BARY; for (const c of pullar) { if (c.yer === 'o' || !c.yer) continue; const cx = (c.p.x + hw) * N, cz = (c.p.z - z0) * N, y = c.p.y + KAL; for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr) { const X = Math.round(cx + i), Z = Math.round(cz + j); if (X >= 0 && Z >= 0 && X < w && Z < h) a[Z * w + X] = Math.max(a[Z * w + X], y); } } return (x, z) => { const X = Math.round((x + hw) * N), Z = Math.round((z - z0) * N); return X < 0 || Z < 0 || X >= w || Z >= h ? 0 : a[Z * w + X]; }; };
  /** Atış oynat. d: sonuç; v: [x, z, vx, vz]; tek: yalnız bir zar (açılış, i. zar). Döner: Promise (durunca) */
  async function at(d, v, tohum, { ses, tek = -1, dar } = {}) {
    const o = { h: ZH, yer: engel(), duvar: .9, x0: -hw + .02, x1: hw - .02, z0: -(BH / 2 + 6) + .02, z1: BH / 2 + 6 - .02 }; if (dar) { if (dar < 0) o.x1 = -.05; else o.x0 = .05; } let [x, z, vx, vz] = v; x = clamp(x, o.x0 + .8, o.x1 - .8); z = clamp(z, -4, BH / 2 + 5); const n = tek < 0 ? 2 : 1, hz = Math.hypot(vx, vz) || 1;
    const bas = Array.from({ length: n }, (_, i) => ({ p: [clamp(x + (n > 1 ? (i - .5) * 1.05 : 0), o.x0 + ZH * 1.8, o.x1 - ZH * 1.8), 1.5 + i * .25, z + i * .25], v: [vx, -1.5, vz] })), Zs = bas.map((_, i) => tek < 0 ? i : tek), no = ++atisNo;
    // yol hesaplanırken zarlar elden çıkmış gibi havada süzülür
    for (const [i, k] of Zs.entries()) { const Z = zar[k]; birakZar(Z); if (!Z.m.visible) Z.m.position.set(...bas[i].p); Z.m.visible = true; Z.m.scale.setScalar(1); Z.m.material.color.set('#fff'); Z.sol = 1; Z.a = { tur: 'firlat', t: 0, vx: vx * .3, vz: vz * .3, no }; }
    const r = await yuvarla(o, bas, tohum); if (bitti_ || atisNo !== no) return r;
    return Promise.all(bas.map((_, i) => new Promise(res => { const Z = zar[Zs[i]], R0 = etiket(r.son[i].q, d[i], (tohum.length || 1) + i); Z.a = { tur: 'fizik', t: 0, kare: r.kare, i, R0, bit: res, ses: i ? [] : r.ses.slice(), onSes: ses, p0: Z.m.position.clone() }; }))).then(() => r);
  }
  /** Zarları yandaki tepsiye topla; çiftte dört zar. kullan(kalan) hangilerinin oynandığını gösterir */
  function topla(d, { ani } = {}) { const l = d[0] === d[1] ? [d[0], d[0], d[0], d[0]] : [d[0], d[1]]; zarT.length = 0; zar.forEach((z, i) => { birakZar(z); if (i >= l.length) { z.m.visible = false; return; } if (!z.m.visible || i > 1) { const k = zar[i % 2].m; z.m.visible = true; z.m.position.copy(k.position); z.m.quaternion.copy(k.quaternion); } zarT.push(l[i]); const h = yuvaZ(i, l.length), q = durus(l[i], 0); if (ani) { z.m.position.copy(h); z.m.quaternion.copy(q); z.m.scale.setScalar(TB); } else z.a = { tur: 'git', t: -i * .05, s: .42, p0: z.m.position.clone(), q0: z.m.quaternion.clone(), h, q, s0: z.m.scale.x, s1: TB }; z.sol = 1; z.m.material.color.set('#fff'); }); kirli = 3; }
  function kullan(kalan) { const k = kalan.slice(); zar.forEach((z, i) => { if (i >= zarT.length) return; const j = k.indexOf(zarT[i]); if (j >= 0) { k.splice(j, 1); z.m.material.color.set('#ffffff'); if (!z.a) z.m.scale.setScalar(TB); } else { z.m.material.color.set('#6d6680'); if (!z.a) z.m.scale.setScalar(1); else if (z.a.s1) z.a.s1 = 1; } }); kirli = 3; }
  /** Avuçta: zarlar parmağın çevresinde sallanır. p = {x, z} | null */
  let avuc = null; function salla(p, { tek = -1 } = {}) { if (!p) { avuc = null; return; } if (avuc && avuc.tek !== tek) avuc = null; if (!avuc) { avuc = { x: p.x, z: p.z, X: p.x, Z: p.z, hiz: 0, tek, bas: performance.now() }; zar.forEach((z, i) => { birakZar(z); z.m.visible = tek < 0 ? i < 2 : i === tek || (z.m.visible && i < 2); if (z.m.visible) { z.m.scale.setScalar(1); z.m.material.color.set('#fff'); } }); } avuc.X = p.x; avuc.Z = p.z; }
  /** Zarları atılmaya hazır beklet: tahtanın altında havada */
  function bekle(tek = -1) { zarT.length = 0; zar.forEach((z, i) => { const g = tek < 0 ? i < 2 : i === tek; if (!g) { if (tek < 0) { birakZar(z); z.m.visible = false; } return; } birakZar(z); const n = z.m.visible, q = durus([6, 5][i] || 6, .5 + i), h = beklemeYeri(i, tek); z.m.material.color.set('#fff'); if (!n) { Y ? z.m.position.set(0, 1.4, 0) : z.m.position.set(yer.yanX, 1, yer.tepsiZ); z.m.quaternion.copy(q); z.m.visible = true; z.m.scale.setScalar(.6); } z.a = { tur: 'git', t: -i * .06, s: .45, p0: z.m.position.clone(), q0: z.m.quaternion.clone(), h, q, s0: z.m.scale.x, s1: 1.25, sonra: 'bekle' }; }); kirli = 3; }
  const beklemeYeri = (i, tek) => tek >= 0 ? v3((tek === ben ? A : -A) * hw * .5, 2.2, BH / 2 + 3.1) : Y ? v3(0, 2.2, BH / 2 + 3 + (i - .5) * 1.35) : v3((i - .5) * 1.25, 2.2, BH / 2 + 3.1);
  function zarGizle() { avuc = null; atisNo++; zar.forEach(z => { birakZar(z); z.m.visible = false; }); kirli = 3; }
  /** Duran zarların ekrandaki orta yeri (px): yazı zarın üstüne gelmesin */
  const zarEkran = () => { const l = zar.filter((z, i) => z.m.visible && i < 2).map(z => ekran(z.m.position.x, z.m.position.y, z.m.position.z)); return l.length ? { x: l.reduce((t, p) => t + p.x, 0) / l.length, y: l.reduce((t, p) => t + p.y, 0) / l.length } : null; };
  const dq = new THREE.Quaternion(), eks = v3(0, 0, 0);
  function zarAdim(dt, t) {
    let can = false; if (avuc) { can = true; const a = avuc, ox = a.x, oz = a.z; a.x = damp(a.x, a.X, 16, dt); a.z = damp(a.z, a.Z, 16, dt); const h = Math.hypot(a.x - ox, a.z - oz) / Math.max(dt, .004); a.hiz = damp(a.hiz, h, 8, dt); const l = zar.filter((z, i) => a.tek < 0 ? i < 2 : i === a.tek); l.forEach((z, i) => { const w = t * (9 + i) + i * 3.1, g = .06 + Math.min(.2, a.hiz * .02); z.m.position.lerp(eks.set(a.x + (l.length > 1 ? (i - .5) * .92 : 0) + Math.sin(w) * g, 2.2 + Math.cos(w * 1.3) * g, a.z + Math.cos(w * .9) * g), 1 - Math.exp(-22 * dt)); dq.setFromAxisAngle(eks.set(Math.sin(i * 2 + t), .4, Math.cos(i + t * 1.2)).normalize(), dt * (2.5 + Math.min(26, a.hiz * 2.4))); z.m.quaternion.premultiply(dq); }); }
    for (const z of zar) { const a = z.a; if (!a) continue; can = true; a.t += dt;
      if (a.tur === 'firlat') { z.m.position.x = clamp(z.m.position.x + a.vx * dt, -hw + ZH, hw - ZH); z.m.position.z = Math.max(-(BH / 2 + 5), z.m.position.z + a.vz * dt); dq.setFromAxisAngle(eks.set(.8, .3, .5).normalize(), dt * 16); z.m.quaternion.premultiply(dq); }
      else if (a.tur === 'fizik') { const f = a.t * 60, n = a.kare.length - 1, i = Math.min(n, Math.floor(f)), j = Math.min(n, i + 1), u = clamp(f - i), A = a.kare[i][a.i], B = a.kare[j][a.i]; z.m.position.set(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u); if (a.t < .09) z.m.position.lerp(a.p0, 1 - a.t / .09); z.m.quaternion.set(A[3], A[4], A[5], A[6]).slerp(dq.set(B[3], B[4], B[5], B[6]), u).multiply(a.R0); while (a.ses.length && a.ses[0][0] <= a.t) { const s = a.ses.shift(); a.onSes?.(...s); } if (f >= n) birakZar(z); }
      else if (a.tur === 'git') { const u = kolay(clamp(a.t / a.s)); if (a.t < 0) continue; z.m.position.lerpVectors(a.p0, a.h, u); z.m.position.y += Math.sin(u * Math.PI) * .9; z.m.quaternion.slerpQuaternions(a.q0, a.q, u); z.m.scale.setScalar(a.s0 + (a.s1 - a.s0) * u); if (u >= 1) z.a = a.sonra === 'bekle' ? { tur: 'bekle', t: 0, h: a.h, i: zar.indexOf(z) } : null; }
      else if (a.tur === 'bekle') { z.m.position.set(a.h.x, a.h.y + Math.sin(t * 2.6 + a.i) * .13, a.h.z + Math.sin(t * 1.7 + a.i * 2) * .06); dq.setFromAxisAngle(eks.set(0, 1, 0), dt * .5); z.m.quaternion.premultiply(dq); } }
    return can;
  }

  // ---------- yerleşim ve kamera ----------
  /** tahta uzayı → dünya, dünya → tahta uzayı */
  const W3 = v3(0, 0, 0), dunya = (x, y, z) => Y ? W3.set(z, y, -x) : W3.set(x, y, z), N3 = v3(0, 0, 0), VP = new THREE.Matrix4(); /** Oyun kadrajındaki px (kamera o an başka yerdeyse de) */ const ekran = (x, y, z) => { const p = dunya(x, y, z).applyMatrix4(VP); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; };
  const nokta = (cx, cy, y = 0) => { const p = stage.pickPlane(cx, cy, y, N3); return p && (Y ? { x: -p.z, z: p.x } : { x: p.x, z: p.z }); };
  const FOV = 24, ray = new THREE.Raycaster(), nd = new THREE.Vector2(), duz = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const kur_ = (p, t, f) => { camera.position.copy(p); camera.lookAt(t); camera.fov = f; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
  /** Son kadrajda ekran noktası → masa yüzündeki dünya noktası */
  const masada = (x, y) => { duz.constant = -masa.y; ray.setFromCamera(nd.set(x / W * 2 - 1, 1 - y / H * 2), camera); const p = ray.ray.intersectPlane(duz, v3(0, 0, 0)); return p && { x: p.x, z: p.z }; };
  /** o: {yatay, W, H, u (px/birim), hw, cx, cy (tahtanın ekrandaki ortası), yanW, tepsiZ, cay:[{x,y,b}|null…], lamba} — cay/lamba px, b: çap px */
  function yerles(o) {
    yer = { ...yer, ...o }; W = o.W; H = o.H; Y = !!o.yatay; A = Y ? -1 : 1; kok.rotation.y = Y ? Math.PI / 2 : 0; kok.updateMatrixWorld(true); const u = yer.u, oz = (UST + ALT) / 2, a = Y ? .15 : .13, d = H / (2 * Math.tan(THREE.MathUtils.degToRad(FOV) / 2) * u), tx = (W / 2 - yer.cx) / u + (Y ? oz : 0), tz = (H / 2 - yer.cy) / u + (Y ? 0 : oz); hw = yer.hw; yer.yanX = hw + FS + (yer.yanW || 0) / 2 + .02;
    cam.t.set(tx, 0, tz); cam.p.set(tx, d * Math.cos(a), tz + d * Math.sin(a)); camera.near = 3; camera.far = 170; camera.aspect = W / H; Y ? vista.p.set(oz, 6.2, 20.5) : vista.p.set(0, 12.5, 27); Y ? vista.t.set(oz, 4.1, -4) : vista.t.set(0, 6.4, -4); vista.f = Y ? Math.atan(Math.min(.374, .735 / (W / H))) * 114.592 : 52; // manzara resmi yanlara .8 (tanjant) uzanır: geniş ekranda görüş daralır ki kenarı görünmesin
   
    kur_(cam.p, cam.t, FOV); VP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); const yr = p => { if (!p) return null; const q = masada(p.x, p.y); return q && { ...q, k: p.b / u / 1.72 }; }; masa.yerles({ yatay: Y, x: Y ? .6 : 0, z: Y ? .9 : .8, k: Math.max(1, (H / u + 1.6) / (Y ? 14 : 24)), cay: (o.cay || []).map(yr), lamba: yr(o.lamba), vista: vista.p });
    const c = gunes.shadow.camera; c.left = -(c.right = Y ? 12.4 : 7.6); c.bottom = -(c.top = Y ? 8.4 : 12); c.updateProjectionMatrix(); const L = masa.lamba; if (L?.visible) lamba.position.set(L.position.x, 2.6, L.position.z); else lamba.position.set(Y ? -8.5 : -3.6, 6.4, Y ? -4 : -6.8); Y ? serin.position.set(-8, 6, 6) : serin.position.set(5, 5, 7.5); if (girisK) kameraKoy(girisK.u); kirli = 4;
  }
  /** Çardaktan bakış (0) ile oyun kadrajı (1) arası. Açı ve uzaklık ayrı akar: kamera masanın üstünde yay çizer */
  const kc = v3(0, 0, 0), kl = v3(0, 0, 0), s0 = new THREE.Spherical(), s1 = new THREE.Spherical();
  function kameraKoy(u) { kl.lerpVectors(vista.t, cam.t, u); s0.setFromVector3(kc.subVectors(vista.p, vista.t)); s1.setFromVector3(kc.subVectors(cam.p, cam.t)); s0.radius += (s1.radius - s0.radius) * u; s0.phi += (s1.phi - s0.phi) * u; s0.theta += (s1.theta - s0.theta) * u; kur_(kc.setFromSpherical(s0).add(kl), kl, vista.f + (FOV - vista.f) * u); masa.manzara(u < .985); kirli = 4; }
  const sakin = () => matchMedia('(prefers-reduced-motion:reduce)').matches || masa.tur !== 'cardak';
  /** Maç başlamadan: çardaktan denize bak */
  function vistaYap() { if (sakin()) return; girisK = { u: 0, a: 0, b: 0, t: 0, s: 1, bekle: true }; kameraKoy(0); }
  /** Masaya süzül (yon 1) ya da maç bitince manzaraya geri çekil (yon 0) */
  function girisYap(ms = 1500, yon = 1) { if (sakin()) { if (girisK) { girisK = null; kameraKoy(1); } return; } const a = girisK ? girisK.u : 1 - yon; if (a === yon) return; girisK = { u: a, a, b: yon, t: 0, s: ms / 1000 }; }
  function kamera(dt) { const g = girisK; if (!g || g.bekle) return !!g && !g.gor && (g.gor = true); g.t += dt; const u = clamp(g.t / g.s), k = u * u * u * (u * (u * 6 - 15) + 10); g.u = g.a + (g.b - g.a) * k; kameraKoy(g.u); if (u >= 1) { if (g.b) girisK = null; else g.bekle = true; } return true; }
  // ---------- döngü ----------
  function adimla(dt, t, nabiz) {
    let can = kamera(dt), hareket = false; for (const c of pullar) { const a = c.a; if (!a) continue; hareket = true; a.t += dt; if (a.t < 0) continue; const u = clamp(a.t / a.s), k = kolay(u); c.p.set(a.p0.x + (a.h.x - a.p0.x) * k, a.p0.y + (a.h.y - a.p0.y) * k + Math.sin(u * Math.PI) * a.yay, a.p0.z + (a.h.z - a.p0.z) * k); c.eg = a.e0 + (a.h.eg - a.e0) * k; if (u >= 1) { c.a = null; c.eg = a.h.eg; a.onVar?.(); } }
    if (elde) { hareket = true; const e = elde; e.p.y = damp(e.p.y, 1.15, 18, dt);
      if (e.uzak) { e.ut += dt; const u = clamp(e.ut / e.us); e.p.x = e.x0 + (e.hx - e.x0) * u; e.p.z = e.z0 + (e.hz - e.z0) * u; e.eg = damp(e.eg, 0, 12, dt); } // partnerin eli: iki örnek arası düz akar
      else { const k = Math.exp(-15 * dt), x = e.p.x; e.ox *= k; e.oz *= k; e.p.x = e.hx + e.ox; e.p.z = e.hz + e.oz; e.eg = damp(e.eg, clamp((e.p.x - x) / Math.max(dt, .004) * -.012, -.28, .28), 12, dt); } } // kendi elim: pul parmağa yapışık, yalnız ilk tutuş farkı yumuşar
    if (hareket) yaz(); const zc = zarAdim(dt, t); if (hareket || zc || can || P?.canli) kirli = 3; const nb = parlak.pul.length || parlak.hedef.length || parlak.secili; nabizT += dt; bosT += dt; const atis = nb && nabizT > .03; if (hareket || atis || kirli > 0) { if (nb || isikSon) { isikYaz(t); isikSon = nb; } else if (izL.length) izKoy(); }
    birik += dt; const T0 = performance.now(), ara = T0 - sonT; sonT = T0; if (cizildi && ara > 110 && stage.quality.soft) sonraki = T0 + Math.min(1200, ara * 1.4); cizildi = false; if (T0 < sonraki) return void (atladi = true); if (kirli > 0 || atis || nabiz || bosT > 1) { kirli--; nabizT = bosT = 0; if (atladi) stage.quality.last = 0; atladi = false; lamba.intensity = lambaG * masa.adimla(t); stage.render(Math.min(.12, birik)); birik = 0; cizildi = true; } else atladi = true; // çizim çok ağırsa (yazılımsal GPU) akış çizimin arkasında kalmasın
  } let isikSon = 0, birik = 0, nabizT = 0, bosT = 0, sonraki = 0, sonT = 0, cizildi = false, atladi = false; // atlanan kareler kalite ölçerine “yavaş telefon” gibi görünmesin
  P = createParticles(stage); const em0 = P.emit.bind(P); let canliT = 0; const parcacik = o => { const [x, y, z] = o.pos, d = o.dir; if (Y) o = { ...o, pos: [z, y, -x], ...(d ? { dir: [d[2], d[1], -d[0]] } : {}) }; em0(o); canliT = performance.now() + 1600; kirli = 90; };

  return {
    stage, pullar, get zar() { return zar; }, kur, masaKur, masa, yerles, diz, hane, gozum, yuva, ustPul, isaretle, iz, zarEkran, at, topla, kullan, salla, bekle, zarGizle, vistaYap, girisYap, kameraKoy, tepsiKur, parcacik, hedefKoy, get hw() { return hw; }, get A() { return A; }, get yatay() { return Y; }, get tema() { return T; }, get avucta() { return avuc; },
    adimla(dt, t) { adimla(dt, t, performance.now() < canliT); }, kirlet(n = 3) { kirli = Math.max(kirli, n); },
    /** Pulu eline al / sürükle / bırak */ al(c, x, z, uzak) { elde = c; c.a = null; c.hx = x; c.hz = z; c.ox = c.p.x - x; c.oz = c.p.z - z; c.uzak = !!uzak; c.x0 = c.p.x; c.z0 = c.p.z; c.ut = 0; c.us = .1; c.son = performance.now(); },
    surukle(x, z) { const e = elde; if (!e) return; if (e.uzak) { const t = performance.now(); e.us += (clamp((t - e.son) / 1000, .025, .22) - e.us) * .35; e.son = t; e.x0 = e.p.x; e.z0 = e.p.z; e.ut = 0; } e.hx = x; e.hz = z; }, birak() { const c = elde; elde = null; return c; }, get elde() { return elde; },
    ekran, nokta,
    /** Dünya noktası → hangi yer: {t:'h', r} (benim gözümden) | {t:'b'} | {t:'o', sag} | null */
    bul(p) { const t = FS + (Y ? 1 : 0); if (!p || p.x < -hw - t || p.x > hw + t) return null; if (p.z > BH / 2 + 6.02 && p.z < ALT + .6) return { t: 'o', sag: p.x * A > 0 }; if (Math.abs(p.z) <= BH / 2) return { t: 'b' }; if (p.z < -(BH / 2 + 6.5)) return null; const s = p.x * A > 0, q = Math.abs(p.z) - BH / 2, i = clamp(Math.floor(q), 0, 5); return { t: 'h', r: p.z > 0 ? (s ? 5 - i : 18 + i) : (s ? 6 + i : 17 - i) }; },
    destroy() { bitti_ = true; zar.forEach(birakZar); dis.forEach(t => t.dispose()); stage.dispose(); }, /** Ölçü değişti: süren zar atışları biter, sözleri tutulur */ zarKes() { atisNo++; avuc = null; zar.forEach(birakZar); }, Z: { ust: UST, alt: ALT, tepsi: (TZ0 + TZ1) / 2, bh: BH },
  };
}
