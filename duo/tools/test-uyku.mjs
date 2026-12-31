// Uyuyan telefon: Android derin uykuda performance.now durur, duvar saati yürür. Ortak saat uyanınca hemen doğru olmalı, oyun saati uykuyu saymamalı.
// Kullanım: node tools/test-uyku.mjs [--kaynak eski web klasörü]
import path from 'path'; const i = process.argv.indexOf('--kaynak'); if (i > 0) process.env.WEB_ROOT = path.resolve(process.argv[i + 1]);
const { open, waitPhase } = await import('./duo.mjs'); const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) process.exitCode = 1; }, bekle = ms => new Promise(r => setTimeout(r, ms));
const D = await open(); await D.ctx.addInitScript({ content: `{ const d = Date.now, p = performance.now.bind(performance); let dd = 0, dp = 0; Date.now = () => d() + dd; performance.now = () => p() + dp; globalThis.__uyu = ms => { dd += ms; }; globalThis.__gecir = ms => { dd += ms; dp += ms; }; }` }); // __uyu: bu telefon uyudu; __gecir: aynı süre uyanık geçti
const SAAT = 3 * 3600e3, sor = p => p.evaluate(() => ({ now: __duo.session.now(), duvar: Date.now(), gt: __duo.runtime.gameTime(), ph: __duo.runtime.phase, asil: performance.timeOrigin }));
try {
  for (const kim of ['kurucu', 'katılan']) {
    const [A, B] = await D.pair('_test'); await Promise.all([waitPhase(A, 'play'), waitPhase(B, 'play')]); await bekle(2500); const [u, o] = kim === 'kurucu' ? [A, B] : [B, A], g0 = (await sor(u)).gt;
    // kısa uyku: oyun durmaz, iki telefonun oyun saati aynı kalır
    await Promise.all([u.evaluate(() => __uyu(4000)), o.evaluate(() => __gecir(4000))]); await bekle(300); let a = await sor(u), b = await sor(o); ok(Math.abs(a.now - b.now) < 250 && Math.abs(a.gt - b.gt) < .25 && a.ph === 'play' && b.ph === 'play', `${kim} 4 sn uyudu: saat farkı ${Math.round(a.now - b.now)} ms, oyun saati farkı ${(a.gt - b.gt).toFixed(2)} sn, ${a.ph}/${b.ph}`);
    // uzun uyku
    const g1 = (await sor(u)).gt; await Promise.all([u.evaluate(ms => __uyu(ms), SAAT), o.evaluate(ms => { __duo.runtime.pause(); __gecir(ms); }, SAAT)]); await bekle(150); a = await sor(u); b = await sor(o); const g2 = a.gt;
    ok(Math.abs(a.now - b.now) < 400, `${kim} 3 saat uyudu: saatler 0,15 sn içinde aynı (fark ${Math.round(a.now - b.now)} ms)`); ok(Math.abs(a.now - a.duvar) < 3000, `  uyanan telefonun ortak saati gerçek saatte (${Math.round(a.now - a.duvar)} ms)`); ok(a.ph === 'pause' && b.ph === 'pause' && g2 - g1 < 3, `  oyun iki telefonda durdu, oyun saati uykuyu saymadı (${g1.toFixed(1)} → ${g2.toFixed(1)} sn, ${a.ph}/${b.ph})`);
    await bekle(400); await o.evaluate(() => __duo.runtime.resume()); await Promise.all([waitPhase(A, 'play', 15000), waitPhase(B, 'play', 15000)]).catch(() => {}); await bekle(1500); a = await sor(u); b = await sor(o); ok(a.ph === 'play' && b.ph === 'play' && Math.abs(a.gt - b.gt) < .1 && a.gt - g2 < 12, `  devam: oyun saatleri aynı (${a.gt.toFixed(2)} / ${b.gt.toFixed(2)})`); await A.close(); await B.close();
  }
  const p = await D.bot('_test'); await waitPhase(p, 'play'); await bekle(600); const g = (await sor(p)).gt; await p.evaluate(ms => __uyu(ms), SAAT); await bekle(200); const s = await sor(p); ok(s.gt - g < 2, `botla oyunda uyku oyun saatini atlatmadı (${g.toFixed(1)} → ${s.gt.toFixed(1)})`); await p.close();
  const r = await D.page('ns=uykuA&screen=home', 'tek'); await r.waitForFunction(() => window.__duo?.app); const n0 = await r.evaluate(() => { __uyu(9e6); return __duo.session.now() - Date.now(); }); ok(Math.abs(n0) < 3000, `partnersiz telefonda ctx.now gerçek saatte (${Math.round(n0)} ms)`); const n1 = await r.evaluate(() => { const a = __duo.session.now(); __uyu(-6e5); return __duo.session.now() - a; }); ok(n1 >= 0 && n1 < 200, 'duvar saati geri alınınca ortak saat geri gitmez');
  const e = D.errors.filter(x => !/404/.test(x)); ok(!e.length, 'hata yok ' + e.slice(0, 3).join(' | '));
} catch (e) { console.log(e); process.exitCode = 1; } finally { await D.close(); }
