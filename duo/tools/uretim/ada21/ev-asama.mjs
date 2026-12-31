// Büyütme panelindeki evre resimleri: <klasör>/0.png … 4.png (844x390 ekran görüntüsü, evre başına bir) → web/assets/games/ada/ev-asama.webp
// Kullanım: node ev-asama.mjs <klasör> <node_modules>
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [, , kl, nm] = process.argv; if (!kl || !nm) { console.error('node ev-asama.mjs <klasör> <node_modules>'); process.exit(1); }
const sharp = createRequire(import.meta.url)(path.resolve(nm, 'sharp')), cikti = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../web/assets/games/ada/ev-asama.webp'), L = [];
for (let i = 0; i < 5; i++) L.push({ input: await sharp(path.join(kl, i + '.png')).extract({ left: 58, top: 6, width: 592, height: 333 }).resize(400, 225, { kernel: 'lanczos3' }).sharpen(.6).toBuffer(), left: i * 400, top: 0 });
await sharp({ create: { width: 2000, height: 225, channels: 3, background: '#e9c9a0' } }).composite(L).webp({ quality: 80 }).toFile(cikti);
