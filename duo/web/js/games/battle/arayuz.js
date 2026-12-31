// Köprü üstü: sıra göstergesi, filo siluetleri, silah rafı, ateş düğmesi, ipuçları. Yalnız DOM; kararları index.js verir.
import { h, sigdir } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { TIP, SILAH, SIRA, ENMAX } from './kural.js';
const sv = s => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
export const SIMGE = {
  top: sv('<circle cx="16" cy="16" r="9"/><path d="M16 3v6M16 23v6M3 16h6M23 16h6"/><circle cx="16" cy="16" r="1.6" fill="currentColor"/>'),
  sonar: sv('<circle cx="16" cy="25" r="2.4" fill="currentColor"/><path d="M10.5 20.5a7.6 7.6 0 0 1 11 0M6.8 16a13 13 0 0 1 18.4 0M3.2 11.4a18.6 18.6 0 0 1 25.6 0"/>'),
  radar: sv('<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="5.4" opacity=".6"/><path d="M16 16 25.5 8.6"/><path d="M16 16 25.5 8.6A12 12 0 0 0 16 4Z" fill="currentColor" fill-opacity=".35" stroke="none"/><circle cx="10.4" cy="19.6" r="1.7" fill="currentColor" stroke="none"/>'),
  sis: sv('<path d="M8.5 15.5a5.6 5.6 0 0 1 .8-11 7.4 7.4 0 0 1 14 1.7 4.8 4.8 0 0 1 .6 9.3"/><path d="M5 20.5h15M24 20.5h3M9 25.5h18M4 25.5h1"/>'),
  torpido: sv('<path d="M9 12.5h13.5c3.6 0 6 2 6.5 3.5-.5 1.500-2.900 3.500-6.500 3.500H9Z" fill="currentColor" fill-opacity=".25"/><path d="M9 12.500 4 9.500v13l5-3"/><path d="M13 12.500v7M3 27c2 0 2-1.500 4-1.500s2 1.500 4 1.500 2-1.500 4-1.500 2 1.500 4 1.500 2-1.500 4-1.500 2 1.500 4 1.500"/>'),
  bomba: sv('<circle cx="13.500" cy="19" r="8.500" fill="currentColor" fill-opacity=".25"/><path d="m19.500 13 2.600-2.600M22 10.500c1.500-3 4.500-2.500 5.500-.5"/><path d="M28 5.500v-2M30 8h1.500M25.200 5 24 3.500"/><path d="M8.500 18a5 5 0 0 1 3.600-3.900"/>'),
};
const EYLEM = { top: 'Ateş!', sonar: 'Dinle', radar: 'Tara', torpido: 'Torpidoyu sal', bomba: 'Bombala', sis: 'Sise bürün' };

export function arayuzKur(root, { ben, o, A, renk, olay }) {
  if (!document.querySelector('link[data-amiral]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { amiral: 1 } }));
  root.classList.add(ben.hue === 'pink' ? 'bt-b' : 'bt-a'); const cok = A.hedef > 1;
  const siraB = h('b'), siraK = h('small'), halka = h('i.bt-hk'), sira = h('div.bt-si', { role: 'status' }, halka, h('div', siraB, siraK)), tur = cok && h('div.bt-tr', h('span.cA', '0'), h('i', ':'), h('span.cB', '0'));
  const filo = who => { const el = h('div.bt-fi', { class: who }, A.filo.map((t, i) => h('span', { dataset: { i }, style: { '--w': TIP[t].boy, '--u': `url(${new URL(`../../../assets/games/battle/sil-${TIP[t].id}.webp`, import.meta.url).href})` }, title: TIP[t].ad }, h('i')))); return el; }, fO = filo('o'), fB = filo('ben'), fAd = h('small'), fKap = h('div.bt-fk', fAd, h('div', fO, fB));
  const ust = h('div.bt-ust', h('div.bt-u1', sira, tur), fKap), yazi = h('div.bt-yz', { role: 'status' }), ipucu = h('div.bt-ip');
  // --- alt raf ---
  const pil = h('div.bt-en', { role: 'meter', 'aria-label': 'Enerji' }, icon('zap', 15), h('div', Array.from({ length: ENMAX }, () => h('i'))), h('span')), raf = h('div.bt-rf', SIRA.map(k => h('button', { dataset: { k }, 'aria-label': `${SILAH[k].ad}, ${SILAH[k].en} enerji. ${SILAH[k].d}`, onclick: () => olay('silah', k) }, h('span.bt-sm', { html: SIMGE[k] }), h('b', SILAH[k].ad), h('em', icon('zap', 11), String(SILAH[k].en)))));
  const atB = h('b'), atK = h('small'), ates = h('button.bt-at', { onclick: () => olay('ates') }, h('span.bt-ai', { html: SIMGE.top }), h('span.bt-ay', atB, atK)), gozI = h('span'), goz = h('button.bt-gz', { onclick: () => olay('goz') }, gozI), alt = h('div.bt-alt', A.silah && pil, A.silah && raf, h('div.bt-a1', goz, ates));
  // --- diziliş rafı ---
  const hzr = h('button.bt-at.hz', { onclick: () => olay('hazir') }, h('span.bt-ai', icon('circle-check', 26)), h('span.bt-ay', h('b', 'Hazırım'), h('small'))), krs = h('button.bt-gz', { 'aria-label': 'Filoyu karıştır', onclick: () => olay('karistir') }, icon('shuffle', 24), h('small', 'Karıştır')), don = h('button.bt-gz', { 'aria-label': 'Seçili gemiyi döndür', onclick: () => olay('dondur') }, icon('rotate-ccw', 24), h('small', 'Döndür')), diz = h('div.bt-alt.diz', h('div.bt-du', h('span')), h('div.bt-a1', krs, don, hzr));
  const vin = h('div.bt-vn'); root.append(vin, ust, yazi, ipucu, alt, diz); let ytm, itm, son = {};
  const sar = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  const U = {
    ust, alt, diz, ates, ipucuEl: ipucu,
    kip(k) { root.dataset.kip = k; }, // dizilis | savas | son
    sira(metin, kucuk, kim, vur) { if (siraB.textContent !== metin) { siraB.textContent = metin; siraB.style.fontSize = ''; if (siraB.scrollWidth > siraB.clientWidth) sigdir(18, 12, 1, p => { siraB.style.fontSize = p + 'px'; }, () => siraB.scrollWidth <= siraB.clientWidth); } siraK.textContent = kucuk || ''; sira.dataset.kim = kim; if (vur) sar(sira, 'vur'); },
    sure(k, kritik) { halka.style.setProperty('--k', Math.max(0, Math.min(1, k)).toFixed(3)); sira.classList.toggle('kri', !!kritik); },
    /** Üstteki filo şeridi: hangi deniz, hangi gemiler battı (ve benimkilerden yaralılar) */
    filo(s, ad, bat, yara) { fKap.dataset.s = s; fAd.textContent = ad; const el = s ? fB : fO; [...el.children].forEach((x, i) => { const b = bat.includes(i); if (b && !x.classList.contains('bat') && son.filo) sar(x, 'yeni'); x.classList.toggle('bat', b); x.style.setProperty('--y', yara?.[i] ?? 0); }); son.filo = 1; },
    enerji(n, secili, acik, sisYok) { if (!A.silah) return; pil.querySelectorAll('div i').forEach((x, i) => x.classList.toggle('on', i < n)); pil.lastChild.textContent = n; if (son.en != null && n > son.en) sar(pil, 'art'); son.en = n; for (const b of raf.children) { const k = b.dataset.k, y = SILAH[k].en <= n && !(k === 'sis' && sisYok), y0 = b.classList.contains('var'); b.classList.toggle('var', y); if (y && !y0 && acik) sar(b, 'parla'); b.classList.toggle('sec', secili === k); b.disabled = !acik; b.setAttribute('aria-pressed', secili === k); } },
    /** Ateş düğmesi. durum: 'hazir' | 'sec' | 'bekle' */
    dugme(durum, w, ust2, alt2) { ates.dataset.d = durum; ates.disabled = durum !== 'hazir'; ates.dataset.w = w; if (son.w !== w) { ates.firstChild.innerHTML = SIMGE[w] || SIMGE.top; son.w = w; } const u = ust2 || EYLEM[w]; if (atB.textContent !== u) { atB.textContent = u; atB.style.fontSize = u.length > 17 ? '17px' : ''; } atK.textContent = alt2 || ''; },
    goz(simge, yazi2) { if (son.goz === simge + yazi2) return; son.goz = simge + yazi2; goz.replaceChildren(icon(simge, 22), h('small', yazi2)); goz.setAttribute('aria-label', yazi2); },
    /** Tahtanın altında kısa bilgi (radar/sonar sonucu, partnerin hamlesi) */
    yaz(metin, { ton = '', ms = 2200 } = {}) { clearTimeout(ytm); yazi.textContent = metin; yazi.dataset.ton = ton; sar(yazi, 'on'); ytm = setTimeout(() => yazi.classList.remove('on'), ms); },
    ipucu(metin, ms = 6500) { clearTimeout(itm); if (!metin) return ipucu.classList.remove('on'); ipucu.replaceChildren(icon('hand', 18), h('span', metin)); sar(ipucu, 'on'); itm = setTimeout(() => ipucu.classList.remove('on'), ms); },
    firtina(v) { root.classList.toggle('bt-fir', v); }, tehlike(v) { vin.style.opacity = v; }, tur(a, b) { if (cok) { tur.children[0].textContent = a; tur.children[2].textContent = b; } },
    dizilis(metin, hazir, sn) { diz.querySelector('.bt-du span').textContent = metin; hzr.disabled = krs.disabled = don.disabled = hazir; hzr.querySelector('b').textContent = hazir ? 'Gizlendi' : 'Hazırım'; hzr.querySelector('small').textContent = hazir ? 'Filon mühürlendi' : sn; diz.classList.toggle('tamam', hazir); },
    /** Söz şeridi silah rafının üstünde dursun (raf o an kapalı olsa bile) */ serit: H => H - alt.offsetTop - (A.silah ? raf : ates.parentNode).offsetTop - 3 - Math.max(0, parseFloat(getComputedStyle(alt).paddingBottom) - (H <= 700 ? 8 : 12)),
    dondurAcik(v) { don.classList.toggle('sol', !v); },
    /** Oyun alanı: üst şerit ile alt raf arasındaki boşluk */
    alan() { const H = root.clientHeight || innerHeight, W = root.clientWidth || innerWidth, st = parseFloat(getComputedStyle(ust).paddingTop) || 0, a = alt.offsetHeight || 170, u = Math.max(st + 166, ust.offsetHeight + 4); return { W, H, tahta: { x0: 5, x1: W - 5, y0: u, y1: Math.max(u + 200, Math.min(H - a - 10, u + W * 1.02)) }, dizilis: { x0: 5, x1: W - 5, y0: u - 20, y1: Math.max(u + 200, Math.min(H - (diz.offsetHeight || 130) - 14, u + W * 1.1)) } }; },
  };
  for (const e of [ates, hzr]) e.addEventListener('pointerdown', () => haptic.tap()); return U;
}
export { EYLEM };
