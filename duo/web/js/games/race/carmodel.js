// Spor araba: Blender'da modellenen gövde tek çizimde boyanır (boya, cam, ışık, jant ayrımı köşe kimliğiyle). Garaj ve oyun ortak kullanır.
import * as THREE from 'three';
import { loadGLTF } from '../../shared/gfx3d.js';
const ID = { paint: 0, glass: 1, trim: 2, light: 3, head: 4, rim: 5, tyre: 6, amber: 7, accent: 8 }, URL_ = 'assets/games/race/car.glb'; // amber: egzoz ağzı, accent: aracın kendi neon çizgileri
function merge(node) { // farklı malzemeli parçaları tek geometriye topla; köşeler paylaşılır (ekran kartı her köşeyi bir kez işler)
  const P = [], N = [], A = [], I = []; node.updateWorldMatrix(true, true); const v = new THREE.Vector3(), n3 = new THREE.Matrix3(); node.traverse(m => { if (!m.isMesh) return; const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, x = g.index?.array, b = P.length / 3, id = ID[m.material.name.replace(/\W?\d+$/, '')] ?? 2; n3.getNormalMatrix(m.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); A.push(id, c ? c.getX(i) : 1); } for (let i = 0, k = x ? x.length : p.count; i < k; i++) I.push(b + (x ? x[i] : i)); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('ma', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I); return g;
}
/** {body, wheel, uzak, tekerUzak}: uzak olanlar sade kopyalardır (partner uzaklaşınca) */
let geos; export async function loadCar() { if (geos) return geos; const { scene } = await loadGLTF(URL_); const find = n => { let o; scene.traverse(q => { if (!o && q.name === n) o = q; }); return o; }, g = n => merge(find(n)); return geos = { body: g('car'), wheel: g('wheel'), uzak: g('car_uzak'), tekerUzak: g('wheel_uzak') }; }
const PAT = { stripe: 1, fade: 2, heart: 3, carbon: 4, neon: 5 };
const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
export function carMaterial(skin, glow, pano, ortak) { // ortak: aynı aracın öbür parçasının uniform'ları
  const m = new THREE.MeshPhysicalMaterial({ metalness: .6, roughness: .3, clearcoat: 1, clearcoatRoughness: .07, envMapIntensity: 1.25 }), c = x => ({ value: new THREE.Color(x) });
  const U = m.userData.U = ortak || { c1: c(skin.c), c2: c(skin.c2), pc: c(skin.p || '#fff'), rc: c(skin.rim), gl: c(glow), pm: { value: new THREE.Vector4(skin.m, skin.r, PAT[skin.pat] || 0, 0) }, br: { value: 0 }, bo: { value: 0 }, lz: { value: 9 }, lc: c('#ffd2a0'), rz: { value: 99 }, rcol: c('#38d8ff'), tt: { value: 0 }, gh: { value: 0 }, hz: { value: 0 }, pano: pano || { value: blank }, ck: { value: pano ? 1 : 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ma; varying vec2 vMa; varying vec3 vO,vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMa=ma; vO=position; vNo=normal;\n#ifdef USE_INSTANCING\n vO=(instanceMatrix*vec4(position,1.)).xyz; vNo=mat3(instanceMatrix)*normal;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vMa; varying vec3 vO,vNo; uniform vec3 c1,c2,pc,rc,gl,lc,rcol; uniform vec4 pm; uniform float br,bo,lz,rz,tt,gh,hz,ck; uniform sampler2D pano;
      float hrt(vec2 p){ p.y-=.25; p.x=abs(p.x); if(p.y+p.x>1.) return length(p-vec2(.25,.75))-.3536; return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float nd=smoothstep(1.1,3.6,length(vViewPosition)); if(nd<.995&&fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>nd*.95+.05*step(.5,nd)) discard; } // kameraya çok yaklaşan araç görüşü kapatmasın
      float id=floor(vMa.x+.5), ao=vMa.y*vMa.y; vec3 Vv=normalize(vViewPosition); float fz=1.-clamp(dot(normal,Vv),0.,1.); vec3 no=normalize(vNo); totalEmissiveRadiance=vec3(0.);
      if(id<.5){ vec3 c=mix(c1,c2,smoothstep(.42,1.,fz)); float pt=pm.z; float up=smoothstep(.45,.75,no.y); vec3 em=vec3(0.);
        if(pt>.5&&pt<1.5){ float x=abs(vO.x); c=mix(c,pc,smoothstep(.10,.115,x)*smoothstep(.36,.345,x)*max(up,step(1.9,abs(vO.z)))); }
        else if(pt<2.5&&pt>1.5) c=mix(c,pc,smoothstep(-.6,2.2,vO.z+vO.y*.5));
        else if(pt<3.5&&pt>2.5){ vec2 q=abs(no.x)>.6?vec2(vO.z,vO.y):vec2(vO.x,-vO.z); q.y+=.21*step(.5,fract(q.x/.84)); vec2 f=(fract(q/.42)-.5)*2.1; f.y+=.45; float r=hash12_(floor(q/.42)); c=mix(c,pc,smoothstep(.03,-.03,hrt(f*(1.1+r*.9)))*step(.35,r)); }
        else if(pt<4.5&&pt>3.5){ vec2 q=(abs(no.x)>.6?vec2(vO.z,vO.y):vec2(vO.x,vO.z))*26.; float w=mod(floor(q.x)+floor(q.y),2.); c*=.65+.8*w*(.5+.5*sin((w>.5?q.x:q.y)*6.283)); float x=abs(vO.x); c=mix(c,pc,smoothstep(.40,.408,x)*smoothstep(.432,.424,x)*up); }
        else if(pt>4.5){ vec2 q=abs(no.x)>.6?vec2(vO.z,vO.y):vec2(vO.z,vO.x); vec2 g=q/vec2(.46,.13); float r=hash12_(floor(g)); vec2 f=fract(g); float ln=smoothstep(.09,.03,abs(f.y-.5))*step(.28,r)+smoothstep(.03,.01,abs(f.x-r))*step(.55,r)*step(f.y,.5); em=pc*ln*(.55+.45*sin(q.x*5.-tt*4.+r*4.)); }
        diffuseColor.rgb=c*ao; roughnessFactor=pm.y; metalnessFactor=pm.x; totalEmissiveRadiance+=em*1.4+c*.035*ao+c2*pow(fz,3.)*.10; }
      else if(id<1.5){ diffuseColor.rgb=vec3(.010,.013,.026); roughnessFactor=.06; metalnessFactor=.35; totalEmissiveRadiance+=gl*.012; }
      else if(id<2.5){ diffuseColor.rgb=vec3(.016,.018,.026)*ao*mix(.25,1.,smoothstep(.36,.52,vO.y)); roughnessFactor=.42; metalnessFactor=.25; }
      else if(id<3.5){ float c3=smoothstep(.30,.42,abs(vO.x)); diffuseColor.rgb=vec3(.3,.01,.01); totalEmissiveRadiance+=vec3(1.,.07,.05)*(1.5+br*4.2+c3*.5); }
      else if(id<4.5){ diffuseColor.rgb=vec3(.8); totalEmissiveRadiance+=vec3(.85,.95,1.)*4.; }
      else if(id<5.5){ diffuseColor.rgb=rc*mix(ao,.62,hz); roughnessFactor=.24; metalnessFactor=.9; totalEmissiveRadiance+=gl*.05*hz; }
      else if(id>7.5){ diffuseColor.rgb=vec3(.02); roughnessFactor=.5; totalEmissiveRadiance+=mix(gl,vec3(1.),.10)*(1.7+bo*1.1); }
      else if(id>6.5){ diffuseColor.rgb=vec3(.10,.09,.09); roughnessFactor=.35; metalnessFactor=.9; totalEmissiveRadiance+=mix(vec3(1.,.36,.10),gl,.25)*(.12+bo*2.6); }
      else { diffuseColor.rgb=vec3(.013,.013,.016)*ao; roughnessFactor=.8; metalnessFactor=0.; }
      if(id<1.5&&ck>.5){ vec3 wr=inverseTransformDirection(reflect(-Vv,normal),viewMatrix); float az=atan(wr.x,-wr.z)/6.28318; float fr=.05+.95*pow(fz,3.6); vec3 cy=texture2D(pano,vec2(az,clamp(.31+wr.y*.55,.31,.97)),3.2).rgb*2.2+texture2D(pano,vec2(az,clamp(.33+wr.y*.28,.31,.97)),5.).rgb*1.6; cy*=smoothstep(-.12,.10,wr.y); totalEmissiveRadiance+=cy*(fr*1.5+(id<.5?.16:.10))*mix(vec3(1.),c1*1.6,id<.5?.35:0.)*ao; }
      if(id<1.5){ float u=smoothstep(.12,.95,no.y); float w1=vO.z-lz+vO.x*.12; totalEmissiveRadiance+=lc*(exp(-w1*w1*9.)*.55+exp(-w1*w1*1.6)*.10)*u*(id<.5?mix(vec3(1.),c1,.35):vec3(.75)); float w2=vO.z-rz; totalEmissiveRadiance+=rcol*exp(-w2*w2*3.2)*(.25+.75*fz)*.9; }
      if(id<2.5){ totalEmissiveRadiance+=vec3(1.,.06,.04)*smoothstep(1.55,2.25,vO.z)*smoothstep(-.2,.9,no.z+no.y*.5)*smoothstep(.36,.55,vO.y)*(.05+br*.42)*ao; totalEmissiveRadiance+=vec3(.42,.50,.95)*pow(fz,4.)*max(no.y*.6+.4,0.)*.35*ao; }
      totalEmissiveRadiance+=gl*smoothstep(.42,.0,vO.y)*pow(max(-no.y*.5+.5,0.),2.)*.55*ao*(id<2.5?1.:.3)*(1.+bo); totalEmissiveRadiance+=mix(gl,vec3(1.),.4)*gh*(.35+fz*1.3);`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=step(vMa.x,1.5)*(.4+.6*vMa.y);').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,16.);').replace('void main() {', 'float hash12_(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54); }\nvoid main() {'); };
  m.setSkin = k => { U.c1.value.set(k.c); U.c2.value.set(k.c2); U.pc.value.set(k.p || '#fff'); U.rc.value.set(k.rim); U.pm.value.set(k.m, k.r, PAT[k.pat] || 0, 0); }; return m;
}
const RT = .365, WP = [[.862, -1.37], [-.862, -1.37], [.862, 1.33], [-.862, 1.33]], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
/** {group, body, mat, U, update(dt, {v, steer, brake, roll, pit, zip, hub})}: group konumu ve yönü dışarıdan verilir.
 *  roll/pit/zip yalnız gövdeyi yaylandırır, tekerlekler yolda kalır; hub: teker başına süspansiyon (m) */
export function createCar(geo, skin, glow, pano) {
  const mat = carMaterial(skin, glow, pano), group = new THREE.Group(), body = new THREE.Mesh(geo.body, mat), wh = new THREE.InstancedMesh(geo.wheel, carMaterial(skin, glow, pano, mat.userData.U), 4); // teker örnekli çizilir: kendi malzemesi olmazsa her karede program aranır
  wh.frustumCulled = body.frustumCulled = false; body.rotation.order = 'YXZ'; group.add(body, wh); let rot = 0, st = 0, bk = 0; const U = mat.userData.U;
  return { group, body, wheels: wh, mat, U,
    /** uzakta sade gövde: yaklaşınca tam model */
    sade(on) { const b = on && geo.uzak ? geo.uzak : geo.body; if (body.geometry !== b) { body.geometry = b; wh.geometry = on && geo.tekerUzak ? geo.tekerUzak : geo.wheel; } },
    update(dt, { v = 0, steer = 0, brake = 0, roll = 0, pit = 0, zip = 0, hub } = {}) { rot = (rot + v * dt / RT) % 6.2832; st += (steer - st) * (1 - Math.exp(-12 * dt)); bk += (brake - bk) * (1 - Math.exp(-16 * dt)); U.br.value = bk; U.tt.value += dt; U.hz.value = Math.min(1, Math.abs(v) / 28); body.position.y = zip; body.rotation.set(pit, 0, roll); for (let i = 0; i < 4; i++) { const L = WP[i][0] < 0; E.set(L ? rot : -rot, (i < 2 ? -st : 0) + (L ? Math.PI : 0), 0, 'YXZ'); wh.setMatrixAt(i, M.compose(P.set(WP[i][0], RT + (hub ? hub[i] : 0), WP[i][1]), Q.setFromEuler(E), S)); } wh.instanceMatrix.needsUpdate = true; } };
}
/** Araç boyasının içinde yaşadığı gece ortamı */
export const carEnv = stage => stage.env({ top: '#0c1436', mid: '#2a2c66', bottom: '#04060f', intensity: 1.25, panels: [{ dir: [1, .34, .5], color: '#7ad8ff', size: .34, power: 16 }, { dir: [-1, .36, .4], color: '#ff6fb8', size: .34, power: 14 }, { dir: [0, 1, .1], color: '#cfdcff', size: .42, power: 8 }, { dir: [.55, .85, .5], color: '#ffd2a0', size: .16, power: 26 }, { dir: [-.5, .9, .3], color: '#ffd2a0', size: .16, power: 22 }, { dir: [.25, .20, 1], color: '#9fc0ff', size: .20, power: 14 }, { dir: [-.45, .14, 1], color: '#ffb0d8', size: .16, power: 12 }, { dir: [.1, .3, -1], color: '#ffc890', size: .3, power: 5 }] });
