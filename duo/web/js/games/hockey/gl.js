// Çizim: tek WebGL bağlamı, iki çizim çağrısı. 1) masa: Blender'da pişmiş taban + üç ışık haritası (benim neonum, onunki, çizgiler) canlı renklenir, darbe dalgaları kırılır.
// 2) tek atlas, tek yığın: buz üstündeki izler gerçek perspektifle, raket/disk/parçacık ekrana dönük. Kamera Blender'dakiyle birebir aynı.
import { HW, HL } from './engine.js';
const PHI = 70 * Math.PI / 180, SN = Math.sin(PHI), CS = Math.cos(PHI), DIST = 263, F0 = 795; // F0: 390 px genişlikte odak (css px)
const VS = `attribute vec4 p;attribute vec2 u;attribute vec4 c;varying vec2 v;varying vec4 k;void main(){v=u;k=c;gl_Position=p;}`;
const FS2 = `precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D t;void main(){vec4 s=texture2D(t,v);float add=step(1.5,k.a);float a=k.a-add*2.;gl_FragColor=vec4(s.rgb*k.rgb*a,s.a*a*(1.-add));}`;
const BV = `attribute vec2 p;varying vec2 s;void main(){s=p;gl_Position=vec4(p,0.,1.);}`;
const BF = `precision highp float;varying vec2 s;uniform vec2 R,C;uniform float K,F,T;uniform sampler2D B,L;uniform vec3 cm,co,cd,edge;uniform vec4 I;uniform vec4 W[4];uniform vec4 G[3];
vec3 lin(vec3 c){return c*c;}
void main(){vec2 q=vec2((s.x*.5+.5)*R.x,(.5-s.y*.5)*R.y);vec2 d=(q-C)/F; // d.y aşağı
float den=${SN.toFixed(6)}-(-d.y)*${CS.toFixed(6)};float t=${(DIST * SN).toFixed(4)}/den;vec2 g=vec2(d.x*t,(${CS.toFixed(6)}+(-d.y)*${SN.toFixed(6)})*t-${(DIST * CS).toFixed(4)});
vec2 off=vec2(0.);float hl=0.;vec2 ab=abs(g);float ice=step(ab.x,50.)*step(ab.y,105.);
for(int i=0;i<4;i++){vec4 w=W[i];if(w.w>0.){vec2 e=g-w.xy;float r=length(e)+.001,x=(r-w.z);float a=exp(-x*x*.06)*w.w;off+=e/r*a*sin(x*.9)*ice;hl+=a*a*ice;}}
vec2 uv=vec2(.5,.5)+(q-C+off*vec2(3.,-3.))/(K*vec2(480.,1000.));uv.y=1.-uv.y;vec2 cu=clamp(uv,.002,.998);
vec3 b=lin(texture2D(B,cu).rgb);vec2 lu=vec2(cu.x/3.,cu.y);float m=texture2D(L,lu).r,o=texture2D(L,lu+vec2(1./3.,0.)).r,e=texture2D(L,lu+vec2(2./3.,0.)).r;
vec3 c=b*I.w+cm*(m*m*I.x)+co*(o*o*I.y)+cd*(e*e*I.z);
for(int i=0;i<3;i++){vec4 l=G[i];if(l.z>0.){vec2 z=(g-l.xy)*vec2(1.,.62);float r2=dot(z,z);vec3 lc=l.w<.5?cm:l.w<1.5?co:vec3(1.,.8,.45);c+=lc*l.z*(ice*.9+.1)/(1.+r2*.012);}}
c+=vec3(.5,.7,1.)*hl*.35;c=1.-exp(-c*2.6);c=sqrt(c);
float vg=smoothstep(1.35,.35,length(s*vec2(.72,.82)));c=mix(edge,c,.25+.75*vg);gl_FragColor=vec4(c,1.);}`;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), lin = c => c.map(v => v * v);

export function createView(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', desynchronized: true }); if (!gl) throw new Error('WebGL yok');
  const MAX = 1400, vb = new Float32Array(MAX * 4 * 10), ix = new Uint16Array(MAX * 6); for (let i = 0, j = 0; i < MAX; i++, j += 4) ix.set([j, j + 1, j + 2, j, j + 2, j + 3], i * 6);
  let n = 0, P1, P2, buf, ibuf, qbuf, texA, texB, texL, W = 1, H = 1, dpr = 1, K = 1, F = F0, cx = 0, cy = 0, imgs = {}, lost = false, atlasCanvas = null; const uv = {}, V = {};
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); const u = {}; const c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < c; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const tex = (img, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!mip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
  function build() { P1 = prog(BV, BF); P2 = prog(VS, FS2); buf = gl.createBuffer(); ibuf = gl.createBuffer(); qbuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, qbuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, vb.byteLength, gl.DYNAMIC_DRAW); texA = texB = texL = null; if (atlasCanvas) texA = tex(atlasCanvas, true); if (imgs.base) texB = tex(imgs.base); if (imgs.light) texL = tex(imgs.light); }
  const onLost = e => { e.preventDefault(); lost = true; }, onBack = () => { lost = false; build(); }; canvas.addEventListener('webglcontextlost', onLost); canvas.addEventListener('webglcontextrestored', onBack); build();
  const dilimler = [], dilim = n => { const k = Math.ceil(n / 64); return dilimler[k] ||= vb.subarray(0, Math.min(MAX, k * 64) * 40); };
  const quad = (x, y, w, r) => { vb[r] = (x * 2 / W - 1) * w; vb[r + 1] = (1 - y * 2 / H) * w; vb[r + 2] = 0; vb[r + 3] = w; };
  const put = (name, c, a, add, pts) => { if (n >= MAX || a <= .002) return; const q = uv[name]; if (!q) return; let r = n++ * 40; const A = Math.min(1, a) + (add ? 2 : 0); for (let i = 0; i < 4; i++, r += 10) { const p = pts[i]; quad(p[0], p[1], p[2], r); vb[r + 4] = i === 0 || i === 3 ? q[0] : q[2]; vb[r + 5] = i < 2 ? q[3] : q[1]; vb[r + 6] = c[0]; vb[r + 7] = c[1]; vb[r + 8] = c[2]; vb[r + 9] = A; } };
  const renkler = {}, S = [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]], WHITE = [1, 1, 1];
  return Object.assign(V, {
    gl, get w() { return W; }, get h() { return H; }, get k() { return K; }, get dpr() { return dpr; }, get cy() { return cy; },
    /** Yerleşim: üstte skor şeridi, altta parmak payı. d: çözünürlük çarpanı */
    resize(w, h, st, sb, d) { W = w; H = h; dpr = d; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); const top = st + 70, bot = sb + 26; K = Math.min(w / 390, (h - top - bot) / 690, 1.45); const left = Math.max(0, h - top - bot - 690 * K); F = F0 * K; cx = w / 2; cy = Math.max(top + left * .42 + 291 * K, h - 500 * K - 2); V._b = [K, F, cx, cy]; },
    /** Yakınlaştır: z kat, ekranın ortasına (X,Y) buz noktası */
    cam(z, X, Y) { const b = V._b; K = b[0] * z; F = b[1] * z; if (z === 1) { cx = b[2]; cy = b[3]; return; } const d = DIST + Y * CS, s = F / d, m = Math.min(1, (z - 1) / .35); cx = b[2] + (W / 2 - X * s - b[2]) * m; cy = b[3] + (H * .46 + Y * SN * s - b[3]) * m; },
    /** Düzlem → ekran: [x, y, ölçek (birim başına px)] */
    pt(x, y, z = 0, o = [0, 0, 0]) { const d = DIST + y * CS - z * SN, s = F / d; o[0] = cx + x * s; o[1] = cy - (y * SN + z * CS) * s; o[2] = s; return o; },
    /** Ekran → buz düzlemi */
    un(px, py) { const dx = (px - cx) / F, dy = (py - cy) / F, t = DIST * SN / (SN + dy * CS); return [dx * t, (CS - dy * SN) * t - DIST * CS]; },
    setAtlas(cv, map) { atlasCanvas = cv; const w = cv.width, h = cv.height; for (const k in map) { const [x, y, a, b] = map[k]; uv[k] = [(x + .5) / w, 1 - (y + .5) / h, (x + a - .5) / w, 1 - (y + b - .5) / h]; } if (!lost) { gl.deleteTexture(texA); texA = tex(cv, true); } },
    setTable(base, light) { imgs = { base, light }; if (lost) return; for (const t of [texB, texL]) if (t) gl.deleteTexture(t); texB = tex(base); texL = tex(light); },
    hex: h => renkler[h] ||= hex(h), begin() { n = 0; },
    /** Ekrana dönük resim: merkez px, yarı boy px */
    spr(name, x, y, r, c = WHITE, a = 1, add = false, rot = 0, ry = r) { const co = Math.cos(rot), si = Math.sin(rot); for (let i = 0; i < 4; i++) { const u = i === 0 || i === 3 ? -r : r, v = i < 2 ? ry : -ry, p = S[i]; p[0] = x + u * co - v * si; p[1] = y + u * si + v * co; p[2] = 1; } put(name, c, a, add, S); },
    /** Buz düzlemine yatık resim (perspektifli): merkez ve yarı boy birim */
    dec(name, x, y, rx, ry = rx, c = WHITE, a = 1, add = false, rot = 0, z = 0) { const co = Math.cos(rot), si = Math.sin(rot); for (let i = 0; i < 4; i++) { const u = i === 0 || i === 3 ? -rx : rx, v = i < 2 ? -ry : ry; const X = x + u * co - v * si, Y = y + u * si + v * co, d = DIST + Y * CS - z * SN, s = F / d; S[i][0] = cx + X * s; S[i][1] = cy - (Y * SN + z * CS) * s; S[i][2] = d / DIST; } put(name, c, a, add, S); },
    /** Düzlemde a→b ışık şeridi (uçları farklı genişlik) */
    beam(name, x0, y0, x1, y1, w0, w1, c, a, add = true, z = 0) { let dx = x1 - x0, dy = y1 - y0; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; for (let i = 0; i < 4; i++) { const son = i > 1, w = (son ? w1 : w0) * (i === 0 || i === 3 ? 1 : -1), X = (son ? x1 : x0) + dy * w, Y = (son ? y1 : y0) - dx * w, d = DIST + Y * CS - z * SN, s = F / d, p = S[i]; p[0] = cx + X * s; p[1] = cy - (Y * SN + z * CS) * s; p[2] = d / DIST; } put(name, c, a, add, S); },
    /** o: {cm,co,cd,edge, I:[ben,o,çizgi,taban], waves:[[x,y,r,a]…4], lights:[[x,y,güç,tür]…3], shake:[x,y]} */
    draw(o) {
      if (lost || !texB || !texL || !texA) return; gl.viewport(0, 0, canvas.width, canvas.height); const [sx, sy] = o.shake || [0, 0];
      gl.disable(gl.BLEND); gl.useProgram(P1.p); const u = P1.u; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texB); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texL); gl.uniform1i(u.B, 0); gl.uniform1i(u.L, 1); gl.uniform2f(u.R, W, H); gl.uniform2f(u.C, cx + sx, cy + sy); gl.uniform1f(u.K, K); gl.uniform1f(u.F, F);
      gl.uniform3fv(u.cm, o.cm); gl.uniform3fv(u.co, o.co); gl.uniform3fv(u.cd, o.cd); gl.uniform3fv(u.edge, o.edge); gl.uniform4fv(u.I, o.I); gl.uniform4fv(u.W, o.waves); gl.uniform4fv(u.G, o.lights);
      gl.bindBuffer(gl.ARRAY_BUFFER, qbuf); const a0 = gl.getAttribLocation(P1.p, 'p'); gl.enableVertexAttribArray(a0); gl.vertexAttribPointer(a0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(a0);
      if (!n) return; if (sx || sy) for (let i = 0, r = 0; i < n * 4; i++, r += 10) { vb[r] += sx * 2 / W * vb[r + 3]; vb[r + 1] -= sy * 2 / H * vb[r + 3]; }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P2.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA); gl.uniform1i(P2.u.t, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dilim(n)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); let at = 0; for (const [k, z] of [['p', 4], ['u', 2], ['c', 4]]) { const l = gl.getAttribLocation(P2.p, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 40, at); at += z * 4; } gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); for (const k of ['p', 'u', 'c']) gl.disableVertexAttribArray(gl.getAttribLocation(P2.p, k));
    },
    destroy() { canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onBack); for (const t of [texA, texB, texL]) t && gl.deleteTexture(t); for (const b of [buf, ibuf, qbuf]) gl.deleteBuffer(b); gl.deleteProgram(P1.p); gl.deleteProgram(P2.p); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    HW, HL, lin,
  });
}
