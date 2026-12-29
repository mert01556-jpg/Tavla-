// Çevrimdışı çözücü: iki oyuncunun ortak durum uzayını baştan sona gezer (yalnız bölüm üretiminde kullanılır).
import { Model } from '../model.js';
/** Döner: {ok, moves, path, reach, stuck} — stuck: hedefe artık ulaşamayan durum sayısı (kilitlenme). Köprüler periyodik, uzatmalı plakalar en kötü (uzatmasız) sayılır.
    opt.frozen: o oyuncu hiç kıpırdamaz; opt.only: yalnız bu oyuncunun harfleri aranır; opt.lock: kilitlenme denetimi; opt.dead: {p:Set,v:Set,o:bool,b:Set,col:bool} devre dışı düzenek */
export function solve(L, opt = {}) {
  const M = new Model(L), size = M.size, KA = M.KA, KB = M.KB, tot = size * (KA + 1) * (KB + 1); if (tot > 14e6) return { ok: false, big: tot };
  const dead = opt.dead; if (dead) { if (dead.p) { const f = M.pressed.bind(M); M.pressed = (i, S) => !dead.p.has(i) && f(i, S); } if (dead.v) { const f = M.canPull.bind(M); M.canPull = (r, c) => { const i = f(r, c); return dead.v.has(i) ? -1 : i; }; } if (dead.o !== undefined) { const o = L.o[dead.o]; M.por[o.a] = M.por[o.b] = -1; } if (dead.b) { const f = M.step.bind(M); M.step = (...a) => { const n = f(...a); return M.push && dead.b.has(M.push[0]) ? -1 : n; }; } }
  const par = new Int32Array(tot).fill(-2), S = M.start(), q = new Int32Array(tot), idx = opt.lock ? new Int32Array(tot) : null; let succ = opt.lock ? new Int32Array(1 << 20) : null, off = opt.lock ? [0] : null, ns = 0, h = 0, t = 0;
  const code = (k, a, b) => k + size * (a * (KB + 1) + b), la = L.l.A, lb = L.l.B; let hit = -1, goals = [];
  const k0 = code(M.enc(S), 0, 0); par[k0] = -1; q[t++] = k0;
  const isGoal = (S, na, nb) => opt.only ? (opt.only === 'A' ? na === KA : nb === KB) : na === KA && nb === KB && S.A === L.m && S.B === L.m;
  while (h < t) { const s = q[h], lay = s / size | 0, k = s - lay * size, na = lay / (KB + 1) | 0, nb = lay % (KB + 1); M.dec_(k, S); S.n.A = na; S.n.B = nb;
    if (isGoal(S, na, nb)) { if (hit < 0) hit = s; if (!opt.lock) break; goals.push(h); h++; off.push(ns); continue; }
    for (let r = 0; r < 2; r++) { const role = r ? 'B' : 'A'; if (opt.frozen === role) continue;
      for (let d = 0; d < 5; d++) { M.dec_(k, S); const c = S[role]; let a = na, b = nb; if (d < 4) { const n = M.step(role, c, d, S, true); if (n < 0) continue; if (M.push) S.sl[M.push[0]] = M.push[1]; S[role] = n; if (r ? n === lb[nb] : n === la[na]) r ? b++ : a++; } else { const i = M.canPull(role, c); if (i < 0) continue; S.lv[i] = (S.lv[i] + 1) % L.v[i].mod; }
        const m = code(M.enc(S), a, b); if (par[m] === -2) { par[m] = s; q[t++] = m; if (idx) idx[m] = t - 1; } if (succ) { if (ns >= succ.length) { const x = new Int32Array(succ.length * 2); x.set(succ); succ = x; } succ[ns++] = idx[m]; } } }
    h++; if (off) off.push(ns); }
  if (hit < 0) return { ok: false, reach: t };
  const path = []; for (let s = hit; par[s] >= 0; s = par[s]) { const p = par[s], S1 = M.dec_(p - (p / size | 0) * size, { lv: [], sl: [] }), A = S1.A, B = S1.B, lv = S1.lv.slice(), sl = S1.sl.slice(); M.dec_(s - (s / size | 0) * size, S1); path.push(S1.A !== A ? { r: 'A', from: A, to: S1.A, push: sl.findIndex((x, i) => x !== S1.sl[i]) } : S1.B !== B ? { r: 'B', from: B, to: S1.B, push: sl.findIndex((x, i) => x !== S1.sl[i]) } : { pull: lv.findIndex((x, i) => x !== S1.lv[i]) }); } path.reverse();
  let stuck = 0; if (opt.lock) { const good = new Uint8Array(t); for (const g of goals) good[g] = 1; for (let ch = true; ch;) { ch = false; for (let i = t - 1; i >= 0; i--) if (!good[i]) for (let j = off[i]; j < off[i + 1]; j++) if (good[succ[j]]) { good[i] = 1; ch = true; break; } } for (let i = 0; i < t; i++) if (!good[i]) stuck++; }
  return { ok: true, moves: path.length, path, reach: t, stuck };
}
