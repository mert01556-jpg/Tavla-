// Özel günler: birlikte geçen günlerden türeyenler (ay/yıl dönümü, yuvarlak günler) + çiftin ekledikleri.
import { h, uid, dayKey, daysBetween, ek } from '../core/util.js';
import { sheet, btn, icon, confirmBox, toast } from '../core/ui.js';
import { store } from '../core/store.js';
import { session } from '../core/session.js';
import { audio } from '../core/audio.js';
import { mk, parts, dateTR, wheel, toggle } from './lf-kit.js';

const next = (day, today) => { const [, m, d] = parts(day), y = +today.slice(0, 4); let v = mk(y, m, d); if (v < today) v = mk(y + 1, m, d); return v; };
export const plusDays = (day, n) => { const [y, m, d] = parts(day); return dayKey(new Date(y, m, d + n, 12)); };
/** [{id,title,day,left,sub,ic,custom}] en yakın önce */
export function upcoming(today = dayKey()) {
  const out = [], since = store.get('since');
  if (since && since <= today) {
    const [y, m, d] = parts(since), [ty, tm] = parts(today); let n = (ty - y) * 12 + tm - m; if (mk(y, m + n, d) < today) n++; if (n < 1) n = 1;
    const at = k => mk(y + Math.floor((m + k) / 12), (m + k) % 12, d); 
    if (n % 12) out.push({ id: 'ay', title: `${n}. ay dönümümüz`, day: at(n), ic: 'moon' }); const yr = Math.ceil(n / 12); out.push({ id: 'yil', title: `${yr}. yıl dönümümüz`, day: at(yr * 12), ic: 'heart' });
    const gun = daysBetween(since, today) + 1, r = Math.ceil(gun / 100) * 100; out.push({ id: 'gun', title: `${r}. günümüz`, day: plusDays(since, r - 1), ic: 'sparkles' });
  }
  out.push({ id: 'sev', title: 'Sevgililer Günü', day: next('2024-02-14', today), ic: 'flower-2' });
  for (const e of store.list('date/')) { const v = e.v, day = v.yearly ? next(v.day, today) : v.day; if (day < today) continue; const age = v.yearly ? +day.slice(0, 4) - +v.day.slice(0, 4) : 0; out.push({ id: e.id, title: v.title, day, ic: v.ic || 'calendar-heart', custom: v, age: v.ic === 'gift' && age > 0 && age < 110 ? age : 0 }); }
  return out.map(o => ({ ...o, left: daysBetween(today, o.day) })).sort((a, b) => a.left - b.left);
}
export const leftText = n => n === 0 ? 'Bugün' : n === 1 ? 'Yarın' : n + ' gün';

export function editDate(id) {
  const cur = id ? store.get('date/' + id) : null, p = session.partner?.name, me = session.me.name; let yearly = cur ? !!cur.yearly : true, ic = cur?.ic || 'gift';
  const KINDS = [['gift', 'Doğum günü'], ['heart', 'Bizim günümüz'], ['map', 'Gezi'], ['calendar-heart', 'Diğer']];
  sheet((el, close) => {
    const title = h('input.input', { value: cur?.title || '', placeholder: 'Bu günün adı', maxLength: 36, 'aria-label': 'Bu günün adı' }), w = wheel(cur?.day || dayKey(), { min: 1940 });
    const tg = toggle(yearly, v => yearly = v, 'Her yıl tekrarlansın'), kinds = h('div.lf-chips'), sugg = h('div.lf-chips');
    const drawK = () => kinds.replaceChildren(...KINDS.map(([k, t]) => h('button.chip', { class: k === ic ? 'on' : '', onclick: () => { ic = k; audio.sfx('tick'); drawK(); } }, icon(k, 17), t))); drawK();
    if (!cur) sugg.append(...[p && `${ek(p, 'in')} doğum günü`, `${ek(me, 'in')} doğum günü`, 'İlk buluşmamız', 'Nişanımız'].filter(Boolean).map(t => h('button.chip', { onclick: () => { title.value = t.slice(0, 36); ic = t.includes('doğum') ? 'gift' : 'heart'; drawK(); audio.sfx('tick'); } }, t)));
    return [h('h3', cur ? 'Özel günü düzenle' : 'Özel bir gün ekle'), h('div.scroll.col', { style: { gap: '14px', paddingBottom: '4px' } }, title, !cur && sugg, kinds, w.el, h('label.row', h('span.grow', 'Her yıl tekrarlansın'), tg)),
      h('div.row', { style: { marginTop: '16px' } }, cur && btn('', async () => { if (await confirmBox('Bu gün silinsin mi?', `“${cur.title}” iki telefondan da kalkar.`, { yes: 'Sil', danger: true })) { store.del('date/' + id); close(); } }, { cls: 'ghost', ic: 'trash-2', aria: 'Sil' }), btn('Kaydet', () => { const t = title.value.trim(); if (!t) { title.focus(); return toast('Bu güne bir ad verin', { ic: 'pencil' }); } store.set('date/' + (id || uid(8)), { title: t, day: w.value, yearly, ic }); audio.sfx('ok'); close(); }, { cls: 'primary grow' }))];
  });
}
export function showDate(o) {
  const since = store.get('since'), txt = o.id === 'ay' || o.id === 'yil' ? `${dateTR(since)} tarihinde başlayan hikâyeniz` : o.id === 'gun' ? 'Her yüz günde bir, durup geriye bakmak için.' : o.custom ? (o.custom.yearly ? `${dateTR(o.custom.day)} • her yıl` : 'Bir kerelik özel gün') : 'Küçük bir not bile yeter.';
  sheet((el, close) => [h('div.dt-big', h('b', o.left === 0 ? 'Bugün' : String(o.left)), o.left > 0 && h('span', 'gün kaldı')), h('h3.center', o.title + (o.age ? ` (${o.age}. yaş)` : '')), h('p.dim.center', dateTR(o.day, { wd: true })), h('p.center.mute', txt), h('div.row', { style: { marginTop: '18px' } }, btn('Kapat', () => close(), { cls: 'ghost grow' }), o.custom && btn('Düzenle', () => { close(); setTimeout(() => editDate(o.id), 160); }, { cls: 'cyan grow', ic: 'pencil' }))], { mid: true });
}
