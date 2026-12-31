// Kopma sezgisi: gerçek MQTT + WebRTC üstünde ne kadar çabuk anlaşılıyor, neye yanlış alarm vermiyor?
// aedes ve ws gerekir; NODE_MODULES=<yol>. Kullanım: node duo/tools/test-kopma.mjs [dogrudan|cokme|yedek]
import { createRequire } from 'module'; import http from 'http'; import { open } from './duo.mjs';
const require = createRequire((process.env.NODE_MODULES || process.cwd()) + '/x.js'); const { Aedes } = require('aedes'), { WebSocketServer, createWebSocketStream } = require('ws');
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) process.exitCode = 1; }, bekle = ms => new Promise(r => setTimeout(r, ms)), hepsi = process.argv.length < 3, ister = x => hepsi || process.argv.includes(x);
const ae = await Aedes.createBroker(), hs = http.createServer(), wss = new WebSocketServer({ server: hs }), soket = new Set(); let tikali = false;
wss.on('connection', (w, q) => { const st = createWebSocketStream(w); st.on('error', () => {}); soket.add(w); w.on('close', () => soket.delete(w)); ae.handle(st, q); if (tikali) w.pause(); }); await new Promise(r => hs.listen(0, r));
const D = await open({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] }), S = { mqtt: ['ws://localhost:' + hs.address().port], peer: [] };
async function cift(ad, noRtc) {
  const mk = async n => { const p = await D.ctx.newPage(); if (noRtc) await p.addInitScript(() => { delete window.RTCPeerConnection; }); p.on('console', m => /wrong state|setRemoteDescription/.test(m.text()) && ok(false, 'konsolda çift yanıt gürültüsü: ' + m.text())); await p.goto(D.base + '?ns=' + ad + n); await p.waitForFunction(() => window.__duo?.app); await p.evaluate(([s, n]) => { __duo.local.set('signal', s); __duo.local.set('name', n); __duo.local.set('voiceAuto', false); __duo.local.set('onboarded', true); }, [S, n]); return p; };
  const A = await mk('a'), B = await mk('b'), code = await A.evaluate(() => __duo.session.host()); await B.evaluate(c => __duo.session.join(c), code);
  await Promise.all([A, B].map(p => p.waitForFunction(r => __duo.session.paired && __duo.session.online && (!r || __duo.session.link.rtcUp), !noRtc, { timeout: 40000 })));
  for (const p of [A, B]) await p.evaluate(() => { window.L = []; const S = __duo.session; S.on('offline', () => L.push(['kopuk', performance.now()])); S.on('online', () => L.push(['bağlı', performance.now()])); S.on('rtc', v => L.push(['rtc' + (v ? '+' : '-'), performance.now()])); });
  await bekle(2500); return [A, B];
}
const temiz = (...P) => Promise.all(P.map(p => p.evaluate(() => { L.length = 0; window.T0 = performance.now(); }))), gor = p => p.evaluate(() => L.map(([k, t]) => [k, Math.round(t - T0)])), kopuk = l => l.find(x => x[0] === 'kopuk')?.[1];
const don = (p, ms) => p.evaluate(ms => { const e = performance.now() + ms; while (performance.now() < e); }, ms);
const bagli = (...P) => Promise.all(P.map(p => p.waitForFunction(() => __duo.session.online, null, { timeout: 40000 })));
try {
  if (ister('dogrudan')) {
    const [A, B] = await cift('d'); ok(true, 'doğrudan bağlantı hazır');
    await temiz(A, B); await don(B, 3000); await bekle(1500); let a = await gor(A), b = await gor(B); ok(!a.length && !b.length, '3 sn donan sayfa kopma sayılmıyor ' + JSON.stringify([a, b]));
    await temiz(A, B); await don(B, 7500); await bekle(2500); a = await gor(A); b = await gor(B); ok(kopuk(a) > 3500 && kopuk(a) < 7600, `7,5 sn donan partner: öbürü ${kopuk(a)} ms'de durdu`); ok(!b.some(x => x[0] === 'kopuk' && x[1] < 7000) && ![...a, ...b].some(x => x[0] === 'rtc-'), 'donan sayfa kendi hattını koparmadı, doğrudan yol yıkılmadı ' + JSON.stringify([a, b])); await bagli(A, B);
    await bekle(1500); await temiz(A, B); await B.evaluate(() => { const l = __duo.session.link, d = l.dc, s = d.send.bind(d); d.send = x => { if (performance.now() > T0 + 9000) s(x); }; }); await bekle(12000); a = await gor(A); b = await gor(B); ok(kopuk(a) === undefined && kopuk(b) === undefined, 'doğrudan yol tek yönlü ölünce oyun durmadan yedek hatta geçiyor ' + JSON.stringify([a, b]));
    await A.waitForFunction(() => __duo.session.link.rtcUp && __duo.session.link.direct, null, { timeout: 30000 }).then(() => ok(true, 'doğrudan yol sonra yeniden kuruldu')).catch(() => ok(false, 'doğrudan yol geri gelmedi')); await bekle(1500);
    await temiz(A, B); for (const p of [A, B]) await p.evaluate(() => { const l = __duo.session.link, d = l.dc, s = d.send.bind(d); d.send = x => { const t = performance.now() - T0; if (t < 14000 && (Math.random() < .5 || t % 5000 < 2200)) return; s(x); }; l._relay_ = l._relay; l._relay = (...a) => { const t = performance.now() - T0; return t < 14000 && t % 5000 < 2400 ? undefined : l._relay_(...a); }; }); await bekle(15000); a = await gor(A); b = await gor(B); ok(kopuk(a) === undefined && kopuk(b) === undefined, 'kötü mobil hat (%50 kayıp + her 5 sn’de 2,4 sn kesinti) yanlış alarm vermiyor ' + JSON.stringify([a, b]));
    await bagli(A, B); await bekle(1500); await temiz(A); await B.evaluate(() => { __duo.session.link.pc.close(); globalThis.__duoOffline = true; }); await A.waitForFunction(() => L.some(x => x[0] === 'kopuk'), null, { timeout: 15000 }); a = await gor(A); ok(kopuk(a) < 5600, `uygulama kapandı/ağ gitti: ${kopuk(a)} ms'de anlaşıldı`);
    await A.close(); await B.close();
  }
  if (ister('cokme')) { // uygulama öldürüldü: veda yok, kanal kapanışı yok
    const [A, B] = await cift('c'); await temiz(A); B.goto('chrome://crash').catch(() => {}); await A.waitForFunction(() => L.some(x => x[0] === 'kopuk'), null, { timeout: 15000 }); const a = await gor(A); ok(kopuk(a) < 4300, `partnerin uygulaması öldürüldü: ${kopuk(a)} ms'de anlaşıldı ` + JSON.stringify(a)); await A.close();
  }
  if (ister('yedek')) {
    const [A, B] = await cift('y', true); ok(true, 'yalnız aracılı bağlantı hazır');
    await temiz(A, B); await don(B, 4000); await bekle(1500); let a = await gor(A), b = await gor(B); ok(!a.length && !b.length, '4 sn donan sayfa kopma sayılmıyor ' + JSON.stringify([a, b]));
    await temiz(A, B); for (const w of soket) w.pause(); await bekle(4500); for (const w of soket) w.resume(); await bekle(2000); a = await gor(A); b = await gor(B); ok(!a.length && !b.length, '4,5 sn tıkanan aracı yanlış alarm vermiyor ' + JSON.stringify([a, b]));
    await temiz(A); await B.close(); await A.waitForFunction(() => L.some(x => x[0] === 'kopuk'), null, { timeout: 15000 }); a = await gor(A); ok(kopuk(a) < 8200, `partner kapandı: ${kopuk(a)} ms'de anlaşıldı`);
    const [C, E] = await cift('z', true); await temiz(C, E); hs.close(); for (const w of soket) w.terminate(); await C.waitForFunction(() => L.some(x => x[0] === 'kopuk'), null, { timeout: 15000 }); ok(kopuk(await gor(C)) < 5200, `internet tümden gitti (aracılar kapandı): ${kopuk(await gor(C))} ms'de anlaşıldı`);
  }
} catch (e) { console.log(e); process.exitCode = 1; } finally { await D.close(); process.exit(); }
