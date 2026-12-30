// Masa ve çevresi. “Çardak”: denize bakan ahşap çardakta kalın kalaslı masa, iki ince belli çay, gaz lambası; ötede korkuluk, ampuller ve gün batımı.
// “Kilim”: gece renginde örtü. Kural ve tahta bilmez; yerleri ekran noktasından tahta.js verir.
import { THREE, disposeTree, glowSprite } from '../../shared/gfx3d.js';
import { kilimDokusu } from './doku.js';

const Y0 = -.4, D = 80, C = x => new THREE.Color(x), v2 = (x, y) => new THREE.Vector2(x, y); // masa yüzü; manzaranın kameraya uzaklığı
const resim = async url => { const i = new Image(); i.src = url; await i.decode(); const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
/** Parçaları tek geometride birleştir (tek çizim çağrısı). l: [[geometri, renk | (köşe konumu)=>renk, matris?]…] */
function birlestir(l) {
  const P = [], N = [], K = [], v = new THREE.Vector3(); for (const [g0, renk, m] of l) { const g = g0.index ? g0.toNonIndexed() : g0; if (m) g.applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = typeof renk === 'function' ? renk(v) : renk; P.push(v.x, v.y, v.z); N.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(c.r, c.g, c.b); } g0.dispose(); g.dispose(); }
  const o = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', K]]) o.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return o;
}
const torna = (pt, n = 36) => new THREE.LatheGeometry(pt.map(p => v2(...p)), n), egri = (pt, n) => new THREE.SplineCurve(pt.map(p => v2(...p))).getPoints(n).map(p => [p.x, p.y]);
const yer = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3().setScalar(s));
const BEL = [[.29, .1], [.345, .2], [.37, .42], [.3, .72], [.285, .88], [.33, 1.12], [.43, 1.46]]; // ince belli

/** Bir çay: tabak, kaşık, iki şeker, çay (mat gövde) + cam */
function cay(renk) {
  const g = new THREE.Group(), beyaz = C('#fff6ea'), altin = C('#d9a24a'), h = C(renk), ic = C('#6e1204'), dis = C('#e8622a'), t = new THREE.Color(), kasik = C('#f3efe8'), k = Math.sin(.5);
  const tabak = torna([[0, .05], [.46, .05], [.5, .075], [.56, .085], [.6, .1], [.68, .125], [.7, .13], [.82, .185], [.85, .2], [.86, .19], [.6, .06], [.5, 0], [0, 0]], 48), sivi = egri(BEL.map(([r, y]) => [r * .92, y]).slice(0, 6).concat([[.375, 1.25]]), 14);
  const govde = birlestir([[tabak, p => { const r = Math.hypot(p.x, p.z); return r > .835 ? altin : r > .585 && r < .69 ? h : beyaz; }],
    [torna([[0, .1], ...sivi]), p => t.copy(ic).lerp(dis, .35 + .5 * p.y / 1.25)], [new THREE.RingGeometry(0, .375, 36, 5).rotateX(-Math.PI / 2).translate(0, 1.25, 0), p => t.copy(ic).lerp(dis, (Math.hypot(p.x, p.z) / .375) ** 2.4)],
    [new THREE.SphereGeometry(.1, 14, 8), kasik, yer(-.42, .17, .52, 0, .7, .1).scale(new THREE.Vector3(1.7, .3, 1))], [new THREE.CylinderGeometry(.018, .026, .95, 8), kasik, yer(.02, .25, .74, 0, .28, Math.PI / 2 - .12)],
    [new THREE.BoxGeometry(.17, .13, .17), beyaz, yer(.58, .19, -.2, 0, .5, .12)], [new THREE.BoxGeometry(.17, .13, .17), beyaz, yer(.6, .2, .04, 0, -.3, .12)]]);
  const a = new THREE.Mesh(govde, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .2, envMapIntensity: 1.1 })); a.castShadow = a.receiveShadow = true;
  const cam = birlestir([[torna(egri(BEL, 18)), C('#ffffff')], [new THREE.TorusGeometry(.43, .02, 8, 40).rotateX(Math.PI / 2).translate(0, 1.46, 0), C('#ffffff')], [torna([[0, .07], [.28, .07], [.31, .1], [.29, .13]]), C('#ffffff')]]), b = new THREE.Mesh(cam, new THREE.MeshStandardMaterial({ transparent: true, opacity: .3, roughness: .04, metalness: 0, envMapIntensity: 3, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true })); b.renderOrder = 6;
  g.add(a, b); return g;
}
/** Gaz lambası: pirinç hazne, fitil, şişe, alev */
function lamba() {
  const g = new THREE.Group(), pr = C('#c98a3a'), ko = C('#6b431c'), govde = birlestir([[torna(egri([[.02, .0], [.62, .0], [.64, .08], [.5, .16], [.56, .3], [.6, .46], [.5, .62], [.3, .7], [.27, .82], [.34, .86], [.34, .94], [.12, .97], [0, .97]], 40), 44), p => p.y < .1 || (p.y > .8 && p.y < .9) ? ko : pr], [new THREE.CylinderGeometry(.03, .03, .34, 8), pr, yer(.42, .84, 0, 0, 0, Math.PI / 2)], [new THREE.CylinderGeometry(.09, .09, .04, 14), pr, yer(.6, .84, 0, 0, 0, Math.PI / 2)]]);
  const a = new THREE.Mesh(govde, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .85, envMapIntensity: 1.6 })); a.castShadow = true;
  const b = new THREE.Mesh(torna(egri([[.24, .92], [.36, 1.15], [.38, 1.32], [.26, 1.62], [.2, 1.95], [.22, 2.1]], 20), 36), new THREE.MeshStandardMaterial({ color: '#fff1da', transparent: true, opacity: .2, roughness: .05, envMapIntensity: 2.6, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, emissive: '#ff9a3c', emissiveIntensity: .5 })); b.renderOrder = 6;
  const alev = new THREE.Mesh(torna(egri([[0, 1.0], [.09, 1.07], [.1, 1.16], [.04, 1.34], [0, 1.44]], 12), 14), new THREE.MeshBasicMaterial({ color: C('#ffd28a').multiplyScalar(2.6) })), hale = glowSprite({ color: '#ffb45e', size: 2.7, opacity: .62, intensity: 1.25 }); hale.position.y = 1.25; hale.renderOrder = 7;
  g.add(a, b, alev, hale); g.userData = { alev, hale }; return g;
}

/** hue: [benim, partnerin] tabak rengi */
export function createMasa(stage, hue) {
  const { scene } = stage; let grup = null, tur, tabla, manzara, lam, caylar = [];
  async function kur(t) {
    if (tur === t) return; const g = new THREE.Group(); let d; tur = t; caylar = hue.map(cay); lam = null; manzara = null; tabla = null;
    if (t === 'kilim') { const k = new THREE.CanvasTexture(kilimDokusu()); k.colorSpace = THREE.SRGBColorSpace; k.wrapS = k.wrapT = THREE.RepeatWrapping; k.repeat.set(60 / 4.2, 60 / 4.2); k.offset.set(.31, .1); k.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: k, roughness: .95 })); m.position.y = Y0; m.receiveShadow = true; g.add(m); }
    else {
      const [a, b] = await Promise.all([resim('assets/games/tavla/masa-cardak.webp'), resim('assets/games/tavla/cardak.webp')]);
      const bg = new THREE.BoxGeometry(26, 1.1, 16), u = bg.attributes.uv, n = bg.attributes.normal, c = new Float32Array(u.count * 3); for (let i = 0; i < u.count; i++) { const ust = n.getY(i) > .5; if (!ust) u.setXY(i, u.getX(i), .47 + u.getY(i) * .06); c.fill(ust ? 1 : .5, i * 3, i * 3 + 3); } bg.setAttribute('color', new THREE.BufferAttribute(c, 3));
      tabla = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: a, roughness: .62, vertexColors: true, envMapIntensity: .7 })); tabla.receiveShadow = true;
      { // resmin dışı da dolu: kenar pikselleri uzar (altta döşeme sürer), kamera süzülürken en altta düz döşeme görünür; hiçbir karede siyahlık yok
        const p = new THREE.PlaneGeometry(4 * D, 3 * D), q = p.attributes.position, m = new THREE.MeshBasicMaterial({ map: b, depthWrite: false }); for (let i = 0; i < 4; i++) p.attributes.uv.setXY(i, q.getX(i) / (1.6 * D) + .5, q.getY(i) / (1.07 * D) + .5); manzara = new THREE.Mesh(p, m); manzara.renderOrder = -5; manzara.visible = false; manzara.frustumCulled = false;
        const f = new THREE.PlaneGeometry(6 * D, 6 * D).rotateX(-Math.PI / 2); for (let i = 0; i < 4; i++) f.attributes.uv.setXY(i, .5, .02); const z = new THREE.Mesh(f, m); z.position.y = -14; z.renderOrder = -6; z.frustumCulled = false; manzara.add(z); } lam = lamba(); g.add(tabla, manzara, lam);
    }
    g.add(...caylar); if (grup) { scene.remove(grup); disposeTree(grup); } grup = g; scene.add(g);
  }
  return {
    kur, get tur() { return tur; }, get caylar() { return caylar; }, get lamba() { return lam; }, y: Y0,
    /** Tabla yönü ve ortası, çayların ve lambanın yeri: {yatay, x, z, cay:[{x,z,k}|null ×2], lamba:{x,z,k}|null, vista:{x,y,z}, k: tablanın boy çarpanı} */
    yerles(o) {
      if (tabla) { tabla.scale.set(o.yatay ? 1 : o.k, 1, o.yatay ? o.k : 1); tabla.rotation.y = o.yatay ? 0 : Math.PI / 2; tabla.position.set(o.x, Y0 - .55, o.z); } if (manzara) manzara.position.set(o.vista.x, o.vista.y - .215 * D, o.vista.z - D);
      const koy = (m, p, d = 0) => { if (!m) return; m.visible = !!p; if (p) { m.position.set(p.x, Y0, p.z); m.scale.setScalar(p.k); m.rotation.y = d; } }; caylar.forEach((c, i) => koy(c, o.cay[i], i ? 2.5 : -.5)); koy(lam, o.lamba, .6);
    },
    manzara(v) { if (manzara) manzara.visible = v; },
    /** Alevin titremesi: yalnız kare çizilirken */
    adimla(t) { if (!lam?.visible) return 1; const q = 1 + Math.sin(t * 9.1) * .04 + Math.sin(t * 23.7 + 1) * .03, { alev, hale } = lam.userData; alev.scale.set(1, q, 1); hale.material.opacity = .56 * q; return q; },
  };
}
