// Dar künyelerde ad: tamamı rahat sığıyorsa tamamı, sığmıyorsa ilk sözcüğü, o da taşıyorsa biraz küçük yazıyla. “Muhamme…” gibi kesilen ad kalmasın diye.
import { kisaAd } from './atisma.js';
export { kisaAd };
let g = null;
/** el: adın yazıldığı öğe; en: yazıya kalan yer (px); buyuk/kucuk: yazı boyu sınırları (px); kalin: yazı kalınlığı. Düzen hesabı yaptırmaz, yazıyı tuvalde ölçer */
export function adSig(el, ad, en, { buyuk = 14, kucuk = 10, kalin = 700 } = {}) {
  g ||= document.createElement('canvas').getContext('2d'); g.font = `${kalin} 100px ${getComputedStyle(document.body).fontFamily || 'sans-serif'}`;
  const boy = s => en / g.measureText(s).width * 100 - .1, tam = String(ad || '').trim(), s = boy(tam) >= Math.min(buyuk, 11.5) ? tam : tam.split(/\s+/)[0];
  el.textContent = s; el.style.fontSize = Math.max(kucuk, Math.min(buyuk, boy(s))).toFixed(1) + 'px'; return el;
}
