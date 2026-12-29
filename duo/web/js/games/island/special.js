// Mevsim, hava ve özel gün dokunuşları. Hepsi tarihten türer: iki telefonda aynı görünür.
import { rng, hash } from '../../core/util.js';
import { season } from './world.js';
import { coupleSeed } from '../../core/session.js';
const DILIM = 3 * 36e5;
/** Üç saatlik hava dilimi: yağmur var mı? (iki telefonda aynı) */
export function yagmurMu(t) { const d = new Date(t), s = season(d); if (s === 'kis') return false; const r = rng('yagmur' + coupleSeed() + Math.floor(t / DILIM))(); return r < { ilkbahar: .20, yaz: .10, sonbahar: .24 }[s]; }
/** [a,b] aralığındaki yağmurlu dilimler → [[başlangıç, bitiş]] */
export function yagmurlar(a, b) { const o = []; for (let k = Math.max(Math.floor(a / DILIM), Math.floor(b / DILIM) - 400); k * DILIM < b; k++) if (yagmurMu(k * DILIM + 1)) o.push([k * DILIM, (k + 1) * DILIM]); return o; }
/** Takvime göre ek süsler: {list:[{p, at:[x,y,z,r,k]}], party, ny, love, snow} */
export function extras(P, stage, up, d = new Date()) {
  const m = d.getMonth() + 1, g = d.getDate(), list = [], party = up.some(u => u.left === 0), ny = (m === 12 && g >= 15) || (m === 1 && g <= 8), love = m === 2 && g >= 7 && g <= 15, hall = m === 10 && g >= 25; const put = (n, x, z, r, k = 1, y = 0) => P[n] && list.push({ p: P[n], at: [x, y, z, r, k] });
  if (ny) { put('yilbasi', -1.95, -.95, .3, .74, .165); put('hediye', -1.25, -.25, -.4, .5, .165); } if (party || love) { put('balonlar', -1.62, -.55, .2, .8, .165); put('balonlar', 1.72, -.5, -.3, .74, .165); } if (hall) put('kabak', 1.95, .95, -.5, .7, .165);
  return { list, party, ny, love, hall };
}
/** Günün havası: kışın kar, ilkbaharda taç yaprağı ve çisenti, sonbaharda dökülen yaprak */
export function weatherOf(d, day, sp) {
  const s = season(d), r = rng('hava' + hash(day))(), o = { fall: '', snow: 0, autumn: 0, cloud: 0, dim: 1, warm: [1, 1, 1] };
  const yag = yagmurMu(+d);
  if (s === 'kis') { o.warm = [.92, .97, 1.02]; o.snow = sp.ny ? .55 : r < .45 ? .6 : r < .7 ? .3 : 0; o.fall = r < .62 || sp.ny ? 'snow' : ''; o.cloud = r < .4 ? .3 : 0; } else if (s === 'ilkbahar') { o.warm = [1, 1.08, .95]; o.fall = yag ? 'rain' : r < .8 ? 'petal' : ''; if (yag) { o.cloud = .75; o.dim = .72; } } else if (s === 'sonbahar') { o.warm = [1.18, 1, .8]; o.autumn = .8; o.fall = yag ? 'rain' : 'leaf'; if (yag) { o.cloud = .75; o.dim = .72; } } else if (yag) { o.fall = 'rain'; o.cloud = .55; o.dim = .82; } if ((sp.party || sp.love) && !yag) o.fall = 'petal'; return o;
}
