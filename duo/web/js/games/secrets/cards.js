// Kart bankası: metin desteleri → kart nesneleri. Kimlik = deste harfi + sıra no (ör. "r12"); yeni kart yalnızca dosya SONUNA eklenir.
import { ek } from '../../core/util.js';
import { DECKS } from './levels.js';
import isinma from './decks/isinma.js'; import komik from './decks/komik.js'; import derin from './decks/derin.js'; import romantik from './decks/romantik.js'; import hayal from './decks/hayal.js';
import cocukluk from './decks/cocukluk.js'; import gece from './decks/gece.js'; import oyun from './decks/oyun.js'; import altin from './decks/altin.js'; import ortak from './decks/ortak.js';
import flort from './decks/flort.js'; import cilgin from './decks/cilgin.js'; import gozukara from './decks/gozukara.js';
const SRC = { i: isinma, k: komik, e: derin, r: romantik, h: hayal, o: cocukluk, g: gece, n: oyun, m: altin, x: ortak, f: flort, q: cilgin, j: gozukara };

/** Tür: ad, balmumu rengi, mühür görseli */
export const TYPES = {
  d: { name: 'Doğruluk', color: '#2f5fa8' }, t: { name: 'Şunu tamamla', color: '#2b7a55' }, a: { name: 'Bir anı anlat', color: '#b06a1c' },
  c: { name: 'Cesaret', color: '#b01f38' }, i: { name: 'İltifat', color: '#b83a6c' }, y: { name: 'Ya bu ya şu', color: '#6b45a0' },
  m: { name: 'Mini düello', color: '#1f7681' }, s: { name: 'Mühürlü sır', color: '#6a1428' }, z: { name: 'Zaman kapsülü', color: '#a97a22' },
};
export const CARDS = {}, BY = {}; // BY[deste][tür] → kart[]
for (const [dk, txt] of Object.entries(SRC)) {
  const by = BY[dk] = {}; let no = 0;
  for (const line of txt.split('\n')) { const m = /^([dtaciysmz])([123])(n|u|:\w+)?(\*)? (.+)$/.exec(line.trim()); if (!m) continue; const c = { id: dk + no++, deck: dk, type: m[1], depth: +m[2], text: m[5] }; if (m[3]?.[0] === ':') { c.duel = m[3].slice(1); if (m[4]) c.tag = 'yanyana'; } else if (m[3]) c.tag = m[3] === 'n' ? 'yanyana' : 'uzak'; if (c.type === 'y') c.opts = c.text.split('|'); CARDS[c.id] = c; (by[c.type] ||= []).push(c); }
}
export const COUNT = Object.keys(CARDS).length;
export const deckCount = id => Object.values(BY[id] || {}).reduce((s, a) => s + a.length, 0);
/** {p}, {p:in} … yer tutucularını partnerin adıyla doldurur */
export const fill = (text, name) => text.replace(/\{p(?::(\w+))?\}/g, (_, t) => t ? ek(name, t) : name);
export const pileOf = type => 'dta'.includes(type) ? 'D' : 'ci'.includes(type) ? 'C' : 'X';

/** Oturum planı. seen(id) → kaç kez görüldü; yalnızca kurucu çağırır, sonuç ortak sözlüğe yazılır. */
export function makePlan({ deck, depth, n, near, rng, seen }) {
  const D = DECKS[deck], r = rng, pat = n === 8 ? [2, 5] : n === 12 ? [2, 5, 8, 11] : [2, 5, 9, 12, 15, 19];
  let xs = n === 8 ? [['y', 'm'], ['y', 's'], ['s', 'm']][depth - 1] : n === 12 ? ['y', 'm', 's', 'z'] : ['y', 'm', 's', 'y', r.chance(.5) ? 'm' : 's', 'z'];
  if (D.id === 'n' || D.id === 'q') xs = xs.map((x, i) => x === 'y' && i ? 'm' : x === 's' && n === 8 ? 'm' : x);
  /** En az görülen + istenen derinliğe yakın kartlar önce; tür ağırlıkları doğal bir karışım verir */
  const rank = (cs, mul = {}, dp = depth) => cs.filter(c => c.depth <= dp && (near || c.tag !== 'yanyana')).map(c => ({ c, k: seen(c.id) * 10 + Math.abs(depth - c.depth) * 1.1 + (mul[c.type] || 0) + r() * 2.6 })).sort((a, b) => a.k - b.k).map(x => x.c);
  const take = (types, count, mul) => { const own = types.flatMap(t => BY[D.id][t] || []); let out = rank(own, mul); if (out.length < count) out = out.concat(rank(own.filter(c => c.depth === depth + 1), mul, depth + 1)); if (out.length < count) for (const o of r.shuffle(DECKS.slice(0, 5))) if (o.id !== D.id && out.length < count) out = out.concat(rank(types.flatMap(t => BY[o.id][t] || []), mul)); return out.slice(0, count); };
  const spread = (list, main) => { // aynı tür art arda yığılmasın
    const out = [], rest = list.slice(); while (rest.length) { const last = out[out.length - 1]?.type; let i = rest.findIndex(c => c.type !== last || c.type === main); if (i < 0) i = 0; out.push(rest.splice(i, 1)[0]); } return out; };
  const dc = n - pat.length + 5, X = {}, used = new Set();
  pat.forEach((at, i) => { const t = xs[i], pool = rank(('mz'.includes(t) ? BY.x : BY[D.id])[t] || BY.i[t]).filter(c => !used.has(c.id)), c = pool[0] || (BY.i[t] || BY.x[t])[i]; used.add(c.id); X[at] = c.id; });
  return { v: 2, cz: 'eg'.includes(D.id) ? 0 : 1, deck, depth, n, near: !!near, first: r.chance(.5) ? 'A' : 'B', slots: Array.from({ length: n }, (_, i) => i in X ? CARDS[X[i]].type : 'q').join(''), D: spread(take(['d', 't', 'a'], dc, { t: 1, a: 1.2 }), 'd').map(c => c.id), C: spread(take(['c', 'i'], dc, { i: 1.4 }), 'c').map(c => c.id), X };
}
