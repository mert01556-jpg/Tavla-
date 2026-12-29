// Evcil dostlar: tek ağ + katı kemikler (parça numarasından). Gezinir, oturur, uyur, sevilince sevinirler.
import { THREE } from '../../shared/gfx3d.js';
import { rng, damp } from '../../core/util.js';
import { geoOf } from './pack.js';
import { diz, bagla } from './ayrinti.js';

const KIND = { kedi: 'cat', kedi2: 'cat', kopek: 'dog', kopek2: 'dog', tavsan: 'bun', kus: 'bird', kus2: 'bird', ordek: 'duck', kaplumbaga: 'turt' };
const SPEED = { cat: .75, dog: 1.35, bun: 1.0, bird: 1.7, duck: .42, turt: .16 }, SIZE = { cat: 1, dog: 1.05, bun: 1, bird: 1.35, duck: 1.05, turt: 1.05 };
export function createPet(o, P, M, env) { // env: {groundY, inland, obstacles(), players(), fx(kind, pos), sound(kind)}
  const p = P[o.d.m], k = KIND[o.d.m], geo = geoOf(p.s), n = p.s.nv, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = p.s.part[i]; sw[i * 4] = 255; } geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  const bones = [], piv = []; for (let i = 0; i < 9; i++) { const b = new THREE.Bone(); const q = p.bones?.[i] || [0, 0, 0]; b.position.set(...q); piv.push(q); bones.push(b); if (i) bones[0].add(b); } bones[0].position.set(0, 0, 0);
  const g = new THREE.Group(), m = new THREE.SkinnedMesh(geo, M.solid); diz(geo, p.s.ix, p.s.lod); bagla(m); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .3, 0), .9); g.add(bones[0], m); m.bind(new THREE.Skeleton(bones, piv.map(q => new THREE.Matrix4().makeTranslation(-q[0], -q[1], -q[2]))), new THREE.Matrix4()); g.scale.setScalar(SIZE[k]);
  const [B, H, T, FL, FR, BL, BR, E1, E2] = bones, r = rng(o.id), off = r() * 9; let x = o.x, z = o.z, y = env.groundY(x, z), yaw = o.r, tx = x, tz = z, seg = -1, mode = 'idle', gait = 0, sit = 0, sleep = 0, joy = 0, fly = 0, t = r() * 50, near = 0, lookY = 0, chirp = 4 + r() * 20;
  const ok = (a, b) => env.inland(a, b) > .9 && !env.obstacles().some(q => q[3] !== o.id && Math.hypot(q[0] - a, q[1] - b) < q[2] + .22);
  function think(s) {
    const q = rng(o.id + s), u = q(); let best = null, bd = 9; for (const w of env.players()) { const d = Math.hypot(w.x - x, w.z - z); if (d < bd) { bd = d; best = w; } }
    if (best && bd < 5 && u < (k === 'dog' ? .62 : k === 'cat' ? .3 : k === 'duck' ? .2 : .1) && Math.hypot(best.x - o.x, best.z - o.z) < 5) { const a = q() * 6.28; for (let i = 0; i < 6; i++) { const ax = best.x + Math.cos(a + i) * .8, az = best.z + Math.sin(a + i) * .8; if (ok(ax, az)) { tx = ax; tz = az; mode = 'walk'; return; } } }
    if (u < .52) { for (let i = 0; i < 6; i++) { const a = q() * 6.28, d = .7 + q() * (k === 'turt' ? .7 : 1.9), ax = o.x + Math.cos(a) * d, az = o.z + Math.sin(a) * d; if (ok(ax, az)) { tx = ax; tz = az; mode = 'walk'; return; } } } mode = u < .74 ? 'sit' : u < .88 && k !== 'bird' ? 'sleep' : 'idle';
  }
  return {
    g, kind: k, get pos() { return g.position; }, get asleep() { return sleep > .5; }, id: o.id, name: o.d.name, height: (p.h || .5) * SIZE[k],
    pet() { joy = 1.6; mode = 'idle'; seg = Math.floor(performance.now() / 9000); tx = x; tz = z; },
    update(dt, now) {
      t += dt; const s = Math.floor(now / 9000 + off); if (s !== seg) { seg = s; if (joy <= 0) think(s); }
      const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz), sp = SPEED[k]; let mv = 0; if (mode === 'walk' && d > .06 && joy <= 0) { const st = Math.min(d, sp * dt); x += dx / d * st; z += dz / d * st; mv = 1; const ty = Math.atan2(dx, dz); yaw += Math.atan2(Math.sin(ty - yaw), Math.cos(ty - yaw)) * (1 - Math.exp(-7 * dt)); } else if (mode === 'walk') mode = 'idle';
      let look = 0; for (const w of env.players()) { const q = Math.hypot(w.x - x, w.z - z); if (q < 2.2 && !mv) { look = Math.atan2(w.x - x, w.z - z) - yaw; look = Math.atan2(Math.sin(look), Math.cos(look)); near = 1; if (joy > 0) yaw += look * (1 - Math.exp(-5 * dt)); } }
      lookY = damp(lookY, Math.abs(look) < 1.3 ? look * .7 : 0, 5, dt); gait += dt * mv * (k === 'turt' ? 5 : k === 'duck' ? 13 : k === 'bun' ? 7.5 : 11); const wk = damp(gait.w || 0, mv, 8, dt); void wk; sit = damp(sit, mode === 'sit' && joy <= 0 ? 1 : 0, 5, dt); sleep = damp(sleep, mode === 'sleep' && joy <= 0 ? 1 : 0, 3, dt); joy = Math.max(0, joy - dt); const J = joy > 0 ? Math.abs(Math.sin(joy * 7.8)) * Math.min(1, joy * 2) : 0;
      const gy = env.groundY(x, z); fly = damp(fly, k === 'bird' && (mv || joy > 0) ? 1 : 0, 4, dt); y = damp(y, gy, 14, dt); const hop = k === 'bun' ? Math.abs(Math.sin(gait)) * mv * .16 : 0; g.position.set(x, y + hop + J * (k === 'turt' ? .04 : .15) + fly * (.45 + Math.sin(t * 3) * .05), z); g.rotation.y = yaw;
      const S = Math.sin(gait), C = Math.cos(gait), br = Math.sin(t * (sleep > .5 ? 1.6 : 2.6)); B.position.y = 0; B.rotation.set(0, 0, 0); B.scale.set(1, 1 + br * .010, 1);
      H.rotation.set(br * .02 + sleep * .30 - J * .22, lookY + Math.sin(t * .5) * .12 * (1 - sleep), Math.sin(t * .37) * .06); T.rotation.set(0, 0, 0);
      if (k === 'cat' || k === 'dog') {
        const w = mv * .55; FL.rotation.x = S * w; BR.rotation.x = S * w; FR.rotation.x = -S * w; BL.rotation.x = -S * w; B.position.y = Math.abs(C) * .012 * mv - sleep * .125; B.rotation.x = -sit * .46; if (sit > .01) { B.position.y -= sit * .035; FL.rotation.x += sit * .46; FR.rotation.x += sit * .46; BL.rotation.x -= sit * .95; BR.rotation.x -= sit * .95; H.rotation.x += sit * .40; }
        if (sleep > .01) { FL.rotation.x -= sleep * 1.35; FR.rotation.x -= sleep * 1.35; BL.rotation.x -= sleep * 1.3; BR.rotation.x -= sleep * 1.3; H.position.y = piv[1][1] - sleep * .05; } else H.position.y = piv[1][1];
        if (k === 'dog') { T.rotation.z = Math.sin(t * (joy > 0 ? 26 : near ? 15 : 7)) * (.18 + near * .25 + (joy > 0 ? .3 : 0)) * (1 - sleep); E1.rotation.z = -(J * .5 + mv * Math.abs(C) * .22); E2.rotation.z = J * .5 + mv * Math.abs(C) * .22; } else { T.rotation.z = Math.sin(t * 1.3) * .22; T.rotation.x = Math.sin(t * .9) * .10 - sleep * .9; }
      } else if (k === 'bun') { const h = Math.sin(gait * 2) * mv; B.rotation.x = -h * .20; FL.rotation.x = FR.rotation.x = h * .8; BL.rotation.x = BR.rotation.x = -h * .7; E1.rotation.x = E2.rotation.x = -.10 * mv + Math.sin(t * 2.2) * .04 - sleep * .8; E1.rotation.z = .02 + Math.max(0, Math.sin(t * .8)) * .10; E2.rotation.z = -.02; H.rotation.x += Math.sin(t * 18) * .012; B.position.y = -sleep * .03; }
      else if (k === 'bird') { const f = Math.sin(t * 34) * .95 * fly; E1.rotation.z = -f + (1 - fly) * 1.15; E2.rotation.z = f - (1 - fly) * 1.15; T.rotation.x = Math.sin(t * 3) * .1; H.rotation.y += Math.sign(Math.sin(t * 1.7)) * .28 * (1 - fly); H.rotation.x += (1 - fly) * Math.max(0, Math.sin(t * 5) - .7) * 1.2; }
      else if (k === 'duck') { B.rotation.z = S * .13 * mv; B.rotation.y = C * .08 * mv; FL.rotation.x = S * .6 * mv; FR.rotation.x = -S * .6 * mv; const f = joy > 0 ? Math.sin(t * 26) * .7 : 0; E1.rotation.z = -.06 - Math.abs(f); E2.rotation.z = .06 + Math.abs(f); H.rotation.x += sit * .08; T.rotation.y = Math.sin(t * 9) * .15; B.position.y = -(sit + sleep) * .05; }
      else { FL.rotation.x = S * .4 * mv; BR.rotation.x = S * .4 * mv; FR.rotation.x = -S * .4 * mv; BL.rotation.x = -S * .4 * mv; H.position.z = piv[1][2] - sleep * .10; B.position.y = -(sit + sleep) * .035; H.rotation.x += Math.sin(t * .7) * .06; }
      near = damp(near, 0, 1.2, dt); if ((chirp -= dt) < 0) { chirp = 14 + r() * 26; if (k === 'bird') env.fx?.('note', g.position); } if (sleep > .8 && Math.random() < dt * .7) env.fx?.('z', g.position);
    },
    dispose() { geo.dispose(); m.skeleton.dispose(); },
  };
}
