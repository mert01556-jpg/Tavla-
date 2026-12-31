// Ödüller, günlük görevler, başarımlar, seri (streak). İki telefonda aynı sonucu verir: yalnızca kurucu (ya da solo oyuncu) yazar.
import { rng, dayKey, daysBetween, hash } from './util.js';
import { store, local } from './store.js';
import { session, coupleSeed } from './session.js';
import { GAMES, keyOf } from '../games/registry.js';

export const starsOf = (game, level) => store.getMax(`s/${keyOf(game)}/${level}`);
export const bestOf = (game, level) => store.getMax(`b/${keyOf(game)}/${level}`);
export function totalStars(game) { let s = 0; const p = `s/${keyOf(game)}/`; for (const k in store.d.m) if (k.startsWith(p) && k !== p + '0') s += store.d.m[k]; return s; }

/** Kapışma skoru: oyun başına ve toplam {A, B, draw}. Solo (bot) oyunlar sayılmaz. */
export const series = game => { const p = game ? `vw/${game}/` : 'vw/', q = k => store.count(p + k); return { A: q('A'), B: q('B'), draw: q('draw') }; };
/** Son kapışmalar, yeniden eskiye: [{g: oyun, w: 'A'|'B'|null, p: {A,B}, at}] */
export const recentDuels = () => store.get('vlog', []);
function onDuelResult(d, r) {
  const day = dayKey(), gt = d.gt ?? 60, kisa = gt < (r.extra?.pes ? 90 : 12), first = !kisa && !store.count('plays/' + d.game), lvBefore = store.level.level; let hearts = kisa ? 2 : 28 + (first ? 25 : 0); if (d.solo) hearts = Math.ceil(hearts / 2); // kisa: oynanmadan pes edilen maç; hanede sayılır ama ödül, görev ve madalya kazandırmaz
  if (d.solo || session.isHost) {
    store.earn(hearts); store.inc(`day/${day}/hearts`, hearts); if (!kisa) { store.inc('plays'); store.inc('plays/' + d.game); store.inc('min', Math.max(1, Math.round(gt / 60))); store.inc(`day/${day}/n`); store.inc(`day/${day}/g/${d.game}`); store.inc(`day/${day}/duel`); if (!d.solo) store.inc('duo'); touchStreak(); }
    if (!d.solo) { const w = r.winner || 'draw'; store.inc(`vw/${d.game}/${w}`); store.inc('vw/' + w); store.set('vlog', [{ g: d.game, w: r.winner, p: r.points, at: Date.now() }, ...recentDuels()].slice(0, 30)); }
  }
  return { hearts, first, newStars: 0, record: false, prevStars: 0, levelBefore: lvBefore };
}

export function onGameResult(d, r) {
  if (r.vs) return onDuelResult(d, r);
  const writer = d.solo || session.isHost, lvl = d.level ?? 0, prev = starsOf(d.game, lvl), day = dayKey();
  const first = r.win && prev === 0, newStars = Math.max(0, r.stars - prev);
  let hearts = r.win ? 20 + r.stars * 10 + Math.round(r.sync / 5) : 8; if (first) hearts += 25; hearts += newStars * 8; if (d.solo) hearts = Math.ceil(hearts / 2);
  const rec = r.score > bestOf(d.game, lvl) && r.score > 0, lvBefore = store.level.level;
  if (writer) {
    if (r.win) store.max(`s/${keyOf(d.game)}/${lvl}`, Math.max(1, r.stars)); store.max(`b/${keyOf(d.game)}/${lvl}`, r.score);
    store.earn(hearts); store.inc('plays'); store.inc('plays/' + d.game); if (r.win) store.inc('wins'); store.inc('min', Math.max(1, Math.round((d.gt || 60) / 60)));
    store.inc(`day/${day}/n`); store.inc(`day/${day}/g/${d.game}`); store.inc(`day/${day}/stars`, r.stars); store.inc(`day/${day}/hearts`, hearts); if (r.sync >= 90) store.inc(`day/${day}/sync90`); if (r.stars === 3) store.inc('perfect');
    if (!d.solo) { const y = store.get('syncs', []); store.set('syncs', [...y, r.sync].slice(-20)); store.inc('duo'); }
    touchStreak();
  }
  return { hearts, first, newStars, record: rec, prevStars: prev, levelBefore: lvBefore };
}
export function touchStreak() { const day = dayKey(), s = store.get('streak', { day: '', n: 0, best: 0 }); if (s.day === day) return s; const n = s.day && daysBetween(s.day, day) === 1 ? s.n + 1 : 1; const v = { day, n, best: Math.max(s.best, n) }; store.set('streak', v); return v; }
export function streak() { const s = store.get('streak', { day: '', n: 0, best: 0 }); return s.day && daysBetween(s.day, dayKey()) <= 1 ? s : { ...s, n: 0 }; }
/** Kalp Bağı yüzdesi: son 20 ortak oyunun uyumu + seri */
export function bond() { const a = store.get('syncs', []); if (!a.length) return 50; return Math.min(100, Math.round(a.reduce((x, y) => x + y, 0) / a.length * .9 + Math.min(10, streak().n))); }
export function daysTogether() { const s = store.get('since'); return s ? Math.max(1, daysBetween(s, dayKey()) + 1) : null; }

// --- günlük görevler ---
const POOL = [
  { id: 'n3', text: 'Bugün 3 oyun bitirin', need: 3, of: D => store.count(D + 'n'), pay: 60 },
  { id: 'st7', text: 'Toplam 7 yıldız kazanın', need: 7, of: D => store.count(D + 'stars'), pay: 80 },
  { id: 'sy', text: 'Bir oyunda %90 uyum yakalayın', need: 1, of: D => store.count(D + 'sync90'), pay: 70 },
  { id: 'v3', text: '3 farklı oyun oynayın', need: 3, of: D => GAMES.filter(g => store.count(D + 'g/' + g.id) > 0).length, pay: 90 },
  { id: 'h150', text: '150 sevgi puanı toplayın', need: 150, of: D => store.count(D + 'hearts'), pay: 60 },
  { id: 'd2', text: '2 kapışma oynayın', need: 2, of: D => store.count(D + 'duel'), pay: 70 },
  { id: 'n5', text: 'Bugün 5 oyun bitirin', need: 5, of: D => store.count(D + 'n'), pay: 110 },
];
export function dailyQuests(day = dayKey()) {
  const r = rng(coupleSeed() + day), D = `day/${day}/`, g = r.pick(GAMES.filter(x => !x.hub)), list = r.shuffle(POOL).slice(0, 2);
  list.push({ id: 'g-' + g.id, text: `${g.title} oynayın`, need: 1, of: () => store.count(D + 'g/' + g.id), pay: 50, game: g.id });
  return list.map(q => ({ id: q.id, text: q.text, need: q.need, pay: q.pay, game: q.game, have: Math.min(q.need, q.of(D)), claimed: !!store.get(`quest/${day}/${q.id}`) }));
}
export function claimQuest(q, day = dayKey()) { if (q.claimed || q.have < q.need || store.get(`quest/${day}/${q.id}`)) return false; store.set(`quest/${day}/${q.id}`, 1); store.earn(q.pay); return true; }

// --- başarımlar ---
const allG = GAMES.filter(g => !g.hub);
const skGece = () => store.get('g/sonkat/defter', null)?.gece || 0;
export const ACHIEVEMENTS = [
  { id: 'first', icon: 'heart', title: 'İlk Kıvılcım', text: 'İlk oyununuzu bitirin', need: 1, of: () => store.count('plays'), pay: 50 },
  { id: 'p25', icon: 'gamepad-2', title: 'Isındık', text: '25 oyun bitirin', need: 25, of: () => store.count('plays'), pay: 150 },
  { id: 'p100', icon: 'flame', title: 'Durdurulamaz İkili', text: '100 oyun bitirin', need: 100, of: () => store.count('plays'), pay: 400 },
  { id: 'p500', icon: 'crown', title: 'Efsane Çift', text: '500 oyun bitirin', need: 500, of: () => store.count('plays'), pay: 1500 },
  { id: 'all', icon: 'compass', title: 'Kâşifler', text: 'Her oyunu en az bir kez oynayın', need: allG.length, of: () => allG.filter(g => store.count('plays/' + g.id) > 0).length, pay: 200 },
  { id: 'pf10', icon: 'star', title: 'Yıldız Tozu', text: '10 bölümü 3 yıldızla bitirin', need: 10, of: () => store.count('perfect'), pay: 200 },
  { id: 'pf60', icon: 'sparkles', title: 'Galaksi', text: '60 bölümü 3 yıldızla bitirin', need: 60, of: () => store.count('perfect'), pay: 800 },
  { id: 's3', icon: 'calendar-heart', title: 'Üç Gün Üst Üste', text: '3 günlük seri yapın', need: 3, of: () => store.get('streak', { best: 0 }).best, pay: 100 },
  { id: 's7', icon: 'calendar-heart', title: 'Bir Hafta Biz', text: '7 günlük seri yapın', need: 7, of: () => store.get('streak', { best: 0 }).best, pay: 300 },
  { id: 's30', icon: 'trophy', title: 'Ay Işığı', text: '30 günlük seri yapın', need: 30, of: () => store.get('streak', { best: 0 }).best, pay: 1200 },
  { id: 'duo50', icon: 'heart-handshake', title: 'Kalpten Kalbe', text: 'Birlikte 50 oyun bitirin', need: 50, of: () => store.count('duo'), pay: 500 },
  { id: 'mem10', icon: 'images', title: 'Anı Avcıları', text: 'Albümde 10 anı biriktirin', need: 10, of: () => store.list('album/').length, pay: 150 },
  { id: 'sk1', icon: 'key-round', title: 'Kral Dairesi', text: 'Son Kat’ta bir geceyi birlikte sabaha çıkarın', need: 1, of: () => skGece(), pay: 100 },
  { id: 'sk10', icon: 'door-open', title: 'Otelin Demirbaşı', text: 'Son Kat’ta 10 gece geçirin', need: 10, of: () => skGece(), pay: 500 },
  { id: 'ada1', icon: 'house', title: 'Dört Duvar', text: 'Adadaki kulübenizi birlikte kurun', need: 1, of: () => store.getMax('ada/ev/asama', 0), pay: 100 },
  { id: 'ada4', icon: 'house', title: 'Rüya Ev', text: 'Adadaki evinizi havuzuna kadar büyütün', need: 4, of: () => store.getMax('ada/ev/asama', 0), pay: 800 },
  { id: 'ada5', icon: 'compass', title: 'Olta Arkadaşları', text: 'Adada birlikte 50 balık tutun', need: 50, of: () => store.count('ada/kesif/oltasayi'), pay: 250 },
  { id: 'lv10', icon: 'gem', title: 'Seviye 10', text: 'Ortak seviye 10’a ulaşın', need: 10, of: () => store.level.level, pay: 250 },
  { id: 'lv30', icon: 'gem', title: 'Seviye 30', text: 'Ortak seviye 30’a ulaşın', need: 30, of: () => store.level.level, pay: 1000 },
];
export const achState = a => ({ ...a, have: Math.min(a.need, a.of()), claimed: !!store.get('ach/' + a.id) });
export function claimAch(a) { if (a.of() < a.need || store.get('ach/' + a.id)) return false; store.set('ach/' + a.id, 1); store.earn(a.pay); return true; }
