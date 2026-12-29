import { Model } from './model.js';
/** ask(S, {want, frozen}) → Promise<plan|null>. Worker açılamazsa aynı işi ana iş parçacığında yapar. */
export class Planner {
  constructor(L) { this.M = new Model(L); this.w = null; this.q = new Map(); this.n = 0; try { this.w = new Worker(new URL('./planwork.js', import.meta.url), { type: 'module' }); this.w.onmessage = e => { const f = this.q.get(e.data.id); this.q.delete(e.data.id); f?.(e.data.p); }; this.w.onerror = () => this._fall(); this.w.postMessage({ L }); } catch { this.w = null; } }
  _fall() { this.w?.terminate(); this.w = null; const q = [...this.q.values()]; this.q.clear(); q.forEach(f => f(f.S ? this.M.plan(f.S, f.o) : null)); }
  ask(S, o = {}) { const s = { A: S.A, B: S.B, lv: [...S.lv], sl: [...S.sl], n: { ...S.n } }; if (!this.w) return Promise.resolve(this.M.plan(s, o)); return new Promise(r => { const id = ++this.n, f = p => r(p); f.S = s; f.o = o; this.q.set(id, f); this.w.postMessage({ id, S: s, o }); }); }
  close() { this.w?.terminate(); this.w = null; this.q.clear(); }
}
