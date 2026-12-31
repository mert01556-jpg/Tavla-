// Turların kurulması (yalnız kurucu çalıştırır, sonuç ortak sözlüğe yazılır) ve puanlama (iki tarafta aynı saf fonksiyonlar).
import { BANK, SOLO_CATS, guessIcons } from './bank.js';
import { flat, goals, JOURNEY } from './levels.js';
import { store } from '../../core/store.js';

export const KIND = {
  k: { name: 'Telepati Turu', ic: 'brain', how: 'Biri kendi için seçer, diğeri tahmin eder.' }, b: { name: 'Biz Turu', ic: 'heart-handshake', how: 'Soru ikinize! Aynı şıkkı bulmaya çalışın.' }, i: { name: 'Yıldırım', ic: 'zap', how: 'Düşünme, hisset: ikiniz aynı tarafı seçin.' },
  m: { name: 'Kim Daha?', ic: 'users', how: 'Sence hangisi? Aynı kişiyi gösterin.' }, c: { name: 'Karşılıklı', ic: 'repeat', how: 'Önce kendin için seç, sonra partnerini tahmin et.' }, t: { name: 'Ters Telepati', ic: 'shapes', how: 'Bu kez kural ters: FARKLI şıkları seçin!' }, d: { name: 'Derin Bağ', ic: 'infinity', how: 'Acele yok. Cevaptan sonra sohbet var.' },
};
export const MODS = { x: { name: 'Altın Tur', ic: 'star', how: 'Bu tur iki kat değerli.' }, e: { name: 'Kalbim Emin', ic: 'heart-pulse', how: 'Tahmin eden eminse kalbe dokunur: bilirse iki kat.' }, s: { name: 'Sisli Kart', ic: 'cloud-fog', how: 'Şıklar birazdan sise girer, aklında tut!' } };
export const modeOf = level => flat[level - 1]?.mode || 'yol';
export const customList = () => store.list('g/telepathy/q/').map(x => ({ id: x.id, ...x.v })).filter(q => q.q && q.o?.length >= 2).reverse();

/** Çantadan çek: görülmeyenler önce; havuz bitince baştan karılır. */
class Bag {
  constructor(prog, solo, r) { this.p = prog; this.pre = solo ? 'solo/' : 'seen/'; this.r = r; this.pool = {}; this.wipe = []; }
  _open(c) { if (this.pool[c]) return this.pool[c]; const s = this.p.get(this.pre + c, ''), all = BANK[c].map((_, i) => i), un = all.filter(i => s[i] !== '1'); return this.pool[c] = { fresh: this.r.shuffle(un), old: this.r.shuffle(all.filter(i => s[i] === '1')) }; }
  left(c) { return this._open(c).fresh.length; }
  draw(c) { const p = this._open(c); if (!p.fresh.length) { if (!this.wipe.includes(c)) this.wipe.push(c); p.fresh = p.old; p.old = []; if (!p.fresh.length) p.fresh = this.r.shuffle(BANK[c].map((_, i) => i)); } return c + ':' + p.fresh.pop(); }
  /** En çok taze sorusu kalan kategoriyi öne al, üst üste aynı kategori gelmesin */
  from(cats) { const m = cats.map(c => [this.left(c) + this.r() * 12 - (c === this.last ? 30 : 0), c]).sort((a, b) => b[0] - a[0])[0][1]; this.last = m; return this.draw(m); }
}
/** Geçilemeyen bölümde her deneme ilk yıldızın hedefini 4 puan indirir (en çok 16): kimse bir bölümde takılıp kalmaz. */
const failKey = (lv, solo) => (solo ? 'solo/' : '') + 'f/' + lv, eased = (g, n) => Math.max(15, g - Math.min(16, n * 4));
export const easedGoals = (lv, get, solo) => { const g = goals(lv), n = lv <= JOURNEY ? get(failKey(lv, solo)) : 0; return n ? [Math.min(g[0], eased(g[0], n)), g[1], g[2]] : g; };
/** Sonucu yaz, sıradaki denemenin hedefini döndür (yalnız kurucu) */
export function easeAfter(ctx, lv, win) { const k = failKey(lv, ctx.solo), n = win ? 0 : ctx.progress.get(k, 0) + 1; if (n || ctx.progress.get(k, 0)) ctx.progress.set(k, n); return Math.min(goals(lv)[0], eased(goals(lv)[0], n)); }
export function buildPlan(ctx) {
  const r = ctx.rng('plan'), bag = new Bag(ctx.progress, ctx.solo, r), lv = flat[ctx.level - 1] || flat[0], mode = lv.mode || 'yol', out = []; let who = r.chance(.5) ? 'A' : 'B'; const turn = () => who = who === 'A' ? 'B' : 'A';
  const add = (k, o = {}) => { const e = { k, T: lv.s, m: '', ...o }; if (k === 'k' || k === 'd') e.s ||= turn(); e.q ||= k === 'k' || k === 'c' ? bag.from(o.cats || SOLO_CATS) : bag.draw({ b: 'biz', i: 'ikili', t: 'ikili', m: 'kim', d: 'derin' }[k]); delete e.cats; if (k === 'i' || k === 't') e.T = Math.min(e.T, k === 't' ? 10 : mode === 'yildirim' ? 6 : 8); if (k === 'c') e.T = Math.round(e.T * 1.5); if (k === 'm' && e.T) e.T = Math.min(e.T, 14); out.push(e); };
  if (mode === 'klasik') { const cats = (ctx.params?.cats || []).filter(c => SOLO_CATS.includes(c)); for (let i = 0; i < 10; i++) add('k', { cats: cats.length ? cats : SOLO_CATS, m: i === 9 ? 'x' : '' }); }
  else if (mode === 'yildirim') for (let i = 0; i < 14; i++) add('i', { m: i === 13 ? 'x' : '' });
  else if (mode === 'kim') for (let i = 0; i < 12; i++) add('m', { m: i === 11 ? 'x' : '' });
  else if (mode === 'iddia') { for (const k of 'kkkkckkkk') add(k, { m: k === 'k' ? 'e' : '' }); for (let i = 0; i < 3; i++) add('c', { m: 'x' }); } // son ikisi uzatma: yalnız eşitlikte oynanır
  else if (mode === 'derin') for (let i = 0; i < 6; i++) add('d');
  else if (mode === 'bizim') {
    const seen = new Set(ctx.progress.get((ctx.solo ? 'solo/' : 'seen/') + 'c', [])), all = customList(), fresh = all.filter(q => !seen.has(q.id)), list = [...r.shuffle(fresh), ...r.shuffle(all.filter(q => seen.has(q.id)))].slice(0, 10);
    for (const q of list) { const ic = guessIcons(q.o); const nm = ['A', 'B'].find(x => ctx.players[x].name === q.by); add(q.k === 'b' ? 'b' : 'k', { ...(q.k === 'b' ? {} : { s: (ctx.solo ? nm : q.s || nm) || undefined }), q: 'c:' + q.id, c: { q: q.q, o: q.o.map((t, i) => [ic[i], t]) } }); } while (out.length < 5) add('k');
  } else for (const [, k, m] of lv.r.matchAll(/([kbimct])([*!~]*)/g)) add(k, { cats: lv.c.split(' '), m: (m.includes('*') ? 'x' : '') + (m.includes('!') && 'k' === k ? 'e' : '') + (m.includes('~') && k !== 'i' && k !== 'm' ? 's' : '') });
  return { mode, ...(mode === 'iddia' ? { n: 10 } : {}), r: out, wipe: bag.wipe, g: easedGoals(ctx.level, n => ctx.progress.get(n, 0), ctx.solo) };
}
/** Tur bittiğinde soruyu görüldü yaz (kurucu) */
export function markSeen(ctx, id) { const pre = ctx.solo ? 'solo/' : 'seen/', [c, n] = id.split(':'); if (c === 'c') { const a = ctx.progress.get(pre + 'c', []); if (!a.includes(n)) ctx.progress.set(pre + 'c', [...a, n].slice(-200)); return; } const s = [...ctx.progress.get(pre + c, '').padEnd(BANK[c].length, '0')]; s[+n] = '1'; ctx.progress.set(pre + c, s.join('')); }
export const wipeSeen = (ctx, cats) => { for (const c of cats) ctx.progress.set((ctx.solo ? 'solo/' : 'seen/') + c, ''); };

/** Seçimler tamam mı? p = {a, g, e} */
export const complete = (e, role, p) => !!p && (e.k === 'c' ? p.a != null && p.g != null : p.a != null);
/** Tur sonucu: m 0..1 eşleşme, w ağırlık, hit.A/hit.B = o oyuncunun bilgisi tuttu mu */
export function judge(e, A, B) {
  let m = 0, w = e.m.includes('x') ? 2 : 1; const a = A?.a ?? null, b = B?.a ?? null, hit = {};
  if (e.k === 'c') { hit.A = A?.g != null && A.g === b; hit.B = B?.g != null && B.g === a; m = (hit.A + hit.B) / 2; }
  else { const ok = a != null && b != null && (e.k === 't' ? a !== b : a === b); hit.A = hit.B = ok; m = +ok; if (e.m.includes('e') && (e.s === 'A' ? B : A)?.e) w *= 2; }
  return { a, b, ga: A?.g ?? null, gb: B?.g ?? null, m, w, hA: +hit.A, hB: +hit.B };
}
export const mult = n => n >= 6 ? 3 : n >= 4 ? 2.5 : n >= 3 ? 2 : n >= 2 ? 1.5 : 1;
/** Şu ana kadarki toplam: {pct, streak, best, score, hits, n, cats} */
export function tally(plan, res) {
  let sm = 0, sw = 0, streak = 0, best = 0, score = 0, hits = 0, n = 0; const cats = {}, pts = [];
  for (let i = 0; i < plan.r.length; i++) { const x = res[i]; if (!x) break; n++; sm += x.m * x.w; sw += x.w; streak = x.m === 1 ? streak + 1 : x.m > 0 ? streak : 0; best = Math.max(best, streak); const p = Math.round(100 * x.m * x.w * mult(streak)); pts.push(p); score += p; hits += x.m; const c = plan.r[i].q.split(':')[0], o = cats[c] ||= { m: 0, w: 0, n: 0 }; o.m += x.m * x.w; o.w += x.w; o.n++; }
  return { pct: sw ? Math.round(sm / sw * 100) : 0, sm, sw, streak, best, score, hits, n, cats, pts };
}
export const starsFor = (pct, g) => pct >= g[2] ? 3 : pct >= g[1] ? 2 : pct >= g[0] ? 1 : 0;
const TOPT = { yemek: 'Aynı Tabaktan Yiyenler', seyahat: 'Aynı Bavula Sığanlar', komik: 'Kahkaha Ortakları', romantik: 'Kalp Kalbe Karşı', hayal: 'Aynı Rüyayı Görenler', cocuk: 'Ezelden Tanışanlar', gun: 'Günün İki Yarısı', aliskan: 'Birbirinin Aynası', neyapar: 'Suç Ortakları', biz: 'Tek Takım', ikili: 'Şimşek Çifti', kim: 'Birbirinin Uzmanı', derin: 'Derin Sulara Dalanlar', c: 'Kendi Dilini Kuranlar' };
/** Akılda kalan unvan + altına bir cümle */
export function titleFor(t, mode) {
  const top = Object.entries(t.cats).filter(([, o]) => o.n >= 2).sort((a, b) => b[1].m / b[1].w - a[1].m / a[1].w || b[1].n - a[1].n)[0]?.[0];
  if (t.pct >= 95) return ['Tek Kalp, İki Telefon', 'Bunu ölçecek cihaz henüz icat edilmedi.'];
  if (t.pct >= 82) return ['Cümle Tamamlayanlar', 'Biriniz başlıyor, diğeriniz bitiriyor.'];
  if (t.pct >= 62) return [TOPT[top] || 'Bakışından Anlayanlar', 'Konuşmadan da anlaşıyorsunuz, belli.'];
  if (t.pct >= 45) return ['Aynı Frekansın İnsanları', 'Yayın net, arada tatlı bir cızırtı var.'];
  if (t.pct >= 28) return ['Keşif Yolcuları', 'Bugün birbiriniz hakkında yeni şeyler öğrendiniz.'];
  return mode === 'derin' ? ['Sürprizlerle Dolu İkili', 'Farklı cevaplar, uzun sohbetlerin başlangıcıdır.'] : ['Tatlı Muammalar', 'İki ayrı gezegen, aynı yörünge. Keşfedecek çok şey var!'];
}
