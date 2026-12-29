// Otomatik oyuncu: ortak durumdan plan çıkarır, yalnız kendi adımını oynar. Test, bot ve "yol göster" ipucu bunu kullanır.
import { solve, steps, initial, key, topo, flood, pathTo, flatAt, clone, node, won } from './logic.js';
import { CELL } from './sim.js';
const K = (L, S) => { const tm = S.tm; S.tm = {}; const k = key(L, S, () => topo(L, S)); S.tm = tm; return k; };

/** Plan kaynağı: hazır çözüm + ayrı iş parçacığında çözücü. Aynı planın üstündeyken yeniden hesaplanmaz. */
export class Planner {
  constructor(L, ready, n) { this.L = L; this.n = n; this.map = new Map(); this.busy = null; this.asked = 0; if (ready) this.learn(initial(L), ready.map(([d, k, to, o, act]) => ({ d, k, to, o, act }))); }
  learn(S, plan) { for (let i = 0; i < plan.length; i++) { const st = plan[i]; this.map.set(K(this.L, S), plan.slice(i)); const n = steps(this.L, S).find(x => x.st.d === st.d && x.st.k === st.k && x.st.o === st.o && x.st.act === st.act && (st.k !== 'move' || node(this.L, st.d, x.st.to, topo(this.L, S)) === node(this.L, st.d, st.to, topo(this.L, S)))); if (!n) break; S = n.S; } }
  /** Bu durum için adımlar; hesaplanıyorsa null */
  get(S) {
    const k = K(this.L, S), p = this.map.get(k); if (p) return p; if (S.at.A < 0 || S.at.B < 0 || (this.busy && (this.busy.k === k || performance.now() - this.busy.t < 15000))) return null; const job = this.busy = { k, S: clone(S), id: ++this.asked, t: performance.now() };
    if (typeof Worker === 'undefined' || this.noWorker) { this.done(job, solve(this.L, clone(S))); return this.map.get(k) || null; }
    try { if (!this.w) { this.w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); this.jobs = new Map(); this.w.onmessage = e => { const j = this.jobs.get(e.data.id); this.jobs.delete(e.data.id); if (j) this.done(j, e.data.r); }; this.w.onerror = () => { this.noWorker = true; this.busy = null; this.w = null; }; } this.jobs.set(job.id, job); this.w.postMessage({ n: this.n, S, id: job.id }); } catch { this.noWorker = true; this.busy = null; } return null;
  }
  /** Her yanıt, sorulduğu durumun anahtarına yazılır (geç gelen yanıt başka duruma karışmaz) */
  done(j, r) { if (this.busy === j) this.busy = null; if (r?.plan) { this.map.set(j.k, r.plan); this.learn(clone(j.S), r.plan); } else this.map.set(j.k, []); }
  /** Yalnız önbellek */ peek(S) { return this.map.get(K(this.L, S)); }
  destroy() { this.w?.terminate(); this.w = null; }
}

export class Auto {
  constructor(sim, planner, peerCell, { delay = .35, shards = true } = {}) { this.sim = sim; this.pl = planner; this.peer = peerCell; this.delay = delay; this.wantShards = shards; this.wait = delay; this.last = ''; this.stuck = 0; this.px = 0; this.pz = 0; this.idle = 0; }
  /** Sıradaki adımlar. Yolda ara taşlardan geçerken plan yeniden aranmaz: dünya (kollar, eşyalar, basılı plakalar) değişmedikçe ve adım bitmedikçe aynı plan sürer. */
  plan(S) {
    const L = this.sim.L, sig = JSON.stringify([S.v, S.it, S.e, this.sim.pl]); let p = this.pl.peek(S); if (p) { this.com = { p, sig }; return p; } const c = this.com;
    if (c && c.sig === sig && c.p[0]) { const st = c.p[0], tp = topo(L, S); if (st.k !== 'move' || node(L, st.d, S.at[st.d], tp) !== node(L, st.d, st.to, tp)) return c.p; }
    p = this.pl.get(S); if (p) this.com = { p, sig }; return p;
  }
  stop() { this.sim.input.x = this.sim.input.z = 0; }
  tick(dt) {
    const s = this.sim, b = s.b, I = s.input; I.x = I.z = 0; if (b.st !== 'on') { this.wait = .25; return; } if (this.wait > 0) { this.wait -= dt; return; }
    const S = s.state(this.peer()); if (S.at.A < 0 || S.at.B < 0 || (b.sup && b.sup.still === false)) return; const tp = topo(s.L, S); if (tp.A.h[S.at.A] < 0 || tp.B.h[S.at.B] < 0) return; const plan = this.plan(S); if (!plan) return; if (!plan.length && !won(s.L, S)) { this.dead = (this.dead || 0) + dt; if (this.dead > (s.d === 'A' ? 3 : 6) && s.home()) this.dead = 0; return; } this.dead = 0; const st = plan[0], sig = st ? st.d + st.k + st.o + st.act + st.to : ''; if (sig !== this.last) { this.last = sig; this.stuck = 0; this.wait = this.delay * (.6 + Math.random() * .8); return; }
    if (st && st.d === 'AB') { this.press ||= 0; const t = s.ctx.time(), slot = Math.floor(t / 1.6); if (slot !== this.press && t % 1.6 < .5) { this.press = slot; const a = s.action(); if (a?.act === 'sync') s.use(a); } return; }
    // Boştayken kendi yıldız parçalarını toplar (partneri ona bağlı değilse)
    if (this.wantShards) { const g = this.shard, free = !flatAt(s.L, s.d, b.cell) && !s.t[s.d].dyn[b.cell]; if (g && (s.sh.get('s.' + g.i) || s.T > g.until)) this.shard = null; if (free || this.shard) { const F = flood(s.L, this.stat(), b.cell); if (this.shard && !F.dist.has(this.shard.c)) this.shard = null; if (!this.shard) { let bd = 1e9; s.L.shards.forEach((h, i) => { if (h.d === s.d && !s.sh.get('s.' + i) && F.dist.has(h.c) && F.dist.get(h.c) < bd) { bd = F.dist.get(h.c); this.shard = { c: h.c, i, until: s.T + 12 }; } }); } if (this.shard) return this.walk(this.shard.c, F, dt); } }
    if (!st || st.d !== s.d) { this.mid(); return; }
    const T = clone(S); T.off = s.d; const F = flood(s.L, topo(s.L, T)[s.d], b.cell); if (!F.dist.has(st.to)) return; if (b.cell !== st.to || (st.k === 'move' && !this.at(st.to, .3))) return this.walk(st.to, F, dt);
    if (st.k === 'use') { if (!this.at(st.to, .45)) return this.walk(st.to, F, dt); const a = s.acts(b.cell).find(a => a.o.ch === st.o && a.act === st.act); if (a) { s.use(a); this.wait = .6; this.last = ''; } }
  }
  /** Boştayken gezilebilecek güvenli zemin: kalıcı zemin, açık kapılar ve süresiz köprüler */
  stat() { const s = this.sim, t = s.t[s.d], h = Int8Array.from(t.h), timed = Object.values(s.S.tm).some(v => v > 0); for (let i = 0; i < h.length; i++) { const o = t.dyn[i]; if (o && o.t !== 'gate' && o.t !== 'door' && (timed || !(o.t === 'bridge' || o.t === 'caster'))) h[i] = -1; } return { h, blk: t.blk }; }
  at(c, r) { const p = this.sim.center(c), b = this.sim.b; const q = this.sim.t[this.sim.d].dyn[c]; if (q && (q.t === 'plat')) { const e = this.sim.byCh[q.ch]; return Math.hypot(e.x - b.x, e.z - b.z) < r; } return Math.hypot(p.x - b.x, p.z - b.z) < r; }
  mid() { const s = this.sim, b = s.b; if (b.cell >= 0 && !this.at(b.cell, .3) && !(b.sup && b.sup.still === false)) this.go(s.center(b.cell), .5); }
  go(p, k = 1) { const b = this.sim.b, dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz); if (l < .04) return; const m = Math.min(1, l / .5 + .25) * k; this.sim.input.x = dx / l * m; this.sim.input.z = dz / l * m; }
  walk(to, F, dt) {
    const s = this.sim, b = s.b, p = pathTo(F, to); let nx = p[1] ?? to, W = s.L.W; const cur = s.center(b.cell);
    const e = s.t[s.d].dyn[nx], el = e && s.byCh[e.ch];
    if (el?.kind === 'plat' && el.o.T) { // kendi kendine gidip gelen taş: gelmesini bekle, bin, karşı uçta in
      if (b.sup === el) { const out = p.find(c => s.t[s.d].dyn[c] !== el.o), q = s.center(out); if (Math.hypot(q.x - el.x, q.z - el.z) < CELL * 1.15 && el.still) this.go(q); else this.go({ x: el.x, z: el.z }, .6); return; }
      const q = s.center(nx); if (Math.hypot(q.x - el.x, q.z - el.z) < .12 && el.still) this.go({ x: el.x, z: el.z }); else this.mid(); return; }
    if (b.sup?.kind === 'plat' && b.sup.o.T) { if (b.sup.still || Math.hypot(s.center(nx).x - b.x, s.center(nx).z - b.z) < CELL * 1.1) this.go(s.center(nx)); return; }
    if (nx !== b.cell && !s.ready(nx)) { this.mid(); return; }
    const hop = Math.abs(nx % W - b.cell % W) + Math.abs((nx / W | 0) - (b.cell / W | 0)) === 2, q = s.center(nx); // önce hücre ortasına hizalan, sonra geç
    const lat = nx % W === b.cell % W ? 'x' : 'z', off = Math.abs(b[lat] - cur[lat]); if (off > .34 && nx !== b.cell) this.go({ x: lat === 'x' ? cur.x : b.x, z: lat === 'z' ? cur.z : b.z }); else this.go(nx === b.cell ? s.center(to) : q, 1); if (hop) { const l = Math.hypot(s.input.x, s.input.z) || 1; s.input.x /= l; s.input.z /= l; }
    if (Math.hypot(b.x - this.px, b.z - this.pz) < .02) this.stuck += dt; else this.stuck = 0; this.px = b.x; this.pz = b.z; if (this.stuck > 2.5) { this.stuck = 0; this.go(cur); this.wait = 0; }
  }
}
