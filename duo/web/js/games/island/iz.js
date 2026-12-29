// Yol gösterici: defterdeki sıradaki adım nerede? Ekrandaysa üstünde altın bir nişan, değilse kenarda yönü ve uzaklığı. Köprüleri bilir, denizden geçirmez.
import { THREE } from '../../shared/gfx3d.js';
import { h, clamp } from '../../core/util.js';
import { eklentiKaydet } from './eklenti.js';
import { aic } from './icons.js';
import { KOPRU } from './geo.js';
import { ADALI } from './sozler2.js';

const YER = { dost: 'barinak', pisir: 'ev', oda: 'ev', ev1: 'ev', ev2: 'ev', ev3: 'ev', sip: 'pano', alet: 'demirci', kumes: 'kumes', tavuk: 'kumes' }, TARLA = new Set(['cap', 'ek', 'has', 'kal', 'cesit']), DUGUM = { dal: 'dal', kes: 'agac' };

eklentiKaydet({
  id: 'iz',
  kur(api) {
    const { S, ctx } = api, v = new THREE.Vector3(), o = {}, el = h('div.gz-iz', h('i.iz-o'), h('span.iz-i'), h('b')), ok = el.children[0], ic = el.children[1], tx = el.children[2]; el.hidden = true; api.gezi.root.prepend(el);
    const uc = {}; for (const id in KOPRU) { const k = api.carp.kopru[id]; if (k) uc[id] = { a: k.a, b: k.b, ra: api.world.bolge(k.a[0], k.a[1])[0], rb: api.world.bolge(k.b[0], k.b[1])[0] }; }
    const en = (L, p) => { let b = null, bd = 1e9; for (const q of L) { const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < bd) { bd = d; b = q; } } return b; };
    /** Adımın dünyadaki yeri → {x, z} ya da null */
    function yeri(id, p) {
      if (TARLA.has(id)) return { x: 42.6, z: 7, r: 7 }; if (id === 'balik1') { const g = api.bolge.all.otlak?.golet; return g && { x: g[0], z: g[1], r: 4 }; } if (id === 'kopru') return en([uc.maden?.a, uc.maden?.b].filter(Boolean).map(q => ({ x: q[0], z: q[1] })), p);
      if (DUGUM[id]) { const L = []; for (const r of id === 'kes' ? ['orman'] : Object.keys(api.bolge.all)) for (const n of api.bolge.all[r].nd) if (n.var && n.t === DUGUM[id]) L.push(n); return en(L.filter(n => yol(api.world.bolge(p.x, p.z)[0], api.world.bolge(n.x, n.z)[0]).length < 2), p) || en(L, p); }
      if (id === 'konus') return en(ADALI.filter(a => !S.count('isl/kisi/' + a.id)).map(a => ({ x: a.yer[0], z: a.yer[1] })), p); if (id === 'bocek') { const K = api.olayTest?.K; return K && en([...K.values()].filter(q => q.g?.visible), p); }
      return YER[id] ? en(api.bolge.yerler.filter(y => y.tur === YER[id]), p) : null;
    }
    /** Bölgeler arası en kısa köprü dizisi */
    function yol(r0, r1) { if (r0 === r1) return []; const Q = [[r0, []]], g = new Set([r0]); while (Q.length) { const [r, y] = Q.shift(); for (const id in uc) { const k = uc[id]; if (!api.carp.acik(id)) continue; const s = k.ra === r ? k.rb : k.rb === r ? k.ra : null; if (!s || g.has(s)) continue; const n = [...y, [id, k.ra === r]]; if (s === r1) return n; g.add(s); Q.push([s, n]); } } return [0, 0, 0]; }
    let t = 0, hd = null, id0 = '', son = '';
    function sec() { // yarım saniyede bir: hedef ve ilk ayak
      const q = api.eklenti.sor('sirada'), p = api.actors.me; hd = null; if (!q?.id || q.bitti || p.seat) return; if (q.id !== id0) { id0 = q.id; ic.replaceChildren(aic(q.ic, 19)); el.classList.remove('yeni'); void el.offsetWidth; el.classList.add('yeni'); }
      const h_ = yeri(q.id, p); if (!h_) return; const [r0, d0] = api.world.bolge(p.x, p.z), r1 = api.world.bolge(h_.x, h_.z)[0], y = yol(r0, r1); let x = h_.x, z = h_.z, r = h_.r || 2.6; const top = Math.hypot(x - p.x, z - p.z); if (y.length) { if (!y[0]) return; const [k, ileri] = y[0], n = ileri ? uc[k].a : uc[k].b, u = ileri ? uc[k].b : uc[k].a, w = Math.hypot(n[0] - p.x, n[1] - p.z) < 1.5 || d0 < .1 ? u : n; [x, z] = w; r = 0; } if (top > r) hd = { x, z, d: top, y: api.world.height(x, z) + (y.length ? 1.5 : 2.5) };
    }
    api.izTest = { get hd() { return hd; }, sec };
    return {
      tick(dt) {
        const on = api.gezi.on && !api.ozel && !api.olayTest?.yr && !api.cam.ic && !ctx.root.querySelector('.scrim'); if ((t -= dt) < 0) { t = .5; if (on) sec(); } const gor = on && !!hd; if (el.hidden === gor) el.hidden = !gor; if (!gor) return;
        const st = api.stage, W = st.width, H = st.height, C = st.camera, p = api.actors.me; st.toScreen(v.set(hd.x, hd.y, hd.z), o); const ust = 196, alt = H - 292; let x = o.x, y = o.y, ic_ = !o.behind && x > 34 && x < W - 34 && y > 150 && y < alt;
        if (!ic_) { const e = C.matrixWorld.elements, dx = hd.x - p.x, dz = hd.z - p.z, a = Math.atan2(dx * e[0] + dz * e[2], -(dx * e[8] + dz * e[10])), rx = W / 2 - 36, ry = (alt - ust) / 2; x = W / 2 + clamp(Math.sin(a) * 1.5, -1, 1) * rx; y = (alt + ust) / 2 - clamp(Math.cos(a) * 1.2, -1, 1) * ry; ok.style.transform = `rotate(${(a * 57.3).toFixed(0)}deg)`; } else y += Math.sin(st.time * 3.4) * 4;
        if (el.classList.contains('kn') === ic_) el.classList.toggle('kn', !ic_); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const s = Math.round(hd.d) + ' m'; if (s !== son) tx.textContent = son = s;
      },
    };
  },
});
