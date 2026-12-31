// Mağaranın yapı taşları. Her taş engelleri, ışıkları ve iki kuşun önerilen yolunu (knot) koyar; yol, botun ve çözülebilirlik sınavının kullandığı çizgidir.
import { H, Track } from './world.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, MID = H / 2;

export class Builder {
  /** d: zorluk 0..1 · v: hız (birim/sn) */
  constructor(rng, { d = 0, v = 165, vs = false, orbs = true } = {}) { this.r = rng; this.d = d; this.v = v; this.vs = vs; this.orbs = orbs; this.tr = new Track(v); this.x = v * 3; this.y = MID; this.ents = []; this.zones = []; this.knots = [{ x: 0, a: MID - 30, b: MID + 30 }]; this.dash = []; this.cps = [0]; this.tips = []; this.marks = []; this.nid = 0; this.total = 0; this.bossHp = 0; this.side = 1; }
  // --- yardımcılar ---
  s(t) { return t * this.v; } T(x) { return this.tr.T(x); }
  gap(k = 1) { return lerp(214, 146, this.d) * k; }
  sec(k = 1) { return lerp(1.62, 1.16, this.d) * k; }
  speed(v) { this.v = v; this.tr.speed(this.x, v); }
  add(k, x, o = {}) { const e = { id: this.nid++, k, x, t: this.T(x), ...o }; this.ents.push(e); return e; }
  zone(k, x0, x1, o = {}) { const z = { k, x0, x1, t0: this.T(x0), t1: this.T(x1), ...o }; this.zones.push(z); return z; }
  knot(x, a, b = a) { a = clamp(a, 62, H - 62); b = clamp(b, 62, H - 62); this.knots.push({ x, a, b }); }
  dashAt(x, w = 'AB', sling) { this.dash.push({ x, w, sling }); }
  tip(k) { this.tips.push({ x: this.x - this.s(.9), k }); }
  /** Bir sonraki merkez: en az lo, en çok hi kadar uzakta, sınırlar içinde */
  next(lo, hi, a = 170, b = H - 170) { const r = this.r; let y; for (let i = 0; i < 12; i++) { y = this.y + (r.chance(.5) ? 1 : -1) * r.range(lo, hi); if (y >= a && y <= b) return this.y = y; } return this.y = clamp(y, a, b); }
  path(x, w) { const K = this.knots; let i = 0, j = K.length - 1; while (i < j) { const m = i + j + 1 >> 1; if (K[m].x <= x) i = m; else j = m - 1; } const p = K[i], q = K[i + 1] || p; if (q === p) return p[w]; const t = clamp((x - p.x) / (q.x - p.x), 0, 1); return lerp(p[w], q[w], t * t * (3 - 2 * t)); }
  orb(x, y, c) { this.total++; return this.add('orb', x, { y, c }); }
  /** Yol boyunca ışık: x0..x1, her sec saniyede bir. gold: iki kuşun arasındaki bağla toplanan altınlar */
  trail(x0, x1, { sec = .34, gold = 0, skip = 0 } = {}) { if (!this.orbs) return; const st = this.s(sec); let i = 0; for (let x = x0; x <= x1; x += st, i++) { if (skip && i % skip === skip - 1) continue; const a = this.path(x, 'a'), b = this.path(x, 'b'), sp = Math.abs(a - b); if (this.vs) { this.orb(x, (a + b) / 2 + (i % 2 ? 26 : -26), 'N'); continue; } if (sp > 90) { this.orb(x, a, 'A'); this.orb(x, b, 'B'); if (gold && i % gold === 0) this.orb(x + st / 2, (a + b) / 2, 'G'); } else this.orb(x, (a + b) / 2 + (i % 2 ? 24 : -24), i % 2 ? 'B' : 'A'); } }
  spikes(x, y, gap, o = {}) { const a = this.add('spike', x, { y: y - gap / 2, up: true, v: this.r.int(0, 2), ...o }), b = this.add('spike', x, { y: y + gap / 2, up: false, v: this.r.int(0, 2), ...o }); return [a, b]; }
  cp() { this.cps.push(this.x); this.marks.push({ x: this.x, y: this.y }); this.x += this.s(1.1); }
  end() { this.x += this.s(1.2); return this.x; }
}

export const CH = {
  /** Nefes payı: ışıklardan şekil */
  nefes(B, { sek = 'dalga', n = 9 } = {}) {
    const x0 = B.x, st = B.s(.3); B.knot(x0, B.y);
    if (sek === 'kalp') { const c = B.y = MID, k = 118, X = x0 + B.s(1.5); for (let i = 0; i < 18; i++) { const t = i / 18 * 6.283, px = 16 * Math.sin(t) ** 3 / 16, py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15; B.orb(X + px * k * 1.05, c + py * k, i > 0 && i < 9 ? 'B' : i > 9 ? 'A' : 'G'); } B.knot(X - k, c - 90, c + 90); B.knot(X, c - 105, c + 105); B.knot(X + k, c - 80, c + 80); B.x = X + k + B.s(.8); return; }
    for (let i = 0; i < n; i++) B.knot(x0 + st * (i + 1), B.y + Math.sin((i + 1) / n * 6.283) * 86); const x1 = x0 + st * n; B.trail(x0 + st, x1, { sec: .3 }); B.x = x1 + B.s(.5);
  },
  /** Sarkıt kapıları */
  kapi(B, { n = 4, dy = 1, gap = 1, sec = 1, mv = 0, w = 1.7 } = {}) {
    const S = B.s(B.sec(sec)), x0 = B.x; for (let i = 0; i < n; i++) { const g = B.gap(gap), y = B.next(70 * dy, 210 * dy), x = B.x; const o = mv ? { mv: { a: mv, w, p: 0 } } : {}; B.spikes(x, y, g, o); B.knot(x - 20, y); B.knot(x + 26, y); B.x += S; } B.trail(x0 + S * .5, B.x - S, { sec: .36, skip: 5 }); },
  /** Bir üstten bir alttan: uzun dişler */
  testere(B, { n = 5, der = 1, sec = 1 } = {}) { const S = B.s(B.sec(1.02 * sec)), x0 = B.x; let up = B.y > MID; for (let i = 0; i < n; i++) { const m = lerp(12, 48, B.d) * der, y = up ? MID + m : MID - m; B.add('spike', B.x, { y, up, v: B.r.int(0, 2) }); B.y = up ? y + 92 : y - 92; B.knot(B.x, B.y); B.x += S; up = !up; } B.trail(x0, B.x - S, { sec: .3 }); },
  /** Kesme kristali → arkasındaki kapı. n kristalin hepsi kesilirse kapı ardına kadar açılır, yoksa daracık kalır */
  kes(B, { n = 1, r = 30, gap = 1.25, boss = 0, mv = 0 } = {}) {
    const need = [], G = B.s(1.12), x0 = B.x; for (let i = 0; i < n; i++) { const y = B.next(20, 110, 250, H - 250), sp = r + lerp(74, 60, B.d); if (B.r.chance(i ? .3 : .5)) B.side *= -1; const e = B.add('lock', B.x, { y, r, boss, ...(mv ? { mv: { a: mv, w: 1.9, p: B.r() * 6 } } : {}) }); need.push(e.id); if (boss) B.bossHp++; const a = y - sp * B.side, b = y + sp * B.side; B.knot(B.x - B.s(.24), a, b); B.knot(B.x + B.s(.2), a, b); B.x += G; }
    if (!boss) { const y = B.y, x = B.x + B.s(.42); B.add('gate', x, { y, gap: B.gap(gap), shut: 104, need }); B.knot(x - 14, y); B.knot(x + 20, y); B.x = x + B.s(.95); } else B.x += B.s(.5); B.trail(x0 - B.s(.4), B.x - B.s(.5), { sec: .33 }); return need; },
  /** Uzun ayrı yollar: birer sıra kristal, bağla biçilir */
  bicme(B, { n = 6, r = 20, sec = .42, amp = 60 } = {}) { const S = B.s(sec), x0 = B.x, y0 = clamp(B.y, 280, H - 280), p = B.r() * 6; if (B.r.chance(.5)) B.side *= -1; for (let i = 0; i < n; i++) { const y = y0 + Math.sin(p + i * .75) * amp, sp = r + 62; B.add('lock', B.x, { y, r }); B.knot(B.x, y - sp * B.side, y + sp * B.side); B.x += S; } B.y = y0; B.knot(B.x + B.s(.3), y0); B.trail(x0, B.x - S, { sec }); B.x += B.s(.75); },
  /** Altın yağmuru: iki şerit renkli ışık, ortada bağla süpürülen altın */
  altin(B, { sec = 3, sp = 170, tw = 0 } = {}) { const x0 = B.x, y = B.y = clamp(B.y, 230, H - 230); if (B.r.chance(.5)) B.side *= -1; const n = Math.round(sec / .5); for (let i = 0; i <= n; i++) { const q = i / n, w = tw && q > .45 && q < .72 ? 0 : 1, s = tw && q >= .72 ? -1 : 1, dy = Math.sin(q * 6.28) * 46; B.knot(x0 + B.s(sec) * q, y + dy - sp / 2 * B.side * w * s, y + dy + sp / 2 * B.side * w * s); } if (tw) B.side *= -1; B.x = x0 + B.s(sec); B.trail(x0, B.x, { sec: .3, gold: 1 }); B.x += B.s(.7); },
  /** Renk kapısı: mavi delikten mavi, pembe delikten pembe kuş; ortadaki kristali bağ parçalar */
  renk(B, { n = 1, gap = 1, sp = 1, sec = 1 } = {}) { const S = B.s(B.sec(1.3 * sec)), x0 = B.x; for (let i = 0; i < n; i++) { const g = B.gap(.82 * gap), hs = (g / 2 + 34) * sp; if (B.r.chance(i ? .55 : .5)) B.side *= -1; const y = B.next(10, 100, hs + g / 2 + 40, H - hs - g / 2 - 40), ya = y - hs * B.side, yb = y + hs * B.side; B.add('cg', B.x, { y, ya, yb, gap: g }); B.knot(B.x - 24, ya, yb); B.knot(B.x + 30, ya, yb); B.x += S; } B.trail(x0 - B.s(.5), B.x - S, { sec: .33, gold: 2 }); B.knot(B.x - S * .35, B.y); },
  /** Yüzen kayalar: aynı taraftan geçin, yoksa bağ takılır */
  kaya(B, { n = 4, r = 1, mv = 0, sec = 1 } = {}) { const S = B.s(B.sec(1.04 * sec)), x0 = B.x; let up = B.y < MID; for (let i = 0; i < n; i++) { const R = B.r.range(46, lerp(56, 74, B.d)) * r, ry = up ? B.r.range(330, 440) : B.r.range(280, 390); B.add('rock', B.x, { y: ry, r: R, v: B.r.int(0, 1), ...(mv ? { mv: { a: mv, w: 1.4, p: 0 } } : {}) }); B.y = up ? ry - R - 66 : ry + R + 66; B.knot(B.x, B.y); B.x += S; if (B.r.chance(.65)) up = !up; } B.trail(x0, B.x - S, { sec: .32, skip: 4 }); },
  /** Yarasa dalgaları: şerit değiştir ya da atılıp dağıt */
  yarasa(B, { n = 3, k = 2, vx = 95, a = 34 } = {}) { const S = B.s(B.sec(1.12)), x0 = B.x; for (let i = 0; i < n; i++) { const free = B.next(110, 260, 130, H - 130); for (let j = 0; j < k; j++) { let y = free + (j % 2 ? 1 : -1) * (128 + a + 78 * (j >> 1)); if (y < 60 || y > H - 60) y = free - (y - free); if (y < 50 || y > H - 50) continue; B.add('bat', B.x + j * 18, { y, vx: -vx, a, w: 3.1, p: B.r() * 6 }); } B.knot(B.x, free); B.x += S; } B.trail(x0, B.x - S, { sec: .33 }); },
  /** Sürü: önünü tıkar, atılıp yararsın */
  suru(B, { n = 5, vx = 80 } = {}) { const y = B.y = clamp(B.y, 200, H - 200), x = B.x + B.s(.6); B.knot(x - B.s(.5), y); for (let i = 0; i < n; i++) B.add('bat', x + (i % 2) * 34, { y: 90 + (H - 180) * i / (n - 1), vx: -vx, a: 16, w: 2.6, p: i }); B.knot(x + 40, y); B.dashAt(x - 118); B.x = x + B.s(1.3); B.trail(x + 60, B.x - B.s(.3), { sec: .25 }); },
  /** Kristal perde: yalnız atılışla kırılır. big: gergin bağdan sapanla tek vuruşta */
  duvar(B, { n = 1, big = 0 } = {}) { for (let i = 0; i < n; i++) { const x = B.x + B.s(big ? 1.5 : .7), y = B.next(30, 130, 200, H - 200); B.add('wall', x, { y, big: big ? 1 : 0 }); if (big) { const x0 = B.x; B.knot(x - B.s(.75), y - 118 * B.side, y + 118 * B.side); B.knot(x + 30, y - 100 * B.side, y + 100 * B.side); B.trail(x0, x - B.s(.4), { sec: .3, gold: 1 }); B.dashAt(x - 128, 'AB', 1); } else { B.knot(x - B.s(.4), y - 26, y + 26); B.knot(x + 40, y - 26, y + 26); B.dashAt(x - 112); } B.x = x + B.s(1.15); B.trail(x + 50, B.x - B.s(.2), { sec: .24 }); } },
  /** Işın mantarları: boyu soluklanan ışın sütunları */
  isin(B, { n = 4, a = 60, gap = 1.12, sec = 1, w = 1.6 } = {}) { const S = B.s(B.sec(sec)), x0 = B.x; for (let i = 0; i < n; i++) { const g = B.gap(gap), y = B.next(60, 190), p = B.r() * 6.28, mv = { a, w: w * (.8 + .4 * B.r()), p }; const yy = y + a * Math.sin(p); B.add('beam', B.x, { y: y - g / 2, up: true, mv }); B.add('beam', B.x, { y: y + g / 2, up: false, mv }); B.y = clamp(yy, 100, H - 100); B.knot(B.x - 16, B.y); B.knot(B.x + 22, B.y); B.x += S; } B.trail(x0 + S * .5, B.x - S, { sec: .36 }); },
  /** Dönen fener mantarı: ışının tersinden geç */
  doner(B, { n = 2, len = 190, w = 1.5 } = {}) { B.x += B.s(.8); const S = B.s(Math.max(B.sec(1.5), 1.95 / w + 1.15)), x0 = B.x; for (let i = 0; i < n; i++) { const y = MID + B.r.range(-40, 40), up = B.r.chance(.5), W = (B.r.chance(.5) ? 1 : -1) * w; B.add('rot', B.x, { y, len, w: W, p: up ? Math.PI / 2 : -Math.PI / 2 }); B.y = up ? y - 128 : y + 128; B.knot(B.x - B.s(1.15 * 1.5 / w), B.y); B.knot(B.x - 20, B.y); B.knot(B.x + 40, B.y); B.x += S; } B.trail(x0, B.x - S, { sec: .34 }); },
  /** Şerit ışınları: yanıp sönen yatay ışınlar. Bütün ekranı kaplar, uyarı çizgisi önceden belirir */
  serit(B, { n = 4, on = 1, k = 1 } = {}) { B.x += B.s(.55); const S = B.s(B.sec(1.35)), Y = [130, 245, 360, 475, 590], x0 = B.x; let free = Math.round((B.y - 130) / 115); for (let i = 0; i < n; i++) { let f = clamp(free + B.r.pick(i % 2 ? [-2, 2, -1] : [2, -2, 1]), 0, 4); if (f === free) f = free > 2 ? free - 2 : free + 2; free = f; const t = B.T(B.x), c = B.r.shuffle([0, 1, 2, 3, 4].filter(q => Math.abs(q - free) > (B.d > .55 ? 0 : 1) || (q !== free && B.r.chance(.3)))).slice(0, 1 + k); for (const q of c) B.add('lane', B.x, { y: Y[q], x0: B.x - 900, x1: B.x + 900, t0: t - .3, t1: t - .3 + on }); B.y = Y[free]; B.knot(B.x - B.s(.4), B.y); B.knot(B.x + B.s(.6), B.y); B.x += S; } B.trail(x0, B.x - S, { sec: .32 }); },
  /** Zıplatan mantarlar: alçaktan geç, tepesine değ, fırla */
  zipla(B, { n = 3 } = {}) { const S = B.s(B.sec(1.3)), x0 = B.x; for (let i = 0; i < n; i++) { const X = B.x; B.add('spike', X, { y: MID + lerp(-10, 50, B.d), up: true, v: B.r.int(0, 2) }); B.add('pad', X + S * .16, { y: H - 58 }); B.y = H - 128; B.knot(X - S * .1, B.y); B.knot(X + S * .16, B.y + 42); B.y = 270; B.add('spike', X + S * .7, { y: H - 200, up: false, v: B.r.int(0, 2) }); B.knot(X + S * .7, B.y); B.x += S * 1.3; } B.trail(x0, B.x - S * .6, { sec: .27 }); },
  /** Hava akımı: yukarı ya da aşağı iten sütunlar, içinde kapılar */
  ruzgar(B, { n = 3, f = 520 } = {}) { const S = B.s(B.sec(1.15)), x0 = B.x; for (let i = 0; i < n; i++) { const s = B.r.chance(.5) ? 1 : -1, y = B.next(70, 180); B.zone('wind', B.x - S * .5, B.x + S * .18, { y0: 0, y1: H, fx: 0, fy: s * f }); B.spikes(B.x, y, B.gap(1.08)); B.knot(B.x - 16, y); B.knot(B.x + 26, y); B.x += S; } B.trail(x0, B.x - S, { sec: .36 }); },
  /** Hortum: birini yukarı ötekini aşağı çeker; bağ tutar */
  hortum(B, { sec = 3, f = 640 } = {}) { f *= .72; const x0 = B.x, w = B.s(sec), y = B.y = clamp(B.y, 260, H - 260); B.zone('wind', x0, x0 + w, { y0: 0, y1: y, fx: 40, fy: -f }); B.zone('wind', x0, x0 + w, { y0: y, y1: H, fx: 40, fy: f }); const n = Math.round(sec / 1.0); for (let i = 1; i <= n; i++) { const q = i / (n + .4), yy = y + (i % 2 ? 44 : -44); B.spikes(x0 + w * q, yy, B.gap(1.4)); B.knot(x0 + w * q, yy); B.y = yy; } B.trail(x0, x0 + w, { sec: .34 }); B.x = x0 + w + B.s(.6); },
  /** Buz sisi: bir kuşun kanadı donar, öbürü bağla taşır */
  tasi(B, { sec = 3.4, who, n = 3 } = {}) { const F = who || (B.r.chance(.5) ? 'A' : 'B'), x0 = B.x, w = B.s(sec), key = F === 'A' ? 'a' : 'b'; B.zone('ice', x0, x0 + w, { who: F }); let y = 215; const kn = (x, c) => key === 'a' ? B.knot(x, c + 150, c) : B.knot(x, c, c + 150); kn(x0 - B.s(.3), y); for (let i = 0; i < n; i++) { const x = x0 + w * (i + .75) / (n + .3), up = i % 2 && B.d > .3; y = up ? 232 : 190 + B.r.range(-20, 24); if (up) B.add('spike', x, { y: y - 96, up: true, v: B.r.int(0, 2) }); B.add('spike', x, { y: y + lerp(292, 258, B.d), up: false, v: B.r.int(0, 2) }); kn(x, y); } kn(x0 + w, y); B.y = 330; B.trail(x0, x0 + w, { sec: .42, gold: 2 }); B.x = x0 + w + B.s(.9); B.knot(B.x - B.s(.2), B.y); },
  /** Düşen sarkıtlar: titrer, çatlar, iner */
  dusen(B, { n = 5, sec = .94 } = {}) { const S = B.s(B.sec(sec)), x0 = B.x; for (let i = 0; i < n; i++) { const late = i % 2, y = B.next(60, 170, 220, H - 130); B.add('spike', B.x, { y: 150 + B.r.range(-30, 40), up: true, v: B.r.int(0, 2), fall: late ? .05 : 1 + 92 / B.v }); if (late) { B.y = clamp(y, 440, H - 100); } if (!late && B.d > .45) B.add('spike', B.x + S * .5, { y: H - B.r.range(110, 170), up: false, v: B.r.int(0, 2) }); B.knot(B.x, B.y); B.x += S; } B.trail(x0, B.x - S, { sec: .32 }); },
  /** Çöken tünel: sık dişlerden kıvrılan boğaz; geçtikçe arkadan kapanır */
  tunel(B, { n = 9, amp = 120, gap = 1, sec = .36, f = .62 } = {}) { amp = Math.min(amp, 215 * sec / f); const S = B.s(sec), x0 = B.x, y0 = clamp(B.y, 170 + amp * .5, H - 170 - amp * .5), p = B.r.chance(.5) ? 0 : Math.PI; for (let i = 0; i < n; i++) { const y = y0 + Math.sin(p + i * f) * amp * Math.min(1, i / 2), g = B.gap(1.16 * gap); B.spikes(B.x, y, g, { crush: 1 }); B.knot(B.x, y); B.y = y; B.x += S; } B.trail(x0, B.x - S, { sec: .3, skip: 3 }); B.x += B.s(.55); },
  /** Çeneler: açılıp kapanan kapılar; vaktinde orada ol */
  cene(B, { n = 4, sec = 1.08, w = 2.2 } = {}) { const S = B.s(B.sec(sec)), x0 = B.x; for (let i = 0; i < n; i++) { const y = B.next(60, 180), g = B.gap(1.12), A = 56, p = Math.PI / 2; B.add('spike', B.x, { y: y - g / 2 + A, up: true, v: B.r.int(0, 2), mv: { a: -A, w, p }, jaw: 1 }); B.add('spike', B.x, { y: y + g / 2 - A, up: false, v: B.r.int(0, 2), mv: { a: A, w, p }, jaw: 1 }); B.knot(B.x - 12, y); B.knot(B.x + 24, y); B.x += S; } B.trail(x0 + S * .5, B.x - S, { sec: .36 }); },
  /** Gölge hamlesi: soldan karanlık atılır; birlikte ileri kaçın */
  hamle(B, { n = 1, d = -30, sec = 1.5 } = {}) { for (let i = 0; i < n; i++) { const t = B.T(B.x) + 1.4; B.add('surge', B.x + B.s(1.4), { t0: t, t1: t + sec, d }); const y = B.next(20, 110, 220, H - 220); B.knot(B.x + B.s(1.2), y - 24, y + 24); B.dashAt(B.x + B.s(1.4 + sec * .16)); B.dashAt(B.x + B.s(1.4 + sec * .16 + 1)); B.knot(B.x + B.s(1.4 + sec), y - 24, y + 24); const x0 = B.x; B.x += B.s(1.4 + sec + .5); B.trail(x0 + B.s(.4), B.x - B.s(.4), { sec: .26 }); } },
  /** Karanlık başlat / bitir */
  gece(B, { sec = 0 } = {}) { B._dk = B.zone('dark', B.x, B.x + (sec ? B.s(sec) : 1e9)); }, gunes(B) { if (B._dk) { B._dk.x1 = B.x; B._dk.t1 = B.T(B.x); B._dk = null; } },
};
