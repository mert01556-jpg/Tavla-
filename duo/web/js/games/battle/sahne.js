// Sahne: iki deniz (düşman radar denizi + kendi filomuz), kameralar, batarya, fener, atış canlandırmaları.
import { createStage, THREE, gradientSky, starField, glowSprite } from '../../shared/gfx3d.js';
import { clamp, ease } from '../../core/util.js';
import { denizKur, ISIK } from './deniz.js';
import { modeller, geometri, malzeme, gemiYap } from './gemi.js';
import { efektKur, simsekKur } from './efekt.js';
import { ISABET } from './kural.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), ARA = 48;

export async function sahneKur(ctx, { N, renk, oRenk, ses }) {
  const stage = createStage(ctx, { hfov: 34, bloom: .62, threshold: .9, shadows: false, near: .3, far: 420, vignette: .34, saturation: 1.1, contrast: .1 }), { scene, camera } = stage, isik = ISIK(), mdl = await modeller();
  const mk = [new THREE.Vector2(0, 0), new THREE.Vector2(0, ARA)]; // 0 karşı deniz, 1 bizim deniz
  const deniz = await denizKur(stage, isik, { N, merkez: mk, renk: [oRenk, renk] });
  const gok = gradientSky(stage, { stops: [[-.05, '#23265c'], [.02, '#4a3578'], [.10, '#252760'], [.32, '#0f1640'], [1, '#070b22']], sun: { dir: [-.45, .30, -.75], color: '#cfe0ff', size: .028, glow: .42, power: 2.4 }, clouds: { amount: .66, color: '#474688', shade: '#10133a', speed: .02, height: .06 } }); starField(stage, { count: 320, minY: .2 });
  const E = efektKur(stage, isik, mdl, deniz), sim = simsekKur(stage, isik);
  // fenerler
  const fm = malzeme(stage, isik, '#ffcf7a', 1, mdl.fener.s), fg = geometri(mdl.fener); fg.boundingSphere.radius = 9; const huz = [];
  const fener = (x, z, s) => { const m = new THREE.Mesh(fg, fm); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = .5; scene.add(m); const g = glowSprite({ color: '#ffd890', size: 3.4 * s * 1.6, intensity: 1.7 }); g.position.set(x, 5.55 * s, z); scene.add(g);
    const c = new THREE.PlaneGeometry(1, 1, 1, 1); c.translate(.5, 0, 0); const h = new THREE.Mesh(c, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v; void main(){ v=uv; vec3 p=position; p.y*=.25+uv.x*3.6; p.x*=24.; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'varying vec2 v; void main(){ float y=1.-abs(v.y-.5)*2.; gl_FragColor=vec4(vec3(1.,.78,.42)*y*y*pow(clamp(1.-v.x,0.,1.),1.7)*.42*smoothstep(0.,.02,v.x),1.); }' })), h2 = new THREE.Mesh(c, h.material); h2.rotation.x = Math.PI / 2; const gr = new THREE.Group(); gr.add(h, h2); gr.position.set(x, 5.55 * s, z); gr.renderOrder = 13; scene.add(gr); huz.push({ gr, x, z }); };
  const FS = .34 * N / 10; fener(N * .33, -N * .5 - N * .1, FS); fener(N * .33, ARA - N * .5 - N * .1, FS);
  // ön plandaki batarya (yalnız karşı denize bakarken görünür)
  const bt = new THREE.Group(), bm = ['kaide', 'kule', 'namlu'].map(k => new THREE.Mesh(geometri(mdl[k]), malzeme(stage, isik, renk, 3, mdl[k].s))), don = new THREE.Group(), yuk = new THREE.Group(); yuk.add(bm[2]); don.add(bm[1], yuk); bt.add(bm[0], don); don.rotation.y = Math.PI / 2; bt.position.set(0, .15, N / 2 + 1.72); bt.scale.setScalar(.9); scene.add(bt); yuk.position.set(.25, .28, 0); bm[2].position.set(-.25, -.28, 0);
  let geri = 0, nisA = 0, nisY = .5; const namluUcu = () => bm[2].localToWorld(V(1.75, .3, 0)); const batHedef = p => { const d = V(p.x - bt.position.x, 0, p.z - bt.position.z); nisA = Math.atan2(-d.z, d.x); nisY = .34 + d.length() * .024; };
  // düşman amiral gemisi (bizim denizin ufkunda) – mermiler oradan gelir
  // harfler tahtanın üstünde, sayılar ilk sütunun köşesinde
  [oRenk, renk].forEach((r, s) => { const q = 96, B = (N + 1) * q, c = document.createElement('canvas'); c.width = c.height = B; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#' + new THREE.Color(r).lerp(new THREE.Color('#ffffff'), .62).getHexString(); g.shadowColor = 'rgba(2,6,24,.95)'; g.shadowBlur = 8;
    const yaz = (m, x, y, b) => { g.font = `800 ${b * q}px "Baloo 2", sans-serif`; g.fillText(m, x * q, y * q); g.fillText(m, x * q, y * q); }; for (let i = 0; i < N; i++) { yaz('ABCDEFGHIJ'[i], i + 1, .22, .5); g.textAlign = 'left'; yaz(String(i + 1), .57, i + .75, .4); g.textAlign = 'center'; }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(N + 1, N + 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 1, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(mk[s].x, .05, mk[s].y); m.renderOrder = 1; scene.add(m); });
  const dus = gemiYap(stage, isik, mdl, 1, oRenk); dus.grp.position.set(-N * .5 + 2.3, 0, ARA - N / 2 - 1.55); dus.grp.rotation.y = -.07; dus.grp.scale.setScalar(.95); scene.add(dus.grp);

  // ---------- nişangâh ----------
  const nisTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 7; g.shadowColor = '#fff'; g.shadowBlur = 10; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 84, i * Math.PI / 2 + .28, (i + 1) * Math.PI / 2 - .28); g.stroke(); g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, -112); g.lineTo(0, -62); g.stroke(); g.restore(); } g.lineWidth = 3; g.globalAlpha = .7; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; })();
  const nisYap = r => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: nisTex, color: new THREE.Color(r).multiplyScalar(1.7), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.renderOrder = 24; scene.add(m); return { m, x: 0, z: 0, tx: 0, tz: 0, on: false, o: 0, v: 0 }; };
  const nis = [nisYap('#ffd27a'), nisYap(oRenk)];

  // sonarın söylediği sayı, dinlenen karede kalır
  const sonTex = new Map(), sonG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sonM = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(sonG, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 2; scene.add(m); return m; }); let sonK = '';
  const rakam = n => { let t = sonTex.get(n); if (!t) { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.strokeStyle = 'rgba(150,236,255,.95)'; g.lineWidth = 5; g.fillStyle = 'rgba(6,26,52,.86)'; g.beginPath(); g.arc(48, 48, 35, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#dcf8ff'; g.font = '800 52px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 48, 53); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; sonTex.set(n, t); } return t; };
  // ---------- kamera ----------
  const kam = { p: V(0, 20, 20), l: V(0, 0, 0) }, A = { p: V(), l: V() }, B = { p: V(), l: V() }; let gec = null, ad = '', takip = null; const tc = new THREE.PerspectiveCamera(), tv = V();
  /** Tahtayı verilen css dikdörtgenine oturtan duruş. egim: yataydan açı (derece) */
  const otur = (s, r, egim) => { const W = stage.width, H = stage.height, a = egim * Math.PI / 180, m = mk[s]; tc.fov = camera.fov; tc.aspect = W / H; tc.near = .3; tc.far = 400; tc.updateProjectionMatrix(); let d = 20, oz = 0; const kur = () => { tc.position.set(m.x, Math.sin(a) * d, m.y + oz + Math.cos(a) * d); tc.lookAt(m.x, 0, m.y + oz); tc.updateMatrixWorld(); }, pr = (x, z) => { tv.set(m.x + x, 0, m.y + z).project(tc); return [(tv.x + 1) / 2 * W, (1 - tv.y) / 2 * H]; };
    const h = N / 2 + .04; for (let k = 0; k < 14; k++) { kur(); const [x0, yb] = pr(-h, h), [x1] = pr(h, h), [, yt] = pr(0, -h), en = x1 - x0, by = yb - yt; const o = Math.max(en / (r.x1 - r.x0), by / (r.y1 - r.y0)); d *= o; kur(); const [, y1] = pr(0, h), [, y0] = pr(0, -h), o2 = ((y0 + y1) - (r.y0 + r.y1)) / 2, px = (y1 - y0) / (2 * h); oz += o2 / px; } kur(); return { p: tc.position.clone(), l: V(m.x, 0, m.y + oz) }; };
  let duzen = null; const duruslar = {}; const kurDurus = () => { if (!duzen) return; duruslar.karsi = otur(0, duzen.tahta, duzen.egim ?? 64); duruslar.bizim = otur(1, duzen.tahta, duzen.egim ?? 64); duruslar.dizilis = otur(1, duzen.dizilis || duzen.tahta, 68); duruslar.giris = { p: V(-2.2, 3.1, ARA + N * .5 + 5.2), l: V(-.5, -3.6, ARA - 14) }; };
  const git = (k, sure = .9, yay = 0) => { const h = typeof k === 'string' ? duruslar[k] : k; if (!h) return Promise.resolve(); if (typeof k === 'string') ad = k; else ad = ''; A.p.copy(kam.p); A.l.copy(kam.l); if (sure <= 0) { gec = null; kam.p.copy(h.p); kam.l.copy(h.l); return Promise.resolve(); } gec?.res(); return new Promise(res => { gec = { h, u: 0, s: sure, yay, res }; }); };
  // ---------- gemiler ----------
  const gem = [new Map(), new Map()], gemiler = s => [...gem[s].values()];
  const S = {
    stage, E, deniz, camera, N, mk, nis, dus, gemi: gem, modeller: mdl,
    dunya(s, c, y = 0) { return V((c % N) - N / 2 + .5 + mk[s].x, y, (c / N | 0) - N / 2 + .5 + mk[s].y); },
    /** Ekran noktası → {c, u, v} (u,v tahta içi kesirli) */ kare(s, x, y) { const p = stage.pickPlane(x, y, 0); if (!p) return null; const u = p.x - mk[s].x + N / 2, v = p.z - mk[s].y + N / 2; return { u, v, c: u >= 0 && v >= 0 && u < N && v < N ? Math.floor(v) * N + Math.floor(u) : -1 }; },
    duzenle(d) { duzen = d; kurDurus(); if (duruslar[ad] && !gec) git(ad, 0); }, git, get nerede() { return ad; },
    gemiKoy(s, i, tip, g, { yukari } = {}) { let o = gem[s].get(i); if (!o) { o = gemiYap(stage, isik, mdl, tip, s ? renk : oRenk); gem[s].set(i, o); scene.add(o.grp); } o.koy(g, N, mk[s]); if (yukari) o.yuk = yukari; return o; },
    gemiSil(s) { for (const g of gem[s].values()) g.sil(); gem[s].clear(); },
    /** Bir denizin bütün görünümünü bilinen durumdan kur (yeniden açılış, tur başı) */
    kur(s, K, batik, T, filo) { S.gemiSil(s); E.atesSil(a => a.s2 === s); if (filo) filo.forEach((g, i) => S.gemiKoy(s, i, T[i], g)); for (const [i, c, d] of batik) { const o = S.gemiKoy(s, i, T[i], [c, d]); o.batir(true); } for (let c = 0; c < N * N; c++) if (K[c] === ISABET) S.yan(s, c); deniz.yaz(s, K); },
    yan(s, c) { const p = S.dunya(s, c), a = E.ates(p.x, .1, p.z, s ? .55 : .5); a.s2 = s; a.c = c; for (const g of gem[s].values()) { const [g0, d] = g.yer, k = d ? (c - g0) / N : c - g0; if (Number.isInteger(k) && k >= 0 && k < g.boy && (d || (c / N | 0) === (g0 / N | 0))) g.yak(c, N); } return a; },
    sondur(s, kr, az) { for (const a of E.atesler) if (a.s2 === s && kr.includes(a.c)) a.az = az; if (!az) E.atesSil(a => a.s2 === s && kr.includes(a.c)); else E.atesSil(a => a.s2 === s && kr.includes(a.c) && kr.indexOf(a.c) % 2); },
    nisan(k, u, v, on = true) { const n = nis[k]; n.tx = u - N / 2 + mk[k].x; n.tz = v - N / 2 + mk[k].y; if (on && !n.on && n.o < .05) { n.x = n.tx; n.z = n.tz; } if (on && !n.on) n.v = 1; n.on = on; if (!k && on) batHedef({ x: n.tx, z: n.tz }); }, nisanSil(k) { nis[k].on = false; },
    /** Bataryadan (yon 0: biz→karşı) ya da düşman gemisinden (yon 1) atış. Döner Promise */
    async atis(yon, c, { hazir, sure = 1.15, boy = 1, sapma = 0, kamera = true } = {}) { const to = S.dunya(yon, c, .1); let from; if (!yon) { batHedef(to); await S.bekle(90); from = namluUcu(); const d = V(1, 0, 0).applyQuaternion(bm[2].getWorldQuaternion(new THREE.Quaternion())); E.namlu(from, d); geri = 1; } else { from = V(dus.grp.position.x + 1.1 + sapma, .55, dus.grp.position.z + .3); E.namlu(from, V(0, .5, 1).normalize()); dus.kipirda(.5); }
      stage.shake(.2, .25); if (kamera && ad) takip = { g: 1, to, yon }; await E.mermi({ from, to, sure, tepe: yon ? 6 : 5.2, renk: yon ? oRenk : renk, hazir, boy }); takip = takip && { ...takip, bit: 1 }; },
    /** Alçaktan yakın çekim (batış): baş omuzdan, geminin tamamı kadrajda. Izgara söner. Döner: kalkacak uç (yerel x yönü) */ yakin(s, i, sure = .55) { const g = gem[s].get(i); if (!g) return 1; const p = g.grp.position, y = p.x > mk[s].x ? -1 : 1, dik = g.yer[1], d = 2.5 + g.boy * .84, a = (dik ? 27 : 40) * Math.PI / 180, x = dik ? Math.sin(a) * d * y : Math.cos(a) * d * y, z = dik ? Math.cos(a) * d : Math.sin(a) * d; git({ p: V(p.x + x, .95 + g.boy * .2, p.z + z), l: V(p.x + x * .06, .75, p.z + z * .06) }, sure, .3); film = 1; return dik ? 1 : -y; }, filmBitir() { film = 0; },
    /** l: [[kare, uzaklık]] */ sonar(l) { const k = JSON.stringify(l); if (k === sonK) return; sonK = k; sonM.forEach((m, i) => { const x = l[i]; m.visible = !!x; if (x) { m.material.map = rakam(x[1]); m.material.needsUpdate = true; m.position.copy(S.dunya(0, x[0], .06)); } }); },
    /** 0 sakin gece, 1 fırtına: yağmur sıklaşır, deniz kabarır */ firtina(v) { fHed = v; }, simsek(guc = .8) { const s = ad === 'karsi' ? 0 : 1; sim.cak((Math.random() - .5) * 46, mk[s].y - 62, guc); }, bekle: ms => new Promise(r => saatler.add({ t: ms / 1000, r })),
    dispose() { olu = true; for (const s of saatler) s.r(); gec?.res(); gemiSilHep(); dus.sil(); fg.dispose(); fm.dispose(); bm.forEach(b => { b.geometry.dispose(); b.material.dispose(); }); nisTex.dispose(); for (const t of sonTex.values()) t.dispose(); sonG.dispose(); E.dispose(); stage.dispose(); }, get olu() { return olu; },
  };
  let olu = false, fHed = 0, film = 0; const saatler = new Set(), gemiSilHep = () => { S.gemiSil(0); S.gemiSil(1); };
  stage.onTick((dt, t) => {
    for (const s of saatler) if ((s.t -= dt) <= 0) { saatler.delete(s); s.r(); }
    if (gec) { gec.u = Math.min(1, gec.u + dt / gec.s); const k = ease.inOut(gec.u); kam.p.lerpVectors(A.p, gec.h.p, k); kam.l.lerpVectors(A.l, gec.h.l, k); if (gec.yay) kam.p.y += Math.sin(Math.PI * k) * gec.yay; if (gec.u >= 1) { const r = gec.res; gec = null; r(); } }
    camera.position.copy(kam.p); tv.copy(kam.l);
    if (takip) { takip.k = clamp((takip.k || 0) + dt * (takip.bit ? -1.6 : 1.5)); const k = ease.inOut(takip.k); tv.lerp(takip.to, .07 * k); camera.position.lerp(takip.to, .055 * k); if (takip.bit && takip.k <= 0) takip = null; }
    camera.position.x += Math.sin(t * .31) * .05; camera.position.y += Math.sin(t * .43) * .04; camera.lookAt(tv); camera.rotateZ(Math.sin(t * .37) * .003);
    const na = ((nisA - don.rotation.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; don.rotation.y += na * (1 - Math.exp(-dt * 9)); yuk.rotation.z += (nisY - yuk.rotation.z) * (1 - Math.exp(-dt * 8)); geri *= Math.exp(-dt * 5); bm[2].position.x = -.25 - geri * .34; bt.position.y = .15 + Math.sin(t * .9) * .03; bt.visible = camera.position.z < ARA * .5;
    for (const m of gem) for (const g of m.values()) g.tick(dt, t); dus.tick(dt, t); dus.grp.visible = camera.position.z > ARA * .4; for (const [i, h] of huz.entries()) { h.gr.rotation.y = -t * .42 + i * 2; } const yk = camera.position.z > ARA * .5 ? 1 : 0; isik.fen.value.set(huz[yk].x, huz[yk].z, t * .42 - yk * 2, 1);
    for (const n of nis) { n.o += ((n.on ? 1 : 0) - n.o) * (1 - Math.exp(-dt * 10)); n.v *= Math.exp(-dt * 7); n.x += (n.tx - n.x) * (1 - Math.exp(-dt * 16)); n.z += (n.tz - n.z) * (1 - Math.exp(-dt * 16)); n.m.visible = n.o > .02; if (n.m.visible) { n.m.position.set(n.x, .32, n.z); n.m.rotation.y = t * .5; n.m.scale.setScalar(1.75 + n.v * 1.6 + Math.sin(t * 4) * .05); n.m.material.opacity = n.o * .95; } }
    { const g = deniz.U.izgara.value, h = film ? .13 : 1; g.x += (h - g.x) * (1 - Math.exp(-dt * 6)); g.y = g.x; const f = deniz.U.fir; f.value += (fHed - f.value) * (1 - Math.exp(-dt * .9)); E.yagmur.material.uniforms.o.value = 1 + f.value * 1.5; } sim.tick(dt); E.tick(dt, t); });
  return S;
}
