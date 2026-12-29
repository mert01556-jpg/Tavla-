/* Labirentin saf kuralları. Çözücü (gen/), oyun içi planlayıcı ve oyun aynı kodu kullanır: çözülebilir denilen bölüm oyunda da çözülür.

   Bölüm (L): hücre = z*w + x ; yön 0:+x 1:+z 2:-x 3:-z ; kenar = hücre*2 + (0 doğu | 1 güney)
   e  her hücre için 0-3 rakamı: 1 doğu açık, 2 güney açık        s {A,B} başlangıç   m buluşma taşı
   l  {A:[hücre…], B:[…]} sırayla toplanacak harfler              d {A,B} sahte harfler
   g  özel kenarlar: {t:'col',e,r} renk perdesi | {t:'pl',e,i} plaka kapısı | {t:'lv',e,i,v} kol kapısı (v: ters) | {t:'br',e,p,o,f} zamanlı köprü (periyot, açık süre, faz)
                     {t:'one',e,d} tek yön | {t:'syl',e,r,n} hece kapısı (r oyuncusu n harf toplayınca)
   p  plakalar {c,k,by?,lg?}  v  kollar {c,k,by?,mod}  o geçitler {a,b,r?}  r dönen odalar {c,m,v}  b kayan taşlar {c:[…],i}  gh hayaletler {c:[…],s}   */
export const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
export const other = r => r === 'A' ? 'B' : 'A';

export class Model {
  constructor(L) {
    this.L = L; const { w, h } = L, N = this.N = w * h; this.w = w; this.h = h; this.nb = new Int16Array(N * 4).fill(-1); this.et = new Int16Array(N * 4);
    for (let c = 0; c < N; c++) for (let d = 0; d < 4; d++) { const x = c % w + DX[d], z = (c / w | 0) + DZ[d]; if (x < 0 || z < 0 || x >= w || z >= h) continue; const n = z * w + x; this.nb[c * 4 + d] = n; const e = Math.min(c, n), bit = d % 2 ? 2 : 1; if (+L.e[e] & bit) this.et[c * 4 + d] = 1; }
    (L.g || []).forEach((g, i) => { const [a, da, b, db] = this.edge(g.e); this.et[a * 4 + da] = this.et[b * 4 + db] = i + 2; });
    this.por = new Int16Array(N).fill(-1); this.pr = new Array(N); for (const o of L.o || []) { this.por[o.a] = o.b; this.por[o.b] = o.a; this.pr[o.a] = this.pr[o.b] = o.r; }
    this.rot = new Array(N); (L.r || []).forEach(r => this.rot[r.c] = r); this.lev = new Int16Array(N).fill(-1); (L.v || []).forEach((v, i) => this.lev[v.c] = i);
    this.pla = new Int16Array(N).fill(-1); (L.p || []).forEach((p, i) => this.pla[p.c] = i); this.push = null;
    this.KA = L.l.A.length; this.KB = L.l.B.length; this.nl = (L.v || []).length; this.ns = (L.b || []).length;
    this.dec = { A: new Set(L.d?.A), B: new Set(L.d?.B) };
  }
  /** Kenar → [hücre1, yön1, hücre2, yön2] */
  edge(e) { const c = e >> 1, s = e & 1; return [c, s, c + (s ? this.w : 1), s + 2]; }
  start() { return { A: this.L.s.A, B: this.L.s.B, lv: new Array(this.nl).fill(0), sl: (this.L.b || []).map(b => b.i), n: { A: 0, B: 0 }, linger: null, bridge: null }; }
  pressed(i, S) { const p = this.L.p[i]; if ((S.A === p.c && p.by !== 'B') || (S.B === p.c && p.by !== 'A')) return true; const b = this.L.b; if (b) for (let k = 0; k < b.length; k++) if (b[k].c[S.sl[k]] === p.c) return true; return !!S.linger?.(i); }
  rotMask(r, S) { const k = S.lv[r.v] & 3, m = r.m; return ((m << k) | (m >> (4 - k))) & 15; }
  /** Özel kenar şu an açık mı? (tek yön ve renk ayrı: role/yöne bağlı) */
  gateOpen(i, S) { const g = this.L.g[i]; switch (g.t) { case 'pl': return this.pressed(g.i, S); case 'lv': return !!(S.lv[g.i] & 1) !== !!g.v; case 'syl': return S.n[g.r] >= g.n; case 'br': return S.bridge ? S.bridge(g) : true; default: return true; } }
  /** role, c hücresinden d yönüne adım atarsa vardığı hücre; olmazsa -1. İtilen taş this.push = [taş, yeniKonum] */
  step(role, c, d, S, avoid) {
    this.push = null; const k = c * 4 + d; let n = this.nb[k]; const t = this.et[k]; if (n < 0 || !t) return -1;
    const ra = this.rot[c], rb = this.rot[n]; if (ra && !(this.rotMask(ra, S) >> d & 1)) return -1; if (rb && !(this.rotMask(rb, S) >> ((d + 2) & 3) & 1)) return -1;
    if (t > 1) { const g = this.L.g[t - 2]; if (g.t === 'col') { if (g.r !== role) return -1; } else if (g.t === 'one') { if (g.d !== d) return -1; } else if (!this.gateOpen(t - 2, S)) return -1; }
    const b = this.L.b; if (b) for (let i = 0; i < b.length; i++) { const cs = b[i].c, at = S.sl[i]; if (cs[at] !== n) continue; const nx = this.nb[n * 4 + d], j = cs[at + 1] === nx && nx >= 0 ? at + 1 : cs[at - 1] === nx && nx >= 0 ? at - 1 : -1; if (j < 0 || S.A === nx || S.B === nx) return -1; this.push = [i, j]; }
    if (avoid && this.dec[role].has(n)) return -1;
    if (this.por[n] >= 0 && (!this.pr[n] || this.pr[n] === role)) n = this.por[n]; return n;
  }
  canPull(role, c) { const i = this.lev[c]; return i >= 0 && (!this.L.v[i].by || this.L.v[i].by === role) ? i : -1; }
  slideAt(c, S) { const b = this.L.b; if (b) for (let i = 0; i < b.length; i++) if (b[i].c[S.sl[i]] === c) return i; return -1; }

  // ---------- durum kodlama ----------
  get lvN() { let n = 1; for (const v of this.L.v || []) n *= v.mod; return n; }
  get slN() { let n = 1; for (const b of this.L.b || []) n *= b.c.length; return n; }
  get size() { return this.N * this.N * this.lvN * this.slN; }
  enc(S) { let k = S.A * this.N + S.B; const V = this.L.v || [], B = this.L.b || []; for (let i = 0; i < V.length; i++) k = k * V[i].mod + S.lv[i] % V[i].mod; for (let i = 0; i < B.length; i++) k = k * B[i].c.length + S.sl[i]; return k; }
  dec_(k, S) { const V = this.L.v || [], B = this.L.b || []; for (let i = B.length - 1; i >= 0; i--) { const m = B[i].c.length; S.sl[i] = k % m; k = k / m | 0; } for (let i = V.length - 1; i >= 0; i--) { const m = V[i].mod; S.lv[i] = k % m; k = k / m | 0; } S.B = k % this.N; S.A = k / this.N | 0; return S; }

  /** Ortak plan: bulunduğumuz durumdan sıradaki harfe (ya da kelime bittiyse buluşma taşına) en kısa ortak hamle dizisi.
      want: 'A' | 'B' verilirse o oyuncunun harfi. Dönen: [{r, d, to} | {r, pull}] ya da null */
  plan(S0, { want, frozen, max = 1e9 } = {}) {
    const L = this.L, S = { A: 0, B: 0, lv: S0.lv.slice(), sl: S0.sl.slice(), n: S0.n, linger: null, bridge: null }, size = this.size; if (!this._q || this._q.length < size) { this._q = new Int32Array(size); this._par = new Int32Array(size); this._mv = new Int8Array(size); this._st = new Int32Array(size); this._stamp = 0; }
    const q = this._q, par = this._par, mv = this._mv, st = this._st, stamp = ++this._stamp, done = S.n.A >= this.KA && S.n.B >= this.KB, tA = S.n.A < this.KA && want !== 'B' ? L.l.A[S.n.A] : -1, tB = S.n.B < this.KB && want !== 'A' ? L.l.B[S.n.B] : -1; const k0 = this.enc({ ...S0, lv: S0.lv, sl: S0.sl }); let h = 0, t = 0, hit = -1; q[t++] = k0; st[k0] = stamp; par[k0] = -1;
    const goal = done ? (a, b) => a === L.m && b === L.m : (a, b) => a === tA || b === tB; this.dec_(k0, S); if (goal(S.A, S.B)) return [];
    while (h < t && h < max && hit < 0) { const k = q[h++];
      for (let r = 0; r < 2 && hit < 0; r++) { const role = r ? 'B' : 'A'; if (frozen === role) continue;
        for (let d = 0; d < 5; d++) { this.dec_(k, S); const c = S[role]; if (d < 4) { const n = this.step(role, c, d, S, true); if (n < 0) continue; if (this.push) S.sl[this.push[0]] = this.push[1]; S[role] = n; } else { const i = this.canPull(role, c); if (i < 0) continue; S.lv[i] = (S.lv[i] + 1) % L.v[i].mod; } const m = this.enc(S); if (st[m] === stamp) continue; st[m] = stamp; par[m] = k; mv[m] = r * 5 + d; q[t++] = m; if (goal(S.A, S.B)) { hit = m; break; } } } }
    if (hit < 0) return null; const out = []; for (let k = hit; par[k] >= 0; k = par[k]) { this.dec_(k, S); const r = mv[k] >= 5 ? 'B' : 'A', d = mv[k] % 5; out.push(d < 4 ? { r, d, to: S[r] } : { r, pull: this.lev[S[r]] }); } return out.reverse();
  }
  /** Tek kişinin yolu (partner ve düzenek sabitken). Dönen: yön dizisi ya da null; near: hedefe ulaşılamıyorsa en yakın noktaya git */
  route(role, S, to, { near = false } = {}) {
    const N = this.N, from = S[role]; if (from === to) return []; const par = new Int16Array(N).fill(-1), dir = new Int8Array(N), q = [from]; par[from] = from; const tgt = this.slideAt(to, S) >= 0, wp = this.por[to]; let best = -1, bd = 1e9; const w = this.w, dist = c => Math.abs(c % w - to % w) + Math.abs((c / w | 0) - (to / w | 0));
    for (let h = 0; h < q.length; h++) { const c = q[h]; const bdc = dist(c); if (near && bdc < bd) { bd = bdc; best = c; } for (let d = 0; d < 4; d++) { const raw = this.nb[c * 4 + d]; if (raw < 0) continue; if (this.dec[role].has(raw) && raw !== to) continue; const n = this.step(role, c, d, S); if (n < 0 || par[n] >= 0) continue; if (this.push && !(tgt && raw === to)) continue; par[n] = c; dir[n] = d; if (n === to || (raw === to && (tgt || wp === n))) { const o = []; for (let k = n; k !== from; k = par[k]) o.push(dir[k]); return o.reverse(); } if (!this.push) q.push(n); } }
    if (!near || best < 0 || best === from) return null; const o = []; for (let k = best; k !== from; k = par[k]) o.push(dir[k]); o.reverse().near = true; return o;
  }
}
/** Planı S üstünde uygula (deneme amaçlı) */
export function apply(M, S, m) { if (m.pull !== undefined) { S.lv[m.pull]++; return true; } const n = M.step(m.r, S[m.r], m.d, S, true); if (n < 0) return false; if (M.push) S.sl[M.push[0]] = M.push[1]; S[m.r] = n; return true; }
export const clone = S => ({ ...S, lv: S.lv.slice(), sl: S.sl.slice(), n: { ...S.n } });
