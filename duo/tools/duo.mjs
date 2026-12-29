// İki telefonlu test yardımcıları (Playwright). Kullanım örnekleri docs/GAME_API.md içinde.
import { createRequire } from 'module'; import { spawn } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const here = path.dirname(fileURLToPath(import.meta.url));
export const VIEW = { width: 390, height: 844 };
export async function open({ dpr = 1, view = VIEW, args = [] } = {}) {
  const port = 20000 + Math.floor(Math.random() * 30000), srv = spawn('node', [path.join(here, 'serve.mjs'), port], { stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise(r => srv.stdout.once('data', r)); process.on('exit', () => srv.kill());
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', ...args] });
  const base = `http://localhost:${port}/`, errors = [], ctx = await browser.newContext({ viewport: view, deviceScaleFactor: dpr, hasTouch: true, isMobile: true, permissions: ['microphone'] });
  const page = async (q, tag = '') => { const p = await ctx.newPage(); p.on('pageerror', e => { errors.push(tag + ' ' + (e.stack || e)); console.log('[HATA]', tag, e.stack || e); }); p.on('console', m => { if (m.type() === 'error') { errors.push(tag + ' ' + m.text()); console.log('[console]', tag, m.text(), m.location()?.url || ''); } }); await p.goto(base + '?dev&' + q); return p; };
  return { browser, ctx, base, errors, page, close: async () => { await browser.close(); srv.kill(); },
    /** Tek telefon, bot partnerle */ bot: (game, level = 1, extra = '') => page(`bot&game=${game}&level=${level}&${extra}`, 'bot'),
    /** İki telefon: [A, B] */ pair: async (game, level = 1, extra = '') => { const room = Math.random().toString(36).slice(2, 8); const A = await page(`ns=${room}a&side=A&room=${room}&game=${game}&level=${level}&${extra}`, 'A'), B = await page(`ns=${room}b&side=B&room=${room}&game=${game}&level=${level}&${extra}`, 'B'); return [A, B]; } };
}
export const phase = p => p.evaluate(() => __duo.runtime.phase);
export const waitPhase = (p, ph, t = 30000) => p.waitForFunction(x => __duo.runtime.phase === x, ph, { timeout: t, polling: 60 });
export const shot = (p, file) => p.screenshot({ path: file });
