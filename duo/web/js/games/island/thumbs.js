// Vitrin görselleri: ada modellerinin saydam küçük resimleri tek atlasta (vitrin.webp, 10 sütun).
import { h } from '../../core/util.js';
import { ITEMS } from '../../shared/items.js';
const COLS = 10, IDX = new Map([...ITEMS.map(i => i.m), 'sandik'].map((m, i) => [m, i])), ROWS = Math.ceil(IDX.size / COLS);
export function thumb(m, size = 72) { const i = IDX.get(m) ?? 0; return h('i.ada-th', { 'aria-hidden': 'true', style: { width: size + 'px', height: size + 'px', backgroundSize: `${COLS * 100}% ${ROWS * 100}%`, backgroundPosition: `${(i % COLS) / (COLS - 1) * 100}% ${Math.floor(i / COLS) / (ROWS - 1) * 100}%` } }); }
export const THUMBS = [...IDX.keys()];
let linked; /** Stil dosyasını bir kez bağla */ export function css() { return linked ||= new Promise(ok => { const l = h('link', { rel: 'stylesheet', href: 'js/games/island/style.css' }); l.onload = l.onerror = () => ok(); document.head.append(l); setTimeout(ok, 1500); }); }
