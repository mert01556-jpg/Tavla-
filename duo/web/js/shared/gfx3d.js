/* gfx3d.js — DUO'nun ortak 3B kiti (three r180). Ayrıntı ve örnekler: docs/KIT.md

   const stage = createStage(ctx, { bloom:.55, shadows:true, fov:42, exposure:1, tone:'soft'|'aces'|'agx'|'neutral', alpha:false, maxDpr:2 });
   stage.scene / camera / renderer / quality / composer (canlı ayarlar: composer.bloom, .threshold, .vignette, .saturation, .fade …)
   stage.render(dt)        her karede bir kez: onTick geri çağrıları → kamera takibi/sarsıntı → sahne → bloom → ton eşleme
   stage.onTick(fn(dt,t))  stage.onResize(fn(w,h,aspect))   stage.dispose()
   stage.sun({...}) ışık+gölge   stage.env({...}) yansıma ortamı   stage.toScreen(v3) → css px   stage.pick(x,y,nesneler)   stage.pickPlane(x,y,y0)
   stage.label(el, nesne|v3, {dy})  HTML etiketi 3B noktaya yapıştır   stage.follow({...})  yumuşak takip kamerası   stage.shake(güç, sn)

   Bağımsız parçalar (hepsi stage alır, stage.dispose ile temizlenir):
   gradientSky, starField, dust (ortam zerresi), createParticles (GPU parçacık havuzu), glowSprite, blobShadow, createBond (iki kişi arası neon bağ), createTrail
   loadGLTF(url) → {scene, animations}   loadTexture(url, {srgb, repeat})   sprite(name) → hazır parçacık dokusu
*/
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { bagla } from './bag.js';
import { local } from '../core/store.js';
import { clamp, damp } from '../core/util.js';

export { THREE };
export const COLORS = { cyan: '#6fdcf5', pink: '#ff8fc4', gold: '#ffd27a', night: '#0b1230', plum: '#231540' };
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const col = c => c?.isColor ? c : new THREE.Color(c);

// ───────────────────────── Kalite kademeleri ─────────────────────────
// Tuval çözünürlüğü sabit kalır; yalnız sahnenin çizildiği ara hedef büyür/küçülür → kademe değişimi görünmez.
const TIERS = [
  { name: 'cok-dusuk', px: .8, msaa: 0, bloom: 0, shadow: 512, every: 3, detail: .4 },
  { name: 'dusuk', px: 1, msaa: 0, bloom: 3, shadow: 512, every: 2, detail: .6 },
  { name: 'orta', px: 1.25, msaa: 4, bloom: 4, shadow: 1024, every: 1, detail: .8 },
  { name: 'yuksek', px: 1.6, msaa: 4, bloom: 5, shadow: 1024, every: 1, detail: 1 },
  { name: 'ultra', px: 2, msaa: 4, bloom: 5, shadow: 2048, every: 1, detail: 1 },
];

/** Kare süresini izler, kademeyi yavaşça indirir/çıkarır. Ölçü ekranın kendi hızıdır (T: 60, 90, 120 Hz): önce çözünürlük ve efekt iner, kare hızı hiç kısılmaz.
 *  60 Hz'in altına düşen telefon en alta kadar iner; hızlı ekranda yalnız 120'ye yetişmek için 'orta'dan aşağı inilmez, yetişemiyorsa eski görüntü geri gelir.
 *   Süre, çizilen karenin ekranda ne kadar kaldığıdır (rAF → sonraki rAF): yalnız bir şey değişince çizen oyunların boş kareleri “yavaş telefon” sayılmaz. */
const T60 = 1000 / 60, HAF = { ceil: 4, until: 0, pen: 0, kilit: 0, sure: 0, hiz: 0, T: T60 }; // denenmiş ama kaldırılamamış kademe, uygulama açık kaldıkça bütün oyunlarda hatırlanır
export class Quality {
  constructor(gl, apply) {
    this.apply = apply; this.setting = local.get('quality', 'auto'); this.soft = isSoftware(gl);
    this.tier = this.setting === 'dusuk' ? 1 : this.setting === 'yuksek' ? 3 : this.soft ? 3 : clamp(local.get('gfxTier', guessTier()), 0, 4);
    this.buf = []; this.good = 0; this.wait = 40; this.hist = []; this.fps = 60; this.run = 0; this.at = this.son = -1; this.raf = 0; this._t0 = 0; this.top = 0; this.cikti = 0;
    this._kare = t => { const d = t - this._t0; this.raf = 0; this.son = t; if (this.off) return; if (this.run > 1) this.sample(d, t); if (Math.abs(this.at - t) < 1) this._arm(t); };
  }
  /** Ekranın bir karesi (ms): 60 Hz'te 16,7 · 120 Hz'te 8,3 */
  get T() { return HAF.T; }
  get cfg() { return TIERS[this.tier]; }
  get name() { return this.cfg.name; }
  /** 0..1: parçacık/nesne yoğunluğu için çarpan (sahne kurarken oku) */
  get detail() { return this.cfg.detail; }
  get low() { return this.tier <= 1; }
  /** Sahne çizildi (her stage.render'da) */
  frame() { const t = document.timeline?.currentTime ?? performance.now(); this.at = t; if (!this.raf && !this.off) this._arm(t); }
  _arm(t0) {
    this.run = Math.abs(t0 - this.son) < 1 ? this.run + 1 : 0; // art arda çizilen kaçıncı kare
    this._t0 = t0; this.raf = requestAnimationFrame(this._kare);
  }
  /** Bir karenin süresi (ms) */
  sample(d, t) {
    if (d <= 0 || d > 250) return; this.fps += (1000 / d - this.fps) * .05;
    if (this.setting !== 'auto' || this.soft || HAF.kilit > t) return; if (this.wait > 0) { this.wait--; return; }
    this.top += d; if (this.buf.push(d) < 50 || this.top < 800) return; // en az 50 kare ve 0,8 sn
    const b = this.buf.sort((a, b) => a - b), n = Math.floor(b.length * .9); let ms = 0; for (let i = 0; i < n; i++) ms += b[i]; ms /= n; // en kötü onda bir (yükleme, gölgelendirici derleme) sayılmaz
    const T = HAF.T = clamp(b[b.length >> 3], 8.2, T60); b.length = 0; this.top = 0; // ekranın hızı: en çabuk gelen kareler
    const yavas = ms > 20.5, hizli = !yavas && T < 12 && ms > T * 1.23 && t > HAF.hiz, dip = hizli ? 2 : 0;
    if (yavas || hizli) { this.good = 0;
      const p = this.hist.at(-1); // iki kademe indik, hiç hızlanmadıysa sorun çözünürlük değil (pil tasarrufu 30 fps vb.) → geri dön
      if (this.hist.length >= (hizli && this.tier <= dip ? 1 : 2) && ms > this.hist[0].ms * .93) { const back = this.hist[0].tier; this.hist.length = 0; if (hizli) HAF.hiz = t + 6e5; else HAF.kilit = t + (HAF.sure = Math.min(18e5, (HAF.sure || 75000) * 2)); return this.set(back, true); }
      if (this.tier > dip) { this.hist.push({ tier: this.tier, ms }); if (p && ms < p.ms * .93) this.hist = this.hist.slice(-1); HAF.ceil = this.tier - 1; HAF.until = t + (HAF.pen = Math.min(12e5, (HAF.pen || 45000) * 2)); this.set(ms > 34 ? Math.max(0, this.tier - 2) : this.tier - 1, true); }
    } else { this.hist.length = 0; if (t > HAF.until) HAF.ceil = 4; const temiz = ms < T * 1.056;
      if (this.cikti && this.cikti-- && !temiz && this.tier) { this.cikti = 0; HAF.ceil = this.tier - 1; HAF.until = t + (HAF.pen = Math.min(12e5, (HAF.pen || 45000) * 2)); this.set(this.tier - 1, true); } // az önce çıkıldı ve kareler aksamaya başladı: geri in
      else if (temiz && ++this.good >= 8 && this.tier < HAF.ceil) { this.good = 0; this.set(this.tier + 1, true); this.cikti = 3; } }
  }
  set(t, save) { if (t === this.tier) return; this.tier = t; this.wait = 30; this.buf.length = 0; this.top = 0; if (save) local.set('gfxTier', t); this.apply(this.cfg); }
  stop() { this.off = true; cancelAnimationFrame(this.raf); this.raf = 0; }
  change(v) { this.setting = v; this.hist.length = 0; HAF.kilit = HAF.hiz = 0; HAF.ceil = 4; this.set(v === 'dusuk' ? 1 : v === 'yuksek' ? 3 : this.soft ? 3 : local.get('gfxTier', 2)); }
}
function guessTier() { const m = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4; return m <= 2 || c <= 4 ? 1 : m >= 8 ? 3 : 2; }
function isSoftware(gl) { try { const e = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software/i.test(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { return false; } }

// GLSL'de pow(eksi, y) tanımsızdır: masaüstü çoğu zaman idare eder, telefon GPU'ları NaN üretir (bloom onu mor/siyah lekeye çevirir). Birim vektörlerin çarpımı 1'i kıl payı aşınca bile olur.
// Bütün oyunların gölgelendiricileri derlenirken burada güvenceye alınır: pow(a,2.) → ((a)*(a)),  pow(a,b) → pow(max(a,0.),b)
export function guvenliPow(src) {
  let out = '', i = 0; const re = /\bpow\s*\(/g; for (let m; (re.lastIndex = i, m = re.exec(src));) {
    let p = re.lastIndex, d = 1, v = -1; for (; p < src.length && d; p++) { const c = src[p]; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if (c === ',' && d === 1 && v < 0) v = p; }
    if (d || v < 0) return src; const a = guvenliPow(src.slice(re.lastIndex, v)).trim(), b = guvenliPow(src.slice(v + 1, p - 1)).trim(); out += src.slice(i, m.index) + (/^2\.0*$/.test(b) ? `((${a})*(${a}))` : `pow(max(${a},0.),${b})`); i = p;
  } return out + src.slice(i);
}
/** Ayrı işlev: kapanışı sahneyi görmesin, yoksa kart bağlamı bütün sahneyi bellekte tutar */
function gucluPow(gl) { const ss = gl.shaderSource; gl.shaderSource = function (sh, src) { return ss.call(this, sh, guvenliPow(src)); }; }

// ───────────────────────── Son işlem (bloom + ton eşleme) ─────────────────────────
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const pass = (fragmentShader, uniforms, extra) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
class Pipeline {
  constructor(renderer, opts) {
    this.r = renderer; this.alpha = !!opts.alpha;
    /** Canlı ayarlar (oyun istediği an değiştirebilir) */
    this.bloom = opts.bloom === true || opts.bloom === undefined ? .55 : +opts.bloom || 0; this.threshold = opts.threshold ?? .95; this.knee = .35; this.spread = .72;
    this.vignette = opts.vignette ?? .22; this.saturation = opts.saturation ?? 1.06; this.contrast = opts.contrast ?? .06; this.fade = 0; this.fadeColor = new THREE.Color(COLORS.night); this.tint = new THREE.Color(1, 1, 1); this.grain = 1;
    this.w = this.h = 1; this._b = this.bloom;
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.quad = new THREE.Mesh(g); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const T = () => ({ value: null }), P = () => ({ value: new THREE.Vector2() });
    this.mPre = pass(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th, knee;
      vec3 s(vec2 o){ vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(24.)); float l=max(c.r,max(c.g,c.b)); float k=clamp(l-th+knee,0.,2.*knee); k=k*k/(4.*knee+1e-4); c*=max(k,l-th)/max(l,1e-4); return c/(1.+max(c.r,max(c.g,c.b))*.35); }
      void main(){ gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25,1.); }`, { t: T(), px: P(), th: { value: 1 }, knee: { value: .3 } });
    this.mDown = pass(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
      void main(){ vec3 c=texture2D(t,vUv).rgb*4.; c+=texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px).rgb; gl_FragColor=vec4(c/8.,1.); }`, { t: T(), px: P() });
    this.mUp = pass(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float k;
      void main(){ vec3 c=vec3(0.); c+=texture2D(t,vUv+px*vec2(-1.,0.)).rgb+texture2D(t,vUv+px*vec2(1.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,-1.)).rgb+texture2D(t,vUv+px*vec2(0.,1.)).rgb; c+=2.*(texture2D(t,vUv+px*vec2(-.5,.5)).rgb+texture2D(t,vUv+px*vec2(.5,.5)).rgb+texture2D(t,vUv+px*vec2(.5,-.5)).rgb+texture2D(t,vUv+px*vec2(-.5,-.5)).rgb); gl_FragColor=vec4(c/12.*k,1.); }`,
      { t: T(), px: P(), k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
    const tone = { agx: 'AgXToneMapping', neutral: 'NeutralToneMapping', aces: 'ACESFilmicToneMapping', none: '' }[opts.tone] ?? 'softTone';
    this.mOut = pass(`#include <common>
      #include <tonemapping_pars_fragment>
      // 'soft': koyu ve orta tonları olduğu gibi bırakır (gece paleti ezilmez), yalnız parlakları yumuşakça sıkıştırır
      vec3 sh(vec3 x){ return mix(x,.55+.45*(1.-exp(-(x-.55)/.45)),step(.55,x)); }
      vec3 softTone(vec3 c){ c*=toneMappingExposure; float m=max(c.r,max(c.g,c.b)); vec3 a=sh(c), b=c*(sh(vec3(m)).r/max(m,1e-4)); return mix(a,mix(b,vec3(1.),smoothstep(1.2,9.,m)*.75),.45); }
      varying vec2 vUv; uniform sampler2D t, tb; uniform float bloom, vig, sat, con, fade, time, grain; uniform vec3 fadeC, tint;
      void main(){ vec4 s=texture2D(t,vUv); vec3 b=texture2D(tb,vUv).rgb*bloom; vec3 c=s.rgb+b;
        c*=tint; vec2 q=vUv-.5; c*=1.-vig*smoothstep(.18,.95,dot(q,q)*2.2);
        c=${tone ? tone + '(c)' : 'saturate(c*toneMappingExposure)'};
        float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat),0.); c=mix(c,fadeC,fade); c=min(c,1.);
        c=mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308)))); c=clamp(mix(c,c*c*(3.-2.*c),con),0.,1.);
        c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+time))-.5)/255.*grain;
        ${this.alpha ? 'float a=clamp(max(s.a,max(b.r,max(b.g,b.b))),0.,1.); a=mix(a,1.,fade); gl_FragColor=vec4(c*max(a,.0001),a);' : 'gl_FragColor=vec4(c,1.);'} }`,
      { t: T(), tb: T(), bloom: { value: 0 }, vig: { value: 0 }, sat: { value: 1 }, con: { value: 1 }, fade: { value: 0 }, fadeC: { value: this.fadeColor }, tint: { value: this.tint }, time: { value: 0 }, grain: { value: 1 }, toneMappingExposure: { value: 1 } },
      { blending: THREE.NoBlending, premultipliedAlpha: true });
    this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.black.needsUpdate = true; this.mips = [];
  }
  size(w, h, cfg) {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); const key = [w, h, cfg.msaa, cfg.bloom].join(); if (key === this.key) return; this.key = key; this.w = w; this.h = h;
    if (!this.rt || this.rt.samples !== cfg.msaa) { this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: cfg.msaa, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); } else this.rt.setSize(w, h);
    let mw = w >> 1, mh = h >> 1; const n = cfg.bloom; for (let i = 0; i < Math.max(n, this.mips.length); i++, mw >>= 1, mh >>= 1) { if (i >= n) { this.mips[i].dispose(); continue; } mw = Math.max(2, mw); mh = Math.max(2, mh);
      if (this.mips[i]) this.mips[i].setSize(mw, mh); else this.mips[i] = new THREE.WebGLRenderTarget(mw, mh, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }); } this.mips.length = n;
  }
  _draw(m, target, clear) { this.quad.material = m; const r = this.r, ac = r.autoClear; r.autoClear = !!clear; r.setRenderTarget(target); r.render(this.scene, this.cam); r.autoClear = ac; }
  render(scene, camera, dt, time) {
    const r = this.r, m = this.mips, tm = r.toneMapping, sm = r.shadowMap; r.toneMapping = THREE.NoToneMapping;
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); const au = sm.autoUpdate; sm.autoUpdate = false; const info = r.info.autoReset; r.info.autoReset = false;
    this._b = damp(this._b, m.length ? this.bloom : 0, 6, dt); const on = m.length && this._b > .003;
    if (on) { let u = this.mPre.uniforms; u.t.value = this.rt.texture; u.px.value.set(1 / this.w, 1 / this.h); u.th.value = this.threshold; u.knee.value = this.knee; this._draw(this.mPre, m[0]);
      u = this.mDown.uniforms; for (let i = 1; i < m.length; i++) { u.t.value = m[i - 1].texture; u.px.value.set(1 / m[i - 1].width, 1 / m[i - 1].height); this._draw(this.mDown, m[i]); }
      u = this.mUp.uniforms; for (let i = m.length - 1; i > 0; i--) { u.t.value = m[i].texture; u.px.value.set(1 / m[i].width, 1 / m[i].height); u.k.value = this.spread; this._draw(this.mUp, m[i - 1]); } }
    const o = this.mOut.uniforms; o.t.value = this.rt.texture; o.tb.value = on ? m[0].texture : this.black; o.bloom.value = on ? this._b : 0; o.vig.value = this.vignette; o.sat.value = this.saturation; o.con.value = this.contrast; o.fade.value = this.fade; o.time.value = time % 7; o.grain.value = this.grain; o.toneMappingExposure.value = r.toneMappingExposure;
    this._draw(this.mOut, null, true); r.toneMapping = tm; sm.autoUpdate = au; r.info.autoReset = info;
  }
  dispose() { this.rt?.dispose(); this.mips.forEach(m => m.dispose()); [this.mPre, this.mDown, this.mUp, this.mOut].forEach(m => m.dispose()); this.quad.geometry.dispose(); this.black.dispose(); }
}

// ───────────────────────── Sahne ─────────────────────────
/** ctx: oyun ctx'i ya da {root} / bir DOM öğesi. hfov verilirse yatay görüş açısı sabit tutulur (dar/geniş telefonda aynı genişlik görünür). */
export function createStage(ctx, { bloom = .55, threshold, shadows = true, fov = 42, hfov = 0, exposure = 1, tone = 'soft', alpha = false, maxDpr = 2, near = .1, far = 200, vignette, saturation, contrast, background, className = '' } = {}) {
  const root = ctx.root || ctx, canvas = document.createElement('canvas'); canvas.className = 'gfx ' + className; Object.assign(canvas.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', touchAction: 'none' }); root.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha, premultipliedAlpha: true, stencil: false, depth: false, powerPreference: 'high-performance' });
  gucluPow(renderer.getContext()); const birak = bagla(renderer);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // sRGB dönüşümü son geçişte
  renderer.toneMappingExposure = exposure; renderer.setClearColor(0x000000, alpha ? 0 : 1); renderer.debug.checkShaderErrors = !!globalThis.__duo?.dev || location.search.includes('dev');
  const scene = new THREE.Scene(); if (background) scene.background = col(background);
  const camera = new THREE.PerspectiveCamera(fov, 1, near, far); camera.position.set(0, 2, 6);
  const comp = new Pipeline(renderer, { bloom, threshold, tone, alpha, vignette, saturation, contrast });
  const u = { time: { value: 0 }, px: { value: 800 }, dpr: { value: 1 } }; // efektlerin ortak uniform'ları
  const ticks = new Set(), sizes = new Set(), restores = new Set(), labels = new Set(), subs = []; let W = 0, H = 0, lost = false, dead = false, frame = 0, time = 0, lastT = 0, trauma = 0, decay = 1, rig = null, ro = null; const suns = [];
  const quality = new Quality(renderer.getContext(), cfg => apply(cfg)); const shadowsOn = shadows && quality.setting !== 'dusuk'; renderer.shadowMap.enabled = shadowsOn; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const dprMax = () => Math.min(maxDpr, globalThis.devicePixelRatio || 1);
  function apply(cfg) { const s = Math.min(dprMax(), cfg.px); comp.size(W * s, H * s, cfg); u.dpr.value = s; u.px.value = comp.h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)); for (const l of suns) if (l.shadow.mapSize.x !== Math.min(l.userData.maxMap, cfg.shadow)) { l.shadow.mapSize.setScalar(Math.min(l.userData.maxMap, cfg.shadow)); l.shadow.map?.dispose(); l.shadow.map = null; renderer.shadowMap.needsUpdate = true; } }
  function resize(force) {
    const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight; if (!w || !h || (w === W && h === H && force !== true)) return; W = w; H = h; renderer.setPixelRatio(dprMax()); renderer.setSize(w, h, false);
    camera.aspect = w / h; if (stage.hfov) camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(stage.hfov) / 2) / camera.aspect)); camera.updateProjectionMatrix(); apply(quality.cfg); for (const f of sizes) f(w, h, camera.aspect);
  }
  /** Yükleme ekranının arkasında: dokular parça parça yüklenir, sonra her şey (gizliler, kadraj dışındakiler, gölge halleri, son işlem) minik bir hedefe bir kez çizilir */
  async function isit() {
    const doku = new Set(), ekle = t => { if (t?.isTexture && !t.isRenderTargetTexture && !t.isVideoTexture && t.version > 0) doku.add(t); };
    scene.traverse(o => { for (const m of [].concat(o.material || [])) { for (const k in m) ekle(m[k]); if (m.uniforms) for (const k in m.uniforms) { const x = m.uniforms[k]?.value; Array.isArray(x) ? x.forEach(ekle) : ekle(x); } } });
    let t0 = performance.now(); for (const t of doku) { try { renderer.initTexture(t); } catch {} if (performance.now() - t0 > 7) { await new Promise(f => setTimeout(f, 0)); if (dead || lost) return; t0 = performance.now(); } }
    const acik = new Set(), geri = [], rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }), sm = renderer.shadowMap, au = sm.autoUpdate; scene.traverseVisible(o => { if (o.isLight) acik.add(o); });
    try {
      scene.traverse(o => { geri.push(o, o.visible, o.frustumCulled); if (o.isLight) o.visible = acik.has(o); else { o.visible = true; o.frustumCulled = false; } }); // ışık sayısı değişmez: gölgelendiriciler aynı kalır
      sm.autoUpdate = false; sm.needsUpdate = shadowsOn; renderer.setRenderTarget(rt); renderer.render(scene, camera); for (const m of [comp.mPre, comp.mDown, comp.mUp, comp.mOut]) { for (const k of ['t', 'tb']) if (m.uniforms[k]) m.uniforms[k].value = comp.black; comp._draw(m, rt); }
    } catch (e) { console.warn('isit', e); } finally { for (let i = 0; i < geri.length; i += 3) { geri[i].visible = geri[i + 1]; geri[i].frustumCulled = geri[i + 2]; } renderer.setRenderTarget(null); rt.dispose(); sm.autoUpdate = au; sm.needsUpdate = true; }
  }
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), keep = new THREE.Vector3(), keepQ = new THREE.Quaternion();
  const setRay = (x, y) => { const r = canvas.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera); return ray; };
  const stage = {
    renderer, scene, camera, composer: comp, quality, canvas, root, uniforms: u, hfov, get width() { return W; }, get height() { return H; }, get time() { return time; }, get lost() { return lost; },
    resize, onResize(f) { sizes.add(f); if (W) f(W, H, camera.aspect); return () => sizes.delete(f); },
    onTick(f) { ticks.add(f); return () => ticks.delete(f); }, onRestore(f) { restores.add(f); return () => restores.delete(f); },
    /** Görüş açısını değiştir (hız hissi vb.) */ setFov(f) { if (Math.abs(f - camera.fov) < .01) return; camera.fov = f; camera.updateProjectionMatrix(); u.px.value = comp.h / (2 * Math.tan(THREE.MathUtils.degToRad(f) / 2)); },
    render(dt) {
      if (dead || lost) return; const now = performance.now(); if (dt === undefined) dt = Math.min(.1, (now - lastT) / 1000 || .016); dt = Math.max(0, dt); lastT = now; quality.frame(); if (!W || !ro && frame % 30 === 0) resize(); if (!W) return; time += dt; u.time.value = time % 3600; frame++;
      for (const f of ticks) f(dt, time); rig?.(dt); keep.copy(camera.position); keepQ.copy(camera.quaternion);
      if (trauma > 0) { const s = trauma * trauma; camera.position.x += Math.sin(time * 61) * s * .16; camera.position.y += Math.sin(time * 73 + 1) * s * .16; camera.rotateZ(Math.sin(time * 53 + 2) * s * .025); trauma = Math.max(0, trauma - dt * decay); }
      if (shadowsOn) { const her = Math.max(quality.cfg.every, quality.T < 12 ? 2 : 1); renderer.shadowMap.autoUpdate = her === 1; if (her > 1 && frame % her === 0) renderer.shadowMap.needsUpdate = true; } // hızlı ekranda gölge iki karede bir yenilenir
      camera.updateMatrixWorld(); comp.render(scene, camera, dt, time); camera.position.copy(keep); camera.quaternion.copy(keepQ); for (const l of labels) l();
    },
    /** Güneş/ay ışığı + yumuşak gölge. size: gölgenin kapsadığı yarıçap (küçük = keskin). follow(v3) ile gölge alanı hedefle kayar. */
    sun({ color = '#fff', intensity = 2.4, pos = [4, 8, 5], target = [0, 0, 0], size = 8, shadow = true, map = 2048, bias = -.0006, normalBias = .025 } = {}) {
      const l = new THREE.DirectionalLight(col(color), intensity), off = new THREE.Vector3(...pos); l.position.copy(off).add(v.set(...target)); l.target.position.set(...target); scene.add(l, l.target); l.castShadow = shadow && shadows; l.userData.maxMap = map; const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = .5; c.far = off.length() + size * 2.5; l.shadow.bias = bias; l.shadow.normalBias = normalBias; l.shadow.mapSize.setScalar(Math.min(map, quality.cfg.shadow)); suns.push(l);
      l.follow = p => { const s = size * 2 / l.shadow.mapSize.x; l.target.position.set(Math.round(p.x / s) * s, p.y, Math.round(p.z / s) * s); l.position.copy(l.target.position).add(off); }; return l;
    },
    /** Degrade + yumuşak ışık panelleriyle yansıma ortamı (araç boyası, cam, su için). Dosya gerektirmez. panels: [{dir:[x,y,z], color, size, power}] */
    env({ top = '#26356e', mid = '#6a4a8c', bottom = '#0b1024', intensity = 1, panels = [{ dir: [1, .6, .6], color: COLORS.cyan, size: .5, power: 6 }, { dir: [-1, .5, -.3], color: COLORS.pink, size: .5, power: 6 }, { dir: [0, 1, .1], color: '#fff', size: .7, power: 3 }] } = {}) {
      let rt; const make = () => { rt?.dispose(); const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 16), m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: col(top) }, b: { value: col(mid) }, c: { value: col(bottom) } }, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; uniform vec3 a,b,c; void main(){ float y=normalize(p).y; gl_FragColor=vec4(y>0.?mix(b,a,pow(y,.6)):mix(b,c,pow(-y,.4)),1.); }' }); s.add(new THREE.Mesh(g, m)); const junk = [g, m];
        for (const p of panels) { const pg = new THREE.CircleGeometry((p.size ?? .5) * 6, 24), pm = new THREE.MeshBasicMaterial({ color: col(p.color).clone().multiplyScalar(p.power ?? 4), side: THREE.DoubleSide }), q = new THREE.Mesh(pg, pm); q.position.set(...p.dir).normalize().multiplyScalar(8); q.lookAt(0, 0, 0); s.add(q); junk.push(pg, pm); }
        const gen = new THREE.PMREMGenerator(renderer); rt = gen.fromScene(s, .035); gen.dispose(); junk.forEach(j => j.dispose()); scene.environment = rt.texture; scene.environmentIntensity = intensity; };
      make(); restores.add(make); subs.push(() => rt.dispose()); return rt.texture;
    },
    /** Dünya noktası → css px (root'a göre). behind: kameranın arkasında */
    toScreen(p, out = {}) { v.copy(p.isVector3 ? p : p.getWorldPosition(v2)); const d = v2.copy(v).applyMatrix4(camera.matrixWorldInverse).z; v.project(camera); out.x = (v.x + 1) / 2 * W; out.y = (1 - v.y) / 2 * H; out.behind = d > 0; out.depth = -d; out.scale = u.px.value / u.dpr.value / Math.max(.01, -d); out.visible = !out.behind && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; return out; },
    ray: setRay,
    /** İlk çarpan nesne ({object, point, distance…}) ya da null. x,y: clientX/clientY */
    pick(x, y, objects = scene.children, recursive = true) { return setRay(x, y).intersectObjects([].concat(objects), recursive)[0] || null; },
    /** Yatay düzleme (y = y0) izdüşüm */
    pickPlane(x, y, y0 = 0, out = new THREE.Vector3()) { plane.set(v.set(0, 1, 0), -y0); return setRay(x, y).ray.intersectPlane(plane, out); },
    /** HTML öğesini 3B noktaya bağlar. obj: Object3D | Vector3 | ()=>Vector3. Öğe root içinde position:absolute; left/top:0 olur. */
    label(el, obj, { dy = 0, anchor = '-50%,-100%', clampPad = null, scaleAt = 0 } = {}) {
      el.style.position = 'absolute'; el.style.left = el.style.top = '0'; el.style.willChange = 'transform'; if (!el.parentNode) root.append(el); const o = {}, w = new THREE.Vector3(); let hid = null;
      const f = () => { const p = typeof obj === 'function' ? obj() : obj; if (!p) return; w.copy(p.isVector3 ? p : p.getWorldPosition(w)); w.y += dy; stage.toScreen(w, o); let { x, y } = o; if (clampPad != null) { x = clamp(x, clampPad, W - clampPad); y = clamp(y, clampPad, H - clampPad); } if (o.behind !== hid) { hid = o.behind; el.style.visibility = hid ? 'hidden' : ''; } const s = scaleAt ? ` scale(${clamp(scaleAt / o.depth, .4, 1.6).toFixed(3)})` : ''; el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(${anchor})${s}`; };
      labels.add(f); return () => { labels.delete(f); el.remove(); };
    },
    /** Yumuşak takip kamerası. const cam = stage.follow({offset:[0,3,6], look:[0,1,0], k:5}); cam.target.copy(p); cam.heading = açı; cam.snap() */
    follow({ offset = [0, 3, 6], look = [0, 1, 0], k = 5, kLook = 8, heading = 0 } = {}) {
      const r = { target: new THREE.Vector3(), heading, offset: new THREE.Vector3(...offset), look: new THREE.Vector3(...look), k, kLook, on: true, snap() { first = true; }, stop() { if (rig === fn) rig = null; } }; let first = true; const P = new THREE.Vector3(), L = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
      const fn = dt => { if (!r.on) return; v.copy(r.offset).applyAxisAngle(up, r.heading).add(r.target); v2.copy(r.look).applyAxisAngle(up, r.heading).add(r.target); if (first) { P.copy(v); L.copy(v2); first = false; } else { P.lerp(v, 1 - Math.exp(-r.k * dt)); L.lerp(v2, 1 - Math.exp(-r.kLook * dt)); } camera.position.copy(P); camera.lookAt(L); }; rig = fn; return r;
    },
    /** Küçük ekran sarsıntısı. güç 0..1 */ shake(a = .4, dur = .4) { if (reduced()) return; trauma = Math.min(1, Math.max(trauma, a)); decay = trauma / Math.max(.05, dur); },
    /** Son kareyi dataURL olarak al (albüm anıları için) */ snapshot(w = 720, type = 'image/webp', q = .86) { stage.render(0); const c = document.createElement('canvas'), s = w / W; c.width = w; c.height = Math.round(H * s); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c.toDataURL(type, q); },
    /** Shader'ları önceden derle, dokuları ve geometrileri karta yükle: sonradan görünecek (visible=false) nesneler de hazır olur. preload sonunda çağır; oyun içinde ilk kez çizilen şey takılmaz. {hepsi:false}: yalnız derle. */ async warm({ hepsi = true } = {}) { resize(); const tm = renderer.toneMapping; try { const mats = renderer.compile(scene, camera); // compileAsync'in aynısı; ama derleme sürerken oyundan çıkılırsa hata vermeden biter
        await new Promise(res => { const bak = () => { if (dead) return res(); for (const m of mats) { const p = renderer.properties.get(m).currentProgram; if (!p || p.isReady()) mats.delete(m); } mats.size ? setTimeout(bak, 10) : res(); }; setTimeout(bak, 10); }); } catch {} if (dead) return; renderer.toneMapping = tm; if (hepsi) await isit(); if (!dead) stage.render(0); },
    dispose() {
      if (dead) return; dead = true; quality.stop(); canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onBack); removeEventListener('resize', resize); ro?.disconnect(); offQ(); subs.forEach(f => f()); ticks.clear(); sizes.clear(); labels.clear(); restores.clear(); rig = null; disposeTree(scene); comp.dispose(); renderer.dispose(); renderer.forceContextLoss(); birak(); delete renderer.getContext().shaderSource; canvas.remove(); purge();
    },
  };
  const onLost = e => { e.preventDefault(); lost = true; }, onBack = () => { lost = false; comp.key = ''; resize(true); for (const f of restores) f(); renderer.shadowMap.needsUpdate = true; stage.render(0); };
  canvas.addEventListener('webglcontextlost', onLost); canvas.addEventListener('webglcontextrestored', onBack); addEventListener('resize', resize); ro = globalThis.ResizeObserver && new ResizeObserver(() => resize()); ro?.observe(root); const offQ = local.on('quality', x => quality.change(x));
  ctx.onCleanup?.(() => stage.dispose()); resize(true); return stage;
}

/** Bir ağacın tüm geometri/malzeme/dokularını bırak */
export function disposeTree(o) { o.traverse(m => { m.geometry?.dispose(); for (const t of [].concat(m.material || [])) { for (const k in t) if (t[k]?.isTexture) t[k].dispose(); if (t.uniforms) for (const k in t.uniforms) if (t.uniforms[k]?.value?.isTexture) t.uniforms[k].value.dispose(); t.dispose(); } m.skeleton?.dispose?.(); m.dispose?.(); }); o.clear?.(); }

// ───────────────────────── Yükleyiciler ─────────────────────────
let gl; const models = new Map(), textures = new Map();
const loader = () => { if (!gl) { gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder); } return gl; };
/** .glb yükle (meshopt). Her çağrı bağımsız bir kopya verir; geometri/malzeme ortaktır. {shadows:true} → cast+receive açılır */
export async function loadGLTF(url, { shadows = false } = {}) {
  if (!models.has(url)) { const p = loader().loadAsync(url); models.set(url, p); p.catch(() => models.delete(url)); } const g = await models.get(url); let skinned = false; g.scene.traverse(o => skinned ||= o.isSkinnedMesh);
  const scene = skinned ? SkeletonUtils.clone(g.scene) : g.scene.clone(true); if (shadows) scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return { scene, animations: g.animations };
}
export function loadTexture(url, { srgb = true, repeat = 0, aniso = 4, flipY = true } = {}) {
  const key = url + '|' + [srgb, repeat, flipY]; if (!textures.has(key)) { const p = new THREE.TextureLoader().loadAsync(url).then(t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(repeat); } t.anisotropy = aniso; t.flipY = flipY; t.needsUpdate = true; return t; }); textures.set(key, p); p.catch(() => textures.delete(key)); } return textures.get(key);
}
/** Oyun kapanınca oyuna özel önbelleği boşalt (assets/shared kalır) */
function purge() { for (const m of [models, textures]) for (const k of m.keys()) if (!k.includes('assets/shared/')) m.delete(k); }

// ───────────────────────── Hazır parçacık dokuları (kodla çizilir) ─────────────────────────
const PATHS = {
  glow(g) { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.18, 'rgba(255,255,255,.75)'); r.addColorStop(.45, 'rgba(255,255,255,.2)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); },
  dot(g) { const r = g.createRadialGradient(64, 64, 20, 64, 64, 58); r.addColorStop(0, '#fff'); r.addColorStop(.7, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); },
  spark(g) { PATHS.glow(g); g.globalCompositeOperation = 'lighter'; for (const [w, h] of [[62, 3.4], [3.4, 62]]) { const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, '#fff'); r.addColorStop(.5, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.translate(64, 64); g.scale(w, h); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); } },
  star(g) { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 26 : 54; g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); g.fill(); },
  heart(g) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(8, 72, 8, 20, 40, 18); g.bezierCurveTo(54, 17, 62, 28, 64, 36); g.bezierCurveTo(66, 28, 74, 17, 88, 18); g.bezierCurveTo(120, 20, 120, 72, 64, 112); g.fill(); },
  smoke(g) { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * 32, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, s = 30 - d * .35, r = g.createRadialGradient(x, y, 0, x, y, s); r.addColorStop(0, 'rgba(255,255,255,.17)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } },
  ring(g) { const r = g.createRadialGradient(64, 64, 34, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.62, 'rgba(255,255,255,.9)'); r.addColorStop(.74, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); },
  petal(g) { const r = g.createLinearGradient(64, 20, 64, 108); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,.65)'); g.fillStyle = r; g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(22, 78, 30, 26, 58, 18); g.lineTo(64, 28); g.lineTo(70, 18); g.bezierCurveTo(98, 26, 106, 78, 64, 112); g.fill(); },
  leaf(g) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(64, 10); g.bezierCurveTo(104, 40, 100, 90, 64, 118); g.bezierCurveTo(28, 90, 24, 40, 64, 10); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 20); g.lineTo(64, 112); g.stroke(); },
  streak(g) { const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, '#fff'); r.addColorStop(.4, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.translate(64, 64); g.scale(12, 62); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); },
  shadow(g) { const r = g.createRadialGradient(64, 64, 0, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.62)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); },
  note(g) { g.fillStyle = g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(48, 94, 20, 15, -.35, 0, 7); g.fill(); g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(65, 90); g.lineTo(65, 24); g.bezierCurveTo(68, 44, 96, 44, 92, 72); g.stroke(); },
};
export const SPRITES = Object.keys(PATHS); const sprites = new Map();
/** Beyaz, renklendirilebilir 128 px doku: glow dot spark star heart smoke ring petal leaf streak shadow note */
export function sprite(name) { if (!sprites.has(name)) { const c = document.createElement('canvas'); c.width = c.height = 128; PATHS[name](c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; sprites.set(name, t); } return sprites.get(name); }

// ───────────────────────── Gökyüzü ─────────────────────────
/** Degrade gök kubbesi. stops alttan üste [y(-1..1), renk]. sun:{dir,color,size,glow}. clouds:{amount,color,shade,speed,height}. aurora: 0..1. Dönen mesh kamerayı izler; mesh.set({...}) ile canlı değişir. */
export function gradientSky(stage, { stops = [[-.2, '#0b1230'], [.05, '#5a3f86'], [.3, '#28306e'], [1, '#0b1230']], sun, clouds, aurora = 0, radius } = {}) {
  const N = 6, y = new Float32Array(N), c = Array.from({ length: N }, () => new THREE.Color()); const setStops = s => { for (let i = 0; i < N; i++) { const q = s[Math.min(i, s.length - 1)]; y[i] = q[0] + (i >= s.length ? (i - s.length + 1) * .001 : 0); c[i].set(q[1]); } }; setStops(stops);
  const U = { uTime: stage.uniforms.time, y: { value: y }, c: { value: c }, sd: { value: new THREE.Vector3(...(sun?.dir || [0, -1, 0])).normalize() }, sc: { value: col(sun?.color || '#000').clone() }, ss: { value: new THREE.Vector3(sun?.size ?? .03, sun?.glow ?? .5, sun ? sun.power ?? 3 : 0) }, cc: { value: col(clouds?.color || '#fff').clone() }, ch: { value: col(clouds?.shade || '#8a7fb8').clone() }, cp: { value: new THREE.Vector4(clouds?.amount ?? 0, clouds?.speed ?? .01, clouds?.scale ?? 1.6, clouds?.height ?? .1) }, au: { value: aurora } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: U, defines: { ...(clouds ? { CLOUDS: 1 } : {}), ...(aurora ? { AURORA: 1 } : {}) },
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform float uTime,y[${N}],au; uniform vec3 c[${N}],sd,sc,ss,cc,ch; uniform vec4 cp;
      float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return n2(p)*.5+n2(p*2.1+3.7)*.27+n2(p*4.3+9.1)*.15+n2(p*8.9+1.3)*.08; }
      void main(){ vec3 n=normalize(d); vec3 k=c[0]; for(int i=1;i<${N};i++) k=mix(k,c[i],smoothstep(y[i-1],y[i],n.y));
        float s=max(dot(n,sd),0.); k+=sc*(pow(s,6./max(ss.y,.02))*.35+pow(s,60./max(ss.y,.02))*.5); k+=sc*ss.z*smoothstep(cos(ss.x*1.15),cos(ss.x),s);
        #ifdef AURORA
        { float a=atan(n.x,-n.z); float w=fb(vec2(a*3.+uTime*.03,uTime*.05)); float b=smoothstep(.0,.12,n.y-.12-w*.35)*exp(-max(0.,n.y-.12-w*.35)*7.); float r=.55+.45*n2(vec2(a*42.+uTime*.25,1.)); k+=mix(vec3(.15,.9,.8),vec3(.95,.35,.8),smoothstep(.2,.7,n.y+w*.3))*b*r*au; }
        #endif
        #ifdef CLOUDS
        { float e=max(n.y-cp.w+.3,.03); vec2 q=n.xz/(e+.22)*cp.z*.8; q.x+=uTime*cp.y; float f=fb(q*1.2+fb(q*.7)*.7); float a=smoothstep(1.-cp.x,1.-cp.x+.32,f+.18)*smoothstep(-.02,.16,n.y-cp.w+.12); float li=fb(q*1.2+vec2(.18,.12)+fb(q*.7)*.7); vec3 cl=mix(ch,cc,clamp(.55+(f-li)*3.4+s*.35,0.,1.)); cl+=sc*pow(s,8.)*.35; k=mix(k,cl,a*.88); }
        #endif
        gl_FragColor=vec4(k,1.); }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); o.frustumCulled = false; o.renderOrder = -1000; stage.scene.add(o);
  o.set = p => { if (p.stops) setStops(p.stops); if (p.sun) { if (p.sun.dir) U.sd.value.set(...p.sun.dir).normalize(); if (p.sun.color) U.sc.value.set(p.sun.color); if (p.sun.power != null) U.ss.value.z = p.sun.power; } if (p.clouds?.color) U.cc.value.set(p.clouds.color); if (p.clouds?.shade) U.ch.value.set(p.clouds.shade); if (p.clouds?.amount != null) U.cp.value.x = p.clouds.amount; if (p.aurora != null) U.au.value = p.aurora; }; return o;
}
/** Parıldayan yıldızlar (+ istenirse samanyolu şeridi). minY: ufkun altını boş bırak */
export function starField(stage, { count = 900, radius = 90, minY = .02, size = 2, twinkle = .6, milky = .35, colors = ['#ffffff', '#cfe3ff', '#ffe3c4', '#ffc9e6'], seed = 7 } = {}) {
  let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, n = count, p = new Float32Array(n * 3), a = new Float32Array(n * 4), c = new Float32Array(n * 3), q = new THREE.Vector3(), ax = new THREE.Vector3(.5, .62, -.4).normalize(), k = new THREE.Color();
  for (let i = 0; i < n; i++) { const band = R() < milky; do { q.set(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1); if (band) q.addScaledVector(ax, -q.dot(ax) * (.82 + R() * .15)); } while (q.lengthSq() < .02 || q.normalize().y < minY); q.multiplyScalar(radius).toArray(p, i * 3); const m = R() ** 6; a.set([(.7 + m * 2.6) * (band ? .72 : 1), R() * 6.28, .4 + R() * 1.6, band ? .35 + R() * .4 : .55 + R() * .45], i * 4); k.set(colors[R() * colors.length | 0]).toArray(c, i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setAttribute('c', new THREE.BufferAttribute(c, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: stage.uniforms.time, d: stage.uniforms.dpr, z: { value: size }, w: { value: twinkle }, o: { value: 1 } }, vertexShader: 'attribute vec4 a; attribute vec3 c; uniform float t,d,z,w; varying vec4 v; void main(){ v=vec4(c,a.w*(1.-w*.5+w*.5*sin(t*a.z+a.y))); vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*mat4(mat3(modelMatrix))*vec4(position,1.); gl_Position=p.xyww; gl_PointSize=max(1.4,a.x*z*2.2*d); }', fragmentShader: 'varying vec4 v; uniform float o; void main(){ float r=length(gl_PointCoord-.5)*2.; float f=exp(-r*r*5.)*1.5; if(f<.02) discard; gl_FragColor=vec4(v.rgb*f*v.a*1.5,o); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = -990; stage.scene.add(o); Object.defineProperty(o, 'opacity', { get: () => m.uniforms.o.value, set: x => m.uniforms.o.value = x }); return o;
}

// ───────────────────────── Parçacıklar ─────────────────────────
/** Ortamda süzülen zerre / ateş böceği / kar / yaprak. Tamamen GPU'da; kutu merkezini (points.position) kameraya göre kaydırabilirsin. */
export function dust(stage, { count = 80, box = [10, 5, 10], center = [0, 2, 0], size = .06, color = COLORS.gold, colors, map = 'glow', drift = [.05, .12, .03], wander = .4, blink = .7, opacity = .9, intensity = 1.6, additive = true, spin = 0 } = {}) {
  const n = Math.max(1, Math.round(count * (.4 + .6 * stage.quality.detail))), p = new Float32Array(n * 3), a = new Float32Array(n * 4), c = new Float32Array(n * 3), k = new THREE.Color(), pal = colors || [color]; for (let i = 0; i < n; i++) { p.set([Math.random(), Math.random(), Math.random()], i * 3); a.set([Math.random() * 6.28, .5 + Math.random(), .5 + Math.random() * .8, Math.random() * 6.28], i * 4); k.set(pal[i % pal.length]).toArray(c, i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setAttribute('c', new THREE.BufferAttribute(c, 3));
  const U = { t: stage.uniforms.time, px: stage.uniforms.px, b: { value: new THREE.Vector3(...box) }, dr: { value: new THREE.Vector3(...drift) }, s: { value: new THREE.Vector4(size, wander, blink, spin) }, o: { value: opacity }, k: { value: intensity }, map: { value: sprite(map) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: U,
    vertexShader: 'attribute vec4 a; attribute vec3 c; uniform float t,px; uniform vec3 b,dr; uniform vec4 s; varying vec4 v; varying float r; void main(){ vec3 q=fract(position+dr*t*a.y/b)-.5; vec3 e=smoothstep(.5,.38,abs(q)); q*=b; q+=s.y*vec3(sin(t*.7*a.y+a.x),sin(t*.53*a.y+a.w)*.6,cos(t*.61*a.y+a.x*2.)); vec4 w=modelViewMatrix*vec4(q,1.); v=vec4(c,e.x*e.y*e.z*mix(1.,.5+.5*sin(t*1.7*a.y+a.w*3.),s.z)); r=a.w+t*s.w*a.y; gl_Position=projectionMatrix*w; gl_PointSize=clamp(s.x*a.z*px/max(.05,-w.z),1.,160.); }',
    fragmentShader: 'varying vec4 v; varying float r; uniform sampler2D map; uniform float o,k; void main(){ vec2 p=gl_PointCoord-.5; p=mat2(cos(r),-sin(r),sin(r),cos(r))*p; float f=texture2D(map,p+.5).a*v.a*o; if(f<.01) discard; gl_FragColor=vec4(mix(v.rgb*v.rgb,v.rgb,.35+.5*f)*k,f); }' });
  const o = new THREE.Points(g, m); o.position.set(...center); o.frustumCulled = false; o.renderOrder = 20; stage.scene.add(o); Object.defineProperty(o, 'opacity', { get: () => U.o.value, set: x => U.o.value = x }); return o;
}
const pRenkler = new Map(), pRenk = c => { if (typeof c === 'object') return c; let k = pRenkler.get(c); if (!k) { if (pRenkler.size > 200) pRenkler.clear(); pRenkler.set(c, k = new THREE.Color(c)); } return k; }; // renk yazısı parçacık başına çözülmesin
/** Patlama/iz parçacık havuzu; tüm hareket vertex shader'da.
    const P = createParticles(stage,{max:400,map:'spark'});  P.emit({pos, count, color|colors, speed, spread, dir, size, life, gravity, drag, jitter}) */
export function createParticles(stage, { max = 400, map = 'spark', additive = true, intensity = additive ? 1.5 : 1, depthTest = true } = {}) {
  const A = { position: 3, vel: 3, a: 4, b: 4, c: 3 }, g = new THREE.BufferGeometry(), at = {}; for (const k in A) { at[k] = new THREE.BufferAttribute(new Float32Array(max * A[k]), A[k]); at[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at[k]); } for (let i = 0; i < max; i++) at.a.array[i * 4] = -99;
  const U = { t: { value: 0 }, px: stage.uniforms.px, k: { value: intensity }, map: { value: sprite(map) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: U,
    vertexShader: `attribute vec3 vel,c; attribute vec4 a,b; uniform float t,px; varying vec4 v; varying float r; void main(){ float q=(t-a.x)/a.y; if(q<0.||q>1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; v=vec4(0.); r=0.; return; } float e=t-a.x; float dg=b.y; vec3 p=position+vel*(dg>.01?(1.-exp(-dg*e))/dg:e); p.y-=.5*b.x*e*e; vec4 w=viewMatrix*vec4(p,1.); v=vec4(c,smoothstep(0.,.08,q)*(1.-smoothstep(.55,1.,q))); r=b.z+b.w*e; gl_Position=projectionMatrix*w; gl_PointSize=clamp(a.z*mix(1.,a.w,q)*px/max(.05,-w.z),0.,220.); }`,
    fragmentShader: `varying vec4 v; varying float r; uniform sampler2D map; uniform float k; void main(){ vec2 p=gl_PointCoord-.5; p=mat2(cos(r),-sin(r),sin(r),cos(r))*p; float f=texture2D(map,p+.5).a*v.a; if(f<.008) discard; gl_FragColor=vec4(${additive ? 'mix(v.rgb*v.rgb,v.rgb,.3+.6*f)' : 'v.rgb'}*k,f); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 21; stage.scene.add(o); let head = 0, T = 0; const d = new THREE.Vector3(), base = new THREE.Vector3(); stage.onTick(dt => { T += dt; U.t.value = T; });
  const rnd = v => Array.isArray(v) ? v[0] + Math.random() * (v[1] - v[0]) : v;
  /** pos: Vector3|[x,y,z]. dir verilirse `spread` (0..1) konisi, verilmezse küre. size/life/speed sayı ya da [min,max]. grow: ömür sonu boy çarpanı */
  o.emit = ({ pos, count = 12, color = COLORS.gold, colors, speed = [1, 3], dir, spread = .4, size = [.08, .2], life = [.5, 1.1], gravity = 0, drag = 1.5, jitter = 0, spin = 0, grow = .2, delay = 0 }) => {
    if (Array.isArray(pos)) pos = base.set(...pos); const n = Math.min(max, Math.max(1, Math.round(count * (.5 + .5 * stage.quality.detail)))), start = head; for (let i = 0; i < n; i++) { const j = head; head = (head + 1) % max; do d.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1); while (d.lengthSq() > 1 || d.lengthSq() < .01); if (dir) { d.multiplyScalar(spread); d.x += dir.x ?? dir[0]; d.y += dir.y ?? dir[1]; d.z += dir.z ?? dir[2]; } d.normalize().multiplyScalar(rnd(speed));
      at.position.setXYZ(j, pos.x + (Math.random() - .5) * jitter, pos.y + (Math.random() - .5) * jitter, pos.z + (Math.random() - .5) * jitter); at.vel.setXYZ(j, d.x, d.y, d.z); at.a.setXYZW(j, T + delay * Math.random(), rnd(life), rnd(size), grow); at.b.setXYZW(j, gravity, drag, Math.random() * (spin ? 6.28 : .5), (Math.random() - .5) * spin * 2); const k = pRenk(colors ? colors[Math.random() * colors.length | 0] : color); at.c.setXYZ(j, k.r, k.g, k.b); }
    for (const q in at) { const b = at[q], w = A[q]; if (start + n > max || b.updateRanges.length > 7) { b.clearUpdateRanges(); b.addUpdateRange(0, max * w); } else b.addUpdateRange(start * w, n * w); b.needsUpdate = true; } }; // aynı karedeki önceki patlamaların aralığı silinmez
  /** İki rengin altında buluşma patlaması (başarı anı) */
  o.success = (pos, power = 1) => { o.emit({ pos, count: 26 * power, colors: [COLORS.gold, COLORS.gold, '#fff3d0', COLORS.cyan, COLORS.pink], speed: [1.2, 3.4 * power], size: [.08, .24], life: [.6, 1.3], gravity: 1.6, drag: 1.8 }); }; return o;
}
/** Parlayan nokta (toplamsal sprite) */
export function glowSprite({ color = COLORS.gold, size = 1, opacity = .8, intensity = 1.4, map = 'glow', depthTest = true } = {}) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite(map), color: col(color).clone().multiplyScalar(intensity), opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest })); s.scale.setScalar(size); s.renderOrder = 15; return s; }
/** Ucuz temas gölgesi (ışıksız/düşük kalitede de zemine oturtur) */
export function blobShadow({ size = 1, opacity = .4, color = '#0a0820', stretch = 1 } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * stretch).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sprite('shadow'), color, opacity, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.y = .012; m.renderOrder = 2; return m; }

// ───────────────────────── Neon bağ (camgöbeği – altın – pembe) ─────────────────────────
/** İki nokta arasında yaşayan ışık şeridi. bond.set(a, b); bond.energy 0..1 (0 = kopmuş), bond.gold 0..1 (senkron), bond.pulse() → iki uçtan ortaya nabız.
    sag: aşağı sarkma (dünya birimi, eksi = yukarı kavis)  width: en geniş hale genişliği  amp: sarmal yarıçapı  twist: tur sayısı */
export function createBond(stage, { width = .5, amp = .16, sag = .25, twist = 2.2, colorA = COLORS.cyan, colorB = COLORS.pink, gold = COLORS.gold, strands = 4, segments = 56, intensity = 1.5, speed = 1 } = {}) {
  const g = new THREE.InstancedBufferGeometry(), p = [], ix = []; for (let i = 0; i <= segments; i++) { p.push(i / segments, -1, 0, i / segments, 1, 0); if (i < segments) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const s = []; for (let i = 0; i < strands + 1; i++) i === 0 ? s.push(0, 0, 1, .34) : s.push((i - 1) / strands * 6.283, 1, i <= 2 ? .3 : .13, i <= 2 ? 1 : .75); g.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(s), 4)); g.instanceCount = strands + 1;
  const U = { t: { value: 0 }, A: { value: new THREE.Vector3() }, B: { value: new THREE.Vector3(1, 0, 0) }, q: { value: new THREE.Vector4(width, amp, sag, twist) }, e: { value: 1 }, gd: { value: .5 }, pu: { value: 9 }, k: { value: intensity }, ca: { value: col(colorA).clone() }, cb: { value: col(colorB).clone() }, cg: { value: col(gold).clone() } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: `attribute vec4 s; uniform float t,e; uniform vec3 A,B; uniform vec4 q; varying vec2 v; varying float w;
      float ns(float x){ return sin(x)+.5*sin(x*2.3+1.7)+.3*sin(x*4.7+.6); }
      vec3 P(float u, float jt){ vec3 d=B-A; vec3 c=mix(A,B,u); float arc=4.*u*(1.-u); c.y-=q.z*arc; vec3 dir=normalize(d+vec3(1e-5)); vec3 n=normalize(cross(dir,abs(dir.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.))); vec3 b=cross(dir,n); float a=u*q.w*6.283+t*2.1+s.x; float env=pow(arc,.6); float j=(1.-e)*jt; float r=q.y*s.y*(1.+.35*sin(t*1.7+u*9.+s.x)); c+=(n*cos(a)+b*sin(a))*r*env; c+=b*ns(u*7.-t*2.4+s.x)*q.y*.22*env; c+=(n*ns(u*17.+t*13.+s.x*3.)+b*ns(u*14.-t*11.))*q.y*j*env*.5; return c; }
      void main(){ float u=position.x; vec3 p=P(u,.8); vec3 d=P(min(1.,u+.02),0.)-P(max(0.,u-.02),0.); vec4 mv=modelViewMatrix*vec4(p,1.); vec3 td=normalize((modelViewMatrix*vec4(d,0.)).xyz+vec3(1e-6)); vec3 sd=normalize(cross(td,normalize(mv.xyz))); float taper=smoothstep(0.,.06,u)*smoothstep(1.,.94,u); mv.xyz+=sd*position.y*q.x*.5*s.z*(.35+.65*taper); v=vec2(u,position.y); w=s.w; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec2 v; varying float w; uniform float t,e,gd,pu,k; uniform vec3 ca,cb,cg;
      float h(float n){ return fract(sin(n)*43758.5453); } float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
      void main(){ float u=v.x,y=abs(v.y); float ed=min(u,1.-u)*2.; float halo=step(w,.5); float g=gd*smoothstep(.06,.62,ed*(.55+.45*gd)); vec3 c=mix(ca,cb,smoothstep(.3,.7,u)); c=mix(c,cg,clamp(g*1.15,0.,1.));
        float dir=u<.5?u:1.-u; float fl=n1(dir*26.-t*5.+w*7.)*.6+n1(dir*61.-t*11.)*.4; float core=exp(-y*y*26.),aura=pow(max(0.,1.-y),2.2);
        float a=mix(core*(.75+fl*1.1)+aura*.35,aura*aura*(.42+fl*.25),halo); float pd=(ed-pu)*7.,p=exp(-pd*pd)*2.2; a*=1.+p; vec3 sc=c*c*(1.25-.25*c); vec3 o=mix(sc,c,.25)*a+mix(c,vec3(1.),.55)*core*core*(1.-halo)*(.12+.3*fl+p*.4);
        float fr=mix(step(1.-e*1.04,n1(u*19.+t*9.)*.6+n1(u*47.-t*13.)*.4),1.,smoothstep(.25,.6,e)); float al=(.35+.65*e)*fr*smoothstep(0.,.02,e); gl_FragColor=vec4(o*k*al*smoothstep(0.,.02,ed),1.); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 18; stage.scene.add(o); o.energy = 1; o.gold = .5; let pt = 9; const off = stage.onTick(dt => { U.t.value += dt * speed * (1 + U.gd.value * .5); U.e.value = damp(U.e.value, o.energy, 9, dt); U.gd.value = damp(U.gd.value, o.gold, 6, dt); pt += dt * 1.9; U.pu.value = pt; });
  o.set = (a, b) => { U.A.value.copy(a); U.B.value.copy(b); return o; }; o.pulse = () => { pt = -.2; }; o.sag = x => { U.q.value.z = x; }; o.width = x => { U.q.value.x = x; }; o.snap = () => { U.e.value = o.energy; U.gd.value = o.gold; }; o.remove = () => { off(); o.removeFromParent(); g.dispose(); m.dispose(); }; return o;
}
/** Hareketli nesnenin arkasında ışık izi. trail.push(v3) her karede; trail.opacity ile kıs. up: şeridin genişlik yönü ('view' = kameraya bakar) */
export function createTrail(stage, { length = 40, width = .2, color = COLORS.cyan, colorEnd, intensity = 1.6, up = 'view', minStep = .04 } = {}) {
  const n = length, p = new Float32Array(n * 6), d = new Float32Array(n * 6), a = new Float32Array(n * 4), ix = []; for (let i = 0; i < n; i++) { a.set([i / (n - 1), -1, i / (n - 1), 1], i * 4); if (i < n - 1) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage), D = new THREE.BufferAttribute(d, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', P); g.setAttribute('d', D); g.setAttribute('a', new THREE.BufferAttribute(a, 2)); g.setIndex(ix);
  const U = { w: { value: width }, c: { value: col(color).clone() }, ce: { value: col(colorEnd || color).clone() }, k: { value: intensity }, o: { value: 1 }, up: { value: up === 'view' ? new THREE.Vector4(0, 0, 0, 0) : new THREE.Vector4(...up, 1) } };
  // v kenetlenir: sıfır uzunluktaki izde kenar yumuşatma onu 0..1 dışına taşırır → NaN → bloom'da mor leke
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'attribute vec3 d; attribute vec2 a; uniform float w; uniform vec4 up; varying vec2 v; void main(){ v=a; vec4 q=viewMatrix*vec4(position,1.); vec3 t=(viewMatrix*vec4(d,0.)).xyz; vec3 s=up.w>.5?(viewMatrix*vec4(up.xyz,0.)).xyz:cross(t+vec3(1e-6),normalize(q.xyz)); s=normalize(s+vec3(1e-7)); q.xyz+=s*a.y*w*.5*(1.-a.x*.8); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec2 v; uniform vec3 c,ce; uniform float k,o; void main(){ float y=1.-min(abs(v.y),1.),x=clamp(v.x,0.,1.); float f=pow(1.-x,1.6)*(y*y*.8+smoothstep(.55,1.,y)*.9); vec3 q=mix(c,ce,x); gl_FragColor=vec4(mix(q*q,q,.3+.5*y)*f*k,o*f); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 17; stage.scene.add(o); let init = false; const L = new THREE.Vector3(), q = new THREE.Vector3();
  const put = i => { p.set([q.x, q.y, q.z, q.x, q.y, q.z], i * 6); }; o.reset = v => { init = true; q.copy(v); L.copy(v); for (let i = 0; i < n; i++) put(i); d.fill(0); P.needsUpdate = D.needsUpdate = true; };
  o.push = v => { if (!init) return o.reset(v); q.copy(v); if (q.distanceTo(L) >= minStep) { p.copyWithin(6, 0, (n - 1) * 6); d.copyWithin(6, 0, (n - 1) * 6); L.copy(q); } put(0); const x = p[0] - p[12], y = p[1] - p[13], z = p[2] - p[14]; d.set([x, y, z, x, y, z], 0); P.needsUpdate = D.needsUpdate = true; }; Object.defineProperty(o, 'opacity', { get: () => U.o.value, set: x => U.o.value = x }); o.color = c => U.c.value.set(c); return o;
}
/** Kare hızından bağımsız yumuşak döndürme (radyan, en kısa yol) */
export const dampAngle = (a, b, k, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * (1 - Math.exp(-k * dt));
