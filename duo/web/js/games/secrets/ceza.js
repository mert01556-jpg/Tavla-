// Ceza çarkı: pas geçen çarkı çevirir, partneri onaylar ya da affeder. Çark iki telefonda aynı tohumdan kurulur.
import { h } from '../../core/util.js';
import { icon } from '../../core/ui.js';
export const DON = 4.2; // çarkın dönme süresi (sn)
/** simge | çarktaki kısa ad | görev ({p} = partner) | n: yalnız yan yana */
export const CEZA = `mic|Nakarat|{p:in} seçtiği şarkının nakaratını söyle.
laugh|Kötü espri|En kötü esprini anlat. {p} gülerse iki kat gururlan.
heart|Üç iltifat|{p:e} nefes almadan üç iltifat sırala.
camera|Komik poz|En komik pozunu ver ve {p:e} göster ya da yolla.
volume-2|Hayvan sesi|{p:in} seçtiği hayvanın sesini çıkar.
crown|Unvan|{p:e} iki kart boyunca “Majesteleri” de.
hand|Masaj|{p:in} omuzlarına bir dakika masaj yap.|n
footprints|Dans|Müziksiz, on saniyelik bir zafer dansı et.
message-circle|İtiraf|Bugün aklından geçen en komik şeyi itiraf et.
smile|Gülmek yok|{p} seni yirmi saniye güldürmeye çalışsın. Dayan!
volume-x|Sessiz film|Bir sonraki soruyu yalnızca el kol hareketiyle anlat.
flower-2|Şiir|Hemen şimdi {p:in} adıyla biten iki dizelik bir şiir uydur.
gift|Küçük borç|{p:e} yarın için küçük bir iyilik borçlandın.
bot|Robot|Bir sonraki karta kadar robot gibi konuş.
package-open|Tatlı borcu|{p:e} bir tatlı borçlandın. Deftere yazıldı say.
heart-handshake|Sarılma|{p:e} “tamam” diyene kadar sarıl.|n
zap|Hızlı üç|{p} üç hızlı soru sorsun, tek kelimeyle cevapla.
sparkles|Dramatik|“Bir bardak su” cümlesini trajik bir final gibi söyle.
clock|Heykel|Yirmi saniye heykel gibi don. {p} pozu seçsin.
star|Reklam|{p:i} bir ürün gibi tanıt: Neden herkeste olmalı?
eye|Göz teması|Yirmi saniye {p:in} gözlerine bak. İlk gülen sen olma.|n
pencil|Lakap|Kendine {p:in} seçeceği bir lakap tak, gece boyunca geçerli.
music|Islık|Islıkla bir şarkı çal, {p} adını bulsun.
globe|Uydurma dil|Uydurma bir dilde {p:e} teşekkür konuşması yap.`.split('\n').map(l => { const [ic, ad, x, n] = l.split('|'); return { ic, ad, x, n: !!n }; });

/** i. kartın çarkı: {segs:[8 ceza], k, son: duracağı açı} */
export function cark(ctx, i, near) { const r = ctx.rng('ceza' + i), segs = r.shuffle(CEZA.filter(c => near || !c.n)).slice(0, 8), k = r.int(0, 7); return { segs, k, c: segs[k], son: 360 * 6 - (k + .5) * 45 + (r() - .5) * 30 }; }
/** t saniye sonra çarkın açısı */
export const aci = (son, t) => { const u = Math.min(1, Math.max(0, t / DON)); return son * (1 - (1 - u) ** 3.2); };
const RENK = ['#a3213f', '#23588f', '#8a5a14', '#4d2f8a', '#1f6d62', '#9c3b6c', '#2d4aa0', '#6d3a18'];
export function carkCiz(w, text, bitti) {
  const P = (a, r) => `${(100 + r * Math.sin(a * Math.PI / 180)).toFixed(2)} ${(100 - r * Math.cos(a * Math.PI / 180)).toFixed(2)}`;
  const tek = h('div.sd-wh', h('i.sd-whb', { html: `<svg viewBox="0 0 200 200">${w.segs.map((_, j) => `<path d="M100 100L${P(j * 45, 92)}A92 92 0 0 1 ${P(j * 45 + 45, 92)}Z" fill="${RENK[j]}" stroke="#f3d394" stroke-width="1.6"/>`).join('')}<circle cx="100" cy="100" r="93" fill="none" stroke="#e9c27c" stroke-width="6"/><circle cx="100" cy="100" r="96" fill="none" stroke="#6b4514" stroke-width="1.6"/>${Array.from({ length: 16 }, (_, j) => `<circle cx="${P(j * 22.5, 93).replace(' ', '" cy="')}" r="2.1" fill="#fff4d6"/>`).join('')}</svg>` }), ...w.segs.map((c, j) => h('span', { style: { transform: `rotate(${j * 45 + 22.5}deg)` } }, icon(c.ic, 24), h('b', c.ad))));
  return h('div.sd-cz', { class: bitti ? 'bitti' : '' }, h('div.sd-wk', tek, h('i.sd-wg'), h('i.sd-wo', icon('heart', 20))), h('div.sd-cb', h('p.sd-cq', 'Kader düşünüyor…'), h('div.sd-ct', h('b', w.c.ad), h('p', text))));
}
