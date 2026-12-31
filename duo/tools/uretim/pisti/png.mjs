// kullanım: node png.mjs in.svg out.png w h
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [,, inp, out, w, h] = process.argv; const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }); const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.setContent(`<style>*{margin:0}svg{display:block}</style>` + fs.readFileSync(inp, 'utf8')); await p.waitForTimeout(200); await p.screenshot({ path: out, omitBackground: true }); await b.close();
