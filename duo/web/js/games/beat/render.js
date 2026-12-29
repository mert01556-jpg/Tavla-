// Sahne çizimi: tek çizim çağrılı WebGL sprite yığını. Kare başına nesne üretmez.
import { ASSET } from './songs.js';
import { DUO, PASS, SLIDE, PENDING, HIT, MISS, HOLDING, BROKEN, SKIP, pathCol } from './logic.js';
const VS = 'attribute vec2 p;attribute vec2 u;attribute vec4 c;uniform vec2 r;varying vec2 v;varying vec4 k;void main(){v=u;k=c;gl_Position=vec4(p.x*r.x-1.,1.-p.y*r.y,0.,1.);}';
const FS = 'precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v)*k;}';
const CY = [111, 220, 245], CY2 = [47, 159, 224], PK = [255, 128, 200], PK2 = [216, 58, 156], GD = [255, 210, 122], GD2 = [242, 165, 60], WH = [255, 255, 255], VI = [183, 155, 255], GR = [140, 140, 170], INK = [14, 9, 38], NAVY = [12, 10, 40], RED = [255, 92, 118], GDL = [255, 190, 88];
const MAXQ = 3600, S_FAR = .36, K = 1 / S_FAR - 1, AT = 1024, ATH = 2048;
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Görsel yüklenemedi: ' + src)); i.src = src; });
const WORDS = [['Mükemmel!', '#ffe2a0', '#ff9d3c'], ['Harika!', '#bdf3ff', '#2f9fe0'], ['İyi', '#e6e4ff', '#7a74d0'], ['Kaçtı', '#ffb9c4', '#a03358'], ['Pas tamam!', '#ffe2a0', '#ee4f95'], ['Koptu', '#ffb9c4', '#a03358'], ['Erken', '#d8e6ff', '#5a74d8'], ['Geç', '#e6d8ff', '#8a5ad8'], ['Dokun!', '#ffffff', '#3f9fe8'], ['Basılı tut', '#ffffff', '#3f9fe8'], ['Kaydır', '#ffffff', '#3f9fe8'], ['Birlikte!', '#ffe2a0', '#ff9d3c']];
export const TEACH = { tap: 8, hold: 9, slide: 10, duo: 11 };
const WIDE = [300, 200, 200, 200, 300, 200, 200, 200, 230, 290, 230, 270];

export class Scene {
  constructor(canvas, role, reduced) {
    this.cv = canvas; this.role = role; this.reduced = reduced; this.side = role === 'A' ? 0 : 1; this.f = new Float32Array(MAXQ * 20); this.u32 = new Uint32Array(this.f.buffer); this.n = 0;
    const P = 260; this.P = P; this.px = new Float32Array(P); this.py = new Float32Array(P); this.vx = new Float32Array(P); this.vy = new Float32Array(P); this.pl = new Float32Array(P); this.pm = new Float32Array(P); this.ps = new Float32Array(P); this.pc = new Uint8Array(P); this.pi = 0;
    const R = 28; this.R = R; this.rx = new Float32Array(R); this.ry = new Float32Array(R); this.rs = new Float32Array(R); this.rt = new Float32Array(R).fill(-9); this.rc = new Uint8Array(R); this.ri = 0;
    this.wx = new Float32Array(10); this.wy = new Float32Array(10); this.wt = new Float32Array(10).fill(-9); this.ww = new Uint8Array(10); this.wsz = new Float32Array(10); this.wi = 0;
    this.press = new Float32Array(6); this.beamA = new Float32Array(3); this.beamC = new Uint8Array(3); this.flash = 0; this.kick = 0; this.heart = 0; this.gold = 0; this.clock = 0; this.UV = {}; this.PAL = [CY, PK, GD, WH, VI, GR]; this.hurt = 0; this.PT = 64; this.sx = new Float32Array(this.PT); this.sy = new Float32Array(this.PT); this.sw = new Float32Array(this.PT); this.sc = new Uint32Array(this.PT); this.sn = 0;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this._gl(); });
  }
  async load(bg) {
    const A = ASSET + 'art/'; const [pa, pb, pg, ph, da, db, dg, he, hg, b, h0, h1] = await Promise.all(['puckA', 'puckB', 'puckG', 'puckH', 'padA', 'padB', 'padG', 'heart', 'hgold', 'bg' + bg, 'hA', 'hB'].map(n => img(A + n + '.webp')));
    try { await document.fonts.load('800 60px "Baloo 2"', 'MükemmelİıKaçtışBr'); } catch {} this.bgImg = b; this._atlas({ pa, pb, pg, ph, da, db, dg, he, hg, h0, h1 }); this._gl();
  }
  _atlas(I) {
    const c = this.at = document.createElement('canvas'); c.width = AT; c.height = ATH; const x = c.getContext('2d'); let cx = 2, cy = 2, rh = 0;
    const put = (name, w, h, fn) => { if (cx + w + 2 > AT) { cx = 2; cy += rh + 4; rh = 0; } x.save(); x.translate(cx, cy); x.beginPath(); x.rect(0, 0, w, h); x.clip(); fn(x, w, h); x.restore(); this.UV[name] = Float32Array.of((cx + .5) / AT, (cy + .5) / ATH, (cx + w - .5) / AT, (cy + h - .5) / ATH, w, h); cx += w + 4; rh = Math.max(rh, h); };
    const im = (n, i, w, h) => put(n, w, h, q => q.drawImage(i, 0, 0, w, h));
    im('puck0', I.pa, 224, 168); im('puck1', I.pb, 224, 168); im('puck2', I.pg, 224, 168); im('puck3', I.ph, 224, 168);
    im('pad0', I.da, 240, 180); im('pad1', I.db, 240, 180); im('pad2', I.dg, 240, 180); im('hgold', I.hg, 96, 96);
    // kalp: çerçeve ve iki iç kalp ayrı parçalar
    im('hframe', I.he, 300, 300); put('hframeG', 300, 300, q => { q.drawImage(I.he, 0, 0, 300, 300); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,205,110,.86)'; q.fillRect(0, 0, 300, 300); }); im('h0', I.h0, 96, 96); im('h1', I.h1, 96, 96);
    const rad = (n, s, stops) => put(n, s, s, (q, w) => { const g = q.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [a, o] of stops) g.addColorStop(a, `rgba(255,255,255,${o})`); q.fillStyle = g; q.fillRect(0, 0, w, w); });
    rad('glow', 128, [[0, 1], [.12, .72], [.35, .26], [.65, .07], [1, 0]]); rad('ring', 200, [[0, 0], [.62, 0], [.78, .1], [.86, .95], [.89, 1], [.92, .5], [1, 0]]); rad('thin', 200, [[0, 0], [.86, 0], [.92, .9], [.95, .9], [1, 0]]);
    put('dot', 48, 48, (q, w) => { q.translate(w / 2, w / 2); const g = q.createRadialGradient(0, 0, 0, 0, 0, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3.4 : 23, a = i * Math.PI / 4; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.fill(); q.beginPath(); q.arc(0, 0, 9, 0, 7); q.fill(); });
    put('line', 64, 8, (q, w, h) => { const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.28, 'rgba(255,255,255,.12)'); g.addColorStop(.42, 'rgba(255,255,255,.45)'); g.addColorStop(.48, '#fff'); g.addColorStop(.52, '#fff'); g.addColorStop(.58, 'rgba(255,255,255,.45)'); g.addColorStop(.72, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); });
    put('body', 64, 8, (q, w, h) => { const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.1, 'rgba(255,255,255,.9)'); g.addColorStop(.2, 'rgba(255,255,255,.42)'); g.addColorStop(.5, 'rgba(255,255,255,.62)'); g.addColorStop(.8, 'rgba(255,255,255,.42)'); g.addColorStop(.9, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); });
    put('beam', 64, 128, (q, w, h) => { const d = q.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.abs((x + .5) / w - .5) * 2, v = (y + .5) / h; const a = Math.pow(1 - u, 1.35) * Math.pow(v, 1.7) * Math.min(1, (1 - v) * 14); const o = (y * w + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = 255; d.data[o + 3] = 255 * a; } const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(d, 0, 0); q.drawImage(c, 0, 0); });
    put('px', 8, 8, q => { q.fillStyle = '#fff'; q.fillRect(0, 0, 8, 8); });
    for (const n of ['line', 'body', 'px']) { const u = this.UV[n]; u[1] = u[3] = (u[1] + u[3]) / 2; if (n === 'px') u[0] = u[2] = (u[0] + u[2]) / 2; } // mipmap kenardan boşluk sızdırıp parça aralarında iz bırakmasın
    WORDS.forEach(([t, a, b], i) => put('w' + i, WIDE[i], 76, (q, w, h) => { q.font = `800 ${i === 4 ? 46 : 52}px "Baloo 2",sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.shadowColor = b; q.shadowBlur = 12; q.strokeStyle = 'rgba(14,10,40,.85)'; q.lineWidth = 9; q.strokeText(t, w / 2, h / 2 + 3); q.shadowBlur = 0; const g = q.createLinearGradient(0, 14, 0, 62); g.addColorStop(0, '#fff'); g.addColorStop(1, a); q.fillStyle = g; q.fillText(t, w / 2, h / 2 + 3); }));
  }
  _gl() {
    const gl = this.gl = this.cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('Bu telefonda WebGL açılamadı');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'u'); gl.bindAttribLocation(pr, 2, 'c'); gl.linkProgram(pr); gl.useProgram(pr); this.ur = gl.getUniformLocation(pr, 'r');
    const ix = new Uint16Array(MAXQ * 6); for (let i = 0, k = 0; i < MAXQ; i++) { const v = i * 4; ix[k++] = v; ix[k++] = v + 1; ix[k++] = v + 2; ix[k++] = v; ix[k++] = v + 2; ix[k++] = v + 3; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, this.f.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 8); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const tex = (src, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
    this.tA = tex(this.at, true); this.tB = tex(this.bgImg); if (this.W) this.resize(this.W, this.H, this.dpr, this.top, this.bot);
  }
  async setBg(n) { if (this.bgN === n) return; this.bgN = n; try { const b = await img(ASSET + 'art/bg' + n + '.webp'); this.bgImg = b; const gl = this.gl; if (!gl || this.dead) return; gl.bindTexture(gl.TEXTURE_2D, this.tB); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); this.flash = .8; } catch {} }
  /** top: başlığın altı (px), bot: güvenli alt boşluk */
  resize(W, H, dpr, top, bot) {
    this.W = W; this.H = H; this.dpr = dpr; this.top = top; this.bot = bot; const cv = this.cv; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); this.gl.viewport(0, 0, cv.width, cv.height); this.gl.uniform2f(this.ur, 2 / W, 2 / H);
    this.yT = Math.max(H * .225, top); this.yH = H * .795 - bot * .6; this.yV = (this.yT - this.yH * S_FAR) / (1 - S_FAR);
    const own = [.022, .588, .275, .432], oth = [.712, .982, .652, .742], g = this.g = [0, 1].map(s => { const o = s === this.side ? own : oth, r = o.map(v => v * W); return this.side === 0 ? { h0: r[0], h1: r[1], t0: r[2], t1: r[3] } : { h0: W - r[1], h1: W - r[0], t0: W - r[3], t1: W - r[2] }; });
    this.hx = this.side === 0 ? W * .585 : W * .415; this.hy = this.yT + (this.yH - this.yT) * .47; this.hs = Math.min(92, W * .225); this.topX = (Math.max(g[0].t1, 0) + g[1].t0) / 2; this.waveH = H < 700 ? 30 : 38;
  }
  // --- izdüşüm ---
  sOf(u) { return 1 / (1 + Math.max(-.42, u) * K); }
  yOf(s) { return this.yV + (this.yH - this.yV) * s; }
  xOf(side, f, s) { const g = this.g[side], a = (s - S_FAR) / (1 - S_FAR), l = g.t0 + (g.h0 - g.t0) * a, r = g.t1 + (g.h1 - g.t1) * a; return l + (r - l) * f; }
  // --- yığın ---
  pk(c, al, add) { al = al < 0 ? 0 : al > 1 ? 1 : al; return (al * (1 - add) * 255) << 24 | (c[2] * al) << 16 | (c[1] * al) << 8 | (c[0] * al) >>> 0; }
  q4(uv, x0, y0, x1, y1, x2, y2, x3, y3, ca, cb) {
    if (this.n >= MAXQ) return; const f = this.f, u = this.u32; let o = this.n++ * 20; const a = uv[0], b = uv[1], c = uv[2], d = uv[3];
    f[o] = x0; f[o + 1] = y0; f[o + 2] = a; f[o + 3] = b; u[o + 4] = ca; f[o + 5] = x1; f[o + 6] = y1; f[o + 7] = c; f[o + 8] = b; u[o + 9] = ca; f[o + 10] = x2; f[o + 11] = y2; f[o + 12] = c; f[o + 13] = d; u[o + 14] = cb; f[o + 15] = x3; f[o + 16] = y3; f[o + 17] = a; f[o + 18] = d; u[o + 19] = cb;
  }
  /** dört köşesi ayrı renkli dörtgen (sol üst, sağ üst, sağ alt, sol alt) */
  q4c(uv, x0, y0, x1, y1, x2, y2, x3, y3, a, b, c, d) { if (this.n >= MAXQ) return; const o = this.n * 20; this.q4(uv, x0, y0, x1, y1, x2, y2, x3, y3, a, c); this.u32[o + 9] = b; this.u32[o + 19] = d; }
  /** kesintisiz ışık şeridi: pt() ile nokta ekle, line() ile çiz (komşu parçalar köşe paylaşır, dikiş izi kalmaz) */
  pt(x, y, w, c) { const i = this.sn; if (i >= this.PT) return; this.sx[i] = x; this.sy[i] = y; this.sw[i] = w; this.sc[i] = c; this.sn++; }
  line(uv = this.UV.line) {
    const n = this.sn, X = this.sx, Y = this.sy, W = this.sw, C = this.sc; this.sn = 0; let ax = 0, ay = 0, bx = 0, by = 0;
    for (let i = 0; i < n; i++) { const p = i ? i - 1 : 0, q = i < n - 1 ? i + 1 : n - 1, dx = X[q] - X[p], dy = Y[q] - Y[p], l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l * W[i], ny = dx / l * W[i], cx = X[i] - nx, cy = Y[i] - ny, ex = X[i] + nx, ey = Y[i] + ny; if (i) this.q4(uv, ax, ay, bx, by, ex, ey, cx, cy, C[i - 1], C[i]); ax = cx; ay = cy; bx = ex; by = ey; }
  }
  spr(uv, x, y, w, h, col) { const a = w / 2, b = h / 2; this.q4(uv, x - a, y - b, x + a, y - b, x + a, y + b, x - a, y + b, col, col); }
  /** iki nokta arası parlak çizgi */
  seg(x0, y0, w0, c0, x1, y1, w1, c1, uv = this.UV.line) { const dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l; this.q4(uv, x0 - nx * w0, y0 - ny * w0, x0 + nx * w0, y0 + ny * w0, x1 + nx * w1, y1 + ny * w1, x1 - nx * w1, y1 - ny * w1, c0, c1); }
  flush(tex) { const gl = this.gl; if (!this.n) return; gl.bindTexture(gl.TEXTURE_2D, tex); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sub(this.n)); gl.drawElements(gl.TRIANGLES, this.n * 6, gl.UNSIGNED_SHORT, 0); this.n = 0; }
  sub(n) { const b = Math.min(5, Math.ceil(Math.log2(Math.max(1, n / 112)))); return (this._subs ||= [112, 224, 448, 896, 1792, MAXQ].map(k => this.f.subarray(0, k * 20)))[Math.max(0, b)]; }
  // --- olaylar ---
  part(x, y, n, pal, sp = 150, size = 9, up = 60) { if (this.reduced) n = n >> 1; for (let k = 0; k < n; k++) { const i = this.pi = (this.pi + 1) % this.P, a = Math.random() * 6.283, v = sp * (.35 + Math.random() * .8); this.px[i] = x; this.py[i] = y; this.vx[i] = Math.cos(a) * v; this.vy[i] = Math.sin(a) * v * .62 - up; this.pm[i] = this.pl[i] = .4 + Math.random() * .5; this.ps[i] = size * (.5 + Math.random()); this.pc[i] = pal; } }
  ring(x, y, s, pal) { const i = this.ri = (this.ri + 1) % this.R; this.rx[i] = x; this.ry[i] = y; this.rs[i] = s; this.rt[i] = this.clock; this.rc[i] = pal; }
  word(w, x, y, sz) { this.wt.fill(-9); const i = this.wi = (this.wi + 1) % 10; this.ww[i] = w; this.wx[i] = x; this.wy[i] = y; this.wt[i] = this.clock; this.wsz[i] = sz; }
  hitFx(side, f, q, gold) {
    const x = this.xOf(side, f, 1), own = side === this.side, g = this.g[side], cw = (g.h1 - g.h0) / this.cols, pal = gold ? 2 : side; this.ring(x, this.yH, cw * 1.25, pal); if (q > 1) this.part(x, this.yH, own ? (gold ? 26 : q === 3 ? 15 : 9) : 6, pal, own ? 190 : 100, own ? 12 : 8); if (own) { this.kick = Math.min(1, this.kick + .35); this.beamA[Math.min(2, f * this.cols | 0)] = 1; }
  }
  /** S: {t, N:[A,B], st:[..], fin, cols, app, env, bass, fever, charge, en:[a,b], low:[a,b], beat, bar, sync, playing, dt} */
  draw(S) {
    if (this.lost || !this.gl) return; const { W, H, UV } = this, t = S.t, dt = S.dt; this.clock += dt; this.cols = S.cols; const C = this.clock, gl = this.gl, own = this.side; let fv = S.fever ? 1 : 0; this.gold += (fv - this.gold) * Math.min(1, dt * 5); fv = this.gold; this.flash *= Math.exp(-dt * 4); this.kick *= Math.exp(-dt * 9); this.heart *= Math.exp(-dt * 5); this.hurt *= Math.exp(-dt * 4.5);
    const ph = S.beatPos - Math.floor(S.beatPos), pulse = S.live ? Math.exp(-ph * 4.5) : 0, bass = S.bass, amp = S.amp;
    // zemin
    const ir = this.bgImg.width / this.bgImg.height, zr = 1.04 + (this.reduced ? 0 : bass * .012), bh = Math.max(H, W / ir) * zr, bw = bh * ir; const lum = .78 + .16 * pulse * (.4 + bass) + this.flash * .5; const v = Math.min(255, lum * 255) | 0; this._full ||= Float32Array.of(0, 0, 1, 1); this.spr(this._full, W / 2, H / 2, bw, bh, (255 << 24 | v << 16 | v << 8 | v) >>> 0); this.flush(this.tB);
    if (fv > .02) this.spr(UV.glow, W / 2, H * .5, W * 2.4, H * 1.7, this.pk(GD2, fv * (.16 + .08 * pulse), 1));
    // başlıktaki dalga
    this._wave(S);
    this._ribbon(S, pulse);
    // şeritler
    for (let s = 0; s < 2; s++) this._lane(s, S, pulse, fv);
    // yargı sözcükleri (notaların altında kalır, gelen notayı örtmez)
    for (let i = 0; i < 10; i++) { const a = (C - this.wt[i]) / .62; if (a >= 1 || a < 0) continue; const uv = UV['w' + this.ww[i]] , z = this.wsz[i] / 76 * (a < .16 ? .6 + a / .16 * .5 : 1.1 - Math.min(.1, (a - .16) * .5)), o = a > .6 ? 1 - (a - .6) / .4 : 1; this.spr(uv, this.wx[i], this.wy[i] - 20 * a, uv[4] * z, uv[5] * z, this.pk(WH, o, 0)); }
    for (let s = 0; s < 2; s++) this._notes(s, S);
    this._duoLinks(S);
    for (let s = 0; s < 2; s++) this._pads(s, S, pulse, fv);
    this._heart(S, pulse, fv);
    // halkalar
    for (let i = 0; i < this.R; i++) { const a = (C - this.rt[i]) / .5; if (a >= 1 || a < 0) continue; const e = 1 - (1 - a) * (1 - a), w = this.rs[i] * (.75 + e * 1.15), c = this.PAL[this.rc[i]], o = 1 - a, ad = this.rc[i] === 2 ? .35 : 1; this.spr(UV.ring, this.rx[i], this.ry[i], w, w * .52, this.pk(c, o * .95, ad)); this.spr(UV.thin, this.rx[i], this.ry[i], w * 1.35, w * .7, this.pk(c, o * .5, ad)); this.spr(UV.glow, this.rx[i], this.ry[i], w * 1.7, w * 1.2, this.pk(c, o * o * .7, 1)); }
    // parçacıklar
    for (let i = 0; i < this.P; i++) { if (this.pl[i] <= 0) continue; this.pl[i] -= dt; this.vy[i] += 210 * dt; this.px[i] += this.vx[i] * dt; this.py[i] += this.vy[i] * dt; const a = this.pl[i] / this.pm[i]; if (a > 0) { const z = this.ps[i] * (.5 + a); this.spr(UV.dot, this.px[i], this.py[i], z, z, this.pk(this.PAL[this.pc[i]], a, 1)); } }
    this._teach(S);
    if (this.flash > .03) this.spr(UV.px, W / 2, H / 2, W, H, this.pk(GD, this.flash * .12, 1));
    this.flush(this.tA);
  }
  _wave(S) { const n = 54, w = Math.min(258, this.W - 140), x0 = this.W / 2 - w / 2, y = S.waveY, e = S.envArr, UV = this.UV; for (let i = 0; i < n; i++) { const k = i / (n - 1), d = Math.abs(k - .5) * 2, j = Math.round(S.envPos + (i - n / 2) * 1.2), a = e && j >= 0 && j < e.length ? e[j] : 0, h = 3 + Math.pow(a, 1.35) * this.waveH * (.5 + .5 * Math.abs(Math.sin(i * 2.4 + 1))) * (1 - d * d * .82), r = k < .5 ? k * 2 : (k - .5) * 2, c0 = k < .5 ? CY : VI, c1 = k < .5 ? VI : PK, o = (.95 - d * .55); this._c ||= [0, 0, 0]; const c = this._c; c[0] = c0[0] + (c1[0] - c0[0]) * r; c[1] = c0[1] + (c1[1] - c0[1]) * r; c[2] = c0[2] + (c1[2] - c0[2]) * r; this.spr(UV.px, x0 + k * w, y, 2.5, h, this.pk(c, o, .3)); if (h > 9) this.spr(UV.glow, x0 + k * w, y, 13, h * 1.8, this.pk(c, o * .3, 1)); } }
  _ribbon(S, pulse) {
    const n = 34, x0 = this.topX, y0 = this.yT - 8, x1 = this.hx, y1 = this.hy - this.hs * .42, C = this.clock; const wv = this.side === 0 ? 1 : -1;
    const fg = S.fever ? .35 : 1, wk = Math.min(1, (y1 - y0) / 250), ak = .5 + .5 * wk; // kısa ekranda kıvrım sıkışır: şerit incelir
    for (let k = 0; k < 2; k++) { const c = S.fever ? GD : k ? PK : CY; for (let r = 0; r < 2; r++) { for (let i = 0; i <= n; i++) { const p = i / n, a = Math.sin(p * 3.1416) * this.W * .062 * ak * (.75 + S.amp * .5), x = x0 + (x1 - x0) * p + wv * Math.sin(p * 8.2 - C * 1.15 + k * (.7 + .8 * p)) * a, y = y0 + (y1 - y0) * p, w = (4 + 6 * Math.sin(p * 3.1416) + pulse * 2) * (r ? 1 : 1.7) * wk; this.pt(x, y, w, this.pk(c, (.25 + .75 * p) * Math.min(1, p * 5) * (r ? 1 : .3), r ? fg : 1)); } this.line(); } }
    if (!this.reduced && S.live) { this._rs = (this._rs || 0) + S.dt; if (this._rs > .16) { this._rs = 0; const p = Math.random(), i = this.pi = (this.pi + 1) % this.P; this.px[i] = x0 + (x1 - x0) * p + (Math.random() - .5) * this.W * .13; this.py[i] = y0 + (y1 - y0) * p; this.vx[i] = 0; this.vy[i] = -10; this.pm[i] = this.pl[i] = .9; this.ps[i] = 7 + Math.random() * 8; this.pc[i] = S.fever ? 2 : Math.random() < .5 ? 0 : 1; } }
  }
  _lane(s, S, pulse, fv) {
    const own = s === this.side, UV = this.UV, c = s ? PK : CY, d = s ? PK2 : CY2, n = 9, dim = S.low[s] ? .35 : 1, cols = S.cols, k0 = own ? 1 : .72; this._m ||= [0, 0, 0]; this._d ||= [0, 0, 0]; const m = this._m, fl = this._d, g = fv * .85, hu = own ? this.hurt : 0;
    for (let q = 0; q < 3; q++) { m[q] = c[q] + (GDL[q] - c[q]) * g; m[q] += (RED[q] - m[q]) * hu; fl[q] = d[q] * (1 - g * .12); fl[q] += (RED[q] - fl[q]) * hu; }
    let ps = S_FAR; const sB = (this.H - this.yV) / (this.yH - this.yV) + .02, lit = 1 + .35 * pulse * (.4 + S.bass) + (own ? this.kick * .7 : 0);
    for (let i = 1; i <= n; i++) { // cam zemin: koyu taban, kenarlardan içeri süzülen ışık
      const z = S_FAR + (sB - S_FAR) * Math.pow(i / n, 1.15), ya = this.yOf(ps), yb = this.yOf(z), a0 = this._fa(ps, sB) * dim * k0, a1 = this._fa(z, sB) * dim * k0, xl0 = this.xOf(s, 0, ps), xr0 = this.xOf(s, 1, ps), xl1 = this.xOf(s, 0, z), xr1 = this.xOf(s, 1, z), xm0 = (xl0 + xr0) / 2, xm1 = (xl1 + xr1) / 2;
      this.q4(UV.px, xl0, ya, xr0, ya, xr1, yb, xl1, yb, this.pk(NAVY, a0 * .5, 0), this.pk(NAVY, a1 * .5, 0));
      const e0 = this.pk(fl, a0 * .46 * lit, .8), e1 = this.pk(fl, a1 * .46 * lit, .8), c0 = this.pk(fl, a0 * .15 * lit, .8), c1 = this.pk(fl, a1 * .15 * lit, .8);
      this.q4c(UV.px, xl0, ya, xm0, ya, xm1, yb, xl1, yb, e0, c0, c1, e1); this.q4c(UV.px, xm0, ya, xr0, ya, xr1, yb, xm1, yb, c0, e0, e1, c1);
      ps = z;
    }
    ps = S_FAR;
    for (let i = 1; i <= n; i++) { // ışık çizgileri (zemin üstlerini örtmesin diye ayrı geçiş)
      const z = S_FAR + (sB - S_FAR) * Math.pow(i / n, 1.15), ya = this.yOf(ps), yb = this.yOf(z), a0 = this._fa(ps, sB) * dim * k0, a1 = this._fa(z, sB) * dim * k0;
      for (let e = 0; e <= cols; e++) { const edge = e === 0 || e === cols, w0 = (edge ? 22 : 3.6) * ps * k0, w1 = (edge ? 22 : 3.6) * z * k0, o = edge ? 1 : .26; this.seg(this.xOf(s, e / cols, ps), ya, w0, this.pk(m, a0 * o, 1), this.xOf(s, e / cols, z), yb, w1, this.pk(m, a1 * o, 1)); }
      const of = .055; for (let q = -1; q < 2; q += 2) { const f = q < 0 ? -of : 1 + of; this.seg(this.xOf(s, f, ps), ya, 4 * ps * k0, this.pk(m, a0 * .4, 1), this.xOf(s, f, z), yb, 4 * z * k0, this.pk(m, a1 * .4, 1)); }
      for (let e = 0; e < cols; e++) { const f = (e + .5) / cols, b = own ? this.beamA[e] : 0; this.seg(this.xOf(s, f, ps), ya, (5 + b * 6) * ps * k0, this.pk(m, a0 * (.3 + b * .5), 1), this.xOf(s, f, z), yb, (5 + b * 6) * z * k0, this.pk(m, a1 * (.3 + b * .5), 1)); }
      ps = z;
    }
    if (own) for (let e = 0; e < cols; e++) { const b = this.beamA[e]; if (b < .04) continue; const zt = .5; this.q4(UV.beam, this.xOf(s, (e - .1) / cols, zt), this.yOf(zt), this.xOf(s, (e + 1.1) / cols, zt), this.yOf(zt), this.xOf(s, (e + 1.15) / cols, 1.02), this.yOf(1.02), this.xOf(s, (e - .15) / cols, 1.02), this.yOf(1.02), this.pk(m, b * .85, 1), this.pk(m, b * .85, 1)); }
    if (own) for (let e = 0; e < 3; e++) this.beamA[e] *= Math.exp(-S.dt * 7);
    // ölçü çizgileri
    const spb = S.spb; for (let b = Math.ceil(S.beatPos), k = 0; k < 14; k++, b++) { const u = (b - S.beatPos) * spb / S.app; if (u > 1) break; if (u < 0) continue; const z = this.sOf(u), y = this.yOf(z), bar = ((b % 4) + 4) % 4 === 0, o = (bar ? .42 : .15) * this._fa(z, sB) * dim, h = (bar ? 5 : 3) * z; this.seg(this.xOf(s, 0, z), y, h, this.pk(m, o, 1), this.xOf(s, 1, z), y, h, this.pk(m, o, 1)); }
  }
  _fa(z, sB) { const a = Math.min(1, (z - S_FAR) / .16), b = z > 1.05 ? Math.max(0, 1 - (z - 1.05) / (sB - 1.05) * .9) : 1; return a * b; }
  _notes(s, S) {
    const N = S.N[s], st = S.st[s], own = s === this.side, UV = this.UV, cols = S.cols, app = S.app, t = S.t, g = this.g[s], cw = (g.h1 - g.h0) / cols, base = Math.min(cw * 1.13, own ? 112 : 60), c = s ? PK : CY; let hi = S.cur[s]; while (hi < N.n && N.t[hi] < t + app) hi++;
    for (let i = hi - 1; i >= Math.max(0, S.cur[s] - 6); i--) {
      const x = st[i], tt = N.t[i], d = N.d[i], gold = N.f[i] & DUO; let u = (tt - t) / app; if (x === HIT || x === SKIP) continue; if (u < -.34 && !d) continue; if (d && t > tt + d + .3) continue;
      const col = gold ? GD : c, late = !own && x === PENDING && u < 0; let o = Math.min(1, (1 - u) * 7);
      if (x === MISS || x === BROKEN) o *= .38; if (late) { o *= Math.max(0, 1 + u * app / .5); }
      if (d) { // uzun nota gövdesi
        const hold = x === HOLDING, ua = hold || (late) ? 0 : u, ub = Math.min(1, (tt + d - t) / app); if (ub <= ua) { if (hold) this._head(UV[gold ? 'puck2' : s ? 'puck1' : 'puck0'], this.xOf(s, (pathCol(N, i, t) + .5) / cols, 1), this.yH, base, 1, col, 1); continue; }
        const steps = N.path[i] ? 10 : 4, bright = hold ? 1 : .82; let pX = 0, pY = 0, pW = 0, pC = 0;
        for (let k = 0; k <= steps; k++) { const uu = ua + (ub - ua) * k / steps, z = this.sOf(uu), f = (pathCol(N, i, t + uu * app) + .5) / cols, X = this.xOf(s, f, z), Y = this.yOf(z), w = base * .29 * z, cc = this.pk(col, o * bright * this._fa(z, 9), hold ? .85 : .5); if (k) { this.q4(UV.body, X - w, Y, X + w, Y, pX + pW, pY, pX - pW, pY, cc, pC); if (hold) this.q4(UV.line, X - w * 1.6, Y, X + w * 1.6, Y, pX + pW * 1.6, pY, pX - pW * 1.6, pY, this.pk(col, o * .7, 1), this.pk(col, o * .7, 1)); } pX = X; pY = Y; pW = w; pC = cc; }
        const ze = this.sOf(ub), xe = this.xOf(s, (pathCol(N, i, t + ub * app) + .5) / cols, ze); this.spr(UV.thin, xe, this.yOf(ze), base * .7 * ze, base * .36 * ze, this.pk(col, o, 1)); if (N.path[i]) this._arrow(N, i, s, S, o, base);
        if (hold) { const X = this.xOf(s, (pathCol(N, i, t) + .5) / cols, 1); this._head(UV[gold ? 'puck2' : s ? 'puck1' : 'puck0'], X, this.yH, base, 1, col, 1); this.spr(UV.ring, X, this.yH, base * (1.25 + .15 * Math.sin(this.clock * 22)), base * .7, this.pk(col, .8, 1)); if (own && !this.reduced && Math.random() < .5) this.part(X, this.yH, 1, gold ? 2 : s, 110, 9); continue; }
      }
      const z = this.sOf(late ? 0 : u), X = this.xOf(s, (N.c[i] + .5) / cols, z), Y = this.yOf(z);
      if (x === PENDING && !d) { const zt = this.sOf(Math.min(1.1, u + .13)), xt = this.xOf(s, (N.c[i] + .5) / cols, zt), yt = this.yOf(zt), wz = base * .46 * z, wt = base * .3 * zt; this.q4(UV.beam, xt - wt, yt, xt + wt, yt, X + wz, Y + 1, X - wz, Y + 1, this.pk(col, o * .7, 1), this.pk(col, o * .7, 1)); }
      if (own && x === PENDING && u < .42 && u > -.02) { const q = Math.max(0, u) / .42, r = base * (1.08 + q * 1.25), px = this.xOf(s, (N.c[i] + .5) / cols, 1); this.spr(UV.thin, px, this.yH, r, r * .53, this.pk(gold ? GD : WH, (1 - q) * (cols === 2 ? .8 : .5), gold ? .3 : .8)); }
      this._head(x === MISS || x === BROKEN ? UV.puck3 : UV[gold ? 'puck2' : s ? 'puck1' : 'puck0'], X, Y, base, z, col, o);
      if (N.f[i] & PASS && x === PENDING) { const b = S.boost(s, i), k = base * z * (.4 + .03 * Math.sin(this.clock * 9)); this.spr(UV.hgold, X, Y - base * .2 * z, k, k, this.pk(WH, o * (b ? 1 : .55), 0)); if (b) this.spr(UV.glow, X, Y, base * 1.9 * z, base * 1.3 * z, this.pk(GD, o * .7, 1)); }
    }
  }
  _arrow(N, i, s, S, o, base) { const e = N.t[i] + N.d[i] * .5, u = (e - S.t) / S.app; if (u < 0 || u > 1) return; const p = N.path[i], z = this.sOf(u), x = this.xOf(s, (pathCol(N, i, e) + .5) / S.cols, z), y = this.yOf(z), dir = p[p.length - 1] > p[1] ? 1 : -1, w = base * .13 * z, c = this.pk(WH, o * .95, .2); for (let k = 0; k < 2; k++) { const q = x + dir * (k * 1.1 - .9) * w; this.seg(q, y - w, 3 * z, c, q + dir * w, y, 3 * z, c); this.seg(q + dir * w, y, 3 * z, c, q, y + w, 3 * z, c); } }
  _head(uv, x, y, base, z, col, o) { const w = base * z; this.spr(this.UV.glow, x, y, w * 1.75, w * 1.15, this.pk(col, o * .55, 1)); this.spr(uv, x, y - w * .05, w, w * .75, this.pk(WH, o, 0)); this.spr(this.UV.thin, x, y + w * .02, w * 1.12, w * .62, this.pk(col, o * .55, 1)); }
  _duoLinks(S) { // iki altın notayı bağlayan ışık
    const A = S.N[0], B = S.N[1], n = Math.min(A.duo.length, B.duo.length), t = S.t; if (S.duoCur >= n) return;
    for (let k = S.duoCur; k < n; k++) { const i = A.duo[k], j = B.duo[k], u = (A.t[i] - t) / S.app; if (u > 1) break; if (u < -.12) continue; const z = this.sOf(Math.max(0, u)), y = this.yOf(z), xa = this.xOf(0, (A.c[i] + .5) / S.cols, z), xb = this.xOf(1, (B.c[j] + .5) / S.cols, z), o = Math.min(1, (1 - u) * 5) * (S.st[0][i] === MISS || S.st[1][j] === MISS ? .15 : .55 + .45 * Math.max(0, 1 - u * 2)); const m = 22; for (let r = 0; r < 2; r++) { for (let q = 0; q <= m; q++) { const f = q / m, x = xa + (xb - xa) * f, yy = y - Math.sin(f * 3.1416) * 13 * z + Math.sin(f * 16 + this.clock * 14) * 2.5 * z * (r ? 1 : -.6); this.pt(x, yy, (r ? 9 : 20) * z, this.pk(GD, o * (r ? 1 : .3), r ? .3 : 1)); } this.line(); } }
  }
  _pads(s, S, pulse, fv) {
    const own = s === this.side, UV = this.UV, cols = S.cols, g = this.g[s], cw = (g.h1 - g.h0) / cols, c = s ? PK : CY, dim = S.low[s] ? .4 : 1;
    for (let e = 0; e < cols; e++) { const x = this.xOf(s, (e + .5) / cols, 1), idx = s * 3 + e, w = Math.min(cw * 1.02, own ? 118 : 60), p = this.press[idx]; if (!S.down[idx]) this.press[idx] *= Math.exp(-S.dt * 12); else this.press[idx] = 1; const y = this.yH + w * .05 + p * w * .035, k = 1 - p * .05; if (fv < .95) this.spr(UV['pad' + s], x, y, w * k, w * .75 * k, this.pk(WH, ((own ? .68 : .5) * dim + p * .3) * (1 - fv), 0)); if (fv > .05) this.spr(UV.pad2, x, y, w * k, w * .75 * k, this.pk(WH, fv * (own ? .85 : .6), 0)); this.spr(UV.glow, x, y - w * .04, w * (.95 + p * .7), w * (.62 + p * .5), this.pk(p > .2 ? WH : fv > .5 ? GD : c, (.42 + .3 * pulse + p * .22) * dim * (1 - fv * .45), 1)); const r = w * (1.12 + .05 * Math.sin(this.clock * 2 + e) + pulse * .05); this.spr(UV.thin, x, y - w * .05, r, r * .52, this.pk(fv > .5 ? GD : c, (.5 + .35 * pulse) * dim, fv > .5 ? .4 : 1)); }
  }
  _heart(S, pulse, fv) {
    const UV = this.UV, x = this.hx, y = this.hy, b = this.hs * (1 + pulse * .035 + this.heart * .16), C = this.clock; this.spr(UV.glow, x, y, b * 2.6, b * 2.3, this.pk(fv > .3 ? GD : VI, .28 + .2 * pulse + this.heart * .4, 1)); this.spr(UV.glow, x, y, b * 1.25, b * 1.1, this.pk(INK, .75, 0));
    for (let s = -1; s < 2; s += 2) { const n = 56, c = fv > .5 ? GD : s < 0 ? CY : PK, L = this.W * .13; for (let i = 0; i <= n; i++) { const f = i / n, e = Math.sin(Math.min(1, f * 1.25) * 3.1416), X = x + s * (b * .46 + L * f), Y = y + 2 + Math.sin(f * 31 - C * 9) * e * (3 + S.amp * 17 + this.heart * 12); this.pt(X, Y, 3.2, this.pk(c, 1 - f * .85, fv > .5 ? .4 : 1)); } this.line(); }
    const ea = S.en[0] / 100, eb = S.en[1] / 100, za = b * .31 * (.72 + .28 * ea) * (1 + pulse * .06), zb = b * .31 * (.72 + .28 * eb) * (1 + pulse * .06), dx = b * (.165 - .05 * fv); this.spr(UV.h0, x - dx, y - b * .06, za, za, this.pk(S.low[0] ? GR : WH, S.low[0] ? .55 : 1, 0)); this.spr(UV.h1, x + dx, y - b * .06, zb, zb, this.pk(S.low[1] ? GR : WH, S.low[1] ? .55 : 1, 0));
    if (S.charge > 0 || fv > .05) { const n = S.chargeMax; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * .36, on = fv > .3 || i < S.charge, X = x + Math.cos(a) * b * .66, Y = y + Math.sin(a) * b * .62 + b * .02; this.spr(UV.glow, X, Y, on ? 17 : 9, on ? 17 : 9, this.pk(on ? GD : VI, on ? 1 : .5, 1)); } }
    const hf = fv > .3 ? UV.hframeG : UV.hframe; this.spr(hf, x, y, b, b, this.pk(WH, 1, 0)); this.spr(hf, x, y, b * 1.02, b * 1.02, this.pk(WH, .25 + pulse * .35 + this.heart * .6, 1));
  }
  /** İlk notalarda pedin üstünde ne yapılacağını söyleyen kısa sözcük */
  _teach(S) {
    const i = S.teach; if (i < 0) return; const own = this.side, N = S.N[own], x = S.st[own][i], u = (N.t[i] - S.t) / S.app; if (x !== PENDING && x !== HOLDING || u > .62) return; const uv = this.UV['w' + S.teachW], o = Math.min(1, (.62 - u) * 6), f = x === HOLDING ? pathCol(N, i, S.t) : N.c[i], z = .46 * (1 + .05 * Math.sin(this.clock * 8)), hw = uv[4] * z / 2, X = Math.max(hw + 4, Math.min(this.W - hw - 4, this.xOf(own, (f + .5) / S.cols, 1)));
    this.spr(uv, X, this.yH - 122, uv[4] * z, uv[5] * z, this.pk(WH, o, 0)); const y = this.yH - 100 + Math.sin(this.clock * 8) * 3, c = this.pk(WH, o * .9, 0); this.seg(X - 8, y, 4, c, X, y + 7, 4, c); this.seg(X, y + 7, 4, c, X + 8, y, 4, c);
  }
  destroy() { this.dead = true; const g = this.gl; this.gl = null; try { g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {} }
}
