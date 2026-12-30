// 22 oyunun hepsi, her türüyle, iki telefonda: başlar → (kopma + yeniden açılma) → otomatik oyuncularla doğal sonuca oynanır → iki telefonun sonucu ve ortak kaydı
// karşılaştırılır → rövanş / tekrar → çıkış → hata ve bulunamayan dosya denetimi.
// Kullanım:  node tools/test-oyunlar.mjs [oyun[:tür],…] [--resim klasör] [--sure sn] [--kopmasiz] [--liste] [--dar] [--hafif] [--rapor dosya]
//   --dar 360×640 ekran.  --hafif: otomatik oynarken WebGL çizimi atlanır (ekran kartsız makinede çok daha hızlı); açılış, görüntü alma, sonuç ve rövanş gerçekten çizilir.
//   ör.  node tools/test-oyunlar.mjs pisti:hileli,okey --resim /tmp/r      Hepsi uzun sürer; oyun oyun bölerek çalıştır.
import fs from 'fs'; import os from 'os'; import { open, waitPhase, shot } from './duo.mjs';
const arg = process.argv.slice(2), bay = k => arg.includes(k), deg = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg[i + 1]; }, sec = arg[0] && !arg[0].startsWith('--') ? arg[0].split(',') : null, dir = deg('--resim'), sleep = ms => new Promise(r => setTimeout(r, ms));
/** oyun → tür → {l: bölüm, p: kurallar, h: saat çarpanı (yalnız sıra tabanlı oyunlarda), a: autoplay ek değerleri, t: en çok gerçek saniye} */
export const TURLER = {
  race: { tuzakli: { p: { zorluk: 'orta', tur: 1, silah: 'var' }, t: 420 }, sade: { p: { zorluk: 'zor', tur: 1, silah: 'yok' }, t: 420 } },
  tavla: { klasik: { p: { tur: 1, tip: 'klasik', nesine: 'seref', sure: 60 }, h: 4 }, hapis: { p: { tur: 1, tip: 'hapis', nesine: 'cay', sure: 60 }, h: 4 } },
  hockey: { kutup: { p: { hedef: 5, tur: 1, guc: 'acik', sahne: 'kutup' }, t: 600 }, sehir: { p: { hedef: 5, tur: 1, guc: 'kapali', sahne: 'sehir' }, t: 600 }, lav: { p: { hedef: 5, tur: 1, guc: 'acik', sahne: 'lav' }, t: 600 }, uzay: { p: { hedef: 5, tur: 1, guc: 'acik', sahne: 'uzay' }, t: 600 } },
  words: { hizli: { p: { mod: 'hizli', boy: 'kisa', sure: 120, surpriz: 'acik' }, h: 4 }, tahta: { p: { mod: 'tahta', boy: 'kisa', sure: 60, surpriz: 'acik' }, h: 4, t: 600 } },
  pisti: { klasik: { p: { hedef: 1, tarz: 'klasik', yardim: 'acik' }, h: 4 }, hileli: { p: { hedef: 1, tarz: 'hileli', yardim: 'acik' }, h: 4 }, kahve: { p: { hedef: 1, tarz: 'kahve', yardim: 'kapali' }, h: 4 } },
  pool: { sekiz: { p: { tip: '8', tur: 1, nisan: 'normal', muz: 'acik' }, h: 3, t: 600 }, dokuz: { p: { tip: '9', tur: 1, nisan: 'uzun', muz: 'kapali' }, h: 3, t: 600 }, huner: { p: { tip: 'h', tur: 1, nisan: 'usta', muz: 'acik' }, h: 3 } },
  okey: { tek: { p: { hedef: 1, kat: 'kapali', yardim: 'acik', sure: 30 }, h: 4 }, katlamali: { p: { hedef: 6, kat: 'acik', yardim: 'kapali', sure: 20 }, h: 5, t: 700 } },
  penalty: { klasik: { p: { mod: 'klasik', atis: 3, guc: 'acik' }, h: 2 }, kose: { p: { mod: 'kose', atis: 3, guc: 'kapali' }, h: 2 }, frikik: { p: { mod: 'frikik', atis: 3, guc: 'acik' }, h: 2 }, karma: { p: { mod: 'karma', atis: 3, guc: 'acik' }, h: 2 } },
  wheel: { iki: { p: { tur: 2, kat: 'karisik', tempo: 'hizli' }, h: 4 } },
  four: { karma: { p: { mod: 'karma', tur: 2 }, h: 4 }, klasik: { p: { mod: 'klasik', tur: 1 }, h: 3 }, guclu: { p: { mod: 'guclu', tur: 1 }, h: 3 }, hizli: { p: { mod: 'hizli', tur: 1 }, h: 3 } },
  battle: { sirayla: { p: { tahta: 'hizli', mod: 'sira', silah: 'acik', tur: 1 }, h: 4 }, salvo: { p: { tahta: 'klasik', mod: 'salvo', silah: 'kapali', tur: 1 }, h: 4 } },
  quiz: { duello: { p: { uzunluk: 'kisa', kat: 'duello', seviye: 'karma', joker: 'acik' }, h: 3 }, karisik: { p: { uzunluk: 'kisa', kat: 'karisik', seviye: 'kolay', joker: 'kapali' }, h: 3 } },
  draw: { tuzakli: { p: { tur: 2, seviye: 'karma', sure: 60, sabotaj: 'acik' }, h: 4 }, sade: { p: { tur: 2, seviye: 'zor', sure: 60, sabotaj: 'kapali' }, h: 4 } },
  names: { hizli: { p: { tur: 3, hiz: 'hizli', surpriz: 'acik' }, h: 4 } },
  detective: { dosya1: { l: 1, h: 2, t: 500 }, dosya50: { l: 50, h: 2, t: 500 } },
  worlds: { bolum1: { l: 1, t: 500 }, bolum2: { l: 2, t: 500 } },
  birds: { bolum1: { l: 1, t: 500 }, kapisma: { p: { mode: 'vs', tur: 1, bag: 'bagli' }, t: 500, vs: true }, sonsuz: { p: { mode: 'sonsuz' }, t: 600 } },
  stars: { bolum1: { l: 1, h: 1 }, tutulma: { l: 10, h: 1, t: 500 } },
  maze: { bolum1: { l: 1, h: 2 }, yaris: { p: { yaris: 1 }, h: 1, vs: true, t: 500 } },
  telepathy: { yolculuk: { l: 1, h: 3 }, iddia: { ad: 'iddia', h: 3, vs: true }, klasik: { ad: 'klasik', h: 3 }, yildirim: { ad: 'yildirim', h: 3 }, kim: { ad: 'kim', h: 3 }, derin: { ad: 'derin', h: 3 } },
  secrets: { bolum1: { l: 1, h: 3 }, bolum8: { l: 8, h: 3 } },
  island: { ada: { hub: true, t: 120 } },
};
if (bay('--liste')) { for (const g in TURLER) console.log(g.padEnd(11), Object.keys(TURLER[g]).join(' ')); process.exit(0); }
const rapor = []; let kotu = 0;
const sirali = v => Array.isArray(v) ? v.map(sirali) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sirali(v[k])])) : v, ayni = (a, b) => JSON.stringify(sirali(a)) === JSON.stringify(sirali(b));

async function oyna(id, tur, X) {
  const T0 = Date.now(), ad = `${id}:${tur}`, not = [], R = { ad, tamam: true, adim: {} }, ok = (c, t, ek = '') => { console.log(`  ${c ? '✓' : '✗'} ${t}${ek ? '  ' + ek : ''}`); R.adim[t] = !!c; if (!c) { kotu++; R.tamam = false; } return c; };
  console.log(`— ${ad}`); const D = await open({ hiz: X.h || 1, view: bay('--dar') ? { width: 360, height: 640 } : undefined }); if (bay('--hafif')) await D.ctx.addInitScript({ content: `for (const G of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) if (G) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const f = G.prototype[k]; if (f) G.prototype[k] = function (...a) { if (!globalThis.__cizme) return f.apply(this, a); }; }` }); let P = [];
  const both = (ph, t) => Promise.all(P.map(p => waitPhase(p, ph, t))).then(() => true, () => false), ev = (p, f, a) => p.evaluate(f, a).catch(e => { not.push(String(e.message).split('\n')[0]); return null; });
  const ciz = v => bay('--hafif') ? Promise.all(P.map(p => ev(p, v => { globalThis.__cizme = !v; }, v))).then(() => v && sleep(1500)) : 0;
  const cek = async n => { if (dir) for (const [k, p] of [['a', P[0]], ['b', P[1]]]) await shot(p, `${dir}/${id}-${tur}-${n}-${k}.png`).catch(() => {}); };
  try {
    let l = X.l || 0; if (X.ad) { const m = await import('../web/js/games/telepathy/levels.js'); l = m.flat.findIndex(x => x.mode === X.ad || x.id === X.ad || x.free === X.ad) + 1; if (!l) throw Error('tür bulunamadı: ' + X.ad); }
    P = await D.pair(id, l, 'unlock&ses&params=' + encodeURIComponent(JSON.stringify(X.p || {}))); const [A, B] = P; if (X.hub) { await waitPhase(A, 'play', 240000); await B.evaluate(g => __duo.app.go('home', { game: g }, { root: true }), id); await B.locator(`section.hm-w.on[data-game="${id}"] .hm-play`).tap({ force: true }); } // ada: davet yok, herkes menüden kendi girer
    if (!ok(await both('play', X.hub ? 240000 : 100000), 'iki telefonda başladı')) { console.log('    ', JSON.stringify(await Promise.all(P.map(p => ev(p, () => ({ ph: __duo.runtime.phase, oyun: __duo.runtime.cur?.game, yuk: __duo.runtime.cur?.loaded, cevrim: __duo.session.online, ekran: __duo.app.cur?.name })))))); await cek('acilmadi'); return; }
    if (X.hub) return void await ada(D, P, ok, cek);
    if (!bay('--kopmasiz') && tur === Object.keys(TURLER[id])[0]) { // tek taraflı kısa kopma ve kurucunun uygulamayı kapatıp açması
      await sleep(1500); for (const [who, p] of [['kurucu', A], ['katılan', B]]) { await p.evaluate(() => { const s = __duo.session; s.emit('offline'); s.emit('online'); }); await sleep(500); ok(await both('play', 30000), `kopma sonrası sürüyor (${who})`); }
      await A.evaluate(() => { const u = new URL(location); u.searchParams.delete('game'); history.replaceState(null, '', u); }); const eski = await ev(B, () => __duo.runtime.cur?.id); await A.reload(); await A.waitForFunction(x => globalThis.__duo?.runtime.cur?.id === x && __duo.runtime.phase === 'play', eski, { timeout: 90000 }).then(() => 1, () => 0).then(v => ok(v, 'kurucu yeniden açtı, aynı oyun sürüyor'));
    }
    const basla = () => Promise.all(P.map(p => p.evaluate(a => { const rt = __duo.runtime, d = rt.cur; if (!rt.__sarili) { rt.__sarili = 1; const f = rt.finish; rt.finish = function (x, r) { globalThis.__kendi ||= {}; __kendi[x.id] ||= JSON.parse(JSON.stringify(r)); return f.call(this, x, r); }; } d.view.test.autoplay(true, ...a); return d.id; }, X.a || [])));
    const [oid] = await basla(), t1 = Date.now(), sinir = (+deg('--sure') || X.t || 400) * 1000; await sleep(4000); await cek('oyun'); await ciz(false); let iz, izT = Date.now(), son;
    while (Date.now() - t1 < sinir) { son = await ev(A, () => ({ ph: __duo.runtime.phase, why: __duo.runtime.why, n: Object.keys(__duo.runtime.cur?.ep?.shared.d || {}).length, t: Math.round(__duo.runtime.gameTime()) })); if (!son || son.ph === 'result' || son.ph === 'idle') break; const k = son.n + '|' + son.ph; if (k !== iz) { iz = k; izT = Date.now(); } await sleep(1500); }
    const bitti = await both('result', 12000); await ciz(true); R.sure = Math.round((Date.now() - t1) / 1000); if (!ok(bitti, 'kendiliğinden sonuçlandı', `${R.sure} sn (oyun saati ${son?.t})`)) { const dr = await Promise.all(P.map(p => ev(p, () => { const c = __duo.runtime.cur, t = c?.view.test; let s; try { s = typeof t?.durum === 'function' ? t.durum() : t?.durum || (typeof t?.state === 'function' ? t.state() : t?.state); } catch (e) { s = String(e); } return JSON.stringify({ ph: __duo.runtime.phase, s }).slice(0, 700); }))); console.log('    takıldı; son yeni kayıt', Math.round((Date.now() - izT) / 1000), 'sn önce\n    A', dr[0], '\n    B', dr[1]); await cek('takildi'); return; }
    await sleep(900); const [a, b] = await Promise.all(P.map(p => ev(p, () => { const d = __duo.runtime.cur, r = d.result; return { id: d.id, r: { vs: r.vs, winner: r.winner, points: r.points, rounds: r.rounds, stars: r.stars, score: r.score, sync: r.sync, title: r.title }, win: r.win, kendi: globalThis.__kendi?.[d.id], ortak: d.ep.shared.all(), seri: r.vs ? d.ctx.series : null, kalp: __duo.store.hearts, role: d.role }; })));
    const oz = r => r.vs ? `${r.winner || 'berabere'} ${r.points.A}–${r.points.B}` : `${a.win ? 'kazandı' : 'kaybetti'} ${r.stars}★ ${r.score} puan %${r.sync}`; R.sonuc = oz(a.r); ok(a.id === oid && ayni(a.r, b.r) && (a.r.vs ? a.r.winner ? a.win !== b.win : !a.win && !b.win : a.win === b.win), 'iki telefonda aynı sonuç', oz(a.r));
    if (b.kendi) { const k = b.kendi, es = a.r.vs ? (k.winner ?? null) === a.r.winner && (k.points?.A || 0) === a.r.points.A && (k.points?.B || 0) === a.r.points.B : !!k.win === a.win && (k.stars | 0) === a.r.stars; ok(es, 'katılanın kendi hesabı da aynı', es ? '' : JSON.stringify(k).slice(0, 200)); }
    const fark = Object.keys({ ...a.ortak, ...b.ortak }).filter(k => !ayni(a.ortak[k], b.ortak[k])); ok(!fark.length, `ortak kayıt eşit (${Object.keys(a.ortak).length} anahtar)`, fark.slice(0, 4).map(k => `${k}: ${JSON.stringify(a.ortak[k])} ≠ ${JSON.stringify(b.ortak[k])}`.slice(0, 220)).join('  ')); if (a.seri) ok(ayni(a.seri, b.seri), 'aranızdaki skor eşit', `${a.seri.A}–${a.seri.B}`);
    await sleep(3600); await cek('sonuc');
    // rövanş / tekrar: gerçek düğmelerle
    const dokun = async (p, s) => { const q = p.locator(s).last(); await q.waitFor({ state: 'visible', timeout: 15000 }); await q.evaluate(e => e.click()); };
    if (a.r.vs) { await dokun(A, '.vs .vs-rv'); await sleep(900); await dokun(B, '.vs .vs-rv'); } else await dokun(A, '.rs-act button:has-text("Tekrar"), .rs-act button:has-text("Yeniden deneyelim")');
    // takım oyununda “Tekrar” sonrası iki taraf Hazırım der. Rövanş sormadan başlar; yükleme 20 sn'den (hızlı saatte daha azından) uzun sürerse hazır ekranı çıkar, orada kullanıcı gibi dokunulur
    let elle = 0; for (const s0 = Date.now(); Date.now() - s0 < 60000 && (await Promise.all(P.map(p => ev(p, x => __duo.runtime.cur?.id !== x && ['count', 'play'].includes(__duo.runtime.phase), oid)))).some(v => !v); await sleep(1500)) if (Date.now() - s0 > 6000) for (const p of P) if (await ev(p, x => { const d = __duo.runtime.cur, b = d && d.id !== x && __duo.runtime.phase === 'ready' && !d.ready.me && [...document.querySelectorAll('.rd-ft button')].find(b => !b.disabled && /Hazırım/.test(b.textContent)); b && b.click(); return !!b; }, oid)) elle++; if (elle && a.r.vs) console.log('    not: yükleme uzun sürdü, “Hazırım” ile başlatıldı');
    const yeni = await Promise.all(P.map(p => p.waitForFunction(x => __duo.runtime.cur && __duo.runtime.cur.id !== x && __duo.runtime.phase === 'play', oid, { timeout: 90000 }).then(() => 1, () => 0))); if (ok(yeni[0] && yeni[1], a.r.vs ? 'rövanş iki telefonda başladı' : 'tekrar iki telefonda başladı')) { await basla(); await sleep(5000); await cek('rovans'); }
    // çıkış: duraklat → Oyundan çık → onay
    await A.evaluate(() => __duo.runtime.pause()); await sleep(700); ok(await ev(B, () => __duo.runtime.phase === 'pause'), 'duraklatma iki telefonda'); await dokun(A, '.gm-pn button:has-text("Oyundan çık")'); await sleep(500); const onay = A.getByRole('button', { name: /^(Çık|Mola ver)$/ }); if (await onay.count()) await onay.last().evaluate(e => e.click());
    ok(await Promise.all(P.map(p => p.waitForFunction(() => __duo.runtime.phase === 'idle' && !document.querySelector('.game[data-game]'), null, { timeout: 20000 }))).then(() => 1, () => 0), 'çıkış: iki telefon menüde'); await sleep(1500);
  } catch (e) {
    ok(false, 'beklenmeyen: ' + e.message.split('\n')[0]); // sayfa mı takıldı, makine mi yavaş? evre ve kare süresi (yanıt yoksa sayfanın ana işi tıkalı)
    const dr = await Promise.all(P.map(p => Promise.race([p.evaluate(() => new Promise(r => { const t0 = performance.now(); let n = 0; const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r({ evre: __duo.runtime.phase, oyun: __duo.runtime.cur?.game, ekran: __duo.app.cur?.name, kareMs: Math.round((performance.now() - t0) / n) }); }; requestAnimationFrame(f); })), sleep(20000).then(() => 'yanıt yok')]).catch(x => String(x.message).split('\n')[0]))); console.log('    ', JSON.stringify(dr), 'yük', os.loadavg()[0].toFixed(1)); await cek('hata');
  }
  finally { const h = [...new Set(D.errors.map(e => String(e).slice(0, 300)))]; ok(!h.length, 'hata ve eksik dosya yok', h.slice(0, 6).join('\n      ')); if (not.length) console.log('    not:', [...new Set(not)].slice(0, 3).join(' | ')); R.toplam = Math.round((Date.now() - T0) / 1000); rapor.push(R); console.log(`  ${R.tamam ? 'TAMAM' : 'SORUNLU'} ${ad} ${R.sonuc || ''} (${R.toplam} sn)`); if (deg('--rapor')) fs.appendFileSync(deg('--rapor'), JSON.stringify(R) + '\n'); await D.close(); }
}
/** Merkez oyun: bitiş yok; iki telefon birbirini görür, biri çıkıp yeniden girer. */
async function ada(D, P, ok, cek) { const [A, B] = P, gor = v => Promise.all(P.map(p => p.waitForFunction(v => !!__duo.runtime.cur?.here === v, v, { timeout: 60000 }))).then(() => 1, () => 0);
  if (await B.evaluate(() => !__duo.runtime.cur)) await B.evaluate(() => __duo.runtime.play('island', 1)); ok(await gor(true), 'iki telefon birbirini adada görüyor'); await sleep(6000); await cek('ada');
  await B.evaluate(() => __duo.runtime.leave()); ok(await A.waitForFunction(() => !__duo.runtime.cur?.here && __duo.runtime.phase === 'play', null, { timeout: 15000 }).then(() => 1, () => 0), 'partner çıkınca öteki adada kalıyor'); await sleep(1500); await B.evaluate(() => __duo.runtime.play('island', 1)); ok(await gor(true), 'yeniden girince buluşuyorlar'); await sleep(2500);
  for (const p of P) await p.evaluate(() => __duo.runtime.leave()); await sleep(1500); ok((await Promise.all(P.map(p => p.evaluate(() => __duo.runtime.phase === 'idle' && !document.querySelector('.game[data-game]'))))).every(Boolean), 'çıkış: iki telefon menüde'); }

for (const s of sec || Object.keys(TURLER)) { const [id, t] = s.split(':'); if (!TURLER[id]) { console.log('bilinmeyen oyun:', id); kotu++; continue; } for (const tur in TURLER[id]) if (!t || t === tur) await oyna(id, tur, TURLER[id][tur]); }
console.log(`\n${rapor.filter(r => r.tamam).length}/${rapor.length} tür tamam${kotu ? `, ${kotu} sorun: ` + rapor.filter(r => !r.tamam).map(r => r.ad).join(', ') : ''}`); process.exit(kotu ? 1 : 0);
