// Eşya, alet, yapı parçası ve plan küçük resimleri: esya.webp (12 sütun, model sırasıyla çizildi).
import { h } from '../../core/util.js';
import { ESYA, PARCA, PLAN, EKIN, AGAC, ALET } from './data.js';
const BASE = [...Object.keys(EKIN), ...Object.keys(AGAC), 'odun', 'tas', 'kil', 'kum', 'lif', 'komur', 'demir', 'kristal', 'cicek', 'mantar', 'bogurtlen', 'kabuk', 'tugla', 'cam', 'kulce', 'ip', 'gubre', 'buket', 'altin', 'fidan'];
export const SIRA = [...BASE, ...Object.keys(ALET).map(k => 'alet/' + k), ...Object.keys(PARCA).map(k => 'parca/' + k), ...Object.keys(PLAN).map(k => 'plan/' + k)], SUT = 12, SAT = Math.ceil(SIRA.length / SUT), IX = new Map(SIRA.map((k, i) => [k, i])), ek = new Map();
/** Eklentiler kendi görselini kaydeder: simgeEkle('sut', {url, sut, sat, i}) */
export const simgeEkle = (id, o) => { ek.set(id, o); };
export function simge(id, size = 48) {
  const e = ESYA[id], kok = e?.kok, t = e?.tur, o = ek.get(id) || ek.get(kok); const i = IX.get(kok && t !== 'x' ? kok : id) ?? IX.get(id), [url, S, R, n] = o ? [o.url, o.sut, o.sat, o.i] : ['', SUT, SAT, i ?? 0]; const im = h('i.es-i', { style: { ...(url ? { backgroundImage: `url(${url})` } : {}), backgroundSize: `${S * 100}% ${R * 100}%`, backgroundPosition: `${S > 1 ? (n % S) / (S - 1) * 100 : 0}% ${R > 1 ? Math.floor(n / S) / (R - 1) * 100 : 0}%` } });
  return h('span.es', { class: (t === 'tohum' ? 'tohum' : t === 'fidan' ? 'fidan' : '') + (e?.kal > 1 ? ' k' + e.kal : ''), 'aria-hidden': 'true', style: { width: size + 'px', height: size + 'px', '--k': e?.renk || '#ffd27a' } }, im);
}
