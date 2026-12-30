// Kelime Kapışması kurulumu: “Meydan” ekranındaki seçenekler, taş takımı, günün kelimesi ve yarım kalan maç.
import { h, fmt } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { icon, avatar, confirmBox } from '../../core/ui.js';
import { local } from '../../core/store.js';
import { gunun } from './gunun.js';

const css = () => { if (!document.querySelector('link[data-words]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { words: 1 } })); };
const TAKIM = [['fildisi', 'Fildişi', '#4a2a14'], ['bambu', 'Bambu', '#38200c'], ['gece', 'Gece', '#ffd68a'], ['gul', 'Gül', '#6a1a34']];

export const setup = {
  options: [
    { key: 'mod', label: 'Nasıl oynansın?', def: 'tahta', items: [{ v: 'tahta', t: 'Tahta', d: 'Sırayla kelime dizin, yıldızlardan sürpriz kapın', ic: 'grid-2x2' }, { v: 'hizli', t: 'Hızlı Kelime', d: 'Aynı harfler, aynı 60 saniye. Her turun kuralı başka', ic: 'zap' }] },
    { key: 'boy', label: 'Ne kadar sürsün?', def: 'kisa', items: [{ v: 'kisa', t: 'Kısa', d: '64 taş (20 dk) ya da 5 tur (7 dk)' }, { v: 'uzun', t: 'Uzun', d: '102 taş (40 dk) ya da 9 tur (12 dk)' }] },
    { key: 'sure', label: 'Tahtada hamle süresi', def: 120, items: [{ v: 60, t: '60 sn', d: 'Çabuk düşün, çabuk diz' }, { v: 120, t: '2 dk', d: 'Rahat ama uyuklama yok' }, { v: 0, t: 'Süresiz', d: 'Çay koyun. Maç yarım kalsa da kaldığı yerden sürer' }] },
    { key: 'surpriz', label: 'Yıldızlı kareler', def: 'acik', items: [{ v: 'acik', t: 'Yıldızlı', d: 'Mayın, mıknatıs, buz, bulut… Beklerken de iddia', ic: 'star' }, { v: 'kapali', t: 'Yıldızsız', d: 'Yalnız kelimeler konuşur', ic: 'x' }] },
  ],
  extra(el, api) {
    css(); const S = api.store, ses = () => { audio.sfx('page'); haptic.tap(); };
    // yarım kalan maç
    const yer = h('div.kk-ye'), ciz = () => {
      const l = []; const kart = (k, bot) => { const ben = api.session.side || 'A', P = { [ben]: api.session.me, [ben === 'A' ? 'B' : 'A']: api.session.partner || { name: k.ad?.[ben === 'A' ? 'B' : 'A'] } }, ad = q => bot && q !== k.rol ? 'Bot' : P[q]?.name || k.ad?.[q] || 'Partnerin', yan = q => h('span.' + q, bot && q !== k.rol ? h('i.kk-bi', icon('bot', 20)) : avatar({ ...P[q], hue: q === 'A' ? 'cyan' : 'pink' }, 34), h('b', fmt(k.puan[q])));
        return h('div.kk-yk', h('div', h('small', bot ? 'Botla yarım kalan maç' : 'Yarım kalan maç'), h('div.kk-ys', yan('A'), h('em', '–'), yan('B')), h('p', (k.sira === (bot ? k.rol : ben) ? 'Sıra sende' : `Sırada ${ad(k.sira)} var`) + ` · torbada ${k.kalan} taş`)), h('div.kk-yd', h('button.btn.gold.sm', { onclick: () => { audio.sfx('go'); haptic.ok(); if (bot) import('../../core/runtime.js').then(({ runtime }) => runtime.play('words', 0, { ...k.P, bot: k.bot, devam: k.id }, { solo: true, role: k.rol })); else api.launch({ ...k.P, devam: k.id }); } }, 'Devam et'), h('button.kk-ysil', { 'aria-label': 'Yarım kalan maçı sil', onclick: async () => { if (!await confirmBox('Bu maç silinsin mi?', 'Tahtadaki kelimeler ve puanlar gider.', { yes: 'Sil', no: 'Kalsın', danger: true })) return; for (const q of ['mac', 'mac2']) { const L = q === 'mac' ? 'wordsBot' : 'wordsBot2'; if (bot && local.get(L)?.id === k.id) local.set(L, null); if (!bot && S.get('g/words/' + q)?.id === k.id) S.set('g/words/' + q, null); } ciz(); } }, icon('trash-2', 19)))); };
      for (const [q, L] of [['mac', 'wordsBot'], ['mac2', 'wordsBot2']]) { const m = S.get('g/words/' + q), b = local.get(L); if (m?.hm?.length) l.push(kart(m)); if (b?.hm?.length) l.push(kart(b, true)); } yer.replaceChildren(...l); };
    ciz(); api.onCleanup(S.on('g/words/mac', ciz)); api.onCleanup(S.on('g/words/mac2', ciz));
    // günün kelimesi
    const k = gunun(), bul = S.get('g/words/gunun'), bulan = bul?.k === k ? bul : null, bAd = bulan && (bulan.kim === api.session.side ? api.session.me?.name : api.session.partner?.name || 'Partnerin');
    const gun = h('div.kk-gun', h('div.kk-gt', [...k].map(x => h('i', x))), h('div', h('b', 'Günün kelimesi'), h('p', bulan ? `Bugün ${bAd} buldu. Yarın yenisi gelir` : 'İçinde geçen söz +30')));
    const T = h('section.kk-sec', h('h4', 'Taş takımı')), P = api.params, bs = TAKIM.map(([v, t, r]) => h('button', { class: v, 'aria-pressed': 'false', onclick: () => { ses(); api.set('takim', v); sec(v); } }, h('i.kk-om', { style: { color: r } }, 'K'), h('span', t))), sec = v => bs.forEach((b, i) => { const on = TAKIM[i][0] === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); sec(P.takim || 'fildisi'); T.append(h('div.kk-tk', bs));
    el.append(yer, gun, T); if (yer.children.length) el.closest('.scroll')?.querySelector('.du-ops')?.before(yer);
  },
};
