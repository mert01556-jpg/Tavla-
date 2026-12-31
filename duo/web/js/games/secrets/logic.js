// Oyunun kuralları: ortak sözlükten (ctx.shared) türetilen durum + yalnızca kendi rolünün yazdığı eylemler.
// Görünüm, bot ve otomatik test aynı sınıfı kullanır; hiçbir kalıcı bilgi tek seferlik mesajlarda durmaz.
//   plan          (A yazar)  oturumun kart sırası
//   adv.A / adv.B            “sıradaki karta geç” → geçerli kart = büyük olan
//   r.<i>.A / r.<i>.B        o rolün i. kartta yaptığı her şey (tek nesne, tek yazar)
import { CARDS, fill, pileOf } from './cards.js';
import { cark, DON } from './ceza.js';
export const PASS = 3, SWAP = 2, MEYDAN = 2, WIN = .3, TWO = .62, THREE = .82;
export const other = r => r === 'A' ? 'B' : 'A';
const RPS = { t: 'm', k: 't', m: 'k' }; // taş makası, kâğıt taşı, makas kâğıdı yener

export class Logic {
  constructor(ctx) { this.ctx = ctx; this.me = ctx.role; this.pt = other(ctx.role); }
  get plan() { return this.ctx.shared.get('plan'); }
  rec(i, role) { return this.ctx.shared.get(`r.${i}.${role}`) || {}; }
  put(i, patch) { const k = `r.${i}.${this.me}`; return this.ctx.shared.set(k, { ...this.ctx.shared.get(k), ...patch }); }
  get idx() { return Math.max(this.ctx.shared.get('adv.A', 0), this.ctx.shared.get('adv.B', 0)); }
  /** i. kartı çeken/yapan kişi. Doğruluk-cesaret kartları kendi aralarında, özel kartlar kendi aralarında dönüşümlüdür. */
  performer(i) { const p = this.plan, s = p.slots; let c = 0; const q = s[i] === 'q'; for (let j = 0; j < i; j++) if ((s[j] === 'q') === q) c++; return (c + (q ? 0 : 1)) % 2 ? other(p.first) : p.first; }
  name(role) { return this.ctx.players[role].name; }
  /** i. slottaki kart (çekilmediyse null) */
  card(i) { const p = this.plan, P = this.performer(i), r = this.rec(i, P); if (p.slots[i] !== 'q') return CARDS[p.X[i]]; if (!r.p) return null; let c = r.sw || 0; for (let j = 0; j < i; j++) if (p.slots[j] === 'q') { const q = this.rec(j, this.performer(j)); if (q.p === r.p) c += 1 + (q.sw || 0); } const L = p[r.p]; return CARDS[L[c % L.length]]; }
  text(i, c = this.card(i)) { return c ? fill(c.text, this.name(other(this.performer(i)))) : ''; }
  /** 'Ya bu ya şu' seçenekleri */
  opts(i, c = this.card(i)) { return c.opts.map(t => fill(t, this.name(other(this.performer(i))))); }
  used(role, k) { const n = this.plan?.n || 0; let s = 0; for (let i = 0; i < n; i++) s += +(this.rec(i, role)[k] || 0); return s; }
  passes(role = this.me) { let won = 0; const n = Math.min(this.idx + 1, this.plan?.n || 0); for (let i = 0; i < n; i++) if (this.plan.slots[i] === 'm' && this.winner(i) === role) won++; return Math.max(0, PASS + won - this.used(role, 'pass')); }
  swaps(role = this.me) { return Math.max(0, SWAP - this.used(role, 'sw')); }

  /** Kartın aşaması: draw → (answer → follow → rate | ceza) | choose | duel | seal → break → rate2 | capsule → done */
  stage(i = this.idx) {
    const p = this.plan; if (!p) return 'wait'; if (i >= p.n) return 'end'; const t = p.slots[i], P = this.performer(i), a = this.rec(i, P), b = this.rec(i, other(P)); if (!a.p) return 'draw';
    if (t === 'q') return a.pass ? p.cz && !b.cok ? 'ceza' : 'done' : !a.ans ? 'answer' : b.rate ? 'done' : b.q && !a.fa ? 'follow' : 'rate';
    if (t === 'y') return a.ch != null && b.ch != null ? 'done' : 'choose';
    if (t === 'm') return this.winner(i) != null ? 'done' : 'duel';
    if (t === 's') return a.sl == null || b.sl == null ? 'seal' : !a.brk || !b.brk ? 'break' : a.rate && b.rate ? 'done' : 'rate2';
    if (t === 'z') return a.zd && (a.zt != null || a.zx) && (b.zt != null || b.zx) ? 'done' : 'capsule';
  }
  // ---------- ceza çarkı ----------
  /** i. kartın çarkı (iki telefonda aynı) */
  ceza(i = this.idx) { return (this._cz ||= {})[i] ||= cark(this.ctx, i, this.plan.near); }
  /** Çark döndü mü? */
  cezaDurdu(i = this.idx) { const t = this.rec(i, this.performer(i)).pt; return t == null || this.ctx.time() - t > DON + .35; }
  // ---------- seri ve cesaret ----------
  /** i. kartla birlikte üst üste kaç kart pas geçilmeden bitti */
  seri(i = this.idx) { let s = 0; const n = Math.min(i, (this.plan?.n || 0) - 1); for (let j = 0; j <= n; j++) { const st = this.stage(j); if (st !== 'done') { if (st === 'ceza') s = 0; break; } s = this.rec(j, 'A').pass || this.rec(j, 'B').pass ? 0 : s + 1; } return s; }
  // ---------- meydan okuma ----------
  /** Kalan meydan okuma hakkı (oturum başına MEYDAN) */
  meydanlar(role = this.me) { let s = 0; const n = this.plan?.n || 0; for (let i = 0; i < n; i++) if (this.rec(i, role).mo != null) s++; return Math.max(0, MEYDAN - s); }
  /** i. kartta geçerli meydan okuma var mı? Pasla aynı anda (sonra) basılan sayılmaz. */
  meydanli(i) { if (!this.plan?.cz || this.plan.slots[i] !== 'q') return false; const P = this.performer(i), a = this.rec(i, P), mo = this.rec(i, other(P)).mo; return mo != null && (a.pt == null || mo < a.pt); }
  /** Bekleyen partner: “Yapamazsın!” Yaparsa yapana, pas geçerse meydan okuyana +2 cesaret */
  meydan() { const i = this.idx; if (!this.meydanOlur()) return false; this.put(i, { mo: +this.ctx.time().toFixed(2) }); return true; }
  meydanOlur() { const i = this.idx; return !!this.plan?.cz && this.stage() === 'answer' && !this.mine && this.card(i)?.type === 'c' && this.rec(i, this.me).mo == null && this.meydanlar() > 0; }
  /** Cesaret puanı: doğruluk kartı derinliği kadar, cesaret kartı bir fazlası, kalbi eriten cevap +1, düello +2 */
  cesur(role) { const p = this.plan; let s = 0; if (!p) return 0; for (let i = 0; i <= Math.min(this.idx, p.n - 1); i++) { if (this.stage(i) !== 'done') continue; const t = p.slots[i]; const md = this.meydanli(i); if (t === 'q' && this.performer(i) !== role) { if (md && this.rec(i, other(role)).pass) s += 2; } else if (t === 'q') { if (this.rec(i, role).pass) continue; const c = this.card(i); s += (md ? 2 : 0) + c.depth + (c.type === 'c' ? 1 : 0) + (this.rec(i, other(role)).rate === 3 ? 1 : 0); } else if (t === 'm' && this.winner(i) === role) s += 2; } return s; }
  // ---------- düello ----------
  duelStart(i) { const a = this.rec(i, 'A').rd, b = this.rec(i, 'B').rd; return a != null && b != null ? Math.max(a, b) + 3.4 : null; }
  rpsScore(i) { const a = this.rec(i, 'A').du || '', b = this.rec(i, 'B').du || ''; let A = 0, B = 0; const n = Math.min(a.length, b.length); for (let k = 0; k < n; k++) { if (RPS[a[k]] === b[k]) A++; else if (RPS[b[k]] === a[k]) B++; if (A === 2 || B === 2) break; } return { A, B, n, a, b }; }
  /** 'A' | 'B' | 'D' (berabere) | null (sürüyor) */
  winner(i) {
    const c = CARDS[this.plan.X[i]], a = this.rec(i, 'A').du, b = this.rec(i, 'B').du; if (a == null || b == null) return null;
    if (c.duel === 'tap') return a === b ? 'D' : a > b ? 'A' : 'B'; if (c.duel === 'hold') return Math.abs(Math.abs(a) - Math.abs(b)) < .03 ? 'D' : Math.abs(a) < Math.abs(b) ? 'A' : 'B';
    if (c.duel === 'vote') return a === b ? a : 'D'; const s = this.rpsScore(i); return s.A === 2 ? 'A' : s.B === 2 ? 'B' : null;
  }
  holdTarget(i) { return +/(\d+) saniye/.exec(CARDS[this.plan.X[i]].text)?.[1] || 7; }
  // ---------- sıcaklık ----------
  /** Kartın kazandırdığı kalp (0–3) */
  hearts(i) { const p = this.plan, t = p.slots[i], a = this.rec(i, 'A'), b = this.rec(i, 'B'); if (this.stage(i) !== 'done') return 0; if (t === 'q') { const P = this.performer(i), x = P === 'A' ? a : b, y = P === 'A' ? b : a; return x.pass ? (y.cok === 1 ? 1 : 0) : y.rate; } if (t === 'y') return a.ch === b.ch ? 3 : 2; if (t === 'm') return 3; if (t === 's') return Math.round((a.rate + b.rate) / 2); return (a.zt ? 1.5 : 0) + (b.zt ? 1.5 : 0); }
  warm() { const p = this.plan; if (!p) return { got: 0, max: 1, k: 0, now: 0 }; let got = 0, done = 0, sr = 0; const last = Math.min(p.n - 1, this.idx); for (let i = 0; i <= last; i++) if (this.stage(i) === 'done') { done++; sr = this.rec(i, 'A').pass || this.rec(i, 'B').pass ? 0 : sr + 1; got += (sr >= 6 ? .5 : sr >= 3 ? .25 : 0) + this.hearts(i) + (this.rec(i, other(this.performer(i))).q && this.rec(i, this.performer(i)).fa ? .5 : 0); } const max = p.n * 3; return { got, max, done, k: Math.min(1, got / max), now: done ? Math.min(1, got / (done * 3)) : 0 }; }
  result() {
    const p = this.plan, w = this.warm(), stars = w.k >= THREE ? 3 : w.k >= TWO ? 2 : w.k >= WIN ? 1 : 0; let match = 0, y = 0, fav = 0, passed = 0, told = 0, big = 0, sr = 0, seri = 0;
    for (let i = 0; i < p.n; i++) { const a = this.rec(i, 'A'), b = this.rec(i, 'B'); if (p.slots[i] === 'y') { y++; if (a.ch === b.ch) match++; } if (a.fav || b.fav) fav++; if (a.pass || b.pass) passed++; if (p.slots[i] === 'q' && !a.pass && !b.pass) told++; if (this.hearts(i) >= 3) big++; sr = a.pass || b.pass ? 0 : sr + 1; seri = Math.max(seri, sr); }
    return { win: stars > 0, stars, score: Math.round(w.got * 100 + fav * 40 + match * 60 + (p.depth - 1) * 100), sync: Math.round(Math.min(100, 38 + w.k * 52 + (y ? match / y * 10 : 5))), w, match, y, fav, passed, told, big, seri, cesur: { A: this.cesur('A'), B: this.cesur('B') } };
  }

  // ---------- eylemler (hepsi yalnızca kendi kaydını yazar, aşamayı denetler) ----------
  get mine() { return this.plan && this.idx < this.plan.n && this.performer(this.idx) === this.me; }
  /** Sıradaki kartı çekecek kişi ben miyim? (otomatik oyuncu, aynı düğmeye iki kişi basmasın) */
  mineNext(i) { return i + 1 >= this.plan.n ? this.me === 'A' : this.performer(i + 1) === this.me; }
  draw(pile) { const i = this.idx; if (this.stage() !== 'draw' || !this.mine) return false; this.put(i, { p: this.plan.slots[i] === 'q' ? pile : 'X' }); return true; }
  swap() { const i = this.idx; if (this.stage() !== 'answer' || !this.mine || !this.swaps()) return false; this.put(i, { sw: (this.rec(i, this.me).sw || 0) + 1 }); return true; }
  pass() { const i = this.idx; if (this.stage() !== 'answer' || !this.mine || !this.passes()) return false; this.put(i, { pass: 1, pt: +this.ctx.time().toFixed(2) }); return true; }
  /** Pas geçen: “yaptım” */
  cezaYap() { const i = this.idx; if (this.stage() !== 'ceza' || !this.mine || !this.cezaDurdu() || this.rec(i, this.me).cy) return false; this.put(i, { cy: 1 }); return true; }
  /** Partneri: 1 ceza ödendi, 2 affettim */
  cezaOnay(v) { if (this.stage() !== 'ceza' || this.mine || !this.cezaDurdu()) return false; this.put(this.idx, { cok: v }); return true; }
  /** a: {m:'t', x} yazı | {m:'v', v, d, w} ses | {m:'s'} sözlü/yapıldı */
  answer(a) { const s = this.stage(); if (!this.mine || !['answer', 'follow'].includes(s)) return false; this.put(this.idx, s === 'follow' ? { fa: a } : { ans: a }); return true; }
  ask(q) { if (this.stage() !== 'rate' || this.mine || this.rec(this.idx, this.me).q) return false; this.put(this.idx, { q }); return true; }
  rate(n) { const s = this.stage(); if (!(s === 'rate' && !this.mine) && !(s === 'rate2' && !this.rec(this.idx, this.me).rate)) return false; this.put(this.idx, { rate: n }); return true; }
  choose(k) { if (this.stage() !== 'choose') return false; this.put(this.idx, { ch: k }); return true; }
  ready() { if (this.stage() !== 'duel' || this.rec(this.idx, this.me).rd != null) return false; this.put(this.idx, { rd: +this.ctx.time().toFixed(2) }); return true; }
  duel(v) { if (this.stage() !== 'duel') return false; this.put(this.idx, { du: v }); return true; }
  seal(x) { if (this.stage() !== 'seal') return false; this.put(this.idx, { sl: x }); return true; }
  crack() { if (this.stage() !== 'break') return false; this.put(this.idx, { brk: 1 }); return true; }
  capDate(d) { if (this.stage() !== 'capsule' || !this.mine) return false; this.put(this.idx, { zd: d }); return true; }
  capNote(x) { if (this.stage() !== 'capsule') return false; this.put(this.idx, x ? { zt: x } : { zx: 1 }); return true; }
  fav(v) { const i = this.idx; if (!this.plan || i >= this.plan.n) return; this.put(i, { fav: v ? 1 : 0 }); }
  next() { const i = this.idx; if (this.stage() !== 'done') return false; this.ctx.shared.set('adv.' + this.me, i + 1); return true; }
}
