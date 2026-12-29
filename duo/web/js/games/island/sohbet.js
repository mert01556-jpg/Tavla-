// Adalıların hafızası: seçimli sohbetler, verilen sözler, ikinizin adada yaptıklarını hatırlama. Metinler konular.js'te.
import { KONU, SOZ, HUY, ANI } from './konular.js';
import { ESYA } from './data.js';
import { NUMARA, DOST } from './yasamveri.js';
import { gun, tohumla, SAAT, GUN } from './ortak.js';

let S, E, ctx; export const sohbetKur = g => { ({ S, E, ctx } = g); };
const now = () => Date.now(), es = () => ctx.partnerRole;
// ── hatıralar: isl/ani/<tür>/<rol> = {t, x, y} (türün sonuncusu). Söylenen: isl/anis/<adalı>/<dinleyen>/<tür>/<yapan> = t ──
export function aniYaz(tur, x = '', y = '', kime = '') { S.set(`isl/ani/${tur}${kime ? '.' + kime : ''}/${ctx.role}`, { t: now(), x, y }); }
function aniSec(a) {
  const L = []; for (const e of S.list('isl/ani/')) { const [tk, rol] = e.id.split('/'), [tur, kime] = tk.split('.'), o = e.v; if (!o?.t || !ANI[tur] || (kime && kime !== a.id) || now() - o.t > 5 * GUN) continue; const k = `isl/anis/${a.id}/${ctx.role}/${tk}/${rol}`; if (S.get(k, 0) >= o.t) continue; const T = ANI[tur][rol === ctx.role ? 's' : 'o']; if (T.length) L.push({ t: o.t + (kime ? 6 * SAAT : 0), k, o, T }); }
  if (!L.length) return null; L.sort((p, q) => q.t - p.t); const m = L[0]; S.set(m.k, m.o.t); return m.T[Math.floor(tohumla('ani', a.id, m.o.t)() * m.T.length)].replaceAll('{x}', m.o.x).replaceAll('{y}', m.o.y);
}
/** Başka olaylardan hatıra çıkar (yalnız yapan telefonda çağrılır) */
export const aniOlay = {
  baliktutuldu(id, kg) { if (id === 'b.cizme' || id === 'b.sise') return; const ad = ESYA['b.' + id]?.ad || ESYA[id]?.ad; if (!ad) return; const o = S.get('isl/ani/balik/' + ctx.role, null); if (kg >= 1 && !(o && now() - o.t < 12 * SAAT && parseFloat(String(o.y).replace(',', '.')) > kg)) aniYaz('balik', ad, (kg < 10 ? kg.toFixed(1).replace('.', ',') : Math.round(kg)) + ' kilo'); },
  ogrendi(id, n) { const d = S.get('isl/dost/' + id, null); if (d) aniYaz('numara', d.ad, NUMARA[n].ad); }, sahiplendi(id) { ctx.after(9e3, () => { const d = S.get('isl/dost/' + id, null); if (d && DOST[d.c]) aniYaz('sahip', d.ad); }); },
  yavru(t, ad) { aniYaz('yavru', ad || 'minik'); }, yaristi(kz, puan) { if (kz === 1) aniYaz('yaris', puan); }, pisti(k, s) { if (s >= 2) aniYaz('yemek', ESYA[k]?.ad || ESYA['y.' + k]?.ad || 'mis gibi bir şey'); }, uyudu() { aniYaz('uyku'); },
};
export const aniHediye = (a, k, cok, kotu) => { if (cok || kotu) aniYaz(kotu ? 'kotu' : 'hediye', ESYA[k].ad.replace(/ \(.*/, ''), '', a.id); };
// ── seçimli sohbet: adalı başına günde bir soru ──
const cev = (id, q, rol = ctx.role) => S.get(`isl/soh/${id}/${q}/${rol}`, null);
export function konu(a) { if (S.get(`isl/sohg/${a.id}/${ctx.role}`, '') === gun()) return null; const L = KONU[a.id], n = L.length, b = Math.floor(tohumla('konu', a.id)() * n); for (let j = 0; j < n; j++) { const i = (b + j) % n, o = cev(a.id, i); if (!o) return { i, ...L[i] }; } let en = null; for (let i = 0; i < n; i++) { const o = cev(a.id, i); if (now() - o.t > 21 * GUN && (!en || o.t < en.t)) en = { i, t: o.t, ...L[i] }; } return en; }
/** → {soz, ek, puan, ver, ton} */
export function cevapla(a, k, j) { const [, soz, ton, puan, , ver] = k.c[j]; S.set(`isl/soh/${a.id}/${k.i}/${ctx.role}`, { c: j, t: now() }); S.set(`isl/sohg/${a.id}/${ctx.role}`, gun()); S.inc(`isl/huy/${ctx.role}/${ton}`); if (ver) for (const q in ver) E.ver(q, ver[q]); const o = cev(a.id, k.i, es()); return { soz, ek: o ? (o.c === j ? k.ayni : k.farkli) : '', puan, ver, ton }; }
/** Eski bir cevabın devamı: ertesi günden sonra bir kez */
function sonrasi(a) { for (let i = 0; i < KONU[a.id].length; i++) { const o = cev(a.id, i); if (o && !o.s && now() - o.t > 14 * SAAT && gun(new Date(o.t)) !== gun()) { S.set(`isl/soh/${a.id}/${i}/${ctx.role}`, { ...o, s: 1 }); return KONU[a.id][i].c[o.c]?.[4]; } } return null; }
export function huySoz() { const n = Object.keys(HUY).map(t => [S.count(`isl/huy/${ctx.role}/${t}`), t]).sort((x, y) => y[0] - x[0]); return n[0][0] >= 3 && n[0][0] > n[1][0] ? HUY[n[0][1]] : []; }
// ── söz: isl/soz/<adalı> = {kim, t} ──
export const soz = id => S.get('isl/soz/' + id, null)?.kim ? S.get('isl/soz/' + id, null) : null; const DOLAR = 3 * GUN;
export function sozIste(a, dost) { const o = S.get('isl/soz/' + a.id, null); if (dost < 1 || o?.kim || (o?.b && now() - o.b < 4 * GUN) || S.list('isl/soz/').filter(e => e.v?.kim).length >= 2) return null; return SOZ[a.id]; }
export const sozVer = a => { S.set('isl/soz/' + a.id, { kim: ctx.role, t: now() }); return SOZ[a.id][3]; }; export const sozYok = a => S.set('isl/soz/' + a.id, { b: now() - 2 * GUN });
export const sozHazir = a => { const o = soz(a.id), [k, n] = SOZ[a.id]; return !!o && E.kac(k) >= n; }; export const sozKalan = a => { const o = soz(a.id); return o ? Math.max(1, Math.ceil((o.t + DOLAR - now()) / GUN)) : 0; };
export function sozTut(a) { const o = soz(a.id), Z = SOZ[a.id]; if (!o || !E.al(Z[0], Z[1])) return null; S.set('isl/soz/' + a.id, { b: now() }); return o.kim === ctx.role ? Z[4] : Z[5]; }
/** Karşılama sözü: unutulan söz, hatıra, eski cevabın devamı. Yoksa null */
export function karsila(a) { const o = soz(a.id); if (o && now() - o.t > DOLAR && !sozHazir(a)) { S.set('isl/soz/' + a.id, { b: now() }); return [SOZ[a.id][6], 'sad']; } const m = aniSec(a); if (m) return [m, 'happy']; const s = sonrasi(a); return s ? [s, 'happy'] : null; }
