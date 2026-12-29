// Sunucu Mikro: papyonlu mikrofon. Gövde Blender'dan, yüz SVG: göz kırpar, konuşurken ağzı oynar, olaya göre hâli değişir.
import { h } from '../../core/util.js';
const U = n => new URL('../../../assets/games/wheel/' + n, import.meta.url).href;
const YUZ = `<svg viewBox="0 0 100 60" aria-hidden="true"><g class="kas" fill="none" stroke="#4b1c52" stroke-width="4" stroke-linecap="round"><path class="k1" d="M20 13q8-6 16-1"/><path class="k2" d="M64 12q8-5 16 1"/></g><g class="goz"><ellipse cx="29" cy="27" rx="7" ry="9" fill="#2b0f3a"/><ellipse cx="71" cy="27" rx="7" ry="9" fill="#2b0f3a"/><circle cx="31.500" cy="23.500" r="2.700" fill="#fff"/><circle cx="73.500" cy="23.500" r="2.700" fill="#fff"/></g><g class="mutlu" fill="none" stroke="#2b0f3a" stroke-width="5" stroke-linecap="round"><path d="M20 30q9-12 18 0"/><path d="M62 30q9-12 18 0"/></g><ellipse class="yanak" cx="17" cy="42" rx="7" ry="4.500" fill="#ff7fae" opacity=".7"/><ellipse class="yanak" cx="83" cy="42" rx="7" ry="4.500" fill="#ff7fae" opacity=".7"/><path class="agiz g" d="M38 42q12 9 24 0" fill="none" stroke="#7a1240" stroke-width="4" stroke-linecap="round"/><path class="agiz u" d="M40 48q10-8 20 0" fill="none" stroke="#7a1240" stroke-width="4" stroke-linecap="round"/><ellipse class="agiz o" cx="50" cy="45" rx="6.500" ry="8" fill="#7a1240"/><g class="agiz k"><path d="M37 38h26q0 17-13 17t-13-17z" fill="#7a1240"/><path d="M42 51q8-6 16 0-3 4-8 4t-8-4z" fill="#ff7fae"/></g></svg>`;

export function createSunucu(ctx, root) {
  const yazi = h('p'), balon = h('div.ck-bl', yazi), kafa = h('div.ck-mk', h('div.ck-mg', h('img', { src: U('mikro.webp'), alt: '', draggable: false }), h('div.ck-yz', { html: YUZ }))), el = h('div.ck-sunucu', { role: 'status', 'aria-live': 'polite' }, kafa, balon); root.append(el);
  let son = '', bitir, hal = '';
  const api = {
    el,
    /** hal: '' | 'gul' | 'sas' | 'uzul' */
    de(m, { hal: x = '', sessiz } = {}) { if (!m || m === son) return; son = m; yazi.textContent = m; balon.classList.toggle('uzun', m.length > 58); hal = x; kafa.className = 'ck-mk ' + x + (sessiz ? '' : ' kon'); bitir?.(); if (sessiz) return; balon.classList.remove('yeni'); void balon.offsetWidth; balon.classList.add('yeni'); bitir = ctx.after(Math.min(3200, 500 + m.length * 45), () => kafa.classList.remove('kon')); },
    destroy() { bitir?.(); },
  };
  return api;
}
