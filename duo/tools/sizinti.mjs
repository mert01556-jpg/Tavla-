// Bellek sızıntısı ölçümü: her oyuna aynı sayfada art arda girilip çıkılır; geriye ne kaldığı yazılır.
// Kullanım:  node tools/sizinti.mjs golf,race:sade [--kez 6] [--oyna sn] [--kaynak web klasörü] [--yatay] [--yigin dosya.heapsnapshot]
//   yığın  çöp toplandıktan sonraki JS belleği (MB)   düğüm, dinleyici, belge   tarayıcının saydıkları   bağlam  bellekte kalan WebGL bağlamı / açık olan
//   arabellek  ArrayBuffer'lar (MB)   sayaç  açık setInterval   kare  menüde saniyede istenen kare
//   Son satırdaki "ziyaret başına" ilk ziyaretten sonrasının ortalamasıdır (ilk ziyaret modülleri ve ortak dosyaları önbelleğe alır): 1 MB'ın altında olmalı.
import fs from 'fs'; import path from 'path';
const arg = process.argv.slice(2), bay = k => arg.includes(k), deg = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg[i + 1]; }, sleep = ms => new Promise(r => setTimeout(r, ms));
if (deg('--kaynak')) process.env.WEB_ROOT = path.resolve(deg('--kaynak'));
const { open } = await import('./duo.mjs'), { TURLER } = await import('./test-oyunlar.mjs');
const kur = () => {
  const O = globalThis.__siz = { gl: [], iv: new Map(), raf: 0 };
  const gc0 = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { const c = gc0.apply(this, a); if (c && /webgl/.test(a[0]) && !O.gl.some(r => r.deref() === c)) O.gl.push(new WeakRef(c)); return c; };
  const si = setInterval, ci = clearInterval; globalThis.setInterval = (f, ...a) => { const i = si(f, ...a); O.iv.set(i, new Error().stack.split('\n')[2]?.trim().replace(/https?:\/\/[^/]+\//, '')); return i; }; globalThis.clearInterval = i => { O.iv.delete(i); ci(i); };
  const r = requestAnimationFrame.bind(globalThis); globalThis.requestAnimationFrame = f => { O.raf++; return r(f); };
  for (const G of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const o = G.prototype[k]; if (o) G.prototype[k] = function (...a) { if (!globalThis.__cizme) o.apply(this, a); }; }
};
const kez = +deg('--kez', 6), sn = +deg('--oyna', 3), son = [];
for (const is of (arg[0] || '').split(',')) {
  const [id, tur0] = is.split(':'), T = TURLER[id]; if (!T) { console.log('bilinmeyen oyun', id); continue; } const X = T[tur0 || Object.keys(T)[0]];
  const D = await open({ yatay: bay('--yatay'), args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'] }); await D.ctx.addInitScript({ content: `(${kur})();globalThis.__cizme=1;` });
  try {
    const p = await D.page('ns=siz' + Math.random().toString(36).slice(2, 8) + '&unlock', 'siz'), c = await D.ctx.newCDPSession(p); await c.send('Performance.enable'); await sleep(2500);
    let l = X.l || 0; if (X.ad) { const m = await import('../web/js/games/telepathy/levels.js'); l = m.flat.findIndex(x => x.mode === X.ad || x.id === X.ad || x.free === X.ad) + 1; }
    const olc = async () => { const s = await p.evaluate(async () => { for (let i = 0; i < 4; i++) { gc(); await new Promise(r => setTimeout(r, 120)); } const O = __siz, r0 = O.raf; await new Promise(r => setTimeout(r, 1000)); const g = O.gl.map(r => r.deref()).filter(Boolean); return { gl: g.length, acik: g.filter(x => !x.isContextLost()).length, iv: O.iv.size, ivler: [...O.iv.values()], raf: O.raf - r0 }; }), m = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])); const h = await c.send('Runtime.getHeapUsage').catch(() => ({})); return { ...s, mb: m.JSHeapUsedSize / 1e6, ab: (h.backingStorageSize || 0) / 1e6, n: m.Nodes, d: m.JSEventListeners, b: m.Documents }; };
    const yaz = (e, s, t) => console.log(`${e.padEnd(16)} yığın ${s.mb.toFixed(1)}  arabellek ${s.ab.toFixed(1)}  düğüm ${s.n}  dinleyici ${s.d}  belge ${s.b}  bağlam ${s.gl}/${s.acik}  sayaç ${s.iv}  kare ${s.raf}${t ? `  (${t} ms)` : ''}`);
    const ilk = await olc(); yaz(is + ' önce', ilk); const L = [];
    for (let i = 0; i < kez; i++) {
      const t0 = Date.now(); await p.evaluate(([g, l, q]) => { __duo.runtime.play(g, l, q, { solo: true }); }, [id, l, X.p || {}]);
      await p.waitForFunction(() => { const r = __duo.runtime; if (r.phase === 'ready' && r.cur?.loaded.me && !r.cur.ready.me) r.setReady(true); return r.phase === 'play'; }, null, { timeout: 95000, polling: 100 }); const t1 = Date.now() - t0;
      await p.evaluate(a => { try { __duo.runtime.cur.view.test?.autoplay?.(true, ...a); } catch {} }, X.a || []); await sleep(sn * 1000); await p.evaluate(() => { __duo.runtime.leave(); __duo.app.go?.('home', {}, { root: true }); }); await sleep(1500); const s = await olc(); L.push(s); yaz(is + ' ' + (i + 1), s, t1);
    }
    const a = L[0], z = L.at(-1), n = Math.max(1, L.length - 1), f = k => ((z[k] - a[k]) / n).toFixed(k === 'mb' || k === 'ab' ? 2 : 1); const ozet = `${is.padEnd(16)} ziyaret başına: yığın ${f('mb')} MB  arabellek ${f('ab')} MB  düğüm ${f('n')}  dinleyici ${f('d')}  bağlam ${f('gl')}  sayaç ${f('iv')}   ilk ziyaret: +${(a.mb - ilk.mb).toFixed(1)}/+${(a.ab - ilk.ab).toFixed(1)} MB`; console.log(ozet); son.push(ozet);
    if (z.iv > ilk.iv) console.log('   açık kalan sayaçlar:', [...new Set(z.ivler)].join(' | ').slice(0, 600));
    if (deg('--yigin')) { const P = []; c.on('HeapProfiler.addHeapSnapshotChunk', e => P.push(e.chunk)); await c.send('HeapProfiler.enable'); await c.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false }); fs.writeFileSync(deg('--yigin'), P.join('')); }
    const e = [...new Set(D.errors)]; if (e.length) console.log('   hata:', e.slice(0, 4).join('\n         ').slice(0, 900));
  } catch (e) { console.log(is, 'olmadı:', e.message.split('\n')[0]); } finally { await D.close(); }
}
console.log('\n' + son.join('\n')); process.exit(0);
