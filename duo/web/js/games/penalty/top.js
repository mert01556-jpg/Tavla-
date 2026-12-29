// Top: siyah-beyaz klasik desen (gölgelendiricide), yuvarlanma, kuyruk izi, füze alevi.
import { THREE, createTrail, blobShadow, glowSprite } from '../../shared/gfx3d.js';
import { clamp, damp } from '../../core/util.js';
import { BR } from './kural.js';
const C = c => new THREE.Color(c), F = (1 + Math.sqrt(5)) / 2;
export function kurTop(stage) {
  const c = []; const ek = (x, y, z, t) => { const l = Math.hypot(x, y, z); c.push(`vec4(${(x / l).toFixed(5)},${(y / l).toFixed(5)},${(z / l).toFixed(5)},${t})`); }; for (const a of [-1, 1]) for (const b of [-1, 1]) { ek(0, a, b * F, 1); ek(a, b * F, 0, 1); ek(b * F, 0, a, 1); ek(0, a / F, b * F, 0); ek(a / F, b * F, 0, 0); ek(b * F, 0, a / F, 0); for (const d of [-1, 1]) ek(a, b, d, 0); }
  const U = { uP: { value: C('#17204f') }, uE: { value: C('#000') }, uY: { value: 0 } }, m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .32, metalness: 0 }); for (let i = 0; i < c.length; i++) c[i] = c[i].replace(/([(,])(-?\d+)(?=[,)])/g, '$1$2.');
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; uniform vec3 uP,uE; uniform float uY; const vec4 PK[32]=vec4[32](${c.join(',')});`)
      .replace('#include <color_fragment>', `vec3 dO=normalize(vO); float e1=-9.,e2=-9.,tp=0.; for(int i=0;i<32;i++){ float v=dot(dO,PK[i].xyz)/(PK[i].w>.5?1.0265:1.); if(v>e1){ e2=e1; e1=v; tp=PK[i].w; } else if(v>e2) e2=v; } float dk=e1-e2, px=fwidth(dk)*1.2+.001; float kat=smoothstep(.010-px,.012+px,dk); vec3 bz=mix(vec3(.93,.95,1.),uP,tp); diffuseColor.rgb=mix(vec3(.10,.12,.24),bz,kat); float cuk=smoothstep(.0,.05,dk);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.6,roughness,cuk);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=uE*(uY*(.25+1.6*tp*kat+pow(1.-abs(dot(normalize(vViewPosition),normal)),2.)));'); };
  const o = new THREE.Mesh(new THREE.SphereGeometry(BR, 40, 28), m); o.castShadow = true; stage.scene.add(o); const g = blobShadow({ size: .56, opacity: .75 }); stage.scene.add(g); const iz = createTrail(stage, { length: 26, width: .20, color: '#bfe6ff', colorEnd: '#4f7fe0', intensity: 1.0, minStep: .05 }); iz.opacity = 0; const hale = glowSprite({ color: '#ff9a3c', size: 1, opacity: 0 }); stage.scene.add(hale); hale.layers.enable(1);
  let byk = 1; o.layers.enable(1); const son = new THREE.Vector3(), d = new THREE.Vector3(), ax = new THREE.Vector3(), q = new THREE.Quaternion(); let izh = 0, yan = 0, yh = 0;
  return { o, iz, U,
    /** p'ye taşı; ışınlandıysa izi sıfırla. d.yuv: yuvarlan */ koy(p, isin) { const D = d.set(p.x, p.y, p.z).sub(son), L = D.length(); if (isin || L > 2.5) { son.set(p.x, p.y, p.z); o.position.copy(son); o.position.y += (byk - 1) * BR; iz.reset(o.position); return; } if (L > 1e-5) { ax.set(D.z, 0, -D.x); const l = ax.length(); if (l > 1e-6) { q.setFromAxisAngle(ax.divideScalar(l), Math.min(L / BR, 1.1)); o.quaternion.premultiply(q); } } son.set(p.x, p.y, p.z); o.position.set(p.x, p.y + (byk - 1) * BR, p.z); if (izh > 0) iz.push(o.position); },
    /** Kaleci uzaktaki topu seçebilsin diye topu büyüt (çizgide yeniden 1) */ buyut(k) { byk = k; o.scale.setScalar(k); },
    don(h, dt) { q.setFromAxisAngle(ax.set(0, 1, 0), h * dt); o.quaternion.premultiply(q); },
    izi(v, renk) { if (v && !izh) iz.reset(o.position); izh = v; if (renk) iz.color(renk); }, yanar(v, r = '#ff8a2c') { yh = v; U.uE.value.set(r); hale.material.color.set(r).multiplyScalar(1.6); if (!v) yan = 0; }, renk(r) { U.uP.value.set(r); },
    update(dt, t) { iz.opacity = damp(iz.opacity, izh, izh ? 20 : 5, dt); yan = damp(yan, yh, 10, dt); U.uY.value = yan * 1.7; hale.material.opacity = yan * .75; hale.position.copy(o.position); hale.scale.setScalar(.95 + Math.sin(t * 40) * .08); const h = o.position.y - BR; g.position.set(o.position.x, .014, o.position.z); g.scale.setScalar(byk + h * .5); g.material.opacity = .75 * clamp(1 - h * .4); } };
}
