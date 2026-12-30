// Türkçe Q klavye: sessiz harf seçme, sesli harf alma, söz yazma. Harfler her zaman aynı yerde durur.
import { h } from '../../core/util.js';
const SIL = '<svg viewBox="0 0 28 22" width="25" height="20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2H24a2.5 2.5 0 0 1 2.5 2.5v13A2.5 2.5 0 0 1 24 20H9.500L1.800 11z"/><path d="M13.500 7.500l7 7m0-7l-7 7"/></svg>';
import { icon } from '../../core/ui.js';
import { SESLI } from './motor.js';
const SIRA = ['ERTYUIOPĞÜ', 'ASDFGHJKLŞİ', 'ZCVBNMÖÇ'];

export function createKlavye(ctx, root, { sec, sil, gez, geri, pes }) {
  const T = {}, bas_ = h('div.ck-kb'), sure = h('i.ck-sr2'), tus = c => T[c] = h('button.ck-t', { class: SESLI.includes(c) ? 'ses' : '', 'aria-label': c, dataset: { h: c } }, h('span', c)), silT = h('button.ck-t.sil', { 'aria-label': 'Sil', html: SIL }), geriT = h('button.ck-ger', { 'aria-label': 'Geri', onclick: () => geri?.() }, icon('arrow-left', 20)), pesT = h('button.ck-pes', { onclick: () => pes?.() }, 'Bilemedim');
  const el = h('div.ck-klavye', h('div.ck-ks', sure), h('div.ck-ub', geriT, bas_, pesT), SIRA.map((s, i) => h('div.ck-tr', [...s].map(tus), i === 2 && silT))); root.append(el); let mod = null, kapali = () => false;
  let son = null; const bul = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.ck-t'); return b && el.contains(b) ? b : null; }, isaret = b => { if (b === son) return; son?.classList.remove('bas'); son = b; b?.classList.add('bas'); if (b && !b.classList.contains('yok')) gez?.(b.dataset.h || null); };
  // parmak kayarsa en son üstünde durduğu harf seçilir
  let pid = null; ctx.listen(el, 'pointerdown', e => { if ((pid != null && mod !== 'yaz') || !e.target.closest('.ck-t')) return; /* yazarken iki parmak üst üste binebilir: ikinci harf yutulmasın */ e.preventDefault(); pid = e.pointerId; isaret(bul(e)); if (mod === 'yaz') { vur(son); } }); ctx.listen(el, 'pointermove', e => { if (e.pointerId === pid && mod !== 'yaz') isaret(bul(e)); });
  const vur = b => { if (!b) return; if (b === silT) return sil?.(); if (b.classList.contains('yok')) return; b.classList.remove('vur'); void b.offsetWidth; b.classList.add('vur'); sec(b.dataset.h, b); };
  ctx.listen(el, 'pointerup', e => { if (e.pointerId !== pid) return; pid = null; const b = son; if (mod !== 'yaz') vur(b); isaret(null); }); ctx.listen(el, 'pointercancel', e => { if (e.pointerId === pid) { pid = null; isaret(null); } });
  ctx.listen(el, 'click', e => { if (e.detail === 0) vur(e.target.closest('.ck-t')); });
  return {
    el, get mod() { return mod; }, tus: T,
    /** m: 'harf' | 'sesli' | 'yaz' | null; cagrilan: söylenmiş harfler {h: 'var'|'yok'} */
    ac(m, { baslik, cagrilan = {}, kilit } = {}) { mod = m; el.classList.toggle('on', !!m); el.dataset.m = m || ''; if (!m) return; bas_.replaceChildren(...[baslik].flat().filter(Boolean)); geriT.hidden = m !== 'sesli'; pesT.hidden = m !== 'yaz' || !!kilit; for (const c in T) { const x = cagrilan[c], u = m === 'harf' ? SESLI.includes(c) : m === 'sesli' ? !SESLI.includes(c) : false; T[c].className = `ck-t${SESLI.includes(c) ? ' ses' : ''}${x ? ' yok ' + x : u ? ' yok kap' : ''}${kilit ? ' yok' : ''}`; } silT.classList.toggle('yok', m !== 'yaz'); },
    sure(k) { sure.style.transform = `scaleX(${k})`; el.classList.toggle('acil', k < .28 && k > 0); },
  };
}
