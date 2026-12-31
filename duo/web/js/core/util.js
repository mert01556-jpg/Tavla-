// Küçük, bağımsız yardımcılar. / Small dependency-free helpers.
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a));
export const smooth = t => t * t * (3 - 2 * t);
/** Kare hızından bağımsız yumuşatma: damp(cur, target, 8, dt) */
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const ease = {
  outCubic: t => 1 - (1 - t) ** 3, inCubic: t => t ** 3, inOut: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  outBack: t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  outElastic: t => t === 0 ? 0 : t === 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1,
};
export const uid = (n = 10) => { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (const b of a) s += 'abcdefghijkmnpqrstuvwxyz23456789'[b & 31]; return s; };
export const sleep = ms => new Promise(r => setTimeout(r, ms));

// ── Uykuya dayanıklı tekdüze saat ──
// Android derin uykuda performance.now'ı durdurur: bir gece bekleyen telefonun saati saatlerce geride kalırdı. İki okuma arasında duvar saati ondan 1,5 sn'den çok
// ileri gittiyse telefon uyumuştur; fark saate eklenir. Hiç geri gitmez (duvar saati geri alınırsa dokunulmaz), küçük ağ saati düzeltmelerine karışmaz.
const UYKU = new Set(); let uykuFark = 0, uykuTaban = Date.now() - performance.now();
/** Ortak saatin temeli (ms). Link.now / session.now / ctx.now hep bunu okur */
export function mono() { const p = performance.now(), f = Date.now() - p, d = f - uykuTaban; if (d) { uykuTaban = f; if (d > 1500) { uykuFark += d; for (const g of UYKU) try { g(d); } catch (e) { console.error(e); } } } return performance.timeOrigin + p + uykuFark; }
/** fn(ms): telefon uyuyup uyandı ve saat ms kadar ileri alındı → aboneliği bırakan işlev */
export const uykudan = fn => { UYKU.add(fn); return () => UYKU.delete(fn); };

/** String/sayı tohumundan 32 bit hash */
export function hash(s) { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/** Deterministik rastgele: iki telefonda aynı tohum → aynı dizi. r(), r.int(a,b) (b dahil), r.pick(arr), r.shuffle(arr) */
export function rng(seed) {
  let s = typeof seed === 'number' ? seed >>> 0 : hash(seed);
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.range = (a, b) => a + r() * (b - a);
  r.pick = a => a[Math.floor(r() * a.length)];
  r.chance = p => r() < p;
  r.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return r;
}

/** DOM kurucu: h('button.btn.primary', {onclick, style:{}}, 'metin', child, [çocuklar]) — metinler daima güvenli textNode olur. */
export function h(sel, props, ...kids) {
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (props != null && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) { kids.unshift(props); props = null; }
  if (props) for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') for (const s in v) s.startsWith('--') ? el.style.setProperty(s, v[s]) : el.style[s] = v[s];
    else if (k === 'html') el.innerHTML = v; // yalnızca sabit/kendi SVG'lerimiz için
    else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k in el && k !== 'list') el[k] = v; else el.setAttribute(k, v === true ? '' : v);
  }
  const add = c => { if (c == null || c === false) return; Array.isArray(c) ? c.forEach(add) : el.append(c.nodeType ? c : String(c)); };
  kids.forEach(add);
  return el;
}
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export class Emitter {
  constructor() { this._m = new Map(); }
  on(t, f) { let s = this._m.get(t); if (!s) this._m.set(t, s = new Set()); s.add(f); return () => s.delete(f); }
  once(t, f) { const off = this.on(t, (...a) => { off(); f(...a); }); return off; }
  emit(t, ...a) { for (const f of [...(this._m.get(t) || [])]) try { f(...a); } catch (e) { console.error('[emit ' + t + ']', e); } }
}

/** Kalkacak ekranın bütün canlandırmalarını bitir: sonsuz dönen bir animate(), öğesi kaldırılsa da belgenin zaman çizgisinde yaşar ve ekranın tamamını bellekte tutar */
export const sustur = el => { for (const a of el.getAnimations?.({ subtree: true }) || []) a.cancel(); };

/** Türkçe biçimler */
export const fmt = n => Math.round(n).toLocaleString('tr-TR');
export const mmss = s => { s = Math.max(0, Math.ceil(s)); return String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
export const trUpper = s => s.toLocaleUpperCase('tr-TR');
export const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
/** Türkçe ek: ek('Elif','in') → "Elif'in", ek('Can','e') → "Can'a", ek('Ayşe','i') → "Ayşe'yi", ek('Elif','le') → "Elif'le", 'de','den'. 'da': ayrı yazılan bağlaç, ek('Can','da') → "Can da", ek('Elif','da') → "Elif de" */
export function ek(ad, tur) {
  const low = ad.toLocaleLowerCase('tr-TR'), V = 'aıoueiöü', m = [...low].filter(c => V.includes(c)).pop() || 'e', last = low.slice(-1), sesli = V.includes(last);
  const kalin = 'aıou'.includes(m), dar = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[m], ae = kalin ? 'a' : 'e', sert = 'fstkçşhp'.includes(last); if (tur === 'da') return ad + ' d' + ae;
  const s = { in: (sesli ? 'n' : '') + dar + 'n', i: (sesli ? 'y' : '') + dar, e: (sesli ? 'y' : '') + ae, le: (sesli ? 'y' : '') + 'l' + ae, de: (sert ? 't' : 'd') + ae, den: (sert ? 't' : 'd') + ae + 'n' }[tur];
  return ad + '’' + s;
}
/** Yazıyı kutusuna sığdır: enÇok'tan enAz'a inen basamaklardan ilk sığanı ikiye bölerek bulur (20 basamak ≤ 5 düzen hesabı). koy(px) yazar, sigar() ölçer; döner: px */
export function sigdir(enCok, enAz, adim, koy, sigar) { koy(enCok); if (enCok <= enAz || sigar()) return enCok; let a = 1, b = Math.ceil((enCok - enAz) / adim - 1e-6); const n = b, px = i => i >= n ? enAz : enCok - i * adim; let son = 0; while (a < b) { const m = a + b >> 1; koy(px(son = m)); if (sigar()) b = m; else a = m + 1; } if (son !== a) koy(px(a)); return px(a); }
/** Ekran karesiyle akan oyun saati: f(dt, t) → pürüzsüz t. Kare çağrısının birkaç ms gecikmesi görüntüye titreme olarak geçmez; gerçek saate yumuşakça yaklaşır, takılmada hemen yetişir, küçük farklarda geri gitmez */
export function kareSaati() { let c = null; return (dt, t) => { if (c == null) return c = t; const o = c, e = t - (c += dt); if (e > .035 || e < -.5) return c = t; c += e * (1 - Math.exp(-(e < -.02 ? 12 : 3) * dt)); return c = Math.max(o, c); }; }
