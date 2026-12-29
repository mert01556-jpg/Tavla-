import { h } from '../../core/util.js';
import { local } from '../../core/store.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { TAKIMLAR } from './takim.js';

export const setup = {
  options: [
    { key: 'tur', label: 'Kaça kadar?', def: 3, items: [{ v: 1, t: 'Tek el' }, { v: 3, t: '3 sayı' }, { v: 5, t: '5 sayı' }, { v: 7, t: '7 sayı' }] },
    { key: 'tip', label: 'Oyun', def: 'klasik', items: [{ v: 'klasik', t: 'Klasik', d: 'Bildiğin tavla: kır, kapa, topla', ic: 'dices' }, { v: 'hapis', t: 'Hapis', d: 'Pul kırılmaz; açık pulun üstüne oturulur', ic: 'lock' }] },
    { key: 'nesine', label: 'Nesine?', def: 'seref', items: [{ v: 'seref', t: 'Şerefine', d: 'İddia yok, gurur var' }, { v: 'cay', t: 'Çayına', d: 'Kaybeden çayı demler' }, { v: 'bulasik', t: 'Bulaşığına', d: 'Kaybeden bulaşığa girer' }, { v: 'opucuk', t: 'Öpücüğüne', d: 'Kaybeden öpücük borçlanır' }] },
    { key: 'sure', label: 'Hamle süresi', def: 60, items: [{ v: 90, t: 'Rahat' }, { v: 60, t: 'Normal' }, { v: 25, t: 'Hızlı' }] },
  ],
  /** Tahta takımı: her telefon kendi görünümünü seçer */
  extra(el) {
    if (!document.querySelector('link[data-tavla]')) document.head.append(h('link', { rel: 'stylesheet', href: 'js/games/tavla/style.css', dataset: { tavla: 1 } }));
    let sec = local.get('tavla/takim', 'sedef'); const l = h('div.tvk-l', { role: 'radiogroup', 'aria-label': 'Tahta takımı' }, TAKIMLAR.map(t => h('button.tvk', { role: 'radio', dataset: { id: t.id }, onclick: () => { if (sec === t.id) return; sec = t.id; local.set('tavla/takim', sec); audio.sfx('thud', { vol: .5, pitch: 1.3 }); haptic.tap(); cek(); } }, h('i', { style: { backgroundImage: `url(assets/games/tavla/takim-${t.id}.webp)` } }), h('b', t.ad)))), ac = h('small');
    const cek = () => { l.querySelectorAll('button').forEach(b => { const on = b.dataset.id === sec; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); ac.textContent = TAKIMLAR.find(t => t.id === sec)?.d || ''; }; cek();
    el.append(h('section.tvk-s', h('div.tvk-b', h('h4', 'Senin tahtan'), ac), l));
  },
};
