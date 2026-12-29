// Ortak defterin kaydı: sayfalar ve zaman kapsülleri. İkisi de çiftin kalıcı kaydında (store) durur, iki telefona eşitlenir.
//   g/secrets/d/<oturum>-<kart>  → sayfa      g/secrets/cap/<id> → kapsül      g/secrets/seen/<deste> → kart başına görülme (0–9 rakam dizisi)
import { store, blobs } from '../../core/store.js';
import { session } from '../../core/session.js';
import { dayKey, uid } from '../../core/util.js';
import { other } from './logic.js';
const PG = 'g/secrets/d/', CAP = 'g/secrets/cap/';
const AY = 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ');
export const dateTR = (d, y = true) => { const [a, b, c] = d.split('-').map(Number); return `${c} ${AY[b - 1]}${y ? ' ' + a : ''}`; };
export const addDays = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + n); return dayKey(d); };
export const daysTo = d => Math.round((new Date(d + 'T12:00') - new Date(dayKey() + 'T12:00')) / 864e5);

export const pages = () => store.list(PG).map(x => ({ key: x.key, ...x.v })).sort((a, b) => a.at - b.at);
export const removePage = p => store.del(p.key);
/** Kartın sayfasını yaz/güncelle; kimse saklamıyorsa sil. İki telefon da yazsa içerik aynıdır. */
/* only: solo oyunda insanın rolü */
export function savePage(L, i, only) {
  const c = L.card(i); if (!c) return; const P = L.performer(i), a = L.rec(i, P), b = L.rec(i, other(P)), key = PG + (L.ctx.seed >>> 0).toString(36) + '-' + i, old = store.get(key);
  if (!a.fav && !b.fav) { if (old) store.del(key); return; }
  if (only && !('dtaciys'.includes(c.type))) return;
  const v = { ty: c.type, q: c.opts ? 'Ya bu ya şu' : L.text(i), who: P, nA: L.name('A'), nB: L.name('B'), day: old?.day || dayKey(), at: old?.at || Date.now(), h: L.hearts(i) };
  if ('dtaci'.includes(c.type)) { if (a.ans) v.an = a.ans; if (b.q) v.fq = b.q; if (a.fa) v.fa = a.fa; } else if (c.type === 'y') { const o = L.opts(i); v.q = o.join(' ya da '); v.two = { A: o[L.rec(i, 'A').ch], B: o[L.rec(i, 'B').ch] }; } else if (c.type === 's') v.two = { A: L.rec(i, 'A').sl, B: L.rec(i, 'B').sl }; else if (c.type === 'm') v.win = L.winner(i);
  if (only && v.two) v.two[other(only)] = null; // botun cevabı deftere girmez
  if (JSON.stringify(old) !== JSON.stringify(v)) store.set(key, v);
}
// ---------- kapsül ----------
export const capsules = () => store.list(CAP).map(x => ({ key: x.key, id: x.id, ...x.v })).sort((a, b) => a.open < b.open ? -1 : a.open > b.open ? 1 : a.at - b.at);
export const capReady = c => !c.o && daysTo(c.open) <= 0;
export const addCapsule = (id, { role, name, text, open, q }) => { const k = CAP + (id || uid(8)); if (!store.get(k)) store.set(k, { r: role, n: name, x: text, open, q, day: dayKey(), at: Date.now() }); };
export const openCapsule = c => { const v = store.get(c.key); if (v && !v.o) store.set(c.key, { ...v, o: dayKey() }); };
export const removeCapsule = c => store.del(c.key);
// ---------- görülen kartlar ----------
export const seenOf = id => +(store.get('g/secrets/seen/' + id[0], '')[+id.slice(1)] || 0);
export function markSeen(ids) { const by = {}; for (const id of ids) (by[id[0]] ||= []).push(+id.slice(1)); for (const k in by) { const a = [...store.get('g/secrets/seen/' + k, '')]; for (const n of by[k]) { while (a.length <= n) a.push('0'); a[n] = String(Math.min(9, +a[n] + 1)); } store.set('g/secrets/seen/' + k, a.join('')); } }
export const seenCount = deck => [...store.get('g/secrets/seen/' + deck, '')].filter(c => c !== '0').length;
// ---------- sesli not taşıma ----------
/** Yerelde saklar, bağlıysa partnere yollar; karşı taraf bulamazsa 'blob?' ile yeniden ister. */
export async function putVoice(url) { const id = 'sd' + uid(9); await blobs.put(id, url); if (session.online) session.send('blob', { id, v: url }); return id; }
export async function getVoice(id) { const v = await blobs.get(id); if (!v && session.online) session.send('blob?', [id]); return v; }
