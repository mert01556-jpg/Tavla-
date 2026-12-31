// Gösteri sahnesi: önceden çizilmiş arka plan + canlı 3B katman (iki yarışmacı, dönen soru kristali) + kürsüler + sayaç halkası + enerji hüzmeleri.
// Kamera sayıları arka planı çizen sahneyle aynıdır; o yüzden 3B kişiler resmin içindeki kürsülerin tam arkasında durur.
import { h, clamp, damp, lerp } from '../../core/util.js';
import { THREE, createStage, createParticles, glowSprite, dust } from '../../shared/gfx3d.js';
import { loadChibi, createChibi } from '../../shared/chibi.js';
import { lookOf } from '../../shared/items.js';
import { lookFor } from '../../shared/looks.js';
import { store } from '../../core/store.js';
import { avatar } from '../../core/ui.js';
import { adOturt } from '../../shared/ad.js';

const V = new URL('../../../assets/games/quiz/', import.meta.url).href;
const CAMZ = 3.25, UZAK = 14, DH = 15.42, VH = 10.4, UFUK = .200 - (CAMZ - 2.22) / VH, EN = 960 / 1520; // DH: halkanın derinliği, VH: orada kadraj yüksekliği
export const RENK = { A: '#6fdcf5', B: '#ff8fc4', altin: '#ffd27a' };
const KIND = { can: 'boy', elif: 'girl', deniz: 'boy', mira: 'girl', kedi: 'girl', tilki: 'boy', panda: 'boy', tavsan: 'girl' };
const HAL = { bos: ['idle', 'neutral'], dusun: ['think', 'think'], sevin: ['cheer', 'happy'], alkis: ['clap', 'happy'], dans: ['dance', 'laugh'], uzul: ['sad', 'sad'], sasir: ['idle', 'surprised'], gul: ['idle', 'laugh'], salla: ['wave', 'happy'], zipla: ['jump', 'happy'], goster: ['point', 'wink'] };
/** Kürsü kutuları resimde (960×1520): x0, x1, y0, y1 */
import { KURSU } from './kursu.js';

export function createSahne(ctx, root) {
  const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, el = {}, S = { W: 0, H: 0, Hi: 0, Wi: 0, X0: 0, Y0: 0 };
  el.bg = h('div.qz-bg', { style: { backgroundImage: `url(${V}sahne.webp)` } }); el.can = h('div.qz-3d'); el.isik = h('div.qz-isiklar', h('i.a'), h('i.b'));
  const kursu = r => { const p = h('div.qz-kursu', { class: r }, h('img', { src: V + `kursu-${r.toLowerCase()}.webp`, alt: '', draggable: false })), puan = h('b.qz-puan', '0'), seri = h('span.qz-seri'), kil = h('span.qz-kil'), ad = h('div.qz-ad', { class: r }, avatar(ctx.players[r], 24), h('span', ctx.players[r].name)); return { p, puan, seri, kil, ad, v: 0, hedef: 0 }; };
  const K = { A: kursu('A'), B: kursu('B') };
  adOturt(ctx, ['A', 'B'].map(r => ({ el: K[r].ad.lastChild, ad: ctx.players[r].name })), 15);
  const halka = document.createElement('canvas'); halka.className = 'qz-halka'; const sayi = h('div.qz-sayi', { 'aria-hidden': 'true' });
  root.append(el.bg, el.isik, halka, el.can, K.A.p, K.B.p, K.A.puan, K.B.puan, K.A.ad, K.B.ad, K.A.seri, K.B.seri, K.A.kil, K.B.kil, sayi);

  /* ---------- 3B ---------- */
  const stage = createStage({ root: el.can, onCleanup: ctx.onCleanup }, { alpha: true, bloom: .5, shadows: false, near: 1, far: 60 }), { scene, camera } = stage, HC = .46; // HC: 3B tuvalin resim yüksekliğine oranı
  camera.position.set(0, CAMZ, UZAK); camera.rotation.set(0, 0, 0);
  camera.updateProjectionMatrix = function () { const n = this.near, k = n / DH, w = (S.W || 390) / (S.Hi || 844) * VH / 2; this.projectionMatrix.makePerspective(-w * k, w * k, UFUK * VH * k, -(HC - UFUK) * VH * k, n, this.far); this.projectionMatrixInverse.copy(this.projectionMatrix).invert(); };
  scene.add(new THREE.HemisphereLight('#a9a0ff', '#2b1450', 1.5)); stage.sun({ pos: [0, 5, 8], color: '#ffe9d2', intensity: 1.7, shadow: false }); stage.env({ top: '#3a2a9a', mid: '#8a4ac0', bottom: '#120a30', intensity: .9 });
  const L = { A: new THREE.PointLight('#6fdcf5', 6.5, 6, 1.6), B: new THREE.PointLight('#ff6fb0', 6.5, 6, 1.6) }; L.A.position.set(-2.7, 2.6, .9); L.B.position.set(2.7, 2.6, .9); scene.add(L.A, L.B);
  // soru kristali: çok yüzlü mücevher + içinde soru işareti
  const kris = new THREE.Group(); kris.position.set(0, 2.02, -.35); scene.add(kris);
  const gg = new THREE.IcosahedronGeometry(.56, 0).toNonIndexed(); gg.scale(.92, 1.18, .92); gg.computeVertexNormals(); const camMat = new THREE.MeshPhysicalMaterial({ color: '#9a6bff', roughness: .08, metalness: .1, transparent: true, opacity: .55, emissive: '#5a28d0', emissiveIntensity: .7, clearcoat: 1, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false }), cam = new THREE.Mesh(gg, camMat); kris.add(cam);
  const kenar = new THREE.LineSegments(new THREE.EdgesGeometry(gg), new THREE.LineBasicMaterial({ color: new THREE.Color('#d9c4ff').multiplyScalar(1.5), transparent: true, opacity: .8 })); cam.add(kenar);
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; { const g = sc.getContext('2d'); g.font = '800 104px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = '#ffd27a'; g.shadowBlur = 14; g.fillText('?', 64, 70); } const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; const soruI = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthTest: false })); soruI.scale.setScalar(.78); soruI.renderOrder = 6; kris.add(soruI);
  const ay = glowSprite({ color: '#a06bff', size: 2.6, opacity: .55 }); ay.renderOrder = -1; kris.add(ay);
  const P = createParticles(stage, { max: 260, map: 'spark' }); dust(stage, { count: 34, box: [5.4, 3.6, 1.4], center: [0, 2.6, -.3], size: .06, colors: ['#6fdcf5', '#ff8fc4', '#ffd27a'], drift: [.02, .07, 0] });
  // yarışmacılar
  const chi = {}; let olu = false;
  async function kisiler() {
    const tur = r => KIND[ctx.players[r].avatar] || (r === 'A' ? 'boy' : 'girl'), kd = { A: tur('A'), B: tur('B') }; await loadChibi([...new Set(Object.values(kd))]); if (olu) return;
    for (const r of 'AB') { const s = r === 'A' ? -1 : 1; let l; try { l = lookOf(store, r, ctx.players[r].avatar); } catch { l = lookFor(kd[r]); } const c = createChibi({ ...l, rim: RENK[r], rimPower: 1 }); c.group.position.set(s * 1.55, .80, .28); c.group.rotation.y = -s * .30; c.group.scale.setScalar(1.12); scene.add(c.group); chi[r] = { c, t: 0, kal: 'bos', s }; }
  }
  /** Tepki: sn kadar sürer, sonra kalıcı duruşa döner. sn yoksa kalıcı duruş */
  function hal(r, ad, sn = 0) { const c = chi[r]; if (!c) return; if (!sn) { if (c.kal === ad && c.t <= 0) return; c.kal = ad; if (c.t > 0) return; } c.t = sn; const [a, e] = HAL[ad]; c.c.play(a, a === 'jump' ? { height: .3 } : a === 'point' ? { dir: [-c.s * .8, .3, .4], arm: r === 'A' ? 'R' : 'L' } : {}); c.c.setEmotion(e, sn); }

  /* ---------- Enerji hüzmeleri (2B, arayüzün üstünde) ---------- */
  const cv = document.createElement('canvas'); cv.className = 'qz-huzme'; root.append(cv); const g = cv.getContext('2d'); let D = 1, huz = [], bos = true;
  const nokta = r => { const d = UZAK + 1.05, u = S.Hi / VH * DH / d; return { x: S.W / 2 + (r === 'A' ? -1 : 1) * 1.22 * u, y: S.Y0 + UFUK * S.Hi + (CAMZ - 1.42) * u }; };
  /** r oyuncusunun kürsüsünden (x,y) noktasına hüzme. sonra(): vardığında; ok: true altın, false söner, null düz */
  function huzme(r, x, y, { renk = RENK[r], sure = .42, kal = .5, kalin = 1, gec = 0, sonra } = {}) { const a = nokta(r), yan = r === 'A' ? -1 : 1; huz.push({ a, x, y, cx: clamp(S.W / 2 + yan * S.W * .47, 8, S.W - 8), cy: lerp(a.y, y, .45), renk, sure: sakin ? .01 : sure, kal, kalin, t: -gec, sonra }); }
  const bez = (q, t) => { const u = 1 - t; return [u * u * q.a.x + 2 * u * t * q.cx + t * t * q.x, u * u * q.a.y + 2 * u * t * q.cy + t * t * q.y]; };
  function huzmeCiz(dt) {
    if (!huz.length) { if (!bos) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); bos = true; } return; }
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, S.W, S.H); bos = false; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = huz.length; i--;) { const q = huz[i]; q.t += dt; if (q.t < 0) continue; const b = clamp(q.t / q.sure), uc = b * b * (3 - 2 * b), son = q.t - q.sure; if (b >= 1 && q.sonra) { const f = q.sonra; q.sonra = null; f(q.x, q.y); } if (son > q.kal) { huz.splice(i, 1); continue; }
      const al = son > 0 ? 1 - son / q.kal : 1, kuy = son > 0 ? clamp(son / q.kal * 1.1) : Math.max(0, uc - .75), n = 22; for (const [w, a, c] of [[17, .13, q.renk], [8, .32, q.renk], [3, .95, '#ffffff']]) { g.beginPath(); for (let j = 0; j <= n; j++) { const t = lerp(kuy, uc, j / n), [px, py] = bez(q, t), z = Math.sin(t * 26 - q.t * 34) * 2.6 * (1 - Math.abs(t - .5)); j ? g.lineTo(px + z, py) : g.moveTo(px + z, py); } g.lineWidth = w * q.kalin * (.6 + al * .4); g.strokeStyle = c; g.globalAlpha = a * al; g.stroke(); }
      const [hx, hy] = bez(q, uc), R = 20 * q.kalin * al, rg = g.createRadialGradient(hx, hy, 0, hx, hy, R || 1); rg.addColorStop(0, '#fff'); rg.addColorStop(.3, q.renk); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = al; g.fillStyle = rg; g.beginPath(); g.arc(hx, hy, R, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  /* ---------- Sayaç halkası ---------- */
  const hg = halka.getContext('2d'); let HR = 0, hk = null, hs = '', sonS = -1, hal2 = 'yok';
  /** k: kalan oran 0..1 (null: gizle), sn: kalan saniye, buz: donmuş görünüm */
  function sayac(k, sn, o = {}) {
    const n = k == null ? null : Math.ceil(sn), im = k == null ? 'yok' : (k * 240 | 0) + '/' + (o.buz ? 1 : 0) + HR; if (im === hs) return; hs = im; const w = halka.width, r = HR * D * .90; hg.clearRect(0, 0, w, w); if (k == null) { sayi.classList.remove('on'); sonS = -1; hal2 = 'yok'; return; }
    const acil = sn <= 4, c = o.buz ? '#bdeeff' : acil ? '#ff6b6b' : k < .5 ? '#ffd27a' : '#c9a4ff', m = w / 2; hg.lineCap = 'round'; hg.lineWidth = 5 * D; hg.strokeStyle = 'rgba(255,255,255,.10)'; hg.beginPath(); hg.arc(m, m, r, -Math.PI * 1.25, Math.PI * .25); hg.stroke();
    for (const s of [-1, 1]) { hg.shadowColor = c; hg.shadowBlur = 12 * D; hg.strokeStyle = c; hg.beginPath(); const a0 = -Math.PI / 2, a1 = a0 + s * k * Math.PI * .75; hg.arc(m, m, r, s > 0 ? a0 : a1, s > 0 ? a1 : a0); hg.stroke(); } hg.shadowBlur = 0;
    if (n !== sonS) { sonS = n; sayi.textContent = n; sayi.classList.add('on'); sayi.classList.toggle('acil', acil); if (acil) { sayi.classList.remove('vur'); void sayi.offsetWidth; sayi.classList.add('vur'); } } hal2 = c;
  }

  /* ---------- Yerleşim ---------- */
  /** Kısa ekranda sahne yukarı kayar ki soru kartına yer kalsın (px, eksi) */
  function kaydir(y) { S.Y0 = y; root.style.setProperty('--yk', y + 'px'); }
  function yerlestir() {
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight; if (W === S.W && H === S.H) return; S.W = W; S.H = H; S.Hi = Math.max(H, W / EN); S.Wi = S.Hi * EN; S.X0 = (W - S.Wi) / 2; const k = S.Hi / 1520, u = S.Hi / VH; D = Math.min(2, devicePixelRatio || 1);
    Object.assign(el.bg.style, { width: S.Wi + 'px', height: S.Hi + 'px', left: S.X0 + 'px' }); el.can.style.height = Math.round(S.Hi * HC) + 'px'; root.style.setProperty('--u', u.toFixed(2) + 'px'); root.style.setProperty('--hi', S.Hi + 'px');
    for (const r of 'AB') { const [x0, x1, y0, y1] = KURSU[r], s = r === 'A' ? -1 : 1, q = K[r]; Object.assign(q.p.style, { left: S.X0 + x0 * k + 'px', top: y0 * k + 'px', width: (x1 - x0) * k + 'px', height: (y1 - y0) * k + 'px' });
      const d = UZAK - 1.175 + .02, z = S.Hi / VH * DH / d, X = W / 2 + s * 1.49 * z, Y = UFUK * S.Hi + (CAMZ - .865) * z; q.puan.style.left = X + 'px'; q.puan.style.top = Y + 'px'; q.puan.style.setProperty('--w', (.55 * z).toFixed(1) + 'px'); q.x = X; q.y = Y; q.u = z; q.ad.style.top = Y + z * .56 + 'px'; q.ad.style[r === 'A' ? 'left' : 'right'] = '8px'; q.kil.style.left = X + 'px'; q.sx = r === 'A' ? 58 : W - 118; q.sy = Y - z * 1.9; q.seri.style.left = q.sx + 'px'; q.seri.style.top = q.sy + 'px'; q.kil.style.top = Y - z * .42 + 'px'; }
    HR = 1.62 * u; const hw = HR * 2 + 40; halka.width = halka.height = Math.round(hw * D); Object.assign(halka.style, { width: hw + 'px', height: hw + 'px', left: W / 2 - hw / 2 + 'px', top: S.Hi * .2 - hw / 2 + 'px' }); sayi.style.top = S.Hi * .2 - u * .98 + 'px'; hs = '';
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); stage.resize(true);
  }

  let krisR = 0, krisH = .6, krisG = 1, krisO = 1, zaman = 0;
  const api = {
    S, K, el, stage, kaydir, hal, huzme, sayac, nokta, renk: RENK,
    /** css px: kürsünün üstü (uçan puanlar için) */ kursuUst: r => ({ x: K[r].x, y: S.Y0 + K[r].y - K[r].u * .46 }),
    async preload() { yerlestir(); await kisiler(); if (olu) return; await stage.warm(); yerlestir(); },
    puan(r, v, hemen) { K[r].hedef = v; if (hemen) { K[r].v = v; K[r].puan.textContent = v; } },
    seri(r, n, k) { const e = K[r].seri; e.textContent = ''; e.classList.toggle('on', n >= 2); if (n >= 2) e.append(h('b', '×' + String(k).replace('.', ',')), h('small', n + ' seri')); },
    kilit(r, on) { const e = K[r].kil; if (e.classList.contains('on') === !!on) return; e.classList.toggle('on', !!on); K[r].p.classList.toggle('kilit', !!on); },
    /** Kristal: 'don' yavaş, 'hizli' gergin, 'patla' cevap anı */
    kristal(m) { krisH = m === 'hizli' ? 3.2 : m === 'patla' ? 7 : .6; if (m === 'patla') { krisG = 1.55; P.emit({ pos: kris.position, count: 34, colors: ['#ffd27a', '#fff', '#a06bff'], speed: [1, 3.4], size: [.05, .16], life: [.4, .9] }); } },
    isilda(r, sinif = 'on') { const e = el.isik.children[r === 'A' ? 0 : 1]; e.classList.remove(sinif); void e.offsetWidth; e.classList.add(sinif); },
    son(r) { for (const k of 'AB') { K[k].p.classList.toggle('kilit', !r || k === r); K[k].p.classList.toggle('son2', !!r && k !== r); hal(k, r === null ? 'dans' : k === r ? 'dans' : 'alkis', 9); } },
    cerceve(dt) {
      if (olu) return; yerlestir(); dt = Math.min(.25, dt); zaman += dt; krisR = damp(krisR, krisH, 3, dt); krisG = damp(krisG, 1, 4, dt); if (krisH > 5) krisH = .6; cam.rotation.y += krisR * dt; cam.rotation.x = Math.sin(zaman * .7) * .16; kris.position.y = 2.02 + Math.sin(zaman * 1.4) * .05; kris.scale.setScalar(krisG); camMat.emissiveIntensity = .55 + (krisG - 1) * 3 + Math.sin(zaman * 2.2) * .12; ay.material.opacity = .42 + (krisG - 1) * .8; soruI.material.opacity = krisO;
      for (const r of 'AB') { const c = chi[r]; if (c) { if (c.t > 0 && (c.t -= dt) <= 0) { c.t = 0; hal(r, c.kal); c.c.play(HAL[c.kal][0]); c.c.setEmotion(HAL[c.kal][1]); } c.c.update(dt); } const q = K[r]; if (q.v !== q.hedef) { q.v = Math.abs(q.hedef - q.v) < 3 ? q.hedef : damp(q.v, q.hedef, 6, dt); q.puan.textContent = Math.round(q.v); } }
      stage.render(dt); huzmeCiz(dt);
    },
    destroy() { olu = true; huz = []; for (const r in chi) chi[r].c.dispose(); st.dispose(); stage.dispose(); },
  };
  return api;
}
