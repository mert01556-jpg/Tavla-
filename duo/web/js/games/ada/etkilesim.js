// Yapılabilecek her şey buradan geçer: yer → en yakın uygun iş → tek bağlam düğmesi. Düğme her an ne yapacağını yazar.
const HB = 6, hk = (a, b) => (a + 60) * 1000 + b + 60;
export function createEtkilesim({ ben }) {
  const H = new Map(), I = new Map(); let sec = null, sira = 0;
  const hucre = (o, f) => { const R = o.r || 1.4; for (let a = Math.floor((o.x - R) / HB); a <= Math.floor((o.x + R) / HB); a++) for (let b = Math.floor((o.z - R) / HB); b <= Math.floor((o.z + R) / HB); b++) f(hk(a, b)); };
  const cikar = o => hucre({ x: o._x, z: o._z, r: o._r }, k => { const L = H.get(k), i = L?.indexOf(o); if (i >= 0) L.splice(i, 1); }), sok = o => { o._x = o.x; o._z = o.z; o._r = o.r; hucre(o, k => { const L = H.get(k); L ? L.push(o) : H.set(k, [o]); }); };
  const dy = k => typeof k === 'function' ? k() : k;
  const E = {
    /** {id, x, z, y?, r=1.4, ad: 'Otur'|fn, ikon, oncelik=0, kosul?:()=>bool, yap(o), git?:[x,z] (dokununca gidilecek yer), isaret=true}. Döner: {sil(), tasi(x,z,y)} */
    ekle(o) { o.id ??= 'e' + ++sira; o.r ??= 1.4; E.sil(o.id); I.set(o.id, o); sok(o); return { o, sil: () => E.sil(o.id, o), tasi(x, z, y) { cikar(o); o.x = x; o.z = z; if (y !== undefined) o.y = y; sok(o); } }; },
    sil(id, k) { const o = I.get(id); if (!o || k && k !== o) return; cikar(o); I.delete(id); if (sec === o) sec = null; }, al: id => I.get(id), get secili() { return sec; }, hepsi: I,
    ad: o => dy(o.ad), ikon: o => dy(o.ikon) || 'el',
    /** 8 kez/sn yeterli */ bak() { const x = ben.x, z = ben.z, sy = Math.sin(ben.yaw), cy = Math.cos(ben.yaw); let e = null, ep = -1e9; const L = H.get(hk(Math.floor(x / HB), Math.floor(z / HB))); if (L) for (let i = 0; i < L.length; i++) { const o = L[i], dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz); if (d > o.r || o.y !== undefined && Math.abs(o.y - ben.y) > 2.2 || o.kosul && !o.kosul()) continue; const p = (o.oncelik || 0) * 2 - d / o.r + (d > .2 ? (dx * sy + dz * cy) / d : .5) * .45 + (o === sec ? .25 : 0); if (p > ep) { ep = p; e = o; } } sec = e; return e; },
    /** Dokunulan noktaya yakın iş (doğrudan ona yürünür) */ noktada(x, z, R = 1.3) { let e = null, ed = 1e9; const L = H.get(hk(Math.floor(x / HB), Math.floor(z / HB))); if (L) for (const o of L) { const d = Math.hypot(o.x - x, o.z - z); if (d < Math.min(R, o.r + .4) && d < ed && !(o.kosul && !o.kosul())) { ed = d; e = o; } } return e; },
  };
  return E;
}
