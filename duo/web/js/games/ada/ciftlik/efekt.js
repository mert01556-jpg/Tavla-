// Küçük parçacıklar tek çizim çağrısı: kalp, damla, yıldız, yaprak, toprak, nota, zzz. Şekiller gölgelendiricide çizilir; havuz sabittir, çöp yok.
import { THREE } from '../../../shared/gfx3d.js';
const N = 140; export const KALP = 0, DAMLA = 1, YILDIZ = 2, YAPRAK = 3, TOPRAK = 4, NOTA = 5, UYKU = 6, UNLEM = 7, YUN = 8;
export function createEfekt(ada) {
  const g = new THREE.InstancedBufferGeometry(), A = new Float32Array(N * 4), B = new Float32Array(N * 4), a = new THREE.InstancedBufferAttribute(A, 4), b = new THREE.InstancedBufferAttribute(B, 4), P = new Float32Array(N * 8); for (const q of [a, b]) q.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', a); g.setAttribute('b', b); g.instanceCount = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 a,b; varying vec2 v; varying vec4 c; void main(){ v=position.xy; c=b; float s=sin(b.y),k=cos(b.y); vec2 q=vec2(v.x*k-v.y*s,v.x*s+v.y*k)*a.w; vec4 p=viewMatrix*vec4(a.xyz,1.); p.xy+=q; p.z+=.12; gl_Position=projectionMatrix*p; }',
    fragmentShader: `varying vec2 v; varying vec4 c; float k(vec2 p,vec2 a,vec2 b,float r){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; }
    void main(){ int t=int(c.x+.5); vec2 p=v; float d; vec3 r; if(t==0){ vec2 h=v*1.12+vec2(0.,.35); h.x=abs(h.x); d=h.y+h.x>1.?length(h-vec2(.25,.75))-.3535:sqrt(min(dot(h-vec2(0.,1.),h-vec2(0.,1.)),dot(h-.5*max(h.x+h.y,0.),h-.5*max(h.x+h.y,0.))))*sign(h.x-h.y); r=mix(vec3(1.,.30,.46),vec3(1.,.62,.70),v.y*.5+.5); }
    else if(t==1){ p.y+=.2; float w=mix(.55,.05,smoothstep(-.3,1.,p.y)); d=p.y<-.05?length(p-vec2(0.,-.2))-.55:abs(p.x)-w; r=mix(vec3(.35,.70,.95),vec3(.85,.97,1.),smoothstep(-.6,.6,p.y-p.x)); }
    else if(t==2){ p=abs(p); d=pow(p.x,.55)+pow(p.y,.55)-.86; r=vec3(1.6,1.25,.55); }
    else if(t==3){ p.x=abs(p.x); d=length(p+vec2(.62,0.))-1.; r=mix(vec3(.36,.60,.24),vec3(.66,.84,.36),v.y*.5+.5); }
    else if(t==4){ d=length(p)-.8+.15*sin(p.x*7.)*cos(p.y*6.); r=vec3(.42,.27,.17)*(1.1+.4*v.y); }
    else if(t==5){ d=min(length((p-vec2(-.25,-.55))*vec2(1.,1.25))-.32,min(k(p,vec2(.05,-.5),vec2(.05,.75),.075),k(p,vec2(.05,.75),vec2(.55,.35),.10))); r=vec3(1.,.86,.55); }
    else if(t==6){ d=min(k(p,vec2(-.45,.5),vec2(.45,.5),.10),min(k(p,vec2(.45,.5),vec2(-.45,-.5),.10),k(p,vec2(-.45,-.5),vec2(.45,-.5),.10))); r=vec3(.86,.90,1.); }
    else if(t==8){ d=min(length(p)-.55,min(length(p-vec2(.45,.2))-.42,length(p+vec2(.45,.1))-.42)); r=vec3(1.05,.99,.90)*(.86+.14*v.y); }
    else { d=min(k(p,vec2(0.,.7),vec2(0.,-.1),.16),length(p-vec2(0.,-.6))-.17); r=vec3(1.,.82,.36); }
    float e=1.-smoothstep(-.04,.06,d); if(e<.01) discard; gl_FragColor=vec4(r*c.w,e*c.z); }` })); m.frustumCulled = false; m.renderOrder = 9; m.visible = false; ada.stage.scene.add(m);
  let n = 0; const R = Math.random; // P: vx vy vz yerçekimi yaş ömür boy dönme
  const E = {
    /** tür, yer, hız, ömür, boy, yerçekimi */ at(t, x, y, z, vx, vy, vz, omur = 1, boy = .08, yc = 0, don = 0) { if (n >= N) return; const i = n++, q = i * 4, p = i * 8; A[q] = x; A[q + 1] = y; A[q + 2] = z; A[q + 3] = 0; B[q] = t; B[q + 1] = t === KALP || t === NOTA || t === UYKU || t === UNLEM ? (R() - .5) * .5 : R() * 6; B[q + 2] = 1; B[q + 3] = 1; P[p] = vx; P[p + 1] = vy; P[p + 2] = vz; P[p + 3] = yc; P[p + 4] = 0; P[p + 5] = omur; P[p + 6] = boy; P[p + 7] = don; },
    sac(t, x, y, z, k = 6, yay = .5, yuk = .9, boy = .07, omur = .9, yc) { for (let i = 0; i < k; i++) { const a = R() * 6.28, r = yay * (.4 + R() * .6); E.at(t, x + Math.cos(a) * r * .15, y + R() * .06, z + Math.sin(a) * r * .15, Math.cos(a) * r, yuk * (.6 + R() * .6), Math.sin(a) * r, omur * (.7 + R() * .5), boy * (.7 + R() * .6), yc ?? (t === KALP || t === NOTA || t === UYKU ? -.15 : t === YILDIZ ? 1 : 4.5), (R() - .5) * (t === YAPRAK || t === TOPRAK ? 8 : .8)); } },
    kalp: (x, y, z, k = 3) => E.sac(KALP, x, y, z, k, .28, .55, .085, 1.3), su: (x, y, z, k = 5) => E.sac(DAMLA, x, y, z, k, .8, .8, .045, .55, 5), parla: (x, y, z, k = 7) => E.sac(YILDIZ, x, y, z, k, .8, 1.1, .075, .8, 1.2), toprak: (x, y, z, k = 5) => E.sac(TOPRAK, x, y, z, k, .7, 1.1, .035, .5, 6), yaprak: (x, y, z, k = 5) => E.sac(YAPRAK, x, y, z, k, .9, 1.4, .055, .8, 3),
    kare(dt) { if (!n) { if (m.visible) m.visible = false; return; } for (let i = 0; i < n; i++) { const p = i * 8, q = i * 4; P[p + 4] += dt; if (P[p + 4] >= P[p + 5]) { n--; if (i < n) { for (let j = 0; j < 8; j++) P[p + j] = P[n * 8 + j]; for (let j = 0; j < 4; j++) { A[q + j] = A[n * 4 + j]; B[q + j] = B[n * 4 + j]; } i--; } continue; } const u = P[p + 4] / P[p + 5]; P[p + 1] -= P[p + 3] * dt; A[q] += P[p] * dt; A[q + 1] += P[p + 1] * dt; A[q + 2] += P[p + 2] * dt; P[p] *= 1 - dt * 1.2; P[p + 2] *= 1 - dt * 1.2; B[q + 1] += P[p + 7] * dt; const z = u < .15 ? u / .15 : 1; A[q + 3] = P[p + 6] * z * (2 - z) * (1 - .3 * u); B[q + 2] = u > .65 ? (1 - u) / .35 : 1; } g.instanceCount = n; m.visible = n > 0; a.needsUpdate = b.needsUpdate = true; },
    /** Yüklemede derlensin diye bir an görünür */ isit() { E.at(KALP, 0, -50, 0, 0, 0, 0, .1); g.instanceCount = 1; m.visible = true; },
    kapat() { g.dispose(); m.material.dispose(); },
  };
  return E;
}
