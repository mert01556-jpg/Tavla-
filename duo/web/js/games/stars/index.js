// Yıldız Haritası: iki telefon, tek gök. Kurallar model.js'te, çizim view.js'te, otomatik oyuncu (bot + test) auto.js'te.
import { rng } from '../../core/util.js';
import { Model } from './model.js';
import { View } from './view.js';
import { Auto } from './auto.js';

/** Serbest gökte otomatik oyuncu: birkaç çizgi çeker, ad verir, onaylar */
class FreeAuto {
  constructor(m, ctx, { n = 4, name, pace = 1 } = {}) { this.m = m; this.ctx = ctx; this.n = n; this.name = name; this.pace = pace; this.w = 1; this.r = rng(ctx.seed + ':' + m.role); }
  stop() { if (this.m.d) this.m.cancel(); this.j = null; }
  tick(dt) {
    const m = this.m, S = this.ctx.shared; if (this.j) { const j = this.j; j.u = Math.min(1, j.u + dt * 1.4 / this.pace); m.move(j.a.x + (j.b.x - j.a.x) * j.u, j.a.y + (j.b.y - j.a.y) * j.u); if (j.u >= 1) { m.up(); this.j = null; this.w = .5 * this.pace; } return; } if ((this.w -= dt) > 0) return; this.w = .5;
    if (m.arr(m.role + '.l').length < this.n) { const on = m.stars.filter(s => m.linked(s.i)), a = on.length ? this.r.pick(on) : this.r.pick(m.stars.filter(s => Math.hypot(s.x, s.y) < .6)), b = m.stars.filter(s => s !== a && !m.lines.some(l => (l.a === a.i && l.b === s.i) || (l.b === a.i && l.a === s.i))).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[this.r.int(0, 2)]; m.down(a.x, a.y); this.j = { a, b, u: 0 }; return; }
    if (this.name && !S.get(m.role + '.n')) S.set(m.role + '.n', { v: this.name, t: this.ctx.now() }); const k = freeKey(m), nm = freeName(S); if (nm && m.lines.length >= 3 && S.get(m.role + '.ok') !== k && (!this.name ? S.get(m.peer + '.ok') === k : true)) S.set(m.role + '.ok', k);
  }
}
const freeKey = m => m.lines.map(l => l.a + '-' + l.b).sort().join(',');
const freeName = S => { const a = S.get('A.n'), b = S.get('B.n'), n = !a ? b : !b ? a : a.t >= b.t ? a : b; return (n?.v || '').trim(); };

export default {
  create(ctx) {
    const m = new Model(ctx), v = new View(ctx, m), S = ctx.shared, lvl = ctx.level; let auto = null, fin = false, okT = 0, music = false;
    v.coach = !m.free && [1, 2, 6, 12, 15].includes(lvl);
    // ---------- serbest gök ----------
    if (m.free) {
      const inp = v.el.name, sync = () => { if (fin) return; const n = freeName(S), k = freeKey(m), me = S.get(m.role + '.ok') === k && k, pr = S.get(m.peer + '.ok') === k && k; if (document.activeElement !== inp) inp.value = n; v.el.save.querySelector('span').textContent = me ? `${ctx.partner.name} bekleniyor…` : pr ? `${ctx.partner.name} hazır, göğe as!` : 'Göğe as'; v.el.save.classList.toggle('waiting', !!pr && !me); v.el.undo.disabled = !m.arr(m.role + '.l').length; };
      ctx.listen(inp, 'input', () => S.set(m.role + '.n', { v: inp.value, t: ctx.now() })); ctx.listen(inp, 'keydown', e => e.key === 'Enter' && inp.blur()); ctx.listen(inp, 'focus', () => v.host.classList.add('typing')); ctx.listen(inp, 'blur', () => { v.host.classList.remove('typing'); sync(); });
      v.onSave = () => { if (m.lines.length < 3) return v.say('En az üç çizgi çekin ki gökte bir şekil olsun.'); if (!freeName(S)) { v.say('Önce takımyıldızınıza bir ad verin.'); return inp.focus(); } const k = freeKey(m); S.set(m.role + '.ok', S.get(m.role + '.ok') === k ? 0 : k); ctx.audio.sfx('ok'); }; m.on('change', sync); m.on('lines', sync); sync();
    }
    async function saveFree() {
      fin = true; const name = freeName(S), id = ctx.seed.toString(36); v.waves.length = 0; ctx.audio.sfx('win'); ctx.haptic.big(); for (const l of m.lines) l.g = true; for (let i = 0; i < 90; i++) v.puff(Math.random() * 2 - 1, Math.random() * 2.2 - 1.1, 'dotG', .5, 2); v.el.save.querySelector('span').textContent = 'Göğe asıldı'; v.el.save.disabled = v.el.undo.disabled = v.el.name.disabled = true; v.say(`${name} artık gökte!`, 5000);
      if (m.auth) { const list = ctx.progress.get('ours', []), mine = m.lines.map(l => [l.a, l.b, l.by === 'A' ? 0 : 1]); if (!list.some(o => o.id === id)) { const used = [...new Set(mine.flatMap(l => [l[0], l[1]]))]; ctx.progress.set('ours', [{ id, name, at: Date.now(), s: used.map(i => { const s = m.stars[i]; return [+s.x.toFixed(2), +s.y.toFixed(2), +s.m.toFixed(1), s.ci]; }), e: mine.map(l => [used.indexOf(l[0]), used.indexOf(l[1]), l[2]]) }, ...list].slice(0, 40)); }
        try { ctx.memory({ title: name, text: 'Bizim takımyıldızımız', image: await v.snapshot(name, `${ctx.me.name} ve ${ctx.partner.name}`), key: 'gok-' + id }); } catch (e) { console.warn(e); }
        ctx.after(2600, () => ctx.finish({ win: true, stars: 3, score: 300 + m.lines.length * 40, sync: 100, stats: [{ label: 'Çizgi', value: String(m.lines.length) }, { label: 'Yıldız', value: String(m.stars.filter(s => m.linked(s.i)).length) }], title: name, text: 'Atlasınızda, “Bizim göğümüz” sayfasında sizi bekliyor.' })); }
    }
    // ---------- bitiş ----------
    async function win() {
      if (fin) return; fin = true; const r = m.result(), first = ctx.progress.stars(lvl) === 0; if (first && m.fig.orig) { try { await ctx.memory({ title: m.fig.name, text: 'Birlikte çizdiğimiz özgün takımyıldız', image: await v.snapshot(m.fig.name, `${ctx.me.name} ve ${ctx.partner.name}`), key: 'fig-' + m.lv.f }); } catch (e) { console.warn(e); } }
      ctx.finish({ ...r, title: `${m.fig.name} artık altın!`, text: first ? 'Gök Atlasınıza yeni bir sayfa eklendi.' : '' });
    }
    function judge() {
      if (fin || !ctx.running) return; if (m.free) { const k = freeKey(m); if (m.lines.length >= 3 && freeName(S) && S.get('A.ok') === k && S.get('B.ok') === k) saveFree(); return; } if (!m.auth) return;
      if (m.complete) { const a = S.get('A.ok'), b = S.get('B.ok'), t = ctx.time(); if ((a || b) && !okT) okT = t; if ((a && b) || (okT && t > okT + 6) || t > m.doneT + 32) win(); } else if (m.end && v.lt > 2.4) { fin = true; const [title, text] = v.loseText(), n = m.lines.length; ctx.finish({ win: false, stars: 0, score: n * 30, sync: Math.max(20, 60 - m.miss.length * 4), stats: [{ label: 'Çizilen', value: `${n}/${m.edges.length}` }, { label: 'Yanlış bağ', value: String(m.miss.length) }], title, text }); }
    }
    ctx.loop(dt => { dt = Math.min(dt, .1); if (ctx.running) { auto?.tick(dt); m.update(dt); judge(); } v.frame(dt); }, { always: true });
    return {
      model: m, view: v, preload: () => v.preload(),
      start({ resumed } = {}) { if (!music) { music = true; ctx.audio.music?.('sky', { vol: .62 }); } if (m.complete) v.finale(resumed || ctx.resumed); else if (m.end) v.lose(m.end.why); else if (!resumed && !m.free) v.say(m.fig.orig ? `Bu gece: ${m.fig.name}` : `Bu gece ${m.fig.name} takımyıldızı`, 2200); },
      pause() { auto?.stop(); m.cancel(); }, resume() {},
      destroy() { m.destroy(); v.destroy(); },
      test: { autoplay(on = true, opt = {}) { auto?.stop(); auto = on ? (m.free ? new FreeAuto(m, ctx, { n: 4, name: m.role === 'A' ? 'Bizim Yıldızımız' : '' }) : new Auto(m, { pace: 1, ...opt })) : null; if (on) { clearInterval(this._t); this._t = setInterval(() => { if (!v.host.isConnected) return clearInterval(this._t); if (ctx.running && !v.el.fin.hidden && !S.get(m.role + '.ok')) v.el.ok?.click(); }, 700); ctx.onCleanup(() => clearInterval(this._t)); } else clearInterval(this._t); } },
    };
  },
  /** Tek başına oynarken partner: kendi modelini kurar, yalnız kendi gördüğüyle oynar */
  createBot(ctx) {
    const m = new Model(ctx), auto = m.free ? new FreeAuto(m, ctx, { n: 3, pace: 1.8 }) : new Auto(m, { pace: 1.9, bot: true }), S = ctx.shared; let on = false;
    ctx.loop(dt => { if (!on || !ctx.running) return; dt = Math.min(dt, .1); auto.tick(dt); m.update(dt); if (m.complete && !m.free && !S.get(m.role + '.ok') && S.get(m.peer + '.ok')) S.set(m.role + '.ok', 1); });
    return { model: m, start() { on = true; }, pause() { auto.stop(); m.cancel(); }, resume() {}, destroy() { on = false; m.destroy(); } };
  },
};
