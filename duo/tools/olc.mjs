// Akıcılık ölçümü: oyunu iki telefonda otomatik oynatır, telefona taşınabilen sayıları yazar (ekran kartsız makinede fps anlamsızdır).
// Kullanım:  node tools/olc.mjs race,okey:tek [--sure sn] [--kaynak web klasörü] [--profil] [--ciz] [--yatay] [--dar] [--json dosya] [--b]
//   js    kare başına rAF işi (ms; orta / %95 / en çok)     cpu   ana işin saniyede harcadığı işlemci süresi (ms/sn: betik+stil+yerleşim)
//   uzun  50 ms'den uzun işler (adet, en uzunu)             çöp   kare başına ayrılan bellek (KB), GC sayısı/sn
//   çizim, üçgen (kare başına orta / en çok)                derleme  oyun sırasında derlenen program (0 olmalı)    yük  oyun sırasında karta giden doku ve tampon
//   --kaynak ile eski sürüm (git archive) aynı koşulda ölçülür.   --profil en çok süre ve bellek harcayan işlevleri de döker.   Çizim komutları atlanır; --ciz verilirse çizilir.
import fs from 'fs'; import path from 'path';
const arg = process.argv.slice(2), bay = k => arg.includes(k), deg = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg[i + 1]; }, sleep = ms => new Promise(r => setTimeout(r, ms));
if (deg('--kaynak')) process.env.WEB_ROOT = path.resolve(deg('--kaynak'));
const { open, waitPhase } = await import('./duo.mjs'), { TURLER } = await import('./test-oyunlar.mjs');

function kur(cizme) {
  const O = globalThis.__olc = { on: false, js: [], draw: [], tri: [], link: 0, linkler: [], doku: 0, dokuB: 0, tampon: 0, cop: 0, gc: 0, uzun: [], n: 0, yuk0: 0, bellek: 0, cizme }; const now = performance.now.bind(performance);
  let ft = -1, fj = 0, d = 0, t = 0, h0 = 0; const kapat = () => { if (O.on && ft >= 0) { O.js.push(fj); if (d) { O.draw.push(d); O.tri.push(t); } O.n++; const h = performance.memory?.usedJSHeapSize || 0; if (h0) { if (h > h0) O.cop += h - h0; else if (h < h0 - 1e5) O.gc++; } h0 = h; } fj = d = t = 0; };
  const raf = requestAnimationFrame.bind(globalThis); globalThis.requestAnimationFrame = f => raf(ts => { const k = document.timeline.currentTime; if (k !== ft) { kapat(); ft = k; } const a = now(); try { f(ts); } finally { fj += now() - a; } });
  try { new PerformanceObserver(l => { if (O.on) for (const e of l.getEntries()) if (e.startTime >= O.t0 /* ölçümden önce başlayan, çizimli son kare sayılmaz */) O.uzun.push([Math.round(e.duration), Math.round(e.startTime)]); }).observe({ entryTypes: ['longtask'] }); } catch {}
  for (const G of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) if (G) { const p = G.prototype, sar = (k, f) => { const o = p[k]; if (o) p[k] = function (...a) { return f.call(this, o, a); }; };
    const say = (m, c, i) => { d++; t += m === 4 ? c / 3 * i : m === 5 || m === 6 ? Math.max(0, c - 2) * i : 0; };
    sar('drawArrays', function (o, a) { say(a[0], a[2], 1); if (!O.cizme || !O.on) o.apply(this, a); }); sar('drawElements', function (o, a) { say(a[0], a[1], 1); if (!O.cizme || !O.on) o.apply(this, a); });
    sar('drawArraysInstanced', function (o, a) { say(a[0], a[2], a[3]); if (!O.cizme || !O.on) o.apply(this, a); }); sar('drawElementsInstanced', function (o, a) { say(a[0], a[1], a[4]); if (!O.cizme || !O.on) o.apply(this, a); });
    sar('linkProgram', function (o, a) { if (O.on) { O.link++; O.linkler.push(new Error().stack.split('\n').slice(2, 9).map(s => s.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '')).join(' < ')); } O.toplamProg = (O.toplamProg || 0) + 1; o.apply(this, a); });
    const boy = new WeakMap(), ekle = (g, b, ust) => { const x = g.getParameter(ust === 34067 || ust >= 34069 && ust <= 34074 ? 34068 : 32873); if (!x) return; boy.set(x, (boy.get(x) || 0) + b); O.bellek += b; };
    sar('deleteTexture', function (o, a) { if (a[0] && boy.has(a[0])) { O.bellek -= boy.get(a[0]); boy.delete(a[0]); } o.apply(this, a); });
    sar('texStorage2D', function (o, a) { ekle(this, a[3] * a[4] * (a[2] === 34842 ? 8 : a[2] === 33321 ? 1 : 4) * (a[1] > 1 ? 1.33 : 1), a[0]); if (O.on) O.doku++; o.apply(this, a); });
    sar('texImage2D', function (o, a) { const s = a[5]?.width ? [a[5].naturalWidth || a[5].width, a[5].naturalHeight || a[5].height] : [a[3], a[4]], b = s[0] * s[1] * 4 || 0; ekle(this, b, a[0]); if (O.on) { O.doku++; O.dokuB += b; } o.apply(this, a); });
    sar('texSubImage2D', function (o, a) { if (O.on) { const k = a.length > 7 ? a[4] * a[5] : (a[6]?.naturalWidth || a[6]?.width || 0) * (a[6]?.naturalHeight || a[6]?.height || 0); O.doku++; O.dokuB += k * 4 || 0; } o.apply(this, a); });
    sar('bufferData', function (o, a) { if (O.on) O.tampon += a[1]?.byteLength ?? a[1] ?? 0; o.apply(this, a); });
    sar('bufferSubData', function (o, a) { if (O.on) O.tampon += a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : a[2]?.byteLength || 0; o.apply(this, a); }); }
}
const yuzde = (a, p) => a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : 0, y1 = x => Math.round(x * 10) / 10, k = x => x >= 1e4 ? Math.round(x / 1e3) + 'k' : Math.round(x);
const kisa = u => u.replace(/https?:\/\/[^/]+\//, '').replace(/\?.*/, '');
const topla = (prof, bytes) => { const m = new Map(), ad = f => `${f.functionName || '(adsız)'} ${f.url ? kisa(f.url) + ':' + (f.lineNumber + 1) : ''}`, ust = new Map(), ek = (n, v) => { let a = ad(n.callFrame), u = n; if (!n.callFrame.url) { while ((u = ust.get(u)) && !u.callFrame.url); if (u) a += '← ' + ad(u.callFrame); } m.set(a, (m.get(a) || 0) + v); }; // tarayıcının kendi işlevleri çağıranıyla anılır
  if (bytes) { const g = n => { ek(n, n.selfSize); n.children.forEach(c => { ust.set(c, n); g(c); }); }; g(prof.head); } else { const dt = prof.timeDeltas, by = new Map(prof.nodes.map(n => [n.id, n])); for (const n of prof.nodes) for (const c of n.children || []) ust.set(by.get(c), n); prof.samples.forEach((s, i) => ek(by.get(s), dt[i] / 1000)); }
  return [...m].filter(x => !/^\((idle|program|root)/.test(x[0])).sort((a, b) => b[1] - a[1]); };

for (const is of (arg[0] || '').split(',')) {
  const [id, tur0] = is.split(':'), T = TURLER[id]; if (!T) { console.log('bilinmeyen oyun', id); continue; } const tur = tur0 || Object.keys(T)[0], X = T[tur], h = +deg('--hiz', X.h || 1), sure = +deg('--sure', 40);
  const D = await open({ hiz: h, view: bay('--dar') ? { width: 360, height: 640 } : undefined, yatay: bay('--yatay'), centik: bay('--yatay') ? 32 : 0, args: ['--enable-precise-memory-info'] }); await D.ctx.addInitScript({ content: `(${kur})(${!bay('--ciz')});` });
  try {
    let l = X.l || 0; if (X.ad) { const m = await import('../web/js/games/telepathy/levels.js'); l = m.flat.findIndex(x => x.mode === X.ad || x.id === X.ad || x.free === X.ad) + 1; } if (deg('--bolum')) l = +deg('--bolum');
    const t0 = Date.now(), P = await D.pair(id, l, (X.q || '') + 'unlock&ses&params=' + encodeURIComponent(JSON.stringify(X.p || {}))), [A, B] = P;
    if (X.hub) { await waitPhase(A, 'play', 90000); await B.evaluate(() => __duo.runtime.play('island', 1)); await waitPhase(B, 'play', 90000); } else await Promise.all(P.map(p => waitPhase(p, 'play', 95000))); const yuk = (Date.now() - t0) / 1000;
    await Promise.all(P.map(p => p.evaluate(a => { __duo.runtime.cur.view.test?.autoplay?.(true, ...a); }, X.a || []))); await sleep(+deg('--isin', 1500));
    for (const [ad, p] of bay('--b') ? [['A', A], ['B', B]] : [['A', A]]) {
      const c = await D.ctx.newCDPSession(p); await c.send('Performance.enable', { timeDomain: 'threadTicks' }); const met = async () => Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
      if (bay('--profil')) { await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 400 }); await c.send('Profiler.start'); await c.send('HeapProfiler.enable'); await c.send('HeapProfiler.startSampling', { samplingInterval: 8192, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); }
      await B.evaluate(() => { __olc.on = true; }); await p.evaluate(() => { __olc.t0 = performance.now(); __olc.on = true; }); const m0 = await met(), s0 = Date.now(); let bit = false; while (Date.now() - s0 < sure * 1000) { await sleep(700); if (await p.evaluate(() => !['play', 'pause'].includes(__duo.runtime.phase))) { bit = true; break; } }
      const gec = (Date.now() - s0) / 1000, O = await p.evaluate(() => { __olc.on = false; return __olc; }), m1 = await met(), f = n => (m1[n] - m0[n]) * 1000 / gec, W = O.js.map(v => v / h), n = Math.max(1, O.n);
      const R = { oyun: `${is}${deg('--bolum') ? '#' + l : ''}`, telefon: ad, sn: y1(gec), bitti: bit, yukleme: y1(yuk), kareSn: y1(n / gec), js: [y1(yuzde(W, .5)), y1(yuzde(W, .95)), y1(Math.max(0, ...W))], cpu: { betik: y1(f('ScriptDuration')), stil: y1(f('RecalcStyleDuration')), yerlesim: y1(f('LayoutDuration')), kareBasi: y1((f('ScriptDuration') + f('RecalcStyleDuration') + f('LayoutDuration')) * gec / n), stilAdet: y1((m1.RecalcStyleCount - m0.RecalcStyleCount) / gec), yerlesimAdet: y1((m1.LayoutCount - m0.LayoutCount) / gec) }, uzun: [O.uzun.length, Math.max(0, ...O.uzun.map(u => u[0]))], copKB: y1(O.cop / 1024 / n), gcSn: y1(O.gc / gec), cizim: [k(yuzde(O.draw, .5)), Math.max(0, ...O.draw)], ucgen: [k(yuzde(O.tri, .5)), k(Math.max(0, ...O.tri))], derleme: O.link, prog: O.toplamProg || 0, doku: [O.doku, Math.round(O.dokuB / 1024) + 'KB'], tamponKB: y1(O.tampon / 1024 / n), dokuMB: Math.round(O.bellek / 1048576) };
      console.log(`${R.oyun.padEnd(18)} ${ad} ${bit ? 'bitti ' : ''}${R.sn}sn yük ${R.yukleme}  js ${R.js.join('/')}  cpu/kare ${R.cpu.kareBasi} (betik ${R.cpu.betik} stil ${R.cpu.stil} yer ${R.cpu.yerlesim} ms/sn; ${R.cpu.stilAdet}/${R.cpu.yerlesimAdet} adet)  uzun ${R.uzun.join('×')}  çöp ${R.copKB}KB gc ${R.gcSn}  çizim ${R.cizim.join('/')}  üçgen ${R.ucgen.join('/')}  derleme ${R.derleme}/${R.prog}  doku ${R.doku.join(' ')}  tampon ${R.tamponKB}KB  dokuB ${R.dokuMB}MB  kare/sn ${R.kareSn}`);
      for (const s of O.linkler) console.log('   derleme:', s.slice(0, 600)); if (O.uzun.length) console.log('   uzun işler:', O.uzun.slice(0, 14).map(u => u.join('@')).join(' ')); if (deg('--json')) fs.appendFileSync(deg('--json'), JSON.stringify(R) + '\n');
      if (bay('--profil')) { const pr = (await c.send('Profiler.stop')).profile, hp = (await c.send('HeapProfiler.stopSampling')).profile; console.log('   süre (ms/kare):'); for (const [a, v] of topla(pr).slice(0, 22)) console.log('    ', (v / n).toFixed(3), a); console.log('   bellek (KB/kare):'); for (const [a, v] of topla(hp, 1).slice(0, 22)) console.log('    ', (v / 1024 / n).toFixed(2), a); }
    }
    const e = [...new Set(D.errors)]; if (e.length) console.log('   hata:', e.slice(0, 4).join('\n         ').slice(0, 900));
  } catch (e) { console.log(is, 'olmadı:', e.message.split('\n')[0]); } finally { await D.close(); }
}
process.exit(0);
