// Çiftin resim defteri: birlikte bildikleri her ayrı kelime bir sayfa. Maçlar arasında büyür, rütbe getirir. Kayıt: g/draw/defter (kelime başına 2 karakter), g/draw/hizli (en hızlı tahmin).
export const RUTBE = [[0, 'Karalamacı'], [8, 'Çırak'], [25, 'Atölye ortağı'], [50, 'Kalfa'], [90, 'Usta'], [150, 'Üstat'], [240, 'Saray ressamı'], [360, 'Efsane']];
const kod = w => { let h = 2166136261; for (const c of w) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; h = (h ^ h >>> 13) % 1296; return h.toString(36).padStart(2, '0'); };
export const sayfa = d => typeof d === 'string' ? d.length >> 1 : 0;
export const rutbe = n => { let i = 0; while (i + 1 < RUTBE.length && n >= RUTBE[i + 1][0]) i++; return { i, ad: RUTBE[i][1], alt: RUTBE[i][0], ust: RUTBE[i + 1]?.[0] ?? null, sonra: RUTBE[i + 1]?.[1] }; };
/** Kelimeyi deftere ekle; yeniyse yeni metni, değilse null döner */
export function ekle(d, w) { d = typeof d === 'string' ? d : ''; const k = kod(w); for (let i = 0; i < d.length; i += 2) if (d.slice(i, i + 2) === k) return null; return d + k; }
export const saniye = v => v.toFixed(1).replace('.', ',') + ' sn';
