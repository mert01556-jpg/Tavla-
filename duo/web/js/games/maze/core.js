/* Bir oyuncunun oyun mantığı (görüntüsüz). İnsan ekranı da bot da bunu kullanır. Kalıcı doğru: ctx.shared.
   <rol>.m {c hücre, t iz}  <rol>.n toplanan harf  <rol>.lv kol çekiş sayıları  <rol>.pl {plaka: ayrılma anı}  <rol>.dc yanan sahte harfler
   <rol>.gh hayalet teması  <rol>.gd yol gösterme  <rol>.tk harf anları  <rol>.fz ışık [[hayalet, an]]  <rol>.hi ipucu izleri   sl.<i> taş konumu   end bitiş */
import { Emitter } from '../../core/util.js';
import { other } from './model.js';
import { P, STEP, FREEZE, SHINE_CD, PEN } from './dims.js';

export class Core extends Emitter {
  constructor(ctx, M, { speed = 1 } = {}) {
    super(); this.ctx = ctx; this.M = M; this.me = ctx.role; this.you = other(this.me); this.S = M.start(); this.burnt = { A: new Set(), B: new Set() }; this.dur = STEP / speed; this.q = []; this.mv = null; this.stun = 0; this.immune = 0; this.scale = 1; this.end = null; this.cd = 0; this.moveN = 0;
    this.S.linger = i => { const lg = M.L.p[i].lg; if (!lg) return false; const t = ctx.time(); for (const r of ['A', 'B']) { const a = ctx.shared.get(r + '.pl')?.[i]; if (a !== undefined && t - a < lg && t >= a - .5) return true; } return false; };
    this.S.bridge = g => { const b = this.bridge(g); return b.on && b.left > this.dur * .9; }; this.frz = []; this.pull_(); this.place(); this.tr = [...(ctx.shared.get(this.me + '.m')?.t || [this.S[this.me]])];
    ctx.shared.on('*', (k, v, remote) => { if (!remote) return; const was = { ...this.S.n }; this.pull_(); const r = this.you; if (k === r + '.n' && this.S.n[r] > was[r]) this.emit('collect', r, this.S.n[r] - 1); if (k === r + '.dc') this.emit('decoy', r, v[v.length - 1]); if (k === r + '.lv') this.emit('lever', r); if (k === r + '.gh') this.emit('hit', r); if (k === r + '.fz') this.emit('shine', r); if (k === r + '.hi') this.emit('hint', r, v[v.length - 1]); if (k === 'end') this.emit('end', v); if (k.startsWith('sl.')) this.emit('slide'); });
  }
  /** shared → S (yeniden açılışta da aynı) */
  pull_() { const { S, M, ctx: { shared } } = this; for (const r of ['A', 'B']) { const m = shared.get(r + '.m'); if (m && !(r === this.me && this.mv)) S[r] = m.c; S.n[r] = shared.get(r + '.n', 0); this.burnt[r] = new Set(shared.get(r + '.dc', [])); for (const i of this.burnt[r]) M.dec[r].delete(M.L.d[r][i]); } for (let i = 0; i < M.nl; i++) S.lv[i] = (shared.get('A.lv')?.[i] || 0) + (shared.get('B.lv')?.[i] || 0); for (let i = 0; i < M.ns; i++) S.sl[i] = shared.get('sl.' + i, M.L.b[i].i); this.end = shared.get('end') || null; const f = []; for (const r of ['A', 'B']) for (const x of shared.get(r + '.fz', [])) f.push(x); this.frz = f.sort((a, b) => a[1] - b[1]); }
  xz(c) { const { w, h } = this.M; return [(c % w - (w - 1) / 2) * P, ((c / w | 0) - (h - 1) / 2) * P]; }
  place() { [this.x, this.z] = this.xz(this.S[this.me]); }
  get moving() { return !!this.mv; }
  get complete() { return this.S.n.A >= this.M.KA && this.S.n.B >= this.M.KB; }
  bridge(g) { const u = (this.ctx.time() + g.f) % g.p; return u < g.o ? { on: true, left: g.o - u } : { on: false, left: g.p - u }; }
  penalty() { const s = this.ctx.shared, n = k => ['A', 'B'].reduce((a, r) => { const v = s.get(r + '.' + k, 0); return a + (Array.isArray(v) ? v.length : v); }, 0); return { t: n('dc') * PEN.decoy + n('gh') * PEN.ghost + n('gd') * PEN.guide, dc: n('dc'), gh: n('gh'), gd: n('gd') }; }

  // ---------- hareket ----------
  /** Yön dizisini sıraya koy (yeni emir eskisini siler) */
  go(dirs) { this.q = [...dirs]; }
  stop() { this.q.length = 0; }
  _step(d) {
    const { S, M, me, ctx } = this, from = S[me], n = M.step(me, from, d, S), k = from * 4 + d; if (n < 0) { this.q.length = 0; this.emit('bump', d, from, M.et[k]); return false; }
    if (M.push) { const [i, j] = M.push; S.sl[i] = j; ctx.shared.set('sl.' + i, j); this.emit('slide', i); } const pi = M.pla[from]; if (pi >= 0 && M.L.p[pi].lg && M.L.p[pi].by !== this.you) ctx.shared.set(me + '.pl', { ...(ctx.shared.get(me + '.pl') || {}), [pi]: +ctx.time().toFixed(1) });
    const raw = M.nb[k], a = this.xz(from), b = this.xz(raw); this.mv = { from, raw, n, d, a, b, u: 0, por: raw !== n, dur: this.dur * (M.push ? 1.35 : 1) }; S[me] = n; this.moveN++; this.tr.push(raw); if (raw !== n) this.tr.push(-1, n); if (this.tr.length > 34) this.tr = this.tr.slice(-34); ctx.shared.set(me + '.m', { c: n, t: this.tr }); this.emit('step', this.mv); return true;
  }
  /** Bulunduğu hücredeki kolu çek */
  pull() { const { S, M, me, ctx } = this, i = M.canPull(me, S[me]); if (i < 0 || this.mv) return false; const a = [...(ctx.shared.get(me + '.lv') || new Array(M.nl).fill(0))]; a[i]++; S.lv[i]++; ctx.shared.set(me + '.lv', a); this.emit('lever', me, i); return true; }
  update(dt, t) {
    this.cd = Math.max(0, this.cd - dt); this.immune = Math.max(0, this.immune - dt); if (this.stun > 0) { this.stun -= dt; this.q.length = 0; }
    const m = this.mv; if (m) { m.u = Math.min(1, m.u + dt / m.dur); const e = m.u; this.x = m.a[0] + (m.b[0] - m.a[0]) * e; this.z = m.a[1] + (m.b[1] - m.a[1]) * e; if (m.por) this.scale = 1 - Math.max(0, (e - .55) / .45); if (m.u >= 1) { this.mv = null; if (m.por) { this.place(); this.emit('portal', m.raw, m.n); } this._arrive(m.n); } } else if (this.scale < 1) this.scale = Math.min(1, this.scale + dt * 4);
    if (!this.mv && this.q.length && this.stun <= 0 && !this.end) this._step(this.q.shift());
    if (this.M.L.gh && this.immune <= 0 && !this.end) for (let i = 0; i < this.M.L.gh.length; i++) { const g = this.ghost(i); if (g.frozen) continue; const [ax, az] = this.xz(g.a), [bx, bz] = this.xz(g.b), x = ax + (bx - ax) * g.t, z = az + (bz - az) * g.t; if (Math.hypot(x - this.x, z - this.z) < .62) { this.stun = 2; this.immune = 5; this.q.length = 0; this.ctx.shared.set(this.me + '.gh', this.ctx.shared.get(this.me + '.gh', 0) + 1); this.emit('hit', this.me); break; } }
    void t;
  }
  _arrive(c) {
    const { S, M, me, ctx } = this, k = S.n[me], l = M.L.l[me], di = M.L.d?.[me].indexOf(c) ?? -1;
    if (di >= 0 && !this.burnt[me].has(di)) { this.burnt[me].add(di); M.dec[me].delete(c); ctx.shared.set(me + '.dc', [...this.burnt[me]]); this.q.length = 0; this.emit('decoy', me, di); }
    else if (k < l.length && l[k] === c) { S.n[me] = k + 1; ctx.shared.set(me + '.tk', [...ctx.shared.get(me + '.tk', []), +ctx.time().toFixed(1)]); ctx.shared.set(me + '.n', k + 1); this.emit('collect', me, k); }
    else { const j = l.indexOf(c); if (j > k && !this.q.length) this.emit('order', j, k); } if (!this.q.length) this.emit('arrive', c);
  }
  // ---------- hayalet ----------
  /** Oyun saatine göre konum; ışık tutulan süreler düşülür. {a,b,t,frozen} */
  ghost(i) { const g = this.M.L.gh[i], t = this.ctx.time(); let lost = 0, end = -1, fr = false; for (const [k, a] of this.frz) { if (k !== i || a > t) continue; const s = Math.max(a, end), e = Math.max(end, a + FREEZE); lost += Math.max(0, Math.min(t, e) - s); end = e; if (t < e) fr = true; } const n = g.c.length - 1, u = ((t - lost) * g.s) % (2 * n), v = u > n ? 2 * n - u : u, k = Math.min(n - 1, v | 0); return u > n ? { a: g.c[k + 1], b: g.c[k], t: 1 - (v - k), frozen: fr } : { a: g.c[k], b: g.c[k + 1], t: v - k, frozen: fr }; }
  /** Işık tut: partnerin çevresindeki (yoksa ona en yakın) hayaletler donar */
  shine(px, pz) { if (this.cd > 0 || !this.M.L.gh) return 0; const t = +this.ctx.time().toFixed(1), d = this.M.L.gh.map((_, i) => { const g = this.ghost(i), [ax, az] = this.xz(g.a), [bx, bz] = this.xz(g.b); return [Math.hypot(ax + (bx - ax) * g.t - px, az + (bz - az) * g.t - pz), i]; }).sort((a, b) => a[0] - b[0]), hit = d.filter((x, k) => !k || x[0] < P * 3); this.cd = SHINE_CD; const v = [...this.ctx.shared.get(this.me + '.fz', []), ...hit.map(x => [x[1], t])]; this.ctx.shared.set(this.me + '.fz', v); this.pull_(); this.emit('shine', this.me); return hit.length; }
  /** Partnere parlayan ayak izi bırak */
  hint(c) { const v = [...this.ctx.shared.get(this.me + '.hi', []).filter(x => this.ctx.time() - x.t < 14).slice(-2), { id: this.me + this.ctx.time().toFixed(1), c, t: +this.ctx.time().toFixed(1), r: this.me }]; this.ctx.shared.set(this.me + '.hi', v); this.emit('hint', this.me, v[v.length - 1]); }
  hints() { const o = []; for (const r of ['A', 'B']) for (const x of this.ctx.shared.get(r + '.hi', [])) if (this.ctx.time() - x.t < 14 && this.ctx.time() >= x.t - 1) o.push(x); return o; }
}
