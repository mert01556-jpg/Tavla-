// 3B tavla: masa, çerçeve, alan, pullar, zarlar, ışık halkaları. Dik ekrana döndürülmüş tahta: iki ev altta, benimki sağ altta (öbür telefonda ayna görüntüsü).
// Birim = bir hane yüksekliği. x sağa, z aşağı, y yukarı. Kural bilmez; index.js ne derse onu gösterir.
import { createStage, THREE, createParticles, disposeTree } from '../../shared/gfx3d.js';
import { clamp, damp } from '../../core/util.js';
import { TEMA } from './takim.js';
import { alanDokusu, cerceveDokusu, barDokusu, pulDokusu, zarDokusu, kilimDokusu, tuval } from './doku.js';
import { zarGeometri, etiket, durus, yuvarla } from './zar.js';

export const BH = 1.1, R = .46, KAL = .2, FS = .42, ZH = .37; // bar, pul yarıçapı/kalınlığı, çerçeve, zar yarı kenarı
const TZ0 = BH / 2 + 6 + .16, TZ1 = TZ0 + 1.0, BARY = .3, UST = -(BH / 2 + 6 + FS), ALT = TZ1 + .4;
export const BOYU = ALT - UST;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), kolay = t => t * t * (3 - 2 * t), cikis = t => 1 - (1 - t) ** 3;
const isaret = (c, n = 256) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };

export function createTahta(ctx, { ben, V }) {
  const stage = createStage(ctx, { bloom: .5, threshold: 1.02, shadows: true, fov: 24, tone: 'soft', vignette: .3, near: 2, far: 120, saturation: 1.08, contrast: .1 }), { scene, camera } = stage, kok = new THREE.Group(); scene.add(kok);
  let hw = 3, T, W = 390, H = 844, yer = {}, cam = { p: v3(0, 40, 6), t: v3(0, 0, 0) }, giris = 0, girisK = null, kirli = 3, P, gercek; const ref = {}, dis = [];
  // ---------- ışık ----------
  scene.add(new THREE.HemisphereLight('#cfd6ff', '#4a2c3a', 1.25)); const gunes = stage.sun({ pos: [-5.5, 13, -5.5], color: '#ffe6c4', intensity: 2.5, size: 9.4, map: 2048, normalBias: .02, bias: -.0004 });
  const lamba = new THREE.PointLight('#ffb566', 24, 24, 1.5); lamba.position.set(-3.6, 6.4, -6.8); const serin = new THREE.PointLight('#8f7bff', 12, 20, 1.7); serin.position.set(5, 5, 7.5); scene.add(lamba, serin);
  stage.env({ top: '#4a4f86', mid: '#6a4a5c', bottom: '#120d1c', intensity: .55, panels: [{ dir: [-.7, 1, -.8], color: '#ffd9a0', size: .5, power: 5 }, { dir: [.9, .8, .7], color: '#9fb4ff', size: .4, power: 2.4 }] });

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
    const [tc, tg] = tuval(512, 96); tg.fillStyle = T.tepsi; tg.fillRect(0, 0, 512, 96); const yv = tg.createLinearGradient(0, 0, 0, 96); yv.addColorStop(0, 'rgba(0,0,0,.6)'); yv.addColorStop(.4, 'rgba(0,0,0,.12)'); yv.addColorStop(1, 'rgba(0,0,0,.3)'); tg.fillStyle = yv; tg.fillRect(0, 0, 512, 96); for (const [x, c] of [[128, ben ? '#6fdcf5' : '#ff8fc4'], [384, ben ? '#ff8fc4' : '#6fdcf5']]) { tg.strokeStyle = c; tg.globalAlpha = .5; tg.lineWidth = 3; tg.beginPath(); tg.roundRect(x - 118, 10, 236, 76, 12); tg.stroke(); tg.globalAlpha = 1; }
    const taban = mesh(new THREE.PlaneGeometry(hw * 2, TZ1 - TZ0).rotateX(-Math.PI / 2), mat(tc, { roughness: .9 }), 2); taban.position.set(0, .015, (TZ0 + TZ1) / 2); gercek.add(taban);
    const dm = cm.clone(); dm.map = cm.map; const duvar = (w, h, d, x, z) => { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(w, d) / 4, .02 + u.getY(i) * .16); const o = mesh(g, dm); o.position.set(x, h / 2, z); gercek.add(o); }; duvar(hw * 2, .34, .16, 0, TZ0 - .08); duvar(.16, .34, TZ1 - TZ0, 0, (TZ0 + TZ1) / 2);
    pullariKur(); zarlariKur(); kirli = 4;
  }
  // masa
  function masa() {
    const t = isaret(kilimDokusu()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60 / 4.2, 60 / 4.2); t.offset.set(.31, .1); t.anisotropy = 8;
    const m = mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .95 }), 2); m.position.y = -.4; scene.add(m);
  }
  // ---------- pullar ----------
  const pulGeo = () => { const p = [[0, 0], [R * .9, 0], [R * .985, .03], [R, .07], [R, KAL - .07], [R * .985, KAL - .03], [R * .93, KAL], [R * .87, KAL], [R * .84, KAL - .018], [R * .8, KAL - .02], [R * .3, KAL - .026], [0, KAL - .03]].map(([x, y]) => new THREE.Vector2(x, y)), g = new THREE.LatheGeometry(p, 44), q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, .5 + q.getX(i) / R * .495, .5 - q.getZ(i) / R * .495); g.computeVertexNormals(); return g; };
  const pullar = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 15; i++) pullar.push({ side: k, i, yer: null, k: 0, p: v3(0, 0, 0), eg: 0, don: (i * 2.4) % 6.28, dk: 0, a: null, vis: true });
  const obj = new THREE.Object3D(); let IM = [];
  function pullariKur() { IM.forEach(m => { kok.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); m.dispose(); }); const g = pulGeo(); IM = T.pul.map((p, k) => { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: isaret(pulDokusu(p)), roughness: .3, metalness: .02, envMapIntensity: 1.2 }), 15); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; kok.add(m); return m; }); yaz(true); }
  function yaz() { for (const c of pullar) { obj.position.copy(c.p); obj.rotation.set(0, c.don, 0); if (c.dk) { obj.rotation.set(c.dk, c.don, 0, 'XYZ'); } else if (c.eg) obj.rotation.set(0, 0, c.eg, 'XYZ'), obj.rotateY(c.don); obj.updateMatrix(); IM[c.side]?.setMatrixAt(c.i, obj.matrix); } for (const m of IM) m.instanceMatrix.needsUpdate = true; }
  /** Hane merkezi (benim gözümden r): {s: sağ/sol, z} */
  const hane = r => r < 6 ? { s: 1, z: BH / 2 + 5.5 - r } : r < 12 ? { s: 1, z: -BH / 2 - .5 - (r - 6) } : r < 18 ? { s: -1, z: -BH / 2 - 5.5 + (r - 12) } : { s: -1, z: BH / 2 + .5 + (r - 18) };
  const gozum = (side, r) => side === ben ? r : 23 - r;
  const adim = n => Math.min(.62, (hw - R * 2 - .2) / Math.max(1, Math.max(5, n) - 1));
  /** Yuva konumu: yer = 'h<r>' (r: sahibinin uzaklığı) | 'p<r>' hapiste | 'b' kırık | 'o' toplanan */
  function yuva(side, yr, k, n, alt = 0) {
    const benim = side === ben; if (yr === 'b') return { x: (benim ? -1 : 1) * (hw - R - .16 - k * Math.min(.62, 1.9 / Math.max(1, n - 1))), y: BARY + k * .05, z: 0, eg: 0 };
    if (yr === 'o') return { x: (benim ? 1 : -1) * (hw - .2 - k * Math.min(.19, (hw - .44) / 14)), y: .015 + R, z: (TZ0 + TZ1) / 2, dk: 0, yan: 1 };
    const r = +yr.slice(1), { s, z } = hane(gozum(side, r)), q = k + alt, sp = adim(n + alt); return { x: s * (hw - R - .1 - q * sp), y: q ? .02 + Math.min(q, 6) * .055 : 0, z, eg: q ? s * .085 : 0 };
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
  const isik = (map, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.NormalBlending, opacity: 0 })); m.visible = false; m.renderOrder = 5; scene.add(m); return m; };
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
    let mi = 0; tepsiI.visible = false; for (const h of parlak.hedef) { if (h.r === -1) { tepsiI.visible = true; tepsiI.position.set((h.side === ben ? 1 : -1) * hw / 2, .05, (TZ0 + TZ1) / 2); tepsiI.scale.set(hw * 1.05, 1, 1.3); tepsiI.material.color.copy(GOLD); tepsiI.material.opacity = .4 + n * .3 + (h.ustunde ? .3 : 0); continue; }
      const m = havuz.mizrak[mi++]; if (!m) break; const { s, z } = hane(gozum(h.side, h.r)), L = hw * .9; m.visible = true; m.position.set(s * (hw - L / 2), .035, z); m.scale.set(s * -L, 1, 1); m.material.side = THREE.DoubleSide; m.material.color.copy(h.kir ? KIR : GOLD); m.material.opacity = (h.uzak ? .3 : .55) + n * .18 + (h.ustunde ? .3 : 0); } for (; mi < havuz.mizrak.length; mi++) havuz.mizrak[mi].visible = false;
  }
  const KIR = new THREE.Color('#ff7a5c').multiplyScalar(1.3);

  // ---------- zarlar ----------
  let zar = [], zGeo, atisNo = 0, bitti_ = false; const zarT = [], birakZar = z => { const a = z.a; z.a = null; a?.bit?.(); }; // yarıda kesilen yuvarlanma da sözünü tutar: akış kilitlenmez
  function zarlariKur() { const once = zar.map(z => ({ p: z.m.position.clone(), q: z.m.quaternion.clone(), v: z.m.visible, s: z.m.scale.x, o: z.sol })); zar.forEach(z => { birakZar(z); kok.remove(z.m); z.m.material.map.dispose(); z.m.material.dispose(); }); zGeo ||= zarGeometri(ZH * 2, .16); const t = isaret(zarDokusu(T.zar)); zar = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(zGeo, new THREE.MeshStandardMaterial({ map: t, roughness: .22, envMapIntensity: 1.3 })); m.castShadow = m.receiveShadow = true; m.visible = false; kok.add(m); const z = { m, a: null, sol: 1 }; if (once[i]) { m.position.copy(once[i].p); m.quaternion.copy(once[i].q); m.visible = once[i].v; m.scale.setScalar(once[i].s); } return z; }); }
  const tepsi = new THREE.Group(); scene.add(tepsi);
  function tepsiKur() { disposeTree(tepsi); const w = Math.min(1.16, yer.yanW - .1), h = 4.15, s = new THREE.Shape(), r = .3, x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const ic = new THREE.Path(), k = .09, X = x + k, Y = y + k, q = w - k * 2, u = h - k * 2, c = r - .06; ic.moveTo(X + c, Y); ic.lineTo(X + q - c, Y); ic.quadraticCurveTo(X + q, Y, X + q, Y + c); ic.lineTo(X + q, Y + u - c); ic.quadraticCurveTo(X + q, Y + u, X + q - c, Y + u); ic.lineTo(X + c, Y + u); ic.quadraticCurveTo(X, Y + u, X, Y + u - c); ic.lineTo(X, Y + c); ic.quadraticCurveTo(X, Y, X + c, Y); s.holes.push(ic);
    const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 10 }).rotateX(-Math.PI / 2), m = mesh(g, new THREE.MeshStandardMaterial({ color: T.altin, roughness: .32, metalness: .55 })); m.position.y = -.36; const f = mesh(new THREE.PlaneGeometry(w - .1, h - .1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: T.tepsi, roughness: .95 }), 2); f.position.y = -.33; tepsi.add(m, f); tepsi.position.set(yer.yanX, 0, yer.tepsiZ); }
  const TB = 1.22, yuvaZ = (i, n) => { const a = 1.0; return v3(yer.yanX, -.33 + ZH * 1.08, yer.tepsiZ + (i - (n - 1) / 2) * a); };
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
  function bekle(tek = -1) { zarT.length = 0; zar.forEach((z, i) => { const g = tek < 0 ? i < 2 : i === tek; if (!g) { if (tek < 0) { birakZar(z); z.m.visible = false; } return; } birakZar(z); const n = z.m.visible, q = durus([6, 5][i] || 6, .5 + i), h = beklemeYeri(i, tek); z.m.material.color.set('#fff'); if (!n) { z.m.position.set(yer.yanX, 1, yer.tepsiZ); z.m.quaternion.copy(q); z.m.visible = true; z.m.scale.setScalar(.6); } z.a = { tur: 'git', t: -i * .06, s: .45, p0: z.m.position.clone(), q0: z.m.quaternion.clone(), h, q, s0: z.m.scale.x, s1: 1.25, sonra: 'bekle' }; }); kirli = 3; }
  const beklemeYeri = (i, tek) => tek < 0 ? v3((i - .5) * 1.25, 2.2, BH / 2 + 3.1) : v3((tek === ben ? 1 : -1) * hw * .5, 2.2, BH / 2 + 3.1);
  function zarGizle() { avuc = null; atisNo++; zar.forEach(z => { birakZar(z); z.m.visible = false; }); kirli = 3; }
  /** Duran zarların ekrandaki ortalama yüksekliği (px): yazı zarın üstüne gelmesin */
  const zarEkranY = () => { const l = zar.filter((z, i) => z.m.visible && i < 2); return l.length ? l.reduce((t, z) => t + stage.toScreen(z.m.position).y, 0) / l.length : null; };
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

  // ---------- yerleşim ----------
  function yerles(o) { yer = { ...yer, ...o }; W = o.W; H = o.H; const u = yer.u; hw = yer.hw; const f = Math.tan(THREE.MathUtils.degToRad(24) / 2), d = H / (2 * f * u), a = .13, cz = (UST + ALT) / 2, tx = (W / 2 - yer.cx) / u, tz = (H / 2 - yer.cy) / u + cz; yer.yanX = hw + FS + yer.yanW / 2 + .02; cam.t.set(tx, 0, tz); cam.p.set(tx, d * Math.cos(a), tz + d * Math.sin(a)); camera.fov = 24; camera.near = 4; camera.far = d + 40; camera.updateProjectionMatrix(); if (!girisK) { camera.position.copy(cam.p); camera.lookAt(cam.t); } kirli = 4; }
  /** Açılış kamerası: masadan tahtaya süzül */
  function girisYap(ms = 1500) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; girisK = { t: 0, s: ms / 1000 }; }
  const kc = v3(0, 0, 0), kl = v3(0, 0, 0);
  function kamera(dt) { if (!girisK) return false; girisK.t += dt; const u = cikis(clamp(girisK.t / girisK.s)); kc.set(cam.t.x - 4.5 * (1 - u), cam.p.y * (.42 + .58 * u), cam.p.z + 13 * (1 - u)); kl.set(cam.t.x, 0, cam.t.z + (1 - u) * 1.5); camera.position.copy(kc); camera.lookAt(kl); if (u >= 1) { girisK = null; camera.position.copy(cam.p); camera.lookAt(cam.t); } return true; }
  // ---------- döngü ----------
  let bos = 0; function adimla(dt, t, nabiz) {
    let can = kamera(dt), hareket = false; for (const c of pullar) { const a = c.a; if (!a) continue; hareket = true; a.t += dt; if (a.t < 0) continue; const u = clamp(a.t / a.s), k = kolay(u); c.p.set(a.p0.x + (a.h.x - a.p0.x) * k, a.p0.y + (a.h.y - a.p0.y) * k + Math.sin(u * Math.PI) * a.yay, a.p0.z + (a.h.z - a.p0.z) * k); c.eg = a.e0 + (a.h.eg - a.e0) * k; if (u >= 1) { c.a = null; c.eg = a.h.eg; a.onVar?.(); } }
    if (elde) { hareket = true; const e = elde; e.p.x = damp(e.p.x, e.hx, 24, dt); e.p.z = damp(e.p.z, e.hz, 24, dt); e.p.y = damp(e.p.y, 1.15, 16, dt); e.eg = damp(e.eg, clamp((e.hx - e.p.x) * -.35, -.3, .3), 12, dt); } if (hareket) yaz(); const zc = zarAdim(dt, t); if (hareket || zc || can || P?.canli) kirli = 3; const nb = parlak.pul.length || parlak.hedef.length || parlak.secili; if (izL.length) izKoy(); if (nb || isikSon) { isikYaz(t); isikSon = nb; }
    bos++; birik += dt; const T0 = performance.now(), ara = T0 - sonT; sonT = T0; if (cizildi && ara > 110 && stage.quality.soft) sonraki = T0 + Math.min(1200, ara * 1.4); cizildi = false; if (T0 < sonraki) return void (atladi = true); if (kirli > 0 || (nb && bos % 2 === 0) || nabiz || bos % 45 === 0) { kirli--; if (atladi) stage.quality.last = 0; atladi = false; stage.render(Math.min(.12, birik)); birik = 0; cizildi = true; } else atladi = true; // çizim çok ağırsa (yazılımsal GPU) akış çizimin arkasında kalmasın
  } let isikSon = 0, birik = 0, sonraki = 0, sonT = 0, cizildi = false, atladi = false; // atlanan kareler kalite ölçerine “yavaş telefon” gibi görünmesin
  P = createParticles(stage); const em0 = P.emit.bind(P); let canliT = 0; const parcacik = o => { em0(o); canliT = performance.now() + 1600; kirli = 90; };

  return {
    stage, pullar, get zar() { return zar; }, kur, masa, yerles, diz, hane, gozum, yuva, ustPul, isaretle, iz, zarEkranY, at, topla, kullan, salla, bekle, zarGizle, girisYap, tepsiKur, parcacik, hedefKoy, get hw() { return hw; }, get tema() { return T; }, get avucta() { return avuc; },
    adimla(dt, t) { adimla(dt, t, performance.now() < canliT); }, kirlet(n = 3) { kirli = Math.max(kirli, n); },
    /** Pulu eline al / sürükle / bırak */ al(c, x, z) { elde = c; c.a = null; c.hx = x; c.hz = z; }, surukle(x, z) { if (elde) { elde.hx = x; elde.hz = z; } }, birak() { const c = elde; elde = null; return c; }, get elde() { return elde; },
    ekran: (x, y, z) => stage.toScreen(v3(x, y, z)), nokta: (cx, cy, y = 0) => stage.pickPlane(cx, cy, y),
    /** Dünya noktası → hangi yer: {t:'h', r} (benim gözümden) | {t:'b'} | {t:'o', sag} | null */
    bul(p) { if (!p || p.x < -hw - FS || p.x > hw + FS) return null; if (p.z > BH / 2 + 6.02 && p.z < ALT + .6) return { t: 'o', sag: p.x > 0 }; if (Math.abs(p.z) <= BH / 2) return { t: 'b' }; if (p.z < -(BH / 2 + 6.5)) return null; const s = p.x > 0, q = Math.abs(p.z) - BH / 2, i = clamp(Math.floor(q), 0, 5); return { t: 'h', r: p.z > 0 ? (s ? 5 - i : 18 + i) : (s ? 6 + i : 17 - i) }; },
    destroy() { bitti_ = true; zar.forEach(birakZar); dis.forEach(t => t.dispose()); stage.dispose(); }, Z: { ust: UST, alt: ALT, tepsi: (TZ0 + TZ1) / 2, bh: BH },
  };
}
