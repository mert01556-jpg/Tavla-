// Yıldız Haritası: fırlat, eğ, yakala. Kurallar model.js + world.js, görünüm view.js, otomatik oyuncu (bot + test) auto.js, serbest gök free.js.
import { Model } from './model.js';
import { View } from './view.js';
import { Auto } from './auto.js';
import { createFree, freeBot } from './free.js';

const isFree = ctx => !ctx.level || ctx.params?.mode === 'free';

export default {
  create(ctx) {
    if (isFree(ctx)) return createFree(ctx); const m = new Model(ctx), v = new View(ctx, m), S = ctx.shared, lvl = ctx.level; let auto = null, fin = false, okT = 0, music = false, tm = 0;
    async function win() {
      if (fin) return; fin = true; const r = m.result(), first = ctx.progress.stars(lvl) === 0; delete r.light; delete r.time;
      if (first && m.fig.orig) { try { await ctx.memory({ title: m.fig.name, text: 'Birlikte yaktığımız özgün takımyıldız', image: await v.snapshot(m.fig.name, `${ctx.me.name} ve ${ctx.partner.name}`, m.fig, v.art), key: 'fig-' + m.lv.f }); } catch (e) { console.warn(e); } }
      const tam = m.perf >= m.act.length; ctx.finish({ ...r, title: m.boss ? 'Gölge dağıldı!' : tam ? 'Kusursuz gökyüzü!' : `${m.fig.name} artık altın!`, text: m.boss ? lvl === 60 ? 'İki kalp, bütün göğü birlikte aydınlattı.' : `${m.fig.name} göğü yeniden aydınlattı.` : first ? 'Gök Atlasınıza yeni bir sayfa eklendi.' : tam ? `${m.fig.name}: her yakalayış tam isabet.` : '' });
    }
    function lose() { fin = true; const n = m.act.length, d = n - m.left.length; ctx.finish({ win: false, stars: 0, score: d * 40, sync: Math.max(20, 40 + m.perf * 5), stats: [{ label: 'Bağlanan', value: `${d}/${n}` }, { label: 'Kusursuz yakalayış', value: String(m.perf) }], title: 'Gök bekler', text: 'Yıldızlar yerinde duruyor. Hazır olunca yine bakarız.' }); }
    function judge() {
      if (fin || !m.auth) return; if (m.complete) { const a = S.get('A.ok'), b = S.get('B.ok'), t = ctx.time(); if ((a || b) && !okT) okT = t; if ((a && b) || (okT && t > okT + 6) || m.t > m.end.t + 40) win(); } else if (m.end && S.get('birak') === m.n + 1) lose();
    }
    ctx.loop(dt => { dt = Math.min(dt, .1); if (ctx.running) { auto?.tick(dt); m.update(); judge(); } v.frame(dt); }, { always: true });
    return {
      model: m, view: v, preload: () => v.preload(),
      start({ resumed } = {}) { if (!music) { music = true; ctx.audio.music?.('sky', { vol: .62 }); } if (m.complete) v.finale(0, 0, resumed || ctx.resumed); else if (m.end) v.lose(m.end); else if (!resumed) v.intro(); },
      pause(why) { auto?.stop(); v.release(); if (why === 'end') { v.at.kapat(); v.el.fin.hidden = v.el.fail.hidden = true; v.hud.style.visibility = 'hidden'; } }, resume() {}, destroy() { clearInterval(tm); auto?.destroy(); m.destroy(); v.destroy(); },
      test: { autoplay(on = true, opt = {}) { auto?.destroy(); auto = on ? new Auto(m, { skill: 'usta', budget: 6, ...opt }) : null; clearInterval(tm); if (on) tm = setInterval(() => { if (!ctx.running) return; if (ctx.solo) ctx.send('el', 1); if (m.complete && !v.el.fin.hidden && !S.get(m.role + '.ok')) v.el.ok.click(); else if (m.end && !m.end.w && !v.el.fail.hidden && m.auth) m.retry(true); }, 600); } },
    };
  },
  /** Tek başına oynarken partner: kendi modelini kurar, yalnız kendi gördüğüyle oynar */
  createBot(ctx) {
    if (isFree(ctx)) return freeBot(ctx); const m = new Model(ctx), auto = new Auto(m, { skill: 'bot', bot: true, budget: 4 }), S = ctx.shared; let on = false; m.on('attempt', () => auto.reset());
    ctx.loop(dt => { if (!on || !ctx.running) return; dt = Math.min(dt, .1); auto.tick(dt); m.update(); if (m.complete && !S.get(m.role + '.ok') && S.get(m.peer + '.ok')) S.set(m.role + '.ok', 1); });
    return { model: m, start() { on = true; }, pause() { auto.stop(); }, resume() {}, destroy() { on = false; auto.destroy(); m.destroy(); } };
  },
};
