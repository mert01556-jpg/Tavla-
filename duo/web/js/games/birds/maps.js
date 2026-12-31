// Bölümlerin içeriği ve kurucusu. Satır: v hız, d zorluk, q taşlar. '|' = fener (kontrol noktası). Tohum bölüm numarasıdır: iki telefonda ve her denemede aynı mağara.
import { rng } from '../../core/util.js';
import { Builder, CH } from './chunks.js';

export const BIOMES = [
  { key: 'gecit', title: 'Kristal Geçit', color: '#6fdcf5' }, { key: 'orman', title: 'Mantar Ormanı', color: '#7ff0b2' }, { key: 'kuyu', title: 'Rüzgâr Kuyusu', color: '#8fb6ff' }, { key: 'tunel', title: 'Çöken Tüneller', color: '#ffb36b' }, { key: 'kalp', title: 'Gölgenin Kalbi', color: '#c89bff' },
];
const k = 'kapi', M = {
  // --- 1. Kristal Geçit ---
  1: { v: 150, d: 0, q: ['!uc', ['nefes', { n: 8 }], '!kapi', [k, { n: 3, dy: .5, gap: 1.15 }], '|', '!kes', ['kes', { r: 26 }], ['nefes', { n: 6 }], [k, { n: 3, dy: .7, gap: 1.08 }], ['kes', { r: 26 }], ['nefes', { sek: 'kalp' }]] },
  2: { v: 154, d: .05, q: [[k, { n: 3, dy: .7 }], '!altin', ['altin', { sec: 3 }], ['testere', { n: 4 }], '|', ['kes', {}], ['altin', { sec: 3.4, tw: 1 }], [k, { n: 4 }], ['kes', { n: 2 }]] },
  3: { v: 158, d: .1, q: [['testere', { n: 5 }], '!kaya', ['kaya', { n: 3 }], '|', [k, { n: 4 }], ['bicme', { n: 5 }], '|', ['kaya', { n: 4 }], ['kes', { n: 2 }], ['altin', {}]] },
  4: { v: 160, d: .14, q: [[k, { n: 4, dy: 1.1 }], '!duvar', ['duvar', {}], ['testere', { n: 4 }], '|', ['duvar', { n: 2 }], ['kes', {}], [k, { n: 4 }], '|', ['bicme', { n: 6 }], ['duvar', {}], ['nefes', { sek: 'kalp' }]] },
  5: { v: 164, d: .18, q: ['!yarasa', ['yarasa', { n: 3, k: 1 }], [k, { n: 3 }], ['suru', {}], '|', ['kes', { n: 2 }], ['yarasa', { n: 4 }], '|', ['kaya', { n: 4 }], ['suru', { n: 6 }], ['altin', { sec: 3.4, tw: 1 }]] },
  6: { v: 166, d: .22, q: [['testere', { n: 5 }], '!renk', ['renk', { n: 2, gap: 1.15 }], '|', [k, { n: 4 }], ['renk', { n: 3 }], ['duvar', {}], '|', ['yarasa', { n: 3 }], ['renk', { n: 2 }], ['kes', { n: 2 }]] },
  7: { v: 170, d: .26, q: [['kaya', { n: 4 }], ['kes', { n: 3 }], ['suru', {}], '|', [k, { n: 5, dy: 1.15 }], ['bicme', { n: 7 }], ['renk', { n: 2 }], '|', ['testere', { n: 6 }], ['duvar', { n: 2 }], ['yarasa', { n: 4 }], ['altin', {}]] },
  8: { v: 168, d: .28, boss: 'kralice', hp: 4, q: ['!boss', ['yarasa', { n: 3, k: 1 }], ['kes', { boss: 1 }], '|', ['suru', {}], ['yarasa', { n: 3 }], ['kes', { boss: 1 }], '|', ['testere', { n: 4 }], ['suru', { n: 6 }], ['kes', { boss: 1, mv: 26 }], '|', ['yarasa', { n: 4, vx: 130 }], ['kes', { boss: 1, mv: 30 }], '|', ['suru', { n: 6, vx: 110 }], ['yarasa', { n: 3 }], ['kes', { boss: 1 }], '|', ['yarasa', { n: 4 }], ['kes', { boss: 1 }]] },
  // --- 2. Mantar Ormanı ---
  9: { v: 168, d: .26, q: [[k, { n: 3 }], '!isin', ['isin', { n: 3, a: 40 }], '|', ['kes', { n: 2 }], ['isin', { n: 4 }], ['altin', {}], '|', ['kaya', { n: 4 }], ['isin', { n: 4, a: 70 }], ['kes', {}]] },
  10: { v: 170, d: .3, q: ['!zipla', ['zipla', { n: 2 }], [k, { n: 3 }], ['bicme', { n: 6 }], '|', ['zipla', { n: 3 }], ['yarasa', { n: 3 }], '|', ['isin', { n: 4 }], ['zipla', { n: 2 }], ['duvar', { n: 2 }], ['nefes', {}]] },
  11: { v: 172, d: .34, q: [['isin', { n: 3 }], '!doner', ['doner', { n: 2 }], '|', ['renk', { n: 3 }], ['doner', { n: 2, w: 1.8 }], ['kes', { n: 2 }], '|', ['testere', { n: 6 }], ['doner', { n: 3 }], ['altin', { tw: 1 }]] },
  12: { v: 176, d: .38, q: [['kaya', { n: 4, mv: 40 }], ['isin', { n: 4, a: 70 }], ['suru', {}], '|', ['kes', { n: 3, mv: 34 }], ['zipla', { n: 2 }], ['renk', { n: 2 }], '|', ['doner', { n: 2 }], ['bicme', { n: 8, amp: 90 }], ['isin', { n: 4 }]] },
  13: { v: 178, d: .4, q: ['!serit', ['serit', { n: 3 }], [k, { n: 4 }], '|', ['serit', { n: 5 }], ['kes', { n: 2 }], ['yarasa', { n: 4 }], '|', ['duvar', { n: 2 }], ['serit', { n: 5, k: 1 }], ['doner', { n: 2 }]] },
  14: { v: 180, d: .42, q: [['zipla', { n: 3 }], ['renk', { n: 3 }], ['isin', { n: 4 }], '|', ['altin', { sec: 4, tw: 1 }], ['serit', { n: 4 }], ['kes', { n: 3 }], '|', ['kaya', { n: 5, mv: 50 }], ['suru', { n: 6 }], ['doner', { n: 3 }], ['nefes', { sek: 'kalp' }]] },
  15: { v: 184, d: .45, q: [['testere', { n: 7 }], ['doner', { n: 3, w: 2 }], ['kes', { n: 2, mv: 40 }], '|', ['serit', { n: 5 }], ['duvar', { n: 3 }], ['isin', { n: 5, a: 80 }], '|', ['bicme', { n: 9, amp: 100 }], ['renk', { n: 3 }], ['yarasa', { n: 4 }]] },
  16: { v: 176, d: .42, boss: 'mantar', hp: 5, q: ['!boss', ['serit', { n: 3 }], ['kes', { boss: 1 }], ['isin', { n: 3 }], '|', ['serit', { n: 4 }], ['kes', { boss: 1, mv: 30 }], ['doner', { n: 2 }], '|', ['serit', { n: 5, k: 1 }], ['kes', { boss: 1, mv: 36 }], '|', ['isin', { n: 4, a: 80 }], ['kes', { boss: 1 }], ['serit', { n: 4 }], ['kes', { boss: 1, mv: 40 }], '|', ['serit', { n: 5 }], ['kes', { boss: 1 }], '|', ['doner', { n: 2 }], ['kes', { boss: 1 }]] },
  // --- 3. Rüzgâr Kuyusu ---
  17: { v: 176, d: .38, q: [[k, { n: 3 }], '!ruzgar', ['ruzgar', { n: 3, f: 420 }], '|', ['kes', { n: 2 }], ['ruzgar', { n: 4 }], ['altin', {}], '|', ['yarasa', { n: 3 }], ['ruzgar', { n: 4, f: 600 }], ['duvar', { n: 2 }]] },
  18: { v: 176, d: .4, q: [['testere', { n: 5 }], '!tasi', ['tasi', { who: 'B', n: 2, sec: 3 }], [k, { n: 3 }], '|', ['tasi', { who: 'A', n: 3 }], ['kes', { n: 2 }], ['ruzgar', { n: 3 }], '|', ['tasi', { who: 'B', n: 3 }], ['tasi', { who: 'A', n: 3 }], ['nefes', {}]] },
  19: { v: 180, d: .44, q: [[k, { n: 4, mv: 60 }], '!sapan', ['duvar', { big: 1 }], ['kaya', { n: 4 }], '|', ['duvar', { big: 1, n: 2 }], ['ruzgar', { n: 4 }], ['kes', { n: 2 }], '|', [k, { n: 5, mv: 70 }], ['duvar', { big: 1 }], ['bicme', { n: 8 }]] },
  20: { v: 184, d: .48, q: ['!hortum', ['hortum', { sec: 2.4 }], ['renk', { n: 3 }], ['suru', {}], '|', ['hortum', { sec: 3 }], ['tasi', { n: 3 }], [k, { n: 4, mv: 70 }], '|', ['kes', { n: 3, mv: 40 }], ['hortum', { sec: 3 }], ['duvar', { n: 2 }]] },
  21: { v: 188, d: .5, q: [['ruzgar', { n: 5, f: 600 }], ['doner', { n: 2 }], ['altin', { tw: 1, sec: 3.6 }], '|', ['tasi', { who: 'A', n: 4, sec: 4 }], ['duvar', { big: 1 }], ['yarasa', { n: 5 }], '|', ['renk', { n: 4 }], ['hortum', {}], ['kes', { n: 2 }]] },
  22: { v: 190, d: .53, q: [[k, { n: 6, mv: 80 }], ['bicme', { n: 9, amp: 110 }], ['hortum', {}], '|', ['duvar', { big: 1 }], ['duvar', { n: 2 }], ['tasi', { who: 'B', n: 4, sec: 4 }], '|', ['serit', { n: 5 }], ['ruzgar', { n: 5 }], ['kes', { n: 3 }]] },
  23: { v: 194, d: .56, q: [['kaya', { n: 6, mv: 60 }], ['tasi', { n: 3 }], ['tasi', { n: 3 }], '|', ['hortum', { sec: 3.4, f: 720 }], ['suru', { n: 6 }], ['isin', { n: 5, a: 80 }], '|', ['ruzgar', { n: 5, f: 560 }], ['duvar', { big: 1, n: 2 }], ['renk', { n: 3 }], ['nefes', { sek: 'kalp' }]] },
  24: { v: 186, d: .52, boss: 'yilan', hp: 5, q: ['!boss', ['ruzgar', { n: 3 }], ['kes', { boss: 1, mv: 30 }], ['yarasa', { n: 3 }], '|', ['hortum', { sec: 2.6 }], ['kes', { boss: 1 }], ['tasi', { who: 'A', n: 3 }], '|', ['kes', { boss: 1, mv: 40 }], ['ruzgar', { n: 4, f: 600 }], '|', ['tasi', { who: 'B', n: 3 }], ['kes', { boss: 1, mv: 40 }], ['hortum', {}], '|', ['kes', { boss: 1 }], ['ruzgar', { n: 4 }], ['kes', { boss: 1 }], '|', ['yarasa', { n: 4 }], ['kes', { boss: 1, mv: 30 }]] },
  // --- 4. Çöken Tüneller ---
  25: { v: 186, d: .5, q: [[k, { n: 4 }], '!dusen', ['dusen', { n: 4 }], '|', ['kes', { n: 2 }], ['dusen', { n: 6 }], ['altin', {}], '|', ['testere', { n: 7 }], ['dusen', { n: 6 }], ['duvar', { n: 2 }]] },
  26: { v: 190, d: .54, q: ['!tunel', ['tunel', { n: 9, gap: 1.06 }], ['renk', { n: 3 }], '|', ['tunel', { n: 12 }], ['bicme', { n: 8 }], ['dusen', { n: 5 }], '|', ['duvar', { big: 1 }], ['tunel', { n: 13, amp: 150 }], ['kes', { n: 2 }]] },
  27: { v: 192, d: .57, q: [['dusen', { n: 6 }], '!cene', ['cene', { n: 3 }], ['kaya', { n: 4, mv: 60 }], '|', ['cene', { n: 5 }], ['kes', { n: 3, mv: 40 }], ['suru', {}], '|', ['tunel', { n: 11 }], ['cene', { n: 4 }], ['tasi', { n: 3 }]] },
  28: { v: 196, d: .6, q: ['!hamle', ['hamle', { n: 1, d: -60 }], [k, { n: 4 }], ['duvar', { n: 2 }], '|', ['hamle', { n: 2 }], ['renk', { n: 3 }], ['dusen', { n: 6 }], '|', ['cene', { n: 4 }], ['hamle', { n: 2 }], ['altin', { tw: 1 }]] },
  29: { v: 200, d: .63, q: [['tunel', { n: 12, amp: 140 }], ['serit', { n: 5 }], ['duvar', { big: 1 }], '|', ['cene', { n: 5 }], ['tasi', { n: 4, sec: 4 }], ['kes', { n: 3 }], '|', ['hamle', { n: 2 }], ['dusen', { n: 7 }], ['doner', { n: 3, w: 2 }]] },
  30: { v: 204, d: .66, q: [['ruzgar', { n: 5, f: 560 }], ['tunel', { n: 13, f: .74 }], ['bicme', { n: 10, amp: 110 }], '|', ['hamle', { n: 2 }], ['cene', { n: 5, w: 2.5 }], ['suru', { n: 6 }], '|', ['dusen', { n: 8 }], ['renk', { n: 4 }], ['duvar', { n: 3 }], ['nefes', { sek: 'kalp' }]] },
  31: { v: 208, d: .7, q: [['cene', { n: 6 }], ['kes', { n: 3, mv: 50 }], ['tunel', { n: 14, amp: 150 }], '|', ['hortum', { f: 700 }], ['hamle', { n: 2, d: -10 }], ['tasi', { n: 4, sec: 4 }], '|', ['duvar', { big: 1, n: 2 }], ['isin', { n: 5, a: 90 }], ['dusen', { n: 8 }]] },
  32: { v: 198, d: .6, boss: 'kurt', hp: 6, q: ['!boss', ['hamle', { n: 1, d: -50 }], ['kes', { boss: 1 }], ['tunel', { n: 9 }], '|', ['hamle', { n: 1 }], ['kes', { boss: 1, mv: 34 }], ['dusen', { n: 5 }], '|', ['hamle', { n: 2 }], ['kes', { boss: 1 }], ['cene', { n: 4 }], ['kes', { boss: 1, mv: 40 }], '|', ['tunel', { n: 11 }], ['hamle', { n: 2, d: -10 }], ['kes', { boss: 1 }], '|', ['dusen', { n: 6 }], ['kes', { boss: 1, mv: 40 }], ['hamle', { n: 1 }], '|', ['kes', { boss: 1 }], ['duvar', { n: 2 }], ['kes', { boss: 1 }]] },
  // --- 5. Gölgenin Kalbi ---
  33: { v: 190, d: .55, q: [[k, { n: 3 }], '!gece', ['gece'], [k, { n: 4 }], ['kes', { n: 2 }], '|', ['kaya', { n: 5 }], ['altin', {}], ['testere', { n: 6 }], '|', ['renk', { n: 3 }], ['yarasa', { n: 4 }], ['nefes', {}]] },
  34: { v: 196, d: .62, q: [['gece'], ['isin', { n: 5 }], ['bicme', { n: 9 }], ['gunes'], ['hamle', { n: 2 }], '|', ['gece'], ['tunel', { n: 12 }], ['duvar', { n: 2 }], ['gunes'], '|', ['cene', { n: 5 }], ['gece'], ['kes', { n: 3, mv: 40 }], ['dusen', { n: 6 }]] },
  35: { v: 202, d: .67, q: [['tasi', { n: 4, sec: 4 }], ['gece'], ['doner', { n: 3, w: 1.9 }], ['suru', { n: 6 }], '|', ['ruzgar', { n: 5 }], ['renk', { n: 4 }], ['gunes'], ['duvar', { big: 1, n: 2 }], '|', ['hamle', { n: 2 }], ['gece'], [k, { n: 6, mv: 80 }], ['kes', { n: 2 }]] },
  36: { v: 208, d: .72, q: [['gece'], ['serit', { n: 6 }], ['tunel', { n: 12, f: .74 }], '|', ['tasi', { n: 4, sec: 4 }], ['hortum', { f: 700 }], ['bicme', { n: 10, amp: 110 }], ['gunes'], '|', ['hamle', { n: 3 }], ['cene', { n: 6, w: 2.5 }], ['yarasa', { n: 5 }]] },
  37: { v: 214, d: .78, q: [['dusen', { n: 8 }], ['kes', { n: 4, mv: 50 }], ['gece'], ['cene', { n: 5 }], '|', ['renk', { n: 5 }], ['gunes'], ['hamle', { n: 2, d: 0 }], ['duvar', { big: 1 }], ['duvar', { n: 2 }], '|', ['tunel', { n: 15, amp: 150 }], ['gece'], ['isin', { n: 6, a: 90 }], ['altin', { tw: 1 }]] },
  38: { v: 220, d: .84, q: [['ruzgar', { n: 6, f: 560 }], ['serit', { n: 6 }], ['tasi', { who: 'A', n: 4, sec: 3.8 }], ['tasi', { who: 'B', n: 4, sec: 3.8 }], '|', ['gece'], ['kaya', { n: 5, mv: 45 }], ['testere', { n: 7 }], ['bicme', { n: 11, amp: 120 }], ['gunes'], '|', ['hamle', { n: 3, d: -10 }], ['cene', { n: 6 }], ['kes', { n: 4 }]] },
  39: { v: 228, d: .92, q: [['tunel', { n: 15, f: .76, amp: 150 }], ['renk', { n: 5 }], ['hamle', { n: 2, d: 0 }], '|', ['gece'], ['doner', { n: 4, w: 2.2 }], ['dusen', { n: 8 }], ['duvar', { big: 1, n: 2 }], ['gunes'], '|', ['hortum', { f: 720, sec: 3.6 }], ['cene', { n: 7, w: 2.6 }], ['kes', { n: 4, mv: 54 }], ['nefes', { sek: 'kalp' }]] },
  40: { v: 210, d: .74, boss: 'golge', hp: 8, q: ['!boss', ['yarasa', { n: 4 }], ['kes', { boss: 1 }], ['serit', { n: 4 }], '|', ['kes', { boss: 1, mv: 40 }], ['gece'], ['tunel', { n: 10 }], ['kes', { boss: 1 }], ['gunes'], '|', ['hamle', { n: 2 }], ['kes', { boss: 1, mv: 46 }], ['tasi', { n: 3 }], '|', ['hortum', {}], ['kes', { boss: 1, mv: 46 }], ['gece'], ['doner', { n: 2 }], ['kes', { boss: 1 }], ['gunes'], '|', ['cene', { n: 4 }], ['hamle', { n: 2, d: 0 }], ['kes', { boss: 1 }], ['duvar', { big: 1 }], '|', ['kes', { boss: 1, mv: 50 }], ['serit', { n: 5 }], ['kes', { boss: 1 }], '|', ['ruzgar', { n: 4 }], ['kes', { boss: 1 }], ['dusen', { n: 5 }], ['kes', { boss: 1 }]] },
};
export const COUNT = Object.keys(M).length;
export const biomeOf = n => Math.min(4, (n - 1) / 8 | 0);

function run(B, list) { for (const c of list) { if (c === '|') B.cp(); else if (typeof c === 'string') B.tip(c.slice(1)); else { const x0 = B.x; CH[c[0]](B, c[1] || {}); (B.parts ||= []).push([c[0], x0, B.x]); } } }
const wrapUp = (B, o) => { B.ents.sort((a, b) => a.x - b.x); return Object.assign(B, o); };

/** Yolculuk bölümü */
export function level(n) { const m = M[n], B = new Builder(rng('kuş' + n), { d: m.d, v: m.v }); run(B, m.q); const goal = B.end(); return wrapUp(B, { n, mode: 'yol', biome: biomeOf(n), goal, boss: m.boss ? { ty: m.boss, hp: m.hp } : null }); }

// ---------- Sonsuz ----------
export const TWISTS = [
  { key: 'firtina', t: 'Fırtına Haftası', d: 'Rüzgâr hiç dinmiyor', ic: 'waves', w: { ruzgar: 4, hortum: 4, tasi: 2 } }, { key: 'yarasa', t: 'Yarasa Haftası', d: 'Mağaranın sahipleri uyandı', ic: 'moon', w: { yarasa: 5, suru: 5 } }, { key: 'makas', t: 'Makas Haftası', d: 'Bağınız bileylendi: kesmeler çift puan', ic: 'zap', w: { kes: 5, bicme: 5, renk: 2 } },
  { key: 'gece', t: 'Karanlık Hafta', d: 'Işık yalnız ikinizden gelir', ic: 'eye-off', w: { gece: 6 } }, { key: 'isin', t: 'Işın Haftası', d: 'Mantarlar bu hafta sinirli', ic: 'flashlight', w: { isin: 4, serit: 4, doner: 4 } }, { key: 'cokus', t: 'Çöküş Haftası', d: 'Tavana güvenme', ic: 'layers', w: { tunel: 4, dusen: 4, cene: 3 } }, { key: 'altin', t: 'Altın Hafta', d: 'Altınlar her yerde, tamah etme', ic: 'gem', w: { altin: 6, nefes: 2 } },
];
/** Pazartesi başlayan hafta numarası */
export const weekNo = ms => Math.floor((ms / 864e5 + 3) / 7);
export const twistOf = w => TWISTS[((w * 5) % TWISTS.length + TWISTS.length) % TWISTS.length];
const POOL = [ // [taş, en düşük zorluk, ağırlık, seçenekler]
  ['kapi', 0, 5, r => ({ n: r.int(3, 5) })], ['testere', 0, 3, r => ({ n: r.int(4, 7) })], ['kes', 0, 4, r => ({ n: r.int(1, 3) })], ['altin', 0, 2, r => ({ tw: r.int(0, 1) })], ['bicme', .06, 3, r => ({ n: r.int(5, 9) })], ['kaya', .06, 3, r => ({ n: r.int(3, 5) })], ['duvar', .08, 3, r => ({ n: r.int(1, 2) })], ['yarasa', .1, 3, r => ({ n: r.int(3, 4) })], ['suru', .1, 2, () => ({})], ['renk', .16, 3, r => ({ n: r.int(2, 4) })], ['isin', .2, 2, r => ({ n: r.int(3, 5) })], ['zipla', .2, 1, r => ({ n: r.int(2, 3) })], ['doner', .26, 2, r => ({ n: r.int(2, 3) })], ['ruzgar', .26, 2, r => ({ n: r.int(3, 5) })], ['serit', .3, 2, r => ({ n: r.int(3, 5) })], ['tasi', .3, 2, r => ({ n: r.int(2, 4) })], ['duvarB', .34, 2, () => ({ big: 1 })], ['dusen', .36, 2, r => ({ n: r.int(4, 7) })], ['hortum', .4, 2, () => ({})], ['tunel', .42, 2, r => ({ n: r.int(8, 13) })], ['cene', .46, 2, r => ({ n: r.int(3, 5) })], ['hamle', .48, 2, r => ({ n: r.int(1, 2) })], ['gece', .3, 1, () => ({})],
];
/** Sonsuz mağara: haftanın tohumundan parça parça uzar (extend(x)) */
export function endless(week) {
  const r = rng('sonsuz' + week), tw = twistOf(week), B = new Builder(r, { d: .02, v: 158 }); let last = '', i = 0;
  Object.assign(B, { n: 0, mode: 'sonsuz', biome: 0, goal: Infinity, boss: null, twist: tw, week, biomes: [{ x: 0, b: 0 }] }); const order = [0, ...r.shuffle([1, 2, 3, 4])];
  const one = () => {
    const L = POOL.filter(p => p[1] <= B.d + .03 && p[0] !== last), W = L.map(p => p[2] + (tw.w[p[0]] || 0)), S = W.reduce((a, b) => a + b, 0); let q = r() * S, j = 0; while ((q -= W[j]) > 0) j++; const p = L[j]; last = p[0];
    if (p[0] === 'gece') { B._dk ? CH.gunes(B) : CH.gece(B); } else CH[p[0] === 'duvarB' ? 'duvar' : p[0]](B, p[3](r)); i++;
    if (i % 4 === 0) { if (B._dk && r.chance(.6)) CH.gunes(B); B.cp(); } if (i % 6 === 0) { const b = order[(i / 6) % 5]; B.biomes.push({ x: B.x, b }); }
    B.d = Math.min(1, .02 + i * .017); B.speed(Math.min(250, 158 + i * 1.75));
  };
  B.extend = x => { let ch = false; while (B.x < x) { one(); ch = true; } if (ch) B.ents.sort((a, b) => a.x - b.x); return ch; }; B.extend(2600); return B;
}
export const METER = 12; // birim → metre

// ---------- Kapışma ----------
/** Kapışma turu: ikisine de aynı mağara; ışıklar ilk dokunanın. round ilerledikçe hızlanır */
export function duel(seed, round, len = 60) {
  const r = rng(seed + 'kap' + round), B = new Builder(r, { d: .12 + round * .1, v: 172 + round * 10, vs: true }), pool = [['kapi', r => ({ n: r.int(3, 4), gap: 1.18 })], ['testere', r => ({ n: r.int(4, 5) })], ['kaya', r => ({ n: r.int(3, 4) })], ['yarasa', r => ({ n: 3 })], ['duvar', () => ({ n: 1 })], ['zipla', () => ({ n: 2 })], ['ruzgar', () => ({ n: 3, f: 420 })], ['isin', () => ({ n: 3, a: 50, gap: 1.25 })], ['nefes', () => ({ n: 8 })], ['dusen', () => ({ n: 4 })]], TY = ['miknatis', 'kement', 'golge', 'kalkan'];
  let last = -1, i = 0; const end = 2.6 + len; B.speed(B.v); while (B.T(B.x) < end) { let j; do j = r.int(0, pool.length - 1); while (j === last); last = j; const x0 = B.x; CH[pool[j][0]](B, pool[j][1](r)); if (i % 2) { const x = B.x - B.s(.1), y = B.y; B.add('pw', x, { y: y + r.range(-30, 30), ty: r.pick(TY) }); B.knot(x, y); B.x += B.s(.55); } else { const x = B.x + B.s(.1); B.add('orb', x, { y: B.y + r.range(-70, 70), c: 'G', big: 1 }); B.total++; B.x += B.s(.5); } void x0; i++; if (i % 4 === 0) B.speed(B.v + 6); }
  return wrapUp(B, { n: 0, mode: 'vs', biome: [2, 0, 4, 1, 3][round % 5], goal: B.tr.X(end), len, boss: null });
}
