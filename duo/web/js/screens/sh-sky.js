// Yaşayan gece göğü: düşük çözünürlüklü kuzey ışığı + paralaks yıldızlar + kayan yıldız, hepsi TEK opak WebGL tuvalinde (yerleri ekran kartı hesaplar, ana iş parçacığına yük binmez).
// Uygulama boyunca tek gökyüzü vardır ve ekranlar değişirken arkada kesintisiz akar. Dururken saniyede ~20 kare çizer, arada hiç kare istemez.
import { rng } from '../core/util.js';
import { local } from '../core/store.js';

const rgb = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const FS = `precision highp float;uniform vec2 R;uniform float T,S,K,X,Z;uniform vec3 a,b,p,q;
float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float m(vec2 v){return n(v)*.55+n(v*2.1+7.)*.3+n(v*4.3+3.)*.15;}
void main(){vec2 u=gl_FragCoord.xy/R;
vec3 deep=vec3(.027,.043,.118);vec3 c=mix(q,p,smoothstep(.0,.62,u.y));c=mix(c,mix(deep,p,.45),smoothstep(.55,1.,u.y));
vec2 w=vec2((u.x-.5)*Z+.5+X,(u.y-.58)*Z+.58);float dust=m(vec2(w.x*2.2+S*.12,w.y*3.4-S*.5)+T*.006);c+=mix(b,a,u.x)*pow(dust,3.)*.30*(1.-u.y*.35);
float base=.60;for(int i=0;i<3;i++){float f=float(i);float x=w.x*1.35+f*.63+S*.15*(f-1.)+X*f*.5;
float y0=base-f*.135+.075*sin(x*3.1+T*(.10+.03*f)+f*2.)+.16*(m(vec2(x*1.7+T*.035,f*9.+S*.25))-.5);
float d=w.y-y0;float ray=.42+.58*m(vec2(x*11.+T*.12,f*5.+T*.05));
float cur=smoothstep(-.03-.02*f,.012,d)*exp(-max(d,0.)*(7.-1.4*f))*ray;
vec3 k=mix(a,b,clamp(.5+.62*sin(x*2.2+f*2.1+T*.07),0.,1.));c+=k*cur*(.50-.10*f)*K;c+=k*exp(-d*d*190.)*.09*K;}
c+=mix(a,b,u.x)*exp(-u.y*5.5)*.13;float v=length((u-vec2(.5,.5))*vec2(.9,.75));c*=1.-.55*v*v;
gl_FragColor=vec4(c,1.);}`;
const TAM = 'attribute vec2 v;varying vec2 q;void main(){q=v*.5+.5;gl_Position=vec4(v,0,1);}';
const YAY = `precision highp float;uniform sampler2D M;uniform float T;varying vec2 q;float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}void main(){gl_FragColor=vec4(texture2D(M,q).rgb+(h(gl_FragCoord.xy+fract(T)*7.)-.5)/255.*1.6,1.);}`;
// Yıldız: a = x, y, derinlik, boy • b = faz, hız, resim (0–5)
const YV = `attribute vec4 a;attribute vec3 b;uniform vec4 E;uniform vec4 G;varying float al,im;void main(){float W=E.x,H=E.y,z=a.z,k=1.+G.z*z*1.5;vec2 c=vec2(W*.5,H*.42);
vec2 o=vec2(mod(a.x*(W+60.)-G.x*z*W*.62,W+60.)-30.,mod(a.y*(H+40.)-G.y*z*H*.55,H+40.)-20.);o=c+(o-c)*k;float buyuk=step(.5,mod(b.z,2.));
float r=mix(2.6+a.w*2.4+z*3.,13.*a.w,buyuk)*(1.+(k-1.)*.5);al=max(0.,(.55+.45*sin(G.w*b.y+b.x))*(.35+z)*(1.-.45*max(0.,o.y/H)));im=b.z;gl_PointSize=min(r*2.*E.z,E.w);gl_Position=vec4(o.x/W*2.-1.,1.-o.y/H*2.,0,1);}`;
const YF = 'precision mediump float;uniform sampler2D M;varying float al,im;void main(){vec4 t=texture2D(M,vec2((clamp(gl_PointCoord.x,.01,.99)+floor(im+.5))/6.,gl_PointCoord.y));gl_FragColor=vec4(t.rgb*al,1.);}';
const MV = 'attribute vec3 v;uniform vec2 E;varying float al;void main(){al=v.z;gl_Position=vec4(v.x/E.x*2.-1.,1.-v.y/E.y*2.,0,1);}', MF = 'precision mediump float;uniform float A;varying float al;void main(){gl_FragColor=vec4(mix(vec3(.67,.82,1.),vec3(1),al)*al*al*A,1.);}';

const night = c => { const m = .3 * c[0] + .59 * c[1] + .11 * c[2], k = Math.min(1, .19 / (m || 1)); return c.map(v => v * k); }; // yazı her dünyada okunur kalsın: zemin geceden açık olmasın
const palette = o => [rgb(o.c1 || '#6fdcf5'), rgb(o.c2 || '#ff8fc4'), night(rgb(o.sky?.[0] || '#0b1230')), night(rgb(o.sky?.[1] || '#231540')), [o.power ?? 1, 0, 0]];
const RM = matchMedia('(prefers-reduced-motion:reduce)'), stillNow = () => !!local.get('calm') || RM.matches;

/** Bütün kabuk ekranlarının arkasında duran tek gökyüzü (#sky). Hiç kapanmaz; ekranlar yalnızca rengini ve derinliğini değiştirir. */
class SkyCore {
  constructor() {
    const host = this.host = h2('div', 'sky-host'); host.id = 'sky'; const app = document.getElementById('app'); app.prepend(host);
    this.cv = h2('canvas', 'sky-a'); host.append(this.cv);
    this._s = this.s0 = 0; this.x = this._gx = 0; this.zm = this._gz = 0; this.meteors = []; this.nextM = 3; this.live = true; this.held = this.busy = false; this.act = null; this._tm = this._rf = 0; this._go = t => { this._rf = 0; if (!this.live || this.held) return; this.frame(t); this._next(); };
    this.cur = palette({}); this.to = palette({});
    const r = rng('sky'); this.st = new Float32Array(Array.from({ length: 150 }, (_, i) => { const x = r(), y = r(), z = r.pick([.12, .12, .22, .22, .38, .6]), s = r.range(.5, 1.25), p = r() * 6.28, w = r.range(.5, 2.2), t = r.int(0, 2); return [x, y, z, s, p, w, t * 2 + (i % 13 === 0 ? 1 : 0)]; }).flat());
    this._gl(); this.t0 = performance.now(); this.lt = 0; this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host); this.size(); this._next();
  }
  _gl() {
    const cv = this.cv, gl = this.gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!gl) { cv.classList.add('css'); return; }
    if (!this.wired) { this.wired = true; // telefon ekran kartını geri alırsa (arka plan, düşük bellek) gökyüzü siyah kalmasın
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; cv.classList.add('css'); }); cv.addEventListener('webglcontextrestored', () => { cv.classList.remove('css'); this._gl(); this.size(); }); }
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, prog = (vs, fs, ...u) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'gök'); return { p, u: Object.fromEntries(u.map(k => [k, gl.getUniformLocation(p, k)])) }; };
    const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }, tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE); for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}_FILTER`], gl.LINEAR); return t; };
    try { this.pA = prog(TAM, FS, 'R', 'T', 'S', 'K', 'X', 'Z', 'a', 'b', 'p', 'q'); this.pB = prog(TAM, YAY, 'M', 'T'); this.pY = prog(YV, YF, 'E', 'G', 'M'); this.pM = prog(MV, MF, 'E', 'A'); } catch (e) { console.warn('sky', e.message); this.gl = null; cv.classList.add('css'); return; }
    this.bT = buf(new Float32Array([-1, -1, 3, -1, -1, 3])); this.bY = buf(this.st); this.bM = gl.createBuffer(); this.dM = new Float32Array(12); this.enP = Math.min(256, gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]);
    const c = Object.assign(document.createElement('canvas'), { width: 288, height: 48 }), g = c.getContext('2d'); ['#ffffff', '#bfe6ff', '#ffd9ec'].forEach((k, i) => { g.drawImage(dot(k), i * 96, 0); g.drawImage(cross(k), i * 96 + 48, 0); });
    this.tS = tex(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); this.tA = tex(); this.fb = gl.createFramebuffer(); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE);
  }
  /** Öznitelikleri bağla: [ad, boy, kayma] */
  _bag(p, b, adim, ...l) { const gl = this.gl; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [ad, n, o] of l) { const i = p[ad] ??= gl.getAttribLocation(p.p, ad); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, adim * 4, o * 4); } }
  size() { const W = this.W = this.host.clientWidth || 390, H = this.H = this.host.clientHeight || 844, d = this.d = Math.min(1.75, devicePixelRatio || 1), gl = this.gl; this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d); this.aw = Math.round(W / 3); this.ah = Math.round(H / 3);
    if (gl) { gl.bindTexture(gl.TEXTURE_2D, this.tA); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.aw, this.ah, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tA, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); } this.last = this.son = -1e9; this.frame(performance.now()); }
  /** Sıradaki kare. Gök dururken ~20 kare yeter (yıldız kayarken ekranın hızı); arada hiç kare istenmez ki telefon gerçekten boş kalsın. Kaydırırken ekranın hızına uyar */
  _next(now) { if (this._rf || !this.live || this.held) return; if (now || this.busy) { clearTimeout(this._tm); this._tm = 0; this._rf = requestAnimationFrame(this._go); } else this._tm ||= setTimeout(() => { this._tm = 0; this._rf ||= requestAnimationFrame(this._go); }, stillNow() ? 900 : this.renk ? 24 : 42); }
  /** Paralaks hedefi değişti: hemen çiz */
  kick() { this._next(true); }
  /** Görüntü yerinde kalır, çizim durur (üstünü başka bir sahne örterken) */
  hold(on) { if (this.held === on) return; this.held = on; if (on) { clearTimeout(this._tm); this._tm = 0; } else this._next(true); }
  get gx() { return this._gx; } set gx(v) { if (v !== this._gx) { this._gx = v; this._next(true); } }
  get gz() { return this._gz; } set gz(v) { if (v !== this._gz) { this._gz = v; this._next(true); } }
  get scroll() { return this.s0 + (this.act?._v || 0); }
  /** Etkin ekranı değiştir: renkler süzülür, yıldızlar yerinden sıçramaz */
  focus(h) { if (this.act === h) return; if (this.act) this.s0 += this.act._v - (h?._v || 0); this.act = h; if (h) this.to = h.pal; this._next(true); }
  /** Oyun ekranı tamamen örterken dur; geri dönünce aynı kareden sürer */
  run(on) { if (this.live === on) return; this.live = on; this.host.style.visibility = on ? '' : 'hidden'; if (on) { this.last = this.son = -1e9; this.lt = performance.now() - 16; this.held = false; this.frame(performance.now()); this._next(); } else { clearTimeout(this._tm); this._tm = 0; } }
  frame(t) {
    const dt = Math.min(.1, (t - this.lt) / 1000 || .016), still = stillNow(), sc = this.scroll, dx = this.gx - this.x, dz = this.gz - this.zm, idle = Math.abs(sc - this._s) < .0005 && Math.abs(dx) < .002 && Math.abs(dz) < .002; this.busy = !still && (!idle || this.meteors.length > 0); if (t - (this.last || 0) < (this.busy ? 3 : still ? 850 : 20)) return; this.lt = t; // hareket varken ekranın her karesi (60, 90, 120 Hz)
    if (still) { this.x = this.gx; this.zm = this.gz; } else { this.x += dx * (1 - Math.exp(-9 * dt)); this.zm += dz * (1 - Math.exp(-5.5 * dt)); }
    let fark = 0; this._s = sc; const T = still ? 20 : (t - this.t0) / 1000 + 20, e = 1 - Math.exp(-3.6 * dt); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const f = this.to[i][j] - this.cur[i][j]; fark += Math.abs(f); this.cur[i][j] += f * e; } this.renk = fark > .03; this.last = t;
    const gl = this.gl; if (!gl) return; gl.disable(gl.BLEND);
    if (idle || t - this.son > 11) { this.son = t; /* kuzey ışığı en çok ~60 kez; hızlı ekranda yıldızlar her karede kayar */ const { u } = this.pA, c = this.cur; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.aw, this.ah); this._bag(this.pA, this.bT, 2, ['v', 2, 0]); gl.uniform2f(u.R, this.aw, this.ah); gl.uniform1f(u.T, T); gl.uniform1f(u.S, sc); gl.uniform1f(u.X, this.x * .16); gl.uniform1f(u.Z, 1 / (1 + this.zm * .35)); gl.uniform1f(u.K, c[4][0]); gl.uniform3fv(u.a, c[0]); gl.uniform3fv(u.b, c[1]); gl.uniform3fv(u.p, c[2]); gl.uniform3fv(u.q, c[3]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.viewport(0, 0, this.cv.width, this.cv.height); this._bag(this.pB, this.bT, 2, ['v', 2, 0]); gl.bindTexture(gl.TEXTURE_2D, this.tA); gl.uniform1f(this.pB.u.T, T); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); this._bag(this.pY, this.bY, 7, ['a', 4, 0], ['b', 3, 4]); gl.bindTexture(gl.TEXTURE_2D, this.tS); gl.uniform4f(this.pY.u.E, this.W, this.H, this.d, this.enP); gl.uniform4f(this.pY.u.G, this.x, sc, this.zm, T); gl.drawArrays(gl.POINTS, 0, 150); if (!still) this._kayan(dt);
  }
  /** Ara sıra kayan yıldız: ucu parlak, kuyruğu sönen ince bir dörtgen */
  _kayan(dt) {
    const { W, H, gl, dM: d } = this; if ((this.nextM -= dt) < 0) { this.nextM = 6 + Math.random() * 8; this.meteors.push({ x: W * (.25 + Math.random() * .7), y: H * Math.random() * .3, l: 0 }); } if (!this.meteors.length) return;
    this._bag(this.pM, this.bM, 3, ['v', 3, 0]); gl.uniform2f(this.pM.u.E, W, H); let bitti = false;
    for (const m of this.meteors) { m.l += dt * 1.25; bitti ||= m.l >= 1; const x = m.x - m.l * 210, y = m.y + m.l * 120, nx = .44, ny = .78; d.set([x - nx, y - ny, 1, x + nx, y + ny, 1, x + 90 - nx, y - 51 - ny, 0, x + 90 + nx, y - 51 + ny, 0]); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.uniform1f(this.pM.u.A, Math.max(0, Math.sin(Math.min(1, m.l) * Math.PI)) * .95); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (bitti) this.meteors = this.meteors.filter(m => m.l < 1);
  }
}
let core; const handles = new WeakMap();
export const skyCore = () => core ||= new SkyCore();
/** Yönlendirici çağırır: bu ekranın gökyüzü ayarı öne geçsin (ayarı olmayan ekran öncekini korur) */
export const skyFocus = el => { const h = el && handles.get(el); if (h) skyCore().focus(h); };

/** Ekranın gökyüzü ayarı. o: {c1, c2, sky:[üst, alt], power}. .scroll = dikey paralaks, .tint(o) = renk değiştir. Tuval açmaz, #sky'ı yönetir. */
export class Sky {
  constructor(host, o = {}) { this.pal = palette(o); this._v = 0; this.o = o; const scr = host.closest?.('.screen') || host; handles.set(scr, this); const c = skyCore(); if (!c.act || !scr.dataset?.pending) c.focus(this); }
  tint(o) { this.pal = palette({ power: this.o.power, ...o }); if (skyCore().act === this) { core.to = this.pal; core._next(true); } }
  get scroll() { return this._v; }
  set scroll(v) { if (v === this._v) return; this._v = v; if (core?.act === this) core.kick(); }
  destroy() {}
}
const LOOK = { world: { c1: '#5fb4ff', c2: '#c77be6', sky: ['#0a1238', '#2a184e'], power: .62 }, voice: { c1: '#4fc3ee', c2: '#ef7bb4', sky: ['#081433', '#25164a'], power: .5 }, album: { c1: '#7f9dff', c2: '#ff9fae', sky: ['#0d1438', '#2f1a42'], power: .5 }, settings: { c1: '#6aa8f5', c2: '#9a84e8', sky: ['#0a1232', '#1f1846'], power: .45 } };
/** Hayat ekranları için kısa yol: const dur = lifeSky(el, 'world', {scroll: kaydırılanÖğe}) */
export function lifeSky(el, name, { scroll } = {}) { const s = new Sky(el, LOOK[name] || {}), f = () => { s.scroll = scroll.scrollTop / 1100; }; scroll?.addEventListener('scroll', f, { passive: true }); return () => { scroll?.removeEventListener('scroll', f); s.destroy(); }; }
const mk = () => Object.assign(document.createElement('canvas'), { width: 48, height: 48 });
function dot(c) { const k = mk(), g = k.getContext('2d'), q = g.createRadialGradient(24, 24, 0, 24, 24, 24); q.addColorStop(0, '#fff'); q.addColorStop(.22, c); q.addColorStop(.42, c + '44'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(0, 0, 48, 48); return k; }
function cross(c) { const k = mk(), g = k.getContext('2d'); g.drawImage(dot(c), 14, 14, 20, 20); g.fillStyle = '#fff'; for (const r of [0, Math.PI / 2]) { g.save(); g.translate(24, 24); g.rotate(r); g.beginPath(); g.moveTo(-23, 0); g.quadraticCurveTo(0, 1.6, 23, 0); g.quadraticCurveTo(0, -1.6, -23, 0); g.fill(); g.restore(); } return k; }

/** Altın kıvılcım patlaması. burst(el, x, y, {n, colors, v}) — kendi kendini temizler. */
export function burst(el, x, y, { n = 36, dir, spread = 6.283, colors = ['#ffd27a', '#fff3d0', '#6fdcf5', '#ff8fc4'], v = 260, g: grav = 260, life = 1.2 } = {}) {
  let L = el._fx; if (!L) { const c = h2('canvas', 'fx-layer'); el.append(c); const d = Math.min(2, devicePixelRatio || 1); c.width = el.clientWidth * d; c.height = el.clientHeight * d; L = el._fx = { c, g: c.getContext('2d'), d, p: [] }; let lt = performance.now(); const step = t => { const dt = Math.min(.05, (t - lt) / 1000); lt = t; const { g } = L; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter'; for (const o of L.p) { o.t += dt; o.vy += o.g * dt; o.vx *= 1 - 1.6 * dt; o.vy *= 1 - 1.1 * dt; o.x += o.vx * dt; o.y += o.vy * dt; const k = 1 - o.t / o.l; if (k > 0) { g.globalAlpha = Math.min(1, k * 2); const r = o.r * (.5 + k * .5); g.drawImage(o.s, o.x - r, o.y - r, r * 2, r * 2); } } L.p = L.p.filter(o => o.t < o.l); if (L.p.length && c.isConnected) requestAnimationFrame(step); else { c.remove(); el._fx = null; } }; requestAnimationFrame(step); }
  const spr = colors.map(c => SPR[c] ||= [dot(c), cross(c)]); for (let i = 0; i < n; i++) { const a = dir == null ? Math.random() * 6.283 : dir + (Math.random() - .5) * spread, s = v * (.25 + Math.random() * .9), k = spr[i % spr.length]; L.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .25, t: 0, l: life * (.55 + Math.random() * .6), r: i % 5 ? 4 + Math.random() * 6 : 14, s: k[i % 5 ? 0 : 1], g: grav }); }
}
const SPR = {}; function h2(t, c) { return Object.assign(document.createElement(t), { className: c }); }
