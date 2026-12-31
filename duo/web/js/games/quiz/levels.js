// Bilgi Düellosu bir kapışmadır: bölüm yok, kurallar “Meydan” ekranında seçilir. Altında çiftin kalıcı konu tahtları görünür.
import { h } from '../../core/util.js';
import { KAT, KATLAR } from './kat.js';
import { ikon } from './ikon.js';
export const setup = {
  options: [
    { key: 'uzunluk', label: 'Ne kadar sürsün?', def: 'normal', items: [
      { v: 'kisa', t: 'Kısa', d: '7 soru, bir çay molası' }, { v: 'normal', t: 'Normal', d: '13 soru, tadında bir düello' }, { v: 'uzun', t: 'Uzun', d: '21 soru, beş raunt, tam gösteri' }] },
    { key: 'kat', label: 'Konular', def: 'duello', items: [
      { v: 'duello', t: 'Kategori düellosu', d: 'Konuyu kapışın, raundu alan o konunun tahtına otursun', ic: 'swords' }, { v: 'karisik', t: 'Karışık', d: 'Konular sırayla ve sürprizli gelir', ic: 'shuffle' }] },
    { key: 'seviye', label: 'Sorular', def: 'karma', items: [
      { v: 'kolay', t: 'Kolay', d: 'Isınmalık, bol doğru cevap', ic: 'lightbulb' }, { v: 'karma', t: 'Karma', d: 'Kolay başlar, raunt sonunda zorlaşır', ic: 'sparkles' }, { v: 'zor', t: 'Zor', d: 'Bilgi yarışması kurtlarına', ic: 'flame' }] },
    { key: 'joker', label: 'Jokerler', def: 'acik', items: [
      { v: 'acik', t: 'Jokerli', d: 'Dondur, karıştır, sis, çal, yarı yarıya', ic: 'sparkles' }, { v: 'kapali', t: 'Jokersiz', d: 'Yalnız bilgi ve hız konuşur', ic: 'lock' }] },
  ],
  /** Hangi konunun tahtında kim var: g/quiz/taht = {konu: 'A'|'B'} */
  extra(el, api) {
    if (!document.querySelector('link[data-quiz]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { quiz: 1 } }));
    const { store, session } = api, ben = session?.side === 'B' ? 'B' : 'A', kutu = h('section.qz-tahtlar'); el.append(kutu);
    const ciz = () => {
      const t = store.get('g/quiz/taht') || {}, say = r => KATLAR.filter(k => t[k] === r).length, a = say(ben), b = say(ben === 'A' ? 'B' : 'A'), ad = session?.partner?.name || 'Partnerin';
      kutu.replaceChildren(h('div.qz-tb0', h('h4', 'Konu tahtları'), h('small', a + b ? `Sen ${a}, ${ad} ${b}` : `${KATLAR.length} taht da boş`)), h('div.qz-tg0', KATLAR.map(k => h('span', { class: t[k] || 'bos', 'aria-label': `${KAT[k].ad}: ${t[k] ? (t[k] === ben ? 'sende' : ad) : 'boş'}` }, t[k] && ikon('tac', t[k] === 'A' ? '#6fdcf5' : '#ff8fc4', 'tc'), ikon(KAT[k].ic, KAT[k].r)))), h('p', a + b === 0 ? 'Bir konuda raundu alan, tahtına oturur.' : a === KATLAR.length ? 'Bütün tahtlar sende. Koru bakalım!' : b > a ? `${ad} önde. Taçlı konuyu seç, tahtını devir.` : 'Boş ve rakip tahtlar seni bekliyor.'));
    };
    ciz(); return store.on ? store.on('g/quiz/taht', ciz) : undefined;
  },
};
