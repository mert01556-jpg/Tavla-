#!/usr/bin/env node
// cases/index.js dosyasını üretir: arşiv ekranı ve bölüm listesi yalnız bu küçük özeti yükler.   node build-index.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { PLAN } from './plan.mjs';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), 'cases'), L = []; const p2 = n => String(n).padStart(2, '0'); let var_ = 0;
for (const p of PLAN) {
  const f = path.join(D, `c${p2(p.n)}.js`); let K = null; if (fs.existsSync(f)) try { K = (await import(pathToFileURL(f).href + '?t=' + Date.now())).default; } catch (e) { console.log(`c${p2(p.n)} okunamadı: ${e.message}`); }
  if (K) { var_++; L.push({ n: p.n, title: K.title, tag: K.tag, yer: K.yer, zaman: K.zaman, kisi: K.kurban.kisi, kurban: K.kurban.ad, sahne: K.adimlar.find(s => s.t === 'sahne')?.sahne || K.acilis.sahne, sup: K.supheliler.length, sure: K.sure, ozet: K.ozet, notu: K.dosyaNotu, iz: K.iz?.m, var: 1 }); } else L.push({ n: p.n, title: p.ad, tag: p.yer });
}
const son = path.join(D, 'index.js'), gec = son + '.' + process.pid; fs.writeFileSync(gec, `// build-index.mjs üretir; elle değiştirme.\nexport default [\n${L.map(o => '  ' + JSON.stringify(o)).join(',\n')},\n];\n`); fs.renameSync(gec, son); console.log(`${var_}/50 dosya, cases/index.js yazıldı.`);
