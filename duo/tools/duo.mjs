// İki telefonlu test yardımcıları (Playwright). Kullanım örnekleri docs/GAME_API.md içinde.
import { createRequire } from 'module'; import { spawn } from 'child_process'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const here = path.dirname(fileURLToPath(import.meta.url));
export const VIEW = { width: 390, height: 844 };
/** Sayfanın saatini k kat hızlandırır (iki telefonda aynı). Sıra tabanlı oyunları kısa sürede bitirmek için; gerçek zamanlı fizik oyunlarında 1 kalsın. */
const hizli = k => { const rp = performance.now.bind(performance), p0 = rp(), D = Date, d0 = D.now(), pn = () => p0 + (rp() - p0) * k; performance.now = pn; globalThis.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(Date.now()); } static now() { return Math.round(d0 + (rp() - p0) * k); } };
  const st = setTimeout, si = setInterval, raf = requestAnimationFrame; globalThis.setTimeout = (f, ms = 0, ...a) => st(f, ms / k, ...a); globalThis.setInterval = (f, ms = 0, ...a) => si(f, Math.max(4, ms / k), ...a); globalThis.requestAnimationFrame = f => raf(() => f(pn())); };
/** Çentik payını Android kabuğu gibi sayfaya yaz */
const pay = ([y, n]) => { const s = document.documentElement.style; s.setProperty('--nat-top', (y ? 0 : n) + 'px'); s.setProperty('--nat-left', (y ? n : 0) + 'px'); s.setProperty('--nat-right', '0px'); globalThis.__duoInset?.(); };
/** hiz: saat çarpanı. yatay: Android'in döndürme köprüsünü taklit eder (ekran sahiden döner; yan oyunlar yan oynanır). Verilmezse görünümün boyu belirler: 390×844'te her oyun dik, 844×390'da yan oyunlar baştan yandır.
 *  centik: çentik payı (px; dikken üstte, yan dönünce solda). donme: ekranın dönme süresi (ms). Ortam: DUO_ISTEK=dosya → istenen her adres dosyaya eklenir (denetle.mjs --istek), CHROME=yol → başka tarayıcı */
export async function open({ dpr = 1, view = VIEW, args = [], hiz = 1, yatay = false, centik = 0, donme = 260 } = {}) {
  const srv = spawn('node', [path.join(here, 'serve.mjs'), 0], { stdio: ['ignore', 'pipe', 'inherit'] }), port = await new Promise((r, x) => { srv.stdout.once('data', d => r(+/:(\d+)/.exec(d)[1])); srv.once('exit', c => x(Error('sunucu açılamadı: ' + c))); }); process.on('exit', () => srv.kill()); // 0: boş kapıyı işletim sistemi seçer, yan yana koşan testler çakışmaz
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', ...args] });
  const base = `http://localhost:${port}/`, errors = [], ctx = await browser.newContext({ viewport: view, deviceScaleFactor: dpr, hasTouch: true, isMobile: true, permissions: ['microphone'] }), istekler = new Set(); if (hiz !== 1) await ctx.addInitScript({ content: `(${hizli})(${hiz});` });
  if (yatay) {
    await ctx.exposeBinding('__yonDon', async ({ page }, y) => { const v = page.viewportSize(), a = Math.max(v.width, v.height), b = Math.min(v.width, v.height), yan = y === 'yatay'; await new Promise(f => setTimeout(f, donme)); await page.setViewportSize(yan ? { width: a, height: b } : { width: b, height: a }).catch(() => {}); if (centik) await page.evaluate(pay, [yan, centik]).catch(() => {}); });
    await ctx.addInitScript({ content: `globalThis.__yonIstek = []; globalThis.__yonKopru = (y, renk) => { __yonIstek.push(y); __yonDon(y); };` + (centik ? `document.addEventListener('DOMContentLoaded', () => (${pay})([innerWidth > innerHeight, ${centik}]));` : '') });
  }
  ctx.on('request', q => q.url().startsWith(base) && istekler.add(q.url().slice(base.length).split(/[?#]/)[0])); ctx.on('response', q => { if (q.status() >= 400) errors.push(q.status() + ' ' + q.url()); });
  const page = async (q, tag = '') => { const p = await ctx.newPage(); p.on('pageerror', e => { errors.push(tag + ' ' + (e.stack || e)); console.log('[HATA]', tag, e.stack || e); }); p.on('console', m => { if (m.type() === 'error') { errors.push(tag + ' ' + m.text()); console.log('[console]', tag, m.text(), m.location()?.url || ''); } }); await p.goto(base + '?dev&' + q); return p; };
  return { browser, ctx, base, errors, istekler, page, close: async () => { if (process.env.DUO_ISTEK) try { fs.appendFileSync(process.env.DUO_ISTEK, [...istekler].join('\n') + '\n'); } catch {} await browser.close(); srv.kill(); },
    /** Tek telefon, bot partnerle */ bot: (game, level = 1, extra = '') => page(`bot&game=${game}&level=${level}&${extra}`, 'bot'),
    /** İki telefon: [A, B] */ pair: async (game, level = 1, extra = '') => { const room = Math.random().toString(36).slice(2, 8); const A = await page(`ns=${room}a&side=A&room=${room}&game=${game}&level=${level}&${extra}`, 'A'), B = await page(`ns=${room}b&side=B&room=${room}&game=${game}&level=${level}&${extra}`, 'B'); return [A, B]; } };
}
export const phase = p => p.evaluate(() => __duo.runtime.phase);
export const waitPhase = (p, ph, t = 30000) => p.waitForFunction(x => __duo.runtime.phase === x, ph, { timeout: t, polling: 60 });
export const shot = (p, file) => p.screenshot({ path: file });
