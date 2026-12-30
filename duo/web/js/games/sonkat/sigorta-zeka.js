// Son Sigorta oyuncusu: yalnız kendi baktığı sigortaları, açılanları ve rakibin davranışını bilir. Bot ve otomatik oyuncu bunu kullanır.
import { YUVA, digeri, kalan } from './sigorta-kural.js';
/** Kapalı her sigortanın canlı olma ihtimali. bil: {i: 0|1|2} baktıklarım; onun: rakibin baktığı sıralar; iz: rakibin bakıp da takmadığı tur sayısı; ince: rakibin davranışını oku */
export function ihtimal(s, bil, { onun = [], iz = 0, ince = false } = {}) {
  const k = kalan(s), p = new Array(YUVA).fill(-1); let bc = 0, bn = 0; for (let i = 0; i < YUVA; i++) if (!s.bos[i] && bil[i] != null) { p[i] = bil[i] ? 1 : 0; if (bil[i]) bc++; } else if (!s.bos[i]) bn++;
  const ort = Math.max(0, (k.az + k.cok) / 2 - bc), t = bn ? Math.min(1, ort / bn) : 0; let w = 0; const ag = i => ince && iz && onun.includes(i) ? (iz > 1 ? .18 : .4) : 1; for (let i = 0; i < YUVA; i++) if (!s.bos[i] && p[i] < 0) w += ag(i); for (let i = 0; i < YUVA; i++) if (!s.bos[i] && p[i] < 0) p[i] = Math.min(.98, t * ag(i) * bn / (w || 1)); return p; // rakip bildiği canlıyı elinde tutmaz: baktığı hâlde takmadıysa büyük ihtimalle boş
}
/** → {i, y, neden}. zeka: 'kolay' | 'orta' | 'zor' */
export function dusun(s, ben, bil, ek = {}, zeka = 'orta', r = Math.random) {
  const o = digeri(ben), ince = zeka === 'zor', p = ihtimal(s, zeka === 'kolay' && r() < .35 ? {} : bil, { ...ek, ince }), l = []; for (let i = 0; i < YUVA; i++) if (!s.bos[i]) l.push(i); const k = kalan(s), bil2 = i => bil[i] != null;
  if (zeka === 'kolay' && r() < .22) { const i = l[r() * l.length | 0]; return { i, y: r() < .6 ? o : ben, neden: 'his' }; }
  const bos = l.filter(i => bil[i] === 0 || p[i] === 0), canli = l.filter(i => bil[i]).sort((a, b) => bil[b] - bil[a]);
  // Bildiğim canlı varken boşu kendime takıp ihtimali yükseltmek bedava hamledir
  if (bos.length && zeka !== 'kolay') return { i: bos[0], y: ben, neden: 'bos' }; if (canli.length) return { i: canli[0], y: o, neden: 'canli' }; if (bos.length) return { i: bos[0], y: ben, neden: 'bos' };
  const bl = l.filter(i => !bil2(i)); if (!bl.length) return { i: l[0], y: o, neden: 'son' }; const cok = Math.max(...bl.map(i => p[i])), az = Math.min(...bl.map(i => p[i])), en = bl.filter(i => p[i] > cok - .02), dus = bl.filter(i => p[i] < az + .02);
  const rast = d => d[r() * d.length | 0];
  // Usta: en şüpheliyi ona takmakla, en güvenliyi kendine takıp sırayı tutmak arasında beklenen kazancı ölçer. Orta: arada bir gereksiz cesaret gösterir ya da yanlış sigortayı seçer
  if (zeka === 'zor') { const kal = bl.length - 1, sonra = kal ? Math.min(1, cok * (1 + (cok - az) / kal + az / kal)) : 0; if (dus.length < bl.length && az * (s.lamba[ben] === 1 ? 3 : 1) < .3 && -az * (s.lamba[ben] === 1 ? 3 : 1) + (1 - az) * sonra > cok + .01) return { i: rast(dus), y: ben, neden: 'cesaret' }; }
  else if (r() < (zeka === 'orta' ? .1 : .2) && s.lamba[ben] > 1) return { i: rast(bl), y: r() < .4 ? ben : o, neden: 'cesaret' };
  return { i: rast(en), y: o, neden: 'tahmin' };
}
/** Bakılacak sigortalar: rakibin baktıklarından farklı olanları yeğle */
export const bakSec = (s, n, onun = [], r = Math.random) => { const l = Array.from({ length: YUVA }, (_, i) => i).filter(i => !s.bos[i]), w = l.map(i => [r() + (onun.includes(i) ? 1 : 0), i]).sort((a, b) => a[0] - b[0]); return w.slice(0, n).map(x => x[1]); };
/** Düşünme süresi (sn): kararsızken uzar */
export const sure = (m, k, r = Math.random) => (m.neden === 'canli' ? 1.6 : m.neden === 'bos' ? 1.9 : m.neden === 'cesaret' ? 3.2 : 2.4) + r() * 2.2 + (k.kap < 4 ? .8 : 0);
