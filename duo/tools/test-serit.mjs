// Atışma şeridi oyunun önüne geçmiyor mu? node duo/tools/test-serit.mjs words pool …  (RESIM=klasör, V=360x640)
import { open, waitPhase, shot } from './duo.mjs';
const [w, h] = (process.env.V || '360x640').split('x').map(Number), D = await open({ view: { width: w, height: h } }), bekle = ms => new Promise(r => setTimeout(r, ms)), ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) process.exitCode = 1; };
const hal = p => p.evaluate(() => { const e = document.querySelector('.game .at-s:not(.sabit)'); if (!e) return null; const r = e.getBoundingClientRect(); return { on: e.classList.contains('on'), kucuk: e.classList.contains('kucuk'), y: Math.round(r.top), alt: Math.round(r.bottom), sol: Math.round(r.left), sag: Math.round(r.right), ust: e.classList.contains('ust') }; });
const LV = { worlds: 3, birds: 2, stars: 2, maze: 2 };
try { for (const g of process.argv.slice(2)) { const [A, B] = await D.pair(g, LV[g] || 0, 'ses'), e0 = D.errors.length;
  try {
    await Promise.all([waitPhase(A, 'play', 70000), waitPhase(B, 'play', 70000)]); await bekle(+process.env.BEKLE || 4000);
    const resim = n => process.env.RESIM && shot(A, `${process.env.RESIM}/serit-${g}-${n}-${w}.png`), iste = async () => { await A.waitForFunction(() => !document.querySelector('.game .at-s:not(.sabit)'), null, { timeout: 20000 }); for (let i = 0; i < 6; i++) { await B.evaluate(() => __duo.runtime.cur.ctx.send('#at', { x: 'Sıkı dur aşkım', n: 'igneli', k: '', s: 'ben', d: 0 })); try { await A.waitForFunction(() => document.querySelector('.game .at-s:not(.sabit).on:not(.kucuk)'), null, { timeout: 9000, polling: 50 }); return true; } catch {} } return false; };
    if (!await iste()) { ok(false, g + ': şerit açılmadı'); await A.close(); await B.close(); continue; } await bekle(350); const a = await hal(A); await resim('acik'); console.log('  ', g, JSON.stringify(a));
    if (!a) ok(false, g + ': şerit erken kapandı'); else if (!a.ust) {
      await A.evaluate(() => { globalThis.__pd = 0; document.querySelector('.game').addEventListener('pointerdown', e => { if (!e.target.closest?.('.at-l')) globalThis.__pd++; }, true); });
      const cdp = await A.context().newCDPSession(A), dok = (t, x, y) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x, y }] });
      if (process.env.RESIM) await iste();
      // 1) oyuna dokununca küçülür
      await dok('touchStart', 6, Math.round(h * .5)); await dok('touchEnd'); await bekle(1200); const b = await hal(A); await resim('kucuk'); ok(b?.kucuk && !b.on, `${g}: oyuna dokununca küçüldü`);
      const hit = await A.evaluate(([x, y]) => !document.elementFromPoint(x, y)?.closest('.at-l'), [w / 2, (a.y + a.alt) / 2]); ok(hit, `${g}: şeridin altı serbest`); if (!b) await iste();
      // 2) balondan geri açılır
      if (b) { await A.evaluate(() => document.querySelector('.at-s:not(.sabit) .at-m')?.click()); await bekle(400); const c = await hal(A); ok(c?.on && !c.kucuk, `${g}: balondan geri açıldı`);
        // 3) şeridin üstünden sürükleme oyuna geçer
        const x = w / 2, y = (a.y + a.alt) / 2; await A.evaluate(() => { __pd = 0; }); await dok('touchStart', x, y); for (let i = 1; i < 7; i++) { await dok('touchMove', x + i * 3, y - i * 9); await bekle(30); } const pd = await A.evaluate(() => __pd); await dok('touchEnd'); await bekle(350); const e = await hal(A); ok(pd === 1 && (!e || e.kucuk), `${g}: sürükleme oyuna geçti (${pd})`); }
    }
  } catch (e) { ok(false, g + ' ' + e.message.split('\n')[0]); }
  const er = D.errors.slice(e0).filter(x => !/404/.test(x)); if (er.length) ok(false, g + ' hatalar: ' + er.slice(0, 3).join(' | ').slice(0, 500)); await A.close(); await B.close(); } } finally { await D.close(); }
