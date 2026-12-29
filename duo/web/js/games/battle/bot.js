// Bot amiral: kendi filosu, kendi aklı; insan gibi nişan gezdirir, düşünür, laf atar. Gizli bilgiye bakmaz.
import { rng } from '../../core/util.js';
import { Cekirdek } from './cekirdek.js';
import { dusun } from './zeka.js';
import { SILAH, arti, atilir, other } from './kural.js';

export function botKur(ctx, view) {
  const C = new Cekirdek(ctx, { gizli: false }), zor = ctx.params.bot || 'orta', r = rng('bot' + ctx.seed), N = C.A.N; let son = '', hzT = -1, hedef = null, u = N / 2, v = N / 2, hiz = 3;
  const sn = (a, b) => (a + r() * (b - a)) * 1000 * (zor === 'kolay' ? 1.25 : 1);
  const bil = () => ({ ...C.d.S[ctx.role], karsiK: C.d.S[other(ctx.role)].K });
  const gez = c => { hedef = { u: c % N + .5, v: (c / N | 0) + .5 }; hiz = 2.2 + r() * 2.5; };
  const bekleHazir = f => { if (view.mesgul?.()) ctx.after(250, () => bekleHazir(f)); else f(); };
  function dusunce() {
    const d = C.d; if (!d) return; if (d.evre === 'dizilis') { if (hzT !== d.t) { hzT = d.t; C.kayit; ctx.after(sn(3.5, 8), () => C.hazirOl()); } return; } if (d.evre === 'bitti') return void C.ac(); if (!C.siraBende) { hedef = null; return; }
    const id = `${d.t}/${C.A.salvo ? d.volley + '.' + d.bilgi[ctx.role] : d.no}`; if (son === id) return; son = id; bekleHazir(() => ctx.after(sn(.5, 1.1), () => (C.A.salvo ? salvo : tek)(id)));
  }
  const tara = (m, id, is) => { // birkaç kareye göz atıp hedefe gelir
    const n = 1 + Math.floor(r() * (zor === 'zor' ? 2 : 3)); let k = 0; const adim = () => { if (son !== id || !C.siraBende) return; if (k++ < n) { const c = dusun({ ...bil() }, C.A, 'kolay', r, { silahsiz: true }).c; gez(c); ctx.after(sn(.5, 1.1), adim); } else { gez(m.c); ctx.after(sn(.7, 1.4), () => son === id && is()); } }; adim(); };
  function tek(id) { const m = dusun({ ...bil() }, C.A, zor, r, { ben: { filo: C.filo, vur: C.vur } }); if (m.w === 'sis') return void ctx.after(sn(1, 2), () => C.sisle(m.i, m.g)); tara(m, id, () => { C.hamle(m.w, m.c); hedef = null; }); }
  function salvo(id) { const b = bil(), l = [], dolu = []; let en = b.en, ilk = dusun(b, C.A, zor, r, { ben: { filo: C.filo, vur: C.vur } }); if (ilk.w === 'sis') return void ctx.after(sn(1, 2), () => C.sisle(ilk.i, ilk.g)); if (SILAH[ilk.w].bilgi) return tara(ilk, id, () => C.hamle(ilk.w, ilk.c));
    for (let q = 0; q < C.A.atis; q++) { let m = q ? dusun({ ...b, en }, C.A, zor, r, { dolu, silahsiz: true }) : ilk; if (!atilir(b.K, m.c) && m.w === 'top' || dolu.includes(m.c)) continue; l.push(m); en -= SILAH[m.w].en; dolu.push(...(m.w === 'bomba' ? arti(m.c, N) : [m.c])); }
    let k = 0; const adim = () => { if (son !== id) return; if (k < l.length) { gez(l[k++].c); ctx.after(sn(1.2, 2.6), adim); } else C.emirVer(l); }; adim(); }
  C.on('durum', dusunce);
  ctx.loop((dt, t) => { if (hedef) { const k = 1 - Math.exp(-dt * hiz); u += (hedef.u - u) * k; v += (hedef.v - v) * k; } ctx.state('n', hedef ? { u: +(u + Math.sin(t * 1.7) * .12).toFixed(2), v: +(v + Math.cos(t * 1.3) * .12).toFixed(2), on: 1 } : { on: 0 }); });
  return { start() { C.yenile(); }, pause() {}, resume() {}, destroy() { hedef = null; } };
}
