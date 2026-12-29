// Ezgiler ve bölüm betikleri → build(level) her iki telefonda aynı dünyayı kurar.
import { rng, clamp } from '../../core/util.js';

export const SPAN = 18; // perde 0..1 = 18 yarım ses
/** Yarım ses dizileri; “*2” süre çarpanı. min: minör (ilgili minör ton) */
const M = {
  yildiz: ['Küçük Yıldız', '0 0 7 7 9 9 7*2 5 5 4 4 2 2 0*2 7 7 5 5 4 4 2*2 7 7 5 5 4 4 2*2'],
  ode: ['Neşeye Övgü', '4 4 5 7 7 5 4 2 0 0 2 4 4*1.5 2 2*2 4 4 5 7 7 5 4 2 0 0 2 4 2*1.5 0 0*2'],
  tembel: ['Tembel Çocuk', '0 2 4 0 0 2 4 0 4 5 7*2 4 5 7*2 7 9 7 5 4 0*1.5 7 9 7 5 4 0*1.5'],
  ninni: ['Brahms’ın Ninnisi', '4 4 7*2 4 4 7*2 4 7 12 11 9 9 7*1.5 2 4 5 2 2 4 5*2 2 5 11 9 7 11 12*2'],
  kanon: ['Pachelbel Kanonu', '16 14 12 11 9 7 9 11 12 11 9 7 5 4 5 2 0 4 7 5 4 0 4 2 0'],
  sabah: ['Sabah Ezgisi', '7 4 2 0 2 4 7 4 2 0 2 4 2 4 7 4 7 9 4 9 7 4 2 0*2'],
  dunya: ['Yeni Dünya’dan', '4 7 7*2 4 2 0*2 2 4 7 4 2*2 4 7 7*2 4 2 0*2 2 4 2 0 0*2 9 12 12*2 11 7 9*2'],
  koral: ['Bach’ın Korali', '0 2 4 7 5 5 9 7 7 12 11 12 7 4 0 2 4 5 7 9 7 5 4 2 4 0*2'],
  gece: ['Sessiz Gece', '7 9 7 4*2 7 9 7 4*2 14 14 11*2 12 12 7*2 9 9 12 11 9 7 9 7 4*2'],
  bahar: ['Vivaldi’nin Baharı', '0 4 4 4 2 0 7*2 7 5 4 4 4 2 0 7*2 7 5 4 5 7 5 4 2*2'],
  menuet: ['Menuet', '7 0 2 4 5 7 0 0 9 5 7 9 11 12 0 0 5 7 5 4 2 4 5 4 2 0 2 4 2 0*2'],
  kugu: ['Kuğu Gölü', '7*2 0 2 3 5 7*1.5 3 7*1.5 3 7*1.5 0 3 0 -4 3 0*2 5 3 2*1.5 0', 1],
  yesil: ['Greensleeves', '0 3 5 7 8 7 5 2 -2 0 2 3 0 0 -1 0 2 -1 -5*1.5 0 3 5 7 8 7 5 2 -2 0 2 3 2 0 -1 0*2', 1],
  panayir: ['Panayır Yolu', '0 0 7 7 2 3 2 0*2 7 10 12 10 7 9 5 7*2 12 12 10 7 7 5 3 2 0 -2 0*2', 1],
  elise: ['Elise İçin', '12 11 12 11 12 7 10 8 5*2 -4 0 5 7*2 0 4 7 8*2 0 12 11 12 11 12 7 10 8 5*2', 1],
  folia: ['La Folia', '0 0 -1 0 2 2 0 2 3 3 2 3 2 0 -1*2 0 0 -1 0 2 0 2 3 2 0 -1 0*2', 1],
  sonat: ['Mozart Sonatı', '4 5 4 7 7 2 4 2 5 5 0 2 4 7 5 4 2*2 4 5 4 7 7 2 4 2 5 5 0 2 4 5 2 0*2'],
};
/** Mağara: müzik, kök nota frekansı, palet: [gök üst, gök alt, kaya karanlık, sol ışık, sağ ışık, iç ışık] */
export const CAVES = [
  { id: 0, music: 'calm', root: 164.81, pal: { top: '#0a1536', bot: '#2a1a4c', amb: '#1a2a62', la: '#4a9be8', lb: '#b45fc0', core: '#7f8df0', cr: '#6fdcf5', cr2: '#ff8fc4', far: '#24386e' } },
  { id: 1, music: 'night', root: 207.65, pal: { top: '#140d3a', bot: '#3a1458', amb: '#2c1c66', la: '#7d74f2', lb: '#d45fd0', core: '#a884ff', cr: '#b79bff', cr2: '#ff9be0', far: '#3b2a78' } },
  { id: 2, music: 'mystery', root: 146.83, pal: { top: '#04202c', bot: '#0f2f45', amb: '#0b3a44', la: '#2fc7b4', lb: '#6f86d8', core: '#5fe3b8', cr: '#6ff5cf', cr2: '#a9b8ff', far: '#114a55' } },
  { id: 3, music: 'sky', root: 155.56, pal: { top: '#24102c', bot: '#5a2030', amb: '#4a1c34', la: '#c76a8a', lb: '#ff8a4a', core: '#ffb072', cr: '#ffc27a', cr2: '#ff7f8a', far: '#6a2c40' } },
  { id: 4, music: 'dream', root: 164.81, pal: { top: '#050922', bot: '#141a4a', amb: '#141c50', la: '#4f7dff', lb: '#a46bff', core: '#9aa8ff', cr: '#9fd0ff', cr2: '#e3a6ff', far: '#1c2660' } },
];
/* Betik harfleri
   n: yıldızlar · p: sarkıt+yıldız · m: hareketli sarkıt · v: yarım harita (3'erli, bir sende bir onda) · u: yarım harita + sarkıt
   g[3|5|8|1][x]: kapı (aralık; x: partnerin çizgisini sen görürsün) · r: titreşim kristali · e/E: yankı bölümü (A/B önce söyler)
   w/W: rüzgâr / çapraz rüzgâr (W sarkıtlı) · d/D: karanlık / karanlık+sarkıt · V: karanlık yarım harita · q: ürkek ışıklar · L/S: güç / fısıltı kapısı
   B: Yankı gelir · y: ses dalgası · Y: Yankı'yla düet · C: Yankı'nın kalbi */
const S = [ // [ezgi, hız m/sn, vuruş sn, tolerans, geçit yarı açıklığı, betik]
  ['sabah', 4, 1.9, .15, .22, 'g1 n6 g1 n5'], ['yildiz', 4.2, 1.6, .14, .21, 'n14 g1 n12'], ['ode', 4.3, 1.6, .135, .2, 'n5 p4 n4 g1 p6 n4'], ['tembel', 4.3, 1.5, .13, .19, 'n6 g5 p4 n4 g8 n5 p3'],
  ['ninni', 4.4, 1.5, .13, .19, 'n6 r p4 n4 g5 n4 r n4'], ['koral', 4.5, 1.35, .125, .18, 'n6 g5 p4 g5 n5 r p4 g5 n3'], ['dunya', 4.7, 1.35, .125, .175, 'n6 p5 g8 n6 r p6 g5 n5'], ['kugu', 4.6, 1.35, .125, .19, 'n5 p4 g5 B y4 C y4 C y5 C n4'],
  ['tembel', 4.6, 1.35, .12, .18, 'n5 e3 p4 E3 n5 e4 p3 E4 n4'], ['kanon', 4.7, 1.3, .12, .175, 'n6 g8 p4 g5 n4 g8 p4 r n3'], ['yesil', 4.7, 1.35, .12, .175, 'n5 m4 g5 m5 n4 r m4 n4'], ['gece', 4.6, 1.4, .12, .18, 'v9 g5 v9 r v8 n3'],
  ['folia', 4.8, 1.3, .115, .175, 'e4 n5 E4 m4 g8 e4 p4 E4 n4'], ['bahar', 4.9, 1.2, .115, .17, 'n6 r r p5 g5 m4 r r n6 r n3'], ['menuet', 5.3, 1.1, .115, .17, 'n8 p6 g8 m5 n6 g5 p6 n5'], ['panayir', 4.9, 1.25, .115, .18, 'n5 m4 B Y3 C y5 Y3 C y5 Y4 C n5'],
  ['dunya', 4.8, 1.35, .115, .175, 'n5 w6 g5 w6 r w5 n4'], ['koral', 5.4, 1.15, .11, .165, 'n9 p6 g5 w7 e4 m6 g8 n8 r p7 w6 g5 n8'], ['ode', 5, 1.2, .115, .17, 'n5 L w6 p4 L g8 w6 r n4'], ['ninni', 4.8, 1.3, .115, .175, 'n5 g5x p4 g8x n5 w4 g5x n4'],
  ['kugu', 5, 1.25, .11, .175, 'n4 W5 g5 W5 L p4 r W5 n4'], ['tembel', 5, 1.2, .11, .17, 'n4 E4 w5 e5 m4 E5 p4 e5 n4'], ['yesil', 5.2, 1.15, .11, .165, 'n5 W6 g8x m5 W5 r L p5 v6 n4'], ['folia', 5.1, 1.2, .11, .175, 'n4 w5 B y5 Y4 C w4 L y5 Y4 C y5 r C n5'],
  ['gece', 4.8, 1.35, .115, .18, 'n5 q5 g5 q5 p4 r q5 n3'], ['sabah', 4.9, 1.25, .11, .175, 'n5 S q5 p4 L g8 S q4 m4 n4'], ['sonat', 5.1, 1.15, .11, .17, 'n6 g3 p5 g5 m4 g3 q4 g8 r n5'], ['panayir', 5, 1.25, .11, .17, 'v6 g3x u6 S v6 g5x u6 n3'],
  ['bahar', 5.3, 1.15, .11, .17, 'n4 W5 S q5 L W5 g3 m4 S n5'], ['kanon', 5.1, 1.2, .105, .17, 'e5 n5 r E5 g3 v6 r e5 g8 E5 n4'], ['menuet', 5.7, 1.05, .11, .165, 'n6 m6 g5 u6 m6 L p6 g3 m5 n5'], ['elise', 5.2, 1.15, .11, .17, 'n5 B y6 S C q4 y5 Y5 C L y6 S C n6'],
  ['yildiz', 4.8, 1.35, .115, .18, 'n5 d6 g5 d6 r d6 n4'], ['folia', 5, 1.25, .11, .175, 'n4 D6 g8 D5 L m4 D6 r n4'], ['ninni', 5, 1.25, .11, .175, 'd5 q4 L D5 S q4 g3 d5 S L n4'], ['gece', 5, 1.25, .11, .175, 'n4 V6 g5x V6 r u6 g8x V6 n3'],
  ['sonat', 5.6, 1.05, .105, .165, 'n8 m5 W5 g3 v6 r e5 p6 g5 q4 n8 E5 n4'], ['koral', 5.4, 1.1, .1, .165, 'n5 g3 p4 g5 u6 g8 D5 g3x W4 g5x m4 g8x r n5'], ['elise', 5.6, 1.08, .105, .165, 'n5 W5 e5 D6 g8x q4 L V6 r m5 S E5 u6 g3 n5'], ['ode', 5.4, 1.12, .105, .175, 'n6 g8 B y6 Y4 C W4 g3x D4 Y5 C y6 Y5 C r r n8'],
];
export const COUNT = S.length;
const LANES = [.1, .3, .5, .7, .9];
export const lanes = LANES;

export function build(level) {
  const n = clamp(level | 0, 1, S.length), [mk, V, beat, tol, gap, script] = S[n - 1], ci = (n - 1) / 8 | 0, cave = CAVES[ci], R = rng('dalga' + n), mel = M[mk];
  const notesT = mel[1].split(' ').map(x => { const [s, d] = x.split('*'); return { s: +s, d: +(d || 1) }; }), lo = Math.min(...notesT.map(x => x.s)), hi = Math.max(...notesT.map(x => x.s)), off = Math.round((SPAN - lo - hi) / 2);
  const P = s => (s + off) / SPAN, f0 = cave.root * 2 ** ((mel[2] ? -3 : 0) / 12 - off / 12), scale = (mel[2] ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(s => ((s + off) % 12 + 12) % 12);
  const notes = [], rocks = [], stops = [], zones = []; let x = V * 2.6, mi = 0, last = .5, bossN = 0, vr = 0, heartY = 0;
  const zone = (t, x0, extra) => zones.push({ t, x0: x0 - V * .5, x1: x, ...extra });
  const fly = (k, f = {}) => { const x0 = x; for (let i = 0; i < k; i++) {
    const m = notesT[mi++ % notesT.length], y = P(m.s), dt = Math.max(beat * .85, beat * m.d ** .8) + Math.abs(y - last) * .55; x += V * dt; last = y; const see = f.half ? ((i / 3 | 0) + vr) % 2 ? 'B' : 'A' : null;
    const mv = f.mv && (i % 2 === 0 || n > 20) ? { a: .1 + .02 * ci, w: 1.5 + R() * .5, p: R() * 6.28 } : null; notes.push({ x, y, s: m.s, d: m.d, see, mv, shy: !!f.shy, i: notes.length });
    if (f.rock === 1 || (f.rock === 2 && i % 2 === 1)) { const g = gap * (1 + (R() - .5) * .18), c = clamp(y + (R() - .5) * .05, .06, .94); rocks.push({ x, lo: c - g, hi: c + g, mv, see, v: R.int(0, 2), v2: R.int(0, 2), pulse: !!f.pulse, i: rocks.length }); } }
    if (f.half) vr++; return x0; };
  const stop = o => { x += V * 1.9; stops.push({ x, i: stops.length, ...o }); x += V * .5; };
  const rel = [0, 5, 7, 2, 4]; let flip = R.chance(.5);
  const inScale = s => scale.includes(((s + off) % 12 + 12) % 12), tones = Array.from({ length: 23 }, (_, i) => i - 7).filter(inScale);
  /** Durağın hedefi oyuncunun bulunduğu yerden (last) ve başlangıç hizasından (.5) belirgin uzakta olsun: kapı kendiliğinden açılmasın */
  const away = (c, f) => { const d = r => Math.min(Math.abs(f(r) - last), Math.abs(f(r) - .5) + .04), ok = c.filter(r => d(r) >= .15); return R.pick(ok.length ? ok : [c.reduce((a, b) => d(b) > d(a) ? b : a)]); };
  for (const t of script.split(' ')) {
    const c = t[0], num = parseInt(t.slice(1)) || 0;
    if (c === 'n') fly(num); else if (c === 'p') fly(num, { rock: 1 }); else if (c === 'm') fly(num, { rock: 1, mv: 1 }); else if (c === 'v') fly(num, { half: 1 }); else if (c === 'u') fly(num, { half: 1, rock: 2 });
    else if (c === 'w' || c === 'W') zone('wind', fly(num, { rock: c === 'W' ? 2 : 0 }), { cross: c === 'W' || n === 21, f: n < 20 ? .85 : 1, ph: R() * 6 });
    else if (c === 'd' || c === 'D' || c === 'V') zone('dark', fly(num, { rock: c === 'D' ? 1 : 2, half: c === 'V' ? 1 : 0 }));
    else if (c === 'q') zone('shy', fly(num, { shy: 1 }));
    else if (c === 'y') fly(num, { rock: 1, pulse: 1 });
    else if (c === 'g') { const iv = { 1: 0, 3: 4, 5: 7, 8: 12 }[num], mn = t.endsWith('x') ? .2 : .06, cand = rel.filter(r => { const a = P(r), b = P(r + iv); return a >= mn && b <= .95 && (num !== 3 || (mel[2] ? r === 3 || r === 8 : r === 0 || r === 5 || r === 7)); }); if (mel[2] && num === 3) cand.push(...[-4, 3, 8, 10].filter(r => P(r) >= mn && P(r + 4) <= .95)); const c0 = cand.length ? cand : [clamp(Math.ceil(mn * SPAN) - off, 1 - off, 17 - off - iv)], lo = P(iv ? R.pick(c0) : away(tones.filter(r => P(r) > .14 && P(r) < .88), P)), hi = lo + iv / SPAN; flip = !flip;
      stop({ k: 'gate', iv: iv ? num : 0, a: iv && flip ? hi : lo, b: iv && flip ? lo : hi, cross: t.endsWith('x') }); last = (lo + hi) / 2; }
    else if (c === 'r') { const y = P(away(tones.filter(s => P(s) > .14 && P(s) < .86), P)); stop({ k: 'reso', y }); last = y; }
    else if (c === 'e' || c === 'E' || c === 'Y') { const seq = []; let p = -1; for (let i = 0; i < num; i++) { let q; do q = R.int(0, 4); while (q === p || (i && Math.abs(q - p) > 3)); seq.push(p = q); } stop({ k: 'echo', seq, lead: c === 'Y' ? null : c === 'e' ? 'A' : 'B' }); last = .5; }
    else if (c === 'L' || c === 'S') { stop({ k: 'pow', loud: c === 'L' }); }
    else if (c === 'B') { x += V * 1.2; zones.push({ t: 'boss', x0: x, x1: 1e9 }); }
    else if (c === 'C') { const y = [.3, .5, .72].filter(v => v !== heartY).reduce((a, b) => Math.abs(b - last) > Math.abs(a - last) ? b : a); heartY = y; stop({ k: 'heart', y, n: bossN++, mv: ci > 0 ? { a: .07 + ci * .012, w: .8 + ci * .06, p: R() * 6 } : null }); last = y; }
  }
  const goal = Math.ceil((x + V * 2.4) / 10) * 10; const bz = zones.find(z => z.t === 'boss'); if (bz) { const h = stops.filter(s => s.k === 'heart').pop(); bz.x1 = h.x + V * 1.5; }
  return { n, ci, cave, V, beat, tol, gap, notes, rocks, stops, zones, goal, f0, scale, off, minor: !!mel[2], melody: mel[0], boss: bz ? bossN : 0, drain: [.45, .55, .65, .75, .75, .8, .85, .8][n - 1] ?? [0, 1, 1.35, 1.7, 2][ci], heal: [1, .9, .75, .65, .55][ci], sync: [78, 80, 82, 84, 85][ci], want: Math.ceil(notes.length * .85), hitR: [.095, .088, .082, .078, .075][ci], lives: ci ? 1 : 2, holdT: ci > 2 ? 1.1 : .9 };
}
/** Hareketli nesnenin o anki sapması */
export const drift = (o, t) => o.mv ? o.mv.a * Math.sin(t * o.mv.w + o.mv.p) : 0;
/** Rüzgâr: rolün dalgasına eklenen kayma (güç arttıkça azalır) */
export function wind(L, d, t, role, a) {
  let w = 0; for (const z of L.zones) if (z.t === 'wind' && d > z.x0 && d < z.x1) { const e = Math.min(1, (d - z.x0) / 4, (z.x1 - d) / 4); w = e * z.f * (.65 * Math.sin(t * .9 + z.ph) + .35 * Math.sin(t * 1.7 + z.ph * 2)) * (z.cross && role === 'B' ? -1 : 1); }
  return w * .24 * (1 - .85 * a);
}
/** Nota yakalama yarıçapı: güçlü söylemek yıldızları çeker (karşılığında ışık harcar) */
export const reach = (L, amp) => L.hitR * (1 + Math.max(0, amp - .5) * .8);
export const zoneAt = (L, t, d) => { for (const z of L.zones) if (z.t === t && d >= z.x0 && d <= z.x1) return z; return null; };
/** 0..1 bölge yoğunluğu (yumuşak geçişli) */
export const zoneK = (L, t, d, m = 5) => { let k = 0; for (const z of L.zones) if (z.t === t) k = Math.max(k, clamp(Math.min((d - z.x0 + m) / m, (z.x1 + m - d) / m))); return k; };
/** Perdeyi (0..1) gamdaki en yakın notaya çeker → frekans */
export function quant(L, p) { const s = p * SPAN; let b = 0, bd = 99; for (let i = Math.floor(s) - 2; i <= s + 2; i++) { if (!L.scale.includes(((i % 12) + 12) % 12)) continue; const e = Math.abs(i - s); if (e < bd) { bd = e; b = i; } } return b; }
export const freqOf = (L, semi) => L.f0 * 2 ** (semi / 12);
