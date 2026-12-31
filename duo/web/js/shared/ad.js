// Dar oyuncu plakasında uzun ad: önce tamamı denenir, sığmazsa yalnız ilk ad kalır ve yazı kutuya oturana dek küçülür. Üç noktayla kesilmez.
import { sigdir } from '../core/util.js';
export const ilkAd = ad => ad.length > 9 && /\s/.test(ad.trim()) ? ad.trim().split(/\s+/)[0] : ad;
/** liste: [{ el, ad }]; el tek satır, taşanı gizleyen kutu. Kutunun eni değişince ve yazı tipi gelince yeniden oturur */
export function adOturt(ctx, liste, enCok, enAz = 11) {
  const en = new Map(), otur = () => { for (const { el, ad } of liste) { const w = el.clientWidth; if (!w || en.get(el) === w) continue; en.set(el, w); const sig = () => el.scrollWidth <= el.clientWidth; el.style.fontSize = ''; el.textContent = ad; if (sig()) continue; el.textContent = ilkAd(ad); sigdir(enCok, enAz, .5, p => { el.style.fontSize = p + 'px'; }, sig); } };
  const ro = new ResizeObserver(otur); for (const { el } of liste) { el.style.textOverflow = 'clip'; /* yarım piksellik taşmada tarayıcı üç nokta basmasın */ ro.observe(el); } ctx.onCleanup(() => ro.disconnect()); document.fonts?.ready.then(() => { en.clear(); otur(); });
}
