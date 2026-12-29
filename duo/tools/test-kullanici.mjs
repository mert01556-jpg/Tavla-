// Gerçek kullanıcı yolu, iki ayrı telefon: ilk açılış → isim → oda kur / koda katıl → mikrofon → menüden Meydan → kural seç → Meydan oku → Hazırım → oyunu bitir → rövanş → çıkış → uygulamayı kapatıp aç.
// Kullanım: node tools/test-kullanici.mjs [resim klasörü]   İnternet üzerindeki gerçek eşleşme sunucusunu kullanır. CHROME=yol başka tarayıcı.
import { open, waitPhase, shot } from './duo.mjs';
const dir = process.argv[2], px = process.env.HTTPS_PROXY, D = await open({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns', ...(px ? ['--proxy-server=' + px, '--proxy-bypass-list=localhost;127.0.0.1'] : [])] }), errs = [], ulasilmaz = new Set(), sleep = ms => new Promise(r => setTimeout(r, ms)), OYUN = 'pisti';
const resim = async (p, ad) => { if (dir) await shot(p, `${dir}/${ad}.png`); }, de = m => console.log('✓ ' + m);
const phone = async (n, name, k) => {
  const c = await D.browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(30000);
  p.on('pageerror', e => errs.push(n + ' ' + (e.stack || e))); p.on('console', m => { if (m.type() !== 'error') return; const w = /WebSocket connection to '(wss:\/\/[^/']+)/.exec(m.text()); w ? ulasilmaz.add(w[1]) : errs.push(n + ' ' + m.text()); }); p.on('response', r => r.status() >= 400 && r.url().startsWith(D.base) && errs.push(n + ' ' + r.status() + ' ' + r.url()));
  await p.goto(D.base); const tap = t => p.getByRole('button', { name: t }).last().tap();
  await tap('Başlayalım'); await sleep(600); for (let i = 0; i < 3; i++) { await tap('Devam'); await sleep(900); }
  await p.getByPlaceholder('Adın').fill(name); await p.locator('.avp .avp-b').nth(k).tap(); await tap('Devam'); await sleep(600); await tap('Sonra eklerim'); await sleep(1500); return { n, p, tap };
};
const oyna = x => x.p.evaluate(() => __duo.runtime.cur.view.test.autoplay(true)), sonuc = x => x.p.evaluate(() => { const r = __duo.runtime.cur.result; return `${r.winner || "berabere"} ${r.points.A}–${r.points.B}`; });
let kod = 1;
try {
  const A = await phone('A', 'Deniz', 2), B = await phone('B', 'Mira', 3), iki = f => Promise.all([A, B].map(f)); de('ilk açılış tamam'); await resim(A.p, 'k01-ilk');
  await A.tap(/Oda kur/); await A.p.waitForSelector('.code b'); await sleep(1500); const code = (await A.p.locator('.code').first().innerText()).replace(/\D/g, ''); await resim(A.p, 'k02-oda'); console.log('  kod', code.length, 'hane; QR', await A.p.locator('.qr svg').count());
  await B.tap(/Koda katıl/); await sleep(500); for (const c of code) await B.p.locator('.pad button', { hasText: new RegExp('^' + c + '$') }).tap(); await sleep(400); await resim(B.p, 'k03-kod'); const t = Date.now();
  await iki(x => x.p.waitForFunction(() => __duo.session.online && __duo.session.paired, null, { timeout: 60000 })); de(`eşleşti ${Date.now() - t} ms`); await sleep(3500); await resim(A.p, 'k04-eslesti-a'); await resim(B.p, 'k05-eslesti-b');
  await iki(async x => { const g = x.p.getByRole('button', { name: 'İzin ver' }); await g.waitFor({ timeout: 15000 }); await g.tap(); }); de('mikrofon açıklaması göründü ve izin verildi'); await iki(x => x.p.waitForSelector('.vx-tab.live, .vx-tab.relay', { timeout: 30000 })); de('ses hattı kendiliğinden açıldı'); await sleep(1500); await resim(B.p, 'k06-mikrofon');
  // menü → Meydan
  await iki(x => x.tap('Göğümüze çıkalım')); await iki(x => x.p.waitForSelector('.hm-play')); await sleep(1500);
  const secili = () => A.p.locator('section.hm-w.on').getAttribute('data-game'), ilk = await secili(); await resim(A.p, 'k06-menu'); await A.p.mouse.move(195, 480); await A.p.mouse.down(); for (let y = 460; y >= 260; y -= 25) { await A.p.mouse.move(195, y); await sleep(16); } await A.p.mouse.up(); await sleep(1800);
  if (await secili() === ilk) throw Error('kaydırınca sonraki oyuna geçmedi'); de(`kaydırma: ${ilk} → ${await secili()}`);
  await A.p.getByRole('button', { name: 'Gökyüzü haritası' }).tap(); await A.p.locator('.mp-n', { hasText: 'Pişti' }).tap(); const bolum = A.p.locator(`section.hm-w.on[data-game="${OYUN}"]`); await bolum.waitFor(); await sleep(1800); const ad = (await bolum.locator('.hm-play b').innerText()).trim(); if (ad !== 'Kapış') throw Error('menü düğmesi: ' + ad); await resim(A.p, 'k07-kart');
  await bolum.locator('.hm-lv').tap(); await A.p.getByRole('button', { name: 'Meydan oku' }).waitFor(); await A.p.getByRole('radio', { name: 'Tek el' }).tap(); await sleep(900); await resim(A.p, 'k08-meydan'); de('menüden Meydan ekranına, kural seçildi');
  // davet → hazır → oyun
  await A.tap('Meydan oku'); await iki(x => x.p.waitForFunction(() => __duo.runtime.cur?.loaded.me, null, { timeout: 90000 })); await sleep(1200); await resim(B.p, 'k09-hazir'); await A.tap('Hazırım'); await sleep(500); await B.tap('Hazırım'); await iki(x => waitPhase(x.p, 'play', 40000));
  if (await B.p.evaluate(() => __duo.runtime.cur.ctx.params.hedef) !== 1) throw Error('seçilen kural karşıya geçmedi'); de('oyun iki telefonda başladı; doğrudan hat: ' + await A.p.evaluate(() => !!__duo.session.link.rtcUp)); await sleep(2500); await resim(A.p, 'k10-oyun');
  await iki(oyna); await iki(x => waitPhase(x.p, 'result', 420000)); const [ra, rb] = await iki(sonuc); if (ra !== rb) throw Error(`sonuç farklı ${ra} / ${rb}`); await sleep(4500); const kalp = await iki(x => x.p.evaluate(() => __duo.store.hearts)); if (kalp[0] !== kalp[1]) throw Error('ortak kalp farklı ' + kalp); de(`doğal sonuç, iki telefonda aynı: ${ra}; ortak kalp ${kalp[0]}`); await resim(A.p, 'k11-sonuc-a'); await resim(B.p, 'k12-sonuc-b');
  // rövanş → çıkış
  const eski = await A.p.evaluate(() => __duo.runtime.cur.id); await A.p.locator('.vs .vs-rv').tap({ force: true }); await sleep(1500); await resim(B.p, 'k13-rovans-istegi'); await B.p.locator('.vs .vs-rv').tap({ force: true }); await iki(x => x.p.waitForFunction(e => __duo.runtime.cur && __duo.runtime.cur.id !== e && __duo.runtime.phase === 'play', eski, { timeout: 60000 })); de('rövanş iki telefonda başladı');
  // oyunun ortasında uygulama kapanıp açılıyor: kodsuz bağlanır, oyuna döner
  const t2 = Date.now(); await B.p.reload(); await B.p.waitForFunction(() => globalThis.__duo?.session.online, null, { timeout: 60000 }); de(`yeniden açınca kodsuz bağlandı ${Date.now() - t2} ms`); await iki(x => waitPhase(x.p, 'play', 60000)); de('yarım oyuna dönüldü'); await sleep(1500); await resim(B.p, 'k14-donus');
  await A.p.locator('.gm-pause, [aria-label="Duraklat"]').first().tap(); await A.p.locator('.gm-pn button:has-text("Oyundan çık")').tap(); await A.p.getByRole('button', { name: /^(Çık|Mola ver)$/ }).tap({ force: true }); await iki(x => x.p.waitForFunction(() => !__duo.runtime.cur || __duo.runtime.phase === 'idle' || __duo.runtime.cur.peerLeft, null, { timeout: 20000 })); await sleep(1500); await resim(B.p, 'k15-cikis'); de('oyundan çıkıldı, öteki telefon haberdar');
  kod = 0;
} catch (e) { console.log('✗ ' + e.message); for (const [i, c] of D.browser.contexts().entries()) for (const p of c.pages()) await resim(p, 'k99-hata-' + i).catch(() => {}); }
if (ulasilmaz.size) console.log('  not: bu ağdan ulaşılamayan aracılar (uygulama ötekilerle sürdü): ' + [...ulasilmaz].join(' '));
console.log(errs.length ? '✗ hatalar\n' + errs.join('\n') : kod ? '✗ yarıda kaldı' : '✓ baştan sona tamam, hatasız'); await D.close(); process.exit(errs.length ? 1 : kod);
