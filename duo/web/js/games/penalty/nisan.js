// Canlı nişan: topun gideceği kavisli yol, sapma payını gösteren hedef halkası, topun çevresindeki güç halkası ve parmak izi.
// Hepsi GPU'da: parmak oynadıkça yalnız birkaç uniform değişir, sayfa düzeni (DOM) hiç dokunulmaz → çizgi parmağın hemen altında kalır.
import { THREE } from '../../shared/gfx3d.js';
import { damp, clamp } from '../../core/util.js';
import { BR } from './kural.js';
const C = c => new THREE.Color(c), YES = C('#6dffb4'), ALT = C('#ffc95e'), KIR = C('#ff5c40');
/** Güç rengi: yeşil → altın → kırmızı, aralar yumuşak */
export const gucRengi = (p, o) => p < .5 ? o.copy(YES) : p < .72 ? o.lerpColors(YES, ALT, (p - .5) / .22) : p < .86 ? o.lerpColors(ALT, KIR, (p - .72) / .14) : o.copy(KIR);

export function kurNisan(stage) {
  const { scene, uniforms } = stage, r = C('#fff'), mat = (u, vertexShader, fragmentShader, o) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader, fragmentShader, ...o }), ekle = (g, m, sira) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = sira; o.visible = false; scene.add(o); return o; };
  const serit = n => { const g = new THREE.BufferGeometry(), a = [], ix = []; for (let i = 0; i < n; i++) { a.push(i / (n - 1), -1, 0, i / (n - 1), 1, 0); if (i < n - 1) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(ix); return g; };
  // ── yol: kural.js → ucus() ile aynı eğri, köşe gölgelendiricisinde ──
  const YU = { A: { value: new THREE.Vector2() }, S: { value: new THREE.Vector4() }, c: { value: r }, k: { value: 0 }, t: uniforms.time }, yol = ekle(serit(44), mat(YU, `uniform vec2 A; uniform vec4 S; varying vec2 v; vec3 P(float u){ float w=u+.16*u*(1.-u),q=4.*u*(1.-u); return vec3(mix(A.x,S.x,w)+S.w*q,${BR}+(S.y-${BR})*w+S.z*q,A.y*(1.-w)); }
    void main(){ float u=position.x; v=vec2(u,position.y); vec4 a=viewMatrix*vec4(P(u),1.),b=viewMatrix*vec4(P(u+.02),1.); vec3 s=normalize(cross(b.xyz-a.xyz,a.xyz)+vec3(1e-6)); a.xyz+=s*position.y*(.012+.0052*-a.z); gl_Position=projectionMatrix*a; }`,
    'varying vec2 v; uniform vec3 c; uniform float k,t; void main(){ float y=1.-abs(v.y), g=y*y*.35+smoothstep(.45,.85,y)*.9, d=.35+.65*smoothstep(.25,.5,abs(fract(v.x*11.-t*2.2)-.5)*2.); gl_FragColor=vec4(c*g*d*k*smoothstep(.02,.16,v.x)*smoothstep(1.02,.86,v.x)*1.5,1.); }'), 28);
  // ── hedef halkası: yarıçapı sapma payı ──
  const HU = { c: { value: C('#ffd27a') }, k: { value: 0 }, R: { value: .2 }, t: uniforms.time }, kare = new THREE.PlaneGeometry(2.4, 2.4), hal = ekle(kare, mat(HU, 'varying vec2 u; void main(){ u=(uv-.5)*2.4; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    'varying vec2 u; uniform vec3 c; uniform float k,R,t; void main(){ float r=length(u),p=fwidth(r)+.002; float h=smoothstep(.016+p,.016,abs(r-R)), n=smoothstep(.034+p,.034,r), a=atan(u.y,u.x)+t*.7, q=abs(fract(a*.6366)-.5); float i=smoothstep(.055+p,.05,abs(r-R-.07))*smoothstep(.05,.03,abs(.5-q)*R*2.); float d=smoothstep(R,0.,r)*.16+exp(-abs(r-R)*14.)*.22; gl_FragColor=vec4(c*(max(h,max(n,i))*2.1+d)*k,1.); }', { depthTest: false }), 30); hal.position.z = .05;
  // ── top halkası: "buradan kaydır" + güç göstergesi ──
  const TU = { c: { value: r }, k: { value: 0 }, p: { value: 0 }, t: uniforms.time }, tph = ekle(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), mat(TU, 'varying vec2 u; void main(){ u=(uv-.5)*1.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    'varying vec2 u; uniform vec3 c; uniform float k,p,t; void main(){ float r=length(u),e=fwidth(r)+.002, a=atan(u.x,u.y)/6.2832+.5; float d=fract(t*.8), dal=smoothstep(.03,.0,abs(r-.24-d*.34))*(1.-d)*(1.-step(.001,p)); float h=smoothstep(.013+e,.013,abs(r-.25)); float g=smoothstep(.028+e,.028,abs(r-.33))*step(a,p)*step(.001,p), b=smoothstep(.028+e,.028,abs(r-.33))*step(.001,p)*.16; vec3 z=vec3(.85,.95,1.)*(h*.8+dal*.9+b)+c*g*2.4; gl_FragColor=vec4(z*k,1.); }'), 3); tph.position.y = .02;
  // ── parmak izi: ekran uzayında şerit ──
  const N = 40, iz = serit(N), ip = iz.attributes.position; ip.setUsage(THREE.DynamicDrawUsage); iz.setAttribute('a', new THREE.Float32BufferAttribute(Array.from({ length: N * 2 }, (_, i) => [(i >> 1) / (N - 1), i % 2 ? 1 : -1]).flat(), 2)); const IU = { c: { value: r }, k: { value: 0 } }, izm = ekle(iz, mat(IU, 'attribute vec2 a; varying vec2 v; void main(){ v=a; gl_Position=vec4(position.xy,0.,1.); }', 'varying vec2 v; uniform vec3 c; uniform float k; void main(){ float y=1.-abs(v.y); gl_FragColor=vec4((c*y*y*.8+vec3(1.)*smoothstep(.62,.95,y)*.8)*v.x*v.x*k,1.); }', { depthTest: false }), 40);
  let hk = 0, yk = 0, tk = 0, ik = 0, hR = .2;
  return {
    /** Sapma payıyla birlikte hedef: p {x,y} | null, renk, R yarıçap (m) */
    hedef(p, renk, R = .2) { hk = p ? 1 : 0; if (!p) return; hal.position.x = p.x; hal.position.y = Math.max(.12, p.y); hR = clamp(R, .13, .62); if (renk) HU.c.value.set(renk); },
    /** Canlı önizleme: gerçek şutla aynı fizik, sapmasız */
    canli(A, s, p, R) { yk = 1; hk = 1; YU.A.value.set(A.bx, A.bz); YU.S.value.set(s.x, s.y, s.h, s.c); gucRengi(p, r); HU.c.value.copy(r); hal.position.x = s.x; hal.position.y = Math.max(.12, s.y); hR = clamp(R, .13, .62); TU.p.value = clamp(.04 + p * .96); },
    yolKapat() { yk = 0; TU.p.value = 0; }, get renk() { return r; },
    /** Topun çevresinde hazır halkası */ topH(v, A) { tk = v ? 1 : 0; if (v) { tph.position.x = A.bx; tph.position.z = A.bz; } },
    /** Parmak yolu [[x,y,t]…] (css px); null: söndür */
    parmak(L, p = 0) {
      if (!L || L.length < 2) { ik = 0; return; } ik = 1; const W = stage.width, Hh = stage.height, a = ip.array, m = Math.min(N, L.length), gen = 4 + p * 9; let x = 0, y = 0, nx = 0, ny = 1;
      for (let i = 0; i < N; i++) { const j = L.length - 1 - (N - 1 - i) * (L.length > N ? 1 : (m - 1) / (N - 1)), k = Math.max(0, Math.floor(j)), f = j - k, u = L[k], w = L[Math.min(L.length - 1, k + 1)]; const X = u[0] + (w[0] - u[0]) * f, Y = u[1] + (w[1] - u[1]) * f; if (i) { const dx = X - x, dy = Y - y, l = Math.hypot(dx, dy); if (l > .2) { nx = nx * .5 - dy / l * .5; ny = ny * .5 + dx / l * .5; const q = Math.hypot(nx, ny) || 1; nx /= q; ny /= q; } } x = X; y = Y; const g = gen * (.25 + .75 * i / (N - 1)), o = i * 6; a[o] = (X + nx * g) / W * 2 - 1; a[o + 1] = 1 - (Y + ny * g) / Hh * 2; a[o + 3] = (X - nx * g) / W * 2 - 1; a[o + 4] = 1 - (Y - ny * g) / Hh * 2; }
      ip.needsUpdate = true; },
    update(dt) { YU.k.value = damp(YU.k.value, yk, yk ? 40 : 9, dt); yol.visible = YU.k.value > .01; HU.k.value = damp(HU.k.value, hk, hk ? 34 : 12, dt); HU.R.value = damp(HU.R.value, hR, 26, dt); hal.visible = HU.k.value > .01; TU.k.value = damp(TU.k.value, tk, 10, dt); tph.visible = TU.k.value > .01; IU.k.value = damp(IU.k.value, ik, ik ? 60 : 10, dt); izm.visible = IU.k.value > .01; },
  };
}
