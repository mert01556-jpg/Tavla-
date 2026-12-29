// Yaşayan gece göğü: düşük çözünürlüklü kuzey ışığı (WebGL) + paralaks yıldızlar (2B). Tek RAF; destroy() her şeyi bırakır.
import { rng, lerp } from '../core/util.js';

const rgb = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const FS = `precision highp float;uniform vec2 R;uniform float T,S,K;uniform vec3 a,b,p,q;
float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float m(vec2 v){return n(v)*.55+n(v*2.1+7.)*.3+n(v*4.3+3.)*.15;}
void main(){vec2 u=gl_FragCoord.xy/R;float ar=R.x/R.y;
vec3 deep=vec3(.027,.043,.118);vec3 c=mix(q,p,smoothstep(.0,.62,u.y));c=mix(c,mix(deep,p,.45),smoothstep(.55,1.,u.y));
float dust=m(vec2(u.x*2.2+S*.12,u.y*3.4-S*.5)+T*.006);c+=mix(b,a,u.x)*pow(dust,3.)*.30*(1.-u.y*.35);
float base=.60;for(int i=0;i<3;i++){float f=float(i);float x=u.x*1.35+f*.63+S*.15*(f-1.);
float y0=base-f*.135+.075*sin(x*3.1+T*(.10+.03*f)+f*2.)+.16*(m(vec2(x*1.7+T*.035,f*9.+S*.25))-.5);
float d=u.y-y0;float ray=.42+.58*m(vec2(x*11.+T*.12,f*5.+T*.05));
float cur=smoothstep(-.03-.02*f,.012,d)*exp(-max(d,0.)*(7.-1.4*f))*ray;
vec3 k=mix(a,b,clamp(.5+.62*sin(x*2.2+f*2.1+T*.07),0.,1.));c+=k*cur*(.50-.10*f)*K;c+=k*exp(-d*d*190.)*.09*K;}
c+=mix(a,b,u.x)*exp(-u.y*5.5)*.13;float v=length((u-vec2(.5,.5))*vec2(.9,.75));c*=1.-.55*v*v;
c+=(h(gl_FragCoord.xy+fract(T)*7.)-.5)/255.*1.6;gl_FragColor=vec4(c,1.);}`;

export class Sky {
  /** o: {c1,c2,sky:[üst,alt], power} */
  constructor(host, o = {}) {
    this.off = Object.assign(document.createElement('canvas'), { className: 'sky-a' }); this.cv = Object.assign(document.createElement('canvas'), { className: 'sky-s' }); host.prepend(this.off, this.cv);
    this.host = host; this.scroll = 0; this._s = 0; this.k = o.power ?? 1; this.still = matchMedia('(prefers-reduced-motion:reduce)').matches; this.meteors = []; this.nextM = 3;
    this.cur = this._pal(o); this.to = this.cur.map(c => c.slice()); this._gl(); this.g = this.cv.getContext('2d');
    const r = rng('sky'); this.st = Array.from({ length: 150 }, (_, i) => ({ x: r(), y: r(), z: r.pick([.12, .12, .22, .22, .38, .6]), s: r.range(.5, 1.25), p: r() * 6.28, w: r.range(.5, 2.2), t: r.int(0, 2), x4: i % 13 === 0 }));
    this.spr = ['#ffffff', '#bfe6ff', '#ffd9ec'].flatMap(c => [dot(c), cross(c)]);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host); this.size(); this.t0 = performance.now(); this.lt = 0;
    const step = t => { if (this.dead) return; this.id = requestAnimationFrame(step); this.frame(t); }; this.id = requestAnimationFrame(step);
  }
  _pal(o) { const night = c => { const m = .3 * c[0] + .59 * c[1] + .11 * c[2], k = Math.min(1, .19 / (m || 1)); return c.map(v => v * k); }; /* yazı her dünyada okunur kalsın: zemin geceden açık olmasın */ return [rgb(o.c1 || '#6fdcf5'), rgb(o.c2 || '#ff8fc4'), night(rgb(o.sky?.[0] || '#0b1230')), night(rgb(o.sky?.[1] || '#231540'))]; }
  tint(o) { this.to = this._pal(o); }
  _gl() {
    const gl = this.gl = this.off.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) { this.off.classList.add('css'); return; }
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('sky', gl.getProgramInfoLog(pr)); this.gl = null; this.off.classList.add('css'); return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'v'); const l = gl.getAttribLocation(pr, 'v'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['R', 'T', 'S', 'K', 'a', 'b', 'p', 'q'].map(k => [k, gl.getUniformLocation(pr, k)]));
  }
  size() { const W = this.W = this.host.clientWidth || 390, H = this.H = this.host.clientHeight || 844, d = this.d = Math.min(2, devicePixelRatio || 1); this.cv.width = W * d; this.cv.height = H * d; this.off.width = Math.round(W / 3); this.off.height = Math.round(H / 3); this.last = -1e9; }
  frame(t) {
    const dt = Math.min(.1, (t - this.lt) / 1000 || .016), idle = Math.abs(this.scroll - this._s) < .0005; if (idle && t - (this.last || 0) < (this.still ? 900 : 30)) return; this.lt = t;
    this._s = this.scroll; const T = this.still ? 20 : (t - this.t0) / 1000 + 20, e = 1 - Math.exp(-3.2 * Math.max(dt, .016)); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) this.cur[i][j] = lerp(this.cur[i][j], this.to[i][j], e); this.last = t;
    const gl = this.gl; if (gl && (this.n = (this.n || 0) + 1) % 2) { const u = this.u, c = this.cur; gl.viewport(0, 0, this.off.width, this.off.height); gl.uniform2f(u.R, this.off.width, this.off.height); gl.uniform1f(u.T, T); gl.uniform1f(u.S, this._s); gl.uniform1f(u.K, this.k); gl.uniform3fv(u.a, c[0]); gl.uniform3fv(u.b, c[1]); gl.uniform3fv(u.p, c[2]); gl.uniform3fv(u.q, c[3]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    this._stars(T, dt);
  }
  _stars(T, dt) {
    const g = this.g, { W, H, d } = this; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; const span = H + 40;
    for (const s of this.st) { let y = (s.y * span - this._s * s.z * H * .55) % span; if (y < 0) y += span; const tw = .55 + .45 * Math.sin(T * s.w + s.p), r = s.x4 ? 13 * s.s : 2.6 + s.s * 2.4 + s.z * 3; g.globalAlpha = tw * (.35 + s.z) * (1 - .45 * (y / H)); g.drawImage(this.spr[s.t * 2 + (s.x4 ? 1 : 0)], s.x * W - r, y - 20 - r, r * 2, r * 2); }
    if (!this.still) { if ((this.nextM -= dt) < 0) { this.nextM = 6 + Math.random() * 8; this.meteors.push({ x: W * (.25 + Math.random() * .7), y: H * Math.random() * .3, l: 0 }); }
      for (const m of this.meteors) { m.l += dt * 1.25; const k = m.l, x = m.x - k * 210, y = m.y + k * 120, a = Math.sin(Math.min(1, k) * Math.PI); const q = g.createLinearGradient(x, y, x + 90, y - 51); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(170,210,255,0)'); g.globalAlpha = Math.max(0, a); g.strokeStyle = q; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 90, y - 51); g.stroke(); } this.meteors = this.meteors.filter(m => m.l < 1); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.id); this.ro.disconnect(); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); this.off.remove(); this.cv.remove(); }
}
const mk = () => Object.assign(document.createElement('canvas'), { width: 48, height: 48 });
function dot(c) { const k = mk(), g = k.getContext('2d'), q = g.createRadialGradient(24, 24, 0, 24, 24, 24); q.addColorStop(0, '#fff'); q.addColorStop(.22, c); q.addColorStop(.42, c + '44'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(0, 0, 48, 48); return k; }
function cross(c) { const k = mk(), g = k.getContext('2d'); g.drawImage(dot(c), 14, 14, 20, 20); g.fillStyle = '#fff'; for (const r of [0, Math.PI / 2]) { g.save(); g.translate(24, 24); g.rotate(r); g.beginPath(); g.moveTo(-23, 0); g.quadraticCurveTo(0, 1.6, 23, 0); g.quadraticCurveTo(0, -1.6, -23, 0); g.fill(); g.restore(); } return k; }

/** Altın kıvılcım patlaması. burst(el, x, y, {n, colors, v}) — kendi kendini temizler. */
export function burst(el, x, y, { n = 36, dir, spread = 6.283, colors = ['#ffd27a', '#fff3d0', '#6fdcf5', '#ff8fc4'], v = 260, g: grav = 260, life = 1.2 } = {}) {
  let L = el._fx; if (!L) { const c = h2('canvas', 'fx-layer'); el.append(c); const d = Math.min(2, devicePixelRatio || 1); c.width = el.clientWidth * d; c.height = el.clientHeight * d; L = el._fx = { c, g: c.getContext('2d'), d, p: [] }; let lt = performance.now(); const step = t => { const dt = Math.min(.05, (t - lt) / 1000); lt = t; const { g } = L; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter'; for (const o of L.p) { o.t += dt; o.vy += o.g * dt; o.vx *= 1 - 1.6 * dt; o.vy *= 1 - 1.1 * dt; o.x += o.vx * dt; o.y += o.vy * dt; const k = 1 - o.t / o.l; if (k > 0) { g.globalAlpha = Math.min(1, k * 2); const r = o.r * (.5 + k * .5); g.drawImage(o.s, o.x - r, o.y - r, r * 2, r * 2); } } L.p = L.p.filter(o => o.t < o.l); if (L.p.length && c.isConnected) requestAnimationFrame(step); else { c.remove(); el._fx = null; } }; requestAnimationFrame(step); }
  const spr = colors.map(c => SPR[c] ||= [dot(c), cross(c)]); for (let i = 0; i < n; i++) { const a = dir == null ? Math.random() * 6.283 : dir + (Math.random() - .5) * spread, s = v * (.25 + Math.random() * .9), k = spr[i % spr.length]; L.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .25, t: 0, l: life * (.55 + Math.random() * .6), r: i % 5 ? 4 + Math.random() * 6 : 14, s: k[i % 5 ? 0 : 1], g: grav }); }
}
const SPR = {}, h2 = (t, c) => Object.assign(document.createElement(t), { className: c });
