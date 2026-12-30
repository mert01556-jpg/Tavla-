import { open, waitPhase } from './duo.mjs';
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) process.exitCode = 1; };
const D = await open(); try {
  { const p = await D.bot('_test'); await waitPhase(p, 'play'); await waitPhase(p, 'result'); ok(true, 'bot oyunu biter'); await p.close(); }
  let [A, B] = await D.pair('_test'); await Promise.all([waitPhase(A, 'play'), waitPhase(B, 'play')]); ok(true, 'iki telefon başlar');
  // oyun ilk saniyelerde saat ölçümünü hâlâ inceltir; fark 5 sn içinde 30 ms altına inmeli ve orada kalmalı
  const fark = async () => { const ts = await Promise.all([A, B].map(p => p.evaluate(() => [__duo.runtime.gameTime(), Date.now()]))); return Math.round(Math.abs((ts[0][0] - ts[0][1] / 1000) - (ts[1][0] - ts[1][1] / 1000)) * 1000); }; const olc = []; let art = 0; for (const s0 = Date.now(); art < 4 && Date.now() - s0 < 5000; await A.waitForTimeout(250)) { olc.push(await fark()); art = olc.at(-1) < 30 ? art + 1 : 0; } ok(art >= 4, 'oyun saati eş (<30ms): ' + olc.join(' '));
  for (let i = 0; i < 4; i++) { await A.evaluate(() => __duo.runtime.cur.view.tap()); await B.evaluate(() => __duo.runtime.cur.view.tap()); }
  await A.waitForTimeout(700); ok(await B.evaluate(() => __duo.runtime.cur.view.got) === 28000 && await A.evaluate(() => __duo.runtime.cur.view.got) === 28000, 'büyük mesajlar parça parça tam gelir');
  await B.evaluate(() => __duo.runtime.pause()); await waitPhase(A, 'pause'); await A.evaluate(() => __duo.runtime.resume()); await Promise.all([waitPhase(A, 'play'), waitPhase(B, 'play')]); ok(true, 'duraklat/devam');
  await B.evaluate(() => globalThis.__duoOffline = true); await waitPhase(A, 'pause', 12000); await waitPhase(B, 'pause', 12000); await A.evaluate(() => __duo.runtime.cur.view.tap()); await B.evaluate(() => { __duo.runtime.cur.view.tap(); globalThis.__duoOffline = false; }); await Promise.all([waitPhase(A, 'play'), waitPhase(B, 'play')]); await A.waitForTimeout(500);
  const sum = p => p.evaluate(() => { const s = __duo.runtime.cur.ep.shared.all(); return s.A * 100 + s.B; }); ok(await sum(A) === 505 && await sum(B) === 505, 'kopma sonrası durum kayıpsız: ' + await sum(A) + '/' + await sum(B));
  await B.reload(); await waitPhase(B, 'play', 20000); await waitPhase(A, 'play'); ok(await sum(B) === 505, 'katılan uygulamayı yeniden açtı, oyun sürüyor');
  await A.reload(); await waitPhase(A, 'play', 20000); await waitPhase(B, 'play'); ok(await sum(A) === 505, 'kurucu uygulamayı yeniden açtı, oyun sürüyor');
  for (let i = 0; i < 5; i++) { await A.evaluate(() => __duo.runtime.cur?.view.tap()); await B.evaluate(() => __duo.runtime.phase === 'play' && __duo.runtime.cur?.view.tap()); }
  await Promise.all([waitPhase(A, 'result'), waitPhase(B, 'result')]); await A.waitForTimeout(400); const h = p => p.evaluate(() => [__duo.store.hearts, __duo.store.getMax('s/_test/1')].join()); ok(await h(A) === await h(B), 'ödül iki telefonda aynı: ' + await h(A));
  // eşleşme akışı
  const P = await D.page('ns=x1&screen=home', 'P'), Q = await D.page('ns=x2&side=B&screen=home', 'Q'); const code = await P.evaluate(() => __duo.session.host()); await Q.evaluate(c => __duo.session.join(c), code); await Promise.all([P, Q].map(p => p.waitForFunction(() => __duo.session.paired && __duo.session.online, null, { timeout: 15000 }))); ok(await Q.evaluate(() => __duo.session.partner.name) === 'Can' && await P.evaluate(() => __duo.session.partner.name) === 'Elif', 'kodla eşleşme');
  await P.evaluate(() => __duo.store.earn(77)); await Q.waitForFunction(() => __duo.store.hearts === 77); ok(true, 'ortak kalp puanı eşitlenir'); { const e = D.errors.filter(x => !/_test/.test(x) && !/Failed to load resource.*404/.test(x)); ok(!e.length, 'hata yok ' + e.slice(0, 3)); }  // sınama oyununun görseli ve bölüm dosyası bilerek yoktur; gerçek 404'ler adresleriyle ayrıca yakalanır
} catch (e) { console.log(e); process.exitCode = 1; } finally { await D.close(); }
