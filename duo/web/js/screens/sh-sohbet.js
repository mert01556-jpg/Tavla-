// Oyun içi sohbet: oyunu durdurmadan alttan açılan küçük pencere. Mesajlar lf-live.js'teki ortak sohbetle aynıdır.
import { h } from '../core/util.js';
import { icon, avatar, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store, blobs } from '../core/store.js';
import { session } from '../core/session.js';
import { chat, preview } from './lf-live.js';
import { pName } from './sh-lib.js';

/** sohbetAc(kök, {oyun: oyunun sahne öğesi, kim, kapandi}) → {el, kapat} */
export function sohbetAc(el, { oyun, kim, kapandi }) {
  const liste = h('div.gc-l.scroll', { 'aria-live': 'polite' }), yaz = h('input.gc-i', { maxLength: 300, placeholder: 'Mesaj yaz…', 'aria-label': 'Mesaj', enterKeyHint: 'send', autocomplete: 'off' }), yolla = h('button.gc-y', { 'aria-label': 'Gönder', onclick: () => gonder() }, icon('send', 21)); let calan, bitti;
  const kap = h('div.gc-ekran', h('div.gc-s', { onclick: () => kapat() }), h('div.gc-k', { role: 'dialog', 'aria-label': 'Sohbet' }, h('div.gc-h', avatar(kim, 34), h('div.grow', h('b', pName()), h('small', session.online ? 'Oyun sürüyor' : 'Bağlanınca iletilir')), h('button.gc-x', { 'aria-label': 'Sohbeti kapat', onclick: () => { audio.sfx('back'); kapat(); } }, icon('chevron-down', 24))), liste, h('div.gc-a', yaz, yolla)));
  const saat = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const satir = m => h('div.gc-m', { class: (m.me ? 'ben ' : 'o ') + (m.me === session.isHost ? 'cyan' : 'pink') }, m.k === 'voice' ? h('button.gc-v', { onclick: () => cal(m) }, icon('play', 18), `Sesli not, ${Math.max(1, Math.round(m.d || 1))} sn`) : m.k === 'beat' ? h('span.gc-b', icon('heart', 18), 'Kalp atışı') : h('span', preview(m)), h('time', saat(m.at)));
  const cal = async m => { const v = await blobs.get(m.v); if (!v) return toast('Ses henüz inmedi, birazdan dene', { ic: 'clock' }); calan?.pause(); audio.duck?.(true); calan = new Audio(v); calan.onended = () => audio.duck?.(false); calan.play().catch(() => audio.duck?.(false)); };
  const ciz = () => { const l = chat.list().slice(-12); liste.replaceChildren(...(l.length ? l.map(satir) : [h('p.gc-0', 'Henüz mesaj yok. İlk lafı sen sok.')])); liste.scrollTop = liste.scrollHeight; chat.seen(); };
  const gonder = () => { const t = yaz.value.trim(); if (!t) return yaz.focus(); chat.text(t); yaz.value = ''; audio.sfx('swoosh', { vol: .6 }); haptic.tap(); yolla.classList.remove('var'); };
  yaz.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); gonder(); } if (e.key === 'Escape') kapat(); }); yaz.addEventListener('input', () => yolla.classList.toggle('var', !!yaz.value.trim()));
  // Klavye açılınca pencere küçülür; oyun sahnesi yeniden ölçülmesin diye boyu sabitlenir
  const H = oyun?.offsetHeight; if (H) Object.assign(oyun.style, { height: H + 'px', bottom: 'auto' });
  const off = store.on('change', (k, v, remote) => { if (typeof k === 'string' && (k.startsWith('chat/') || k === '*')) { ciz(); if (remote && v) audio.sfx('pop'); } }); chat.open = true;
  const kapat = () => { if (bitti) return; bitti = true; off(); chat.open = false; calan?.pause(); audio.duck?.(false); yaz.blur(); kap.classList.add('bye'); setTimeout(() => { kap.remove(); if (oyun) Object.assign(oyun.style, { height: '', bottom: '' }); }, 240); kapandi?.(); };
  el.append(kap); ciz(); return { el: kap, kapat, odak: () => yaz.focus() };
}
