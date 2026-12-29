// Her oyunu iki telefonla açar: başlar mı, tek taraflı kopmadan döner mi, kurucu yeniden açınca sürer mi, sonuç ekranı gelir mi. Kullanım: node test-oyunlar.mjs [oyun,oyun] [görüntü klasörü]
import { open, waitPhase, shot } from './duo.mjs';
const ids = (process.argv[2] || 'race,maze,beat,mystery,telepathy,worlds,stars,secrets,wave').split(','), dir = process.argv[3]; let bad = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) bad++; };
const both = (P, ph, t) => Promise.all(P.map(p => waitPhase(p, ph, t))).then(() => 1, () => 0), sleep = ms => new Promise(r => setTimeout(r, ms));
for (const id of ids) {
  const D = await open({ view: { width: 390, height: 844 } }); try {
    const P = await D.pair(id, 2, 'unlock'); const [A, B] = P; ok(await both(P, 'play', 90000), id + ' iki telefonda başladı'); await sleep(5000); if (dir) { await shot(A, `${dir}/${id}-a.png`); await shot(B, `${dir}/${id}-b.png`); }
    for (const [who, p] of [['kurucu', A], ['katılan', B]]) { await p.evaluate(() => { const s = __duo.session; s.emit('offline'); s.emit('online'); }); await sleep(400); ok(await both(P, 'play', 20000), `${id} tek taraflı kopma (${who}) sonrası sürüyor`); }
    await A.evaluate(() => { const u = new URL(location); u.searchParams.delete('game'); history.replaceState(null, '', u); }); await A.reload(); await sleep(1500); ok(await both(P, 'play', 90000), id + ' kurucu yeniden açtı, sürüyor');
    for (const p of P) await p.evaluate(() => { const d = __duo.runtime.cur; d.ctx.finish({ win: true, stars: 3, score: 12450, sync: 93, stats: [{ label: 'Süre', value: '2:14' }, { label: 'En uzun seri', value: 18 }, { label: 'Birlikte', value: '%93' }] }); }); ok(await both(P, 'result', 9000), id + ' sonuç ekranı'); await sleep(6000); if (dir) await shot(B, `${dir}/${id}-son.png`);
    ok(!D.errors.length, id + ' hatasız'); } catch (e) { ok(false, id + ' ' + e.message.split('\n')[0]); } await D.close(); }
process.exit(bad ? 1 : 0);
