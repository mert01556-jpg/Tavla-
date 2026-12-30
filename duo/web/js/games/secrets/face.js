// Kartın ön yüzü: soru, cevap (el yazısı / ses / damga), mühürler. Duruma göre baştan kurulur; animasyonlar 'fresh' bilgisiyle bir kez oynar.
import { h, sigdir } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import { TYPES } from './cards.js';
import { other } from './logic.js';
import { seal, voiceBtn } from './kit.js';
import { dateTR } from './diary.js';
import { carkCiz } from './ceza.js';
import { fill } from './cards.js';

export const RPS_ART = { t: '<path d="M5 15.5C4 11 7 6.500 11.500 5.500c4-.9 7.500 1.500 8.300 5.500.8 4.200-1.300 7.500-6.300 8-4.300.4-7.800-.3-8.500-3.500z"/><path d="M9 10.500l2.500-1.500M14.500 9l2 2.500" />', k: '<path d="M7 3h8l4 4v14H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M15 3v4h4M9.500 11.500h6M9.500 15h6"/>', m: '<circle cx="6" cy="6" r="3"/><path d="M8.120 8.120 20 20M20 4 8.120 15.880"/><circle cx="6" cy="18" r="3"/>' };
export const RPS_NAME = { t: 'Taş', k: 'Kâğıt', m: 'Makas' };
export const rpsIcon = (k, s = 40) => h('i.sd-rps', { style: { width: s + 'px', height: s + 'px' }, html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${RPS_ART[k]}</svg>` });

const hand = (text, role) => h('p.sd-hand', { class: 'r' + role }, text);
function answerView(a, role, L, dare) {
  if (a.m === 't') return hand(a.x, role); if (a.m === 'v') return h('div.sd-avo', voiceBtn(a, role), h('span', 'Sesli cevap'));
  return h('div.sd-rub', { class: 'r' + role }, dare ? 'Yapıldı' : 'Anlatıldı');
}
const env = (role, st, name) => h('div.sd-env', { class: `r${role} ${st}` }, h('i.fl'), st !== 'none' && h('span.sl', seal(role === 'A' ? 'A' : 'B', 40)), h('b', name));

/** el: .sd-front, i: kart sırası, o: {fresh:Set, on:{choose, tap}} */
export function drawFace(el, L, i, o = {}) {
  const c = L.card(i); if (!c) return el.replaceChildren(); const T = TYPES[c.type], P = L.performer(i), Q = other(P), a = L.rec(i, P), b = L.rec(i, Q), st = L.stage(i), fresh = o.fresh || new Set(), q = h('p.sd-q', c.opts ? '' : L.text(i, c)), body = h('div.sd-body'), ft = h('div.sd-ft');
  const top = el.querySelector('.scr')?.scrollTop || 0; el.style.setProperty('--tc', T.color); el.className = 'sd-front t-' + c.type; const kids = [h('i.sd-fr'), h('div.sd-hd', seal(c.type), h('div', h('b', T.name), h('span', L.plan.slots[i] !== 'q' ? 'İkiniz için' : `${L.name(P)} için`)), h('i.sd-dep', [1, 2, 3].map(n => h('i', { class: n <= c.depth ? 'on' : '' }))))];
  if (c.type === 'y') {
    const both = a.ch != null && b.ch != null, mine = L.rec(i, L.me).ch, side = k => h('button.sd-half', { class: ['k' + k, mine === k ? 'my' : '', both ? (a.ch === k || b.ch === k ? 'hit' : 'off') : mine != null && mine !== k ? 'off' : ''].join(' '), disabled: mine != null, onclick: e => o.on?.choose?.(k, e) }, h('span', L.opts(i, c)[k]), h('i.sd-who', ['A', 'B'].filter(r => (both || r === L.me) && L.rec(i, r).ch === k).map(r => { const s = seal(r, 42); s.classList.add('r' + r); if (fresh.has('ch' + r) || fresh.has('both')) s.classList.add('in'); return s; })));
    kids.push(h('div.sd-yy', side(0), h('em', 'ya da'), side(1))); el.replaceChildren(...kids); for (const s of el.querySelectorAll('.sd-half span')) { const mx = s.parentElement.clientHeight - 22; sigdir(24, 15, 1, k => { s.style.fontSize = k + 'px'; }, () => s.offsetHeight <= mx && s.scrollWidth <= s.clientWidth + 1); } return;
  }
  body.append(h('div.sd-qb', q)); let big = 29;
  if ('dtaci'.includes(c.type) && a.ans) {
    big = 19; const w = h('div.sd-an', { class: fresh.has('ans') ? 'in' : '' }, answerView(a.ans, P, L, c.type === 'c')); if (b.q) w.append(h('div.sd-fq', { class: fresh.has('q') ? 'in' : '' }, h('b', L.name(Q)), ' ', b.q)); if (a.fa) w.append(h('div', { class: fresh.has('fa') ? 'in' : '' }, answerView(a.fa, P, L))); body.append(w);
  } else if (a.pass && L.plan.cz) { big = 15; const w = L.ceza(i), dn = L.cezaDurdu(i); body.append(carkCiz(w, fill(w.c.x, L.name(Q)), dn)); if (b.cok) body.append(h('div.sd-rub.ode', { class: fresh.has('cok') ? 'slam' : '' }, b.cok === 1 ? 'Ödendi' : 'Affedildi')); q.parentElement.hidden = true;
  } else if (a.pass) { big = 22; body.append(h('div.sd-rub.pas', { class: fresh.has('pass') ? 'slam' : '' }, 'Pas')); }
  if (c.type === 's') {
    big = 21; if (st === 'seal' || st === 'break') body.append(h('div.sd-envs', ['A', 'B'].map(r => { const x = L.rec(i, r); const e = env(r, x.sl == null ? 'none' : x.brk ? 'brk' : 'ok', L.name(r)); if (fresh.has('sl' + r)) e.classList.add('in'); return e; })));
    else body.append(h('div.sd-two', ['A', 'B'].map(r => h('div', { class: `r${r}` + (fresh.has('open') ? ' in' : '') }, h('b', L.name(r)), hand(L.rec(i, r).sl, r), L.rec(i, other(r)).rate && h('i.sd-mini', { class: fresh.has('rate' + other(r)) ? 'in' : '' }, seal('h' + L.rec(i, other(r)).rate, 38))))));
  }
  if (c.type === 'z') { big = 22; body.append(h('div.sd-envs', ['A', 'B'].map(r => { const x = L.rec(i, r); return env(r, x.zt ? 'ok' : 'none', x.zx ? 'Boş bıraktı' : L.name(r)); }))); if (a.zd) body.append(h('p.sd-date', icon('lock', 17), `${dateTR(a.zd)} günü açılacak`)); }
  if (c.type === 'm') { big = c.duel === 'tap' && L.winner(i) == null && L.duelStart(i) != null ? 17 : 23; const s = duelView(L, i, c, fresh); if (s) body.append(s); }
  if (c.tag) ft.append(h('span', icon(c.tag === 'yanyana' ? 'users' : 'smartphone', 15), c.tag === 'yanyana' ? 'Yan yana' : 'Uzaktan da olur'));
  kids.push(body, ft); if (L.plan.slots[i] === 'q' && b.rate) kids.push(h('i.sd-stamp', { class: fresh.has('rate') ? 'in' : '' }, seal('h' + b.rate)));
  if (L.rec(i, 'A').fav || L.rec(i, 'B').fav) kids[1].lastChild.style.visibility = 'hidden' /* şerit derinlik işaretinin üstüne geliyor */, kids.push(h('i.sd-rib', { class: fresh.has('fav') ? 'in' : '' })); el.replaceChildren(...kids);
  const only = !body.children[1]; body.classList.toggle('only', only); fitBody(body, q, big);
  el.classList.toggle('dense', body.scrollHeight > body.clientHeight - 24 || (body.lastChild.offsetTop + body.lastChild.offsetHeight > body.offsetTop + body.clientHeight - 34)); // mühür yazının üstüne binmesin
  const an = body.querySelector('.sd-an, .sd-two'); if (an && body.scrollHeight > body.clientHeight + 1) { an.classList.add('scr'); if (fresh.has('q') || fresh.has('fa')) requestAnimationFrame(() => an.scrollTo({ top: 1e4, behavior: 'smooth' })); else an.scrollTop = top; } // çok uzun cevap: okunaklı kalsın, kartın içinde kaysın
}
/** Soru ve cevap karta sığana kadar birlikte küçülür; el yazısı okunaklı boyun altına inmez (kalanı kaydırılır) */
function fitBody(body, q, big) {
  const hs = [...body.querySelectorAll('.sd-hand')], over = () => body.scrollHeight > body.clientHeight + 1 || q.scrollWidth > q.clientWidth + 1, B = e => e.classList.contains('rB') ? .8 : 1; let s = big, k = 27; q.style.overflowWrap = 'normal'; // uzun sözcük ortadan bölünmesin, yazı küçülsün
  const set = () => { q.style.fontSize = s + 'px'; for (const e of hs) e.style.fontSize = k * B(e) + 'px'; }; set();
  const yz = ['500 29px SdT', q.textContent]; if (!q.dataset.f && document.fonts && !document.fonts.check(...yz)) { q.dataset.f = 1; document.fonts.load(...yz).then(() => q.isConnected && fitBody(body, q, big)); } // el yazısı geç gelirse ölçü yeniden alınır
  if (over()) { const bs = []; for (let n = 0; n < 40; n++) { if (k > 21 && hs.length && (k > s || s <= 16)) k--; else if (s > 15) s--; else if (k > 20 && hs.length) k--; else break; bs.push([s, k]); } let a = 0, b = bs.length - 1; while (a < b) { const m = a + b >> 1; [s, k] = bs[m]; set(); if (over()) a = m + 1; else b = m; } if (bs.length) { [s, k] = bs[a]; set(); } } // basamaklar ikiye bölünerek aranır: 20 yerine 5 düzen hesabı
  q.style.overflowWrap = q.scrollWidth > q.clientWidth + 1 ? '' : 'normal'; // bir pikselden az taşma da sözcüğü böldürmesin
}
function duelView(L, i, c, fresh) {
  const w = L.winner(i), a = L.rec(i, 'A').du, b = L.rec(i, 'B').du; let mid;
  const val = r => { const v = L.rec(i, r).du; if (c.duel === 'tap') return v == null ? '' : v; if (c.duel === 'hold') return v == null ? '' : (L.holdTarget(i) + v).toFixed(2).replace('.', ',') + ' sn'; return ''; };
  if (c.duel === 'rps') { const s = L.rpsScore(i), n = s.n; mid = n ? h('div.sd-rr', h('div.rA', rpsIcon(s.a[n - 1], 58), h('b', s.A)), h('em', ':'), h('div.rB', h('b', s.B), rpsIcon(s.b[n - 1], 58))) : null; if (mid && fresh.has('round')) mid.classList.add('in'); }
  if (w == null) return c.duel === 'tap' ? h('div.sd-pad') : mid; void a; void b;
  return h('div.sd-win', { class: fresh.has('win') ? 'in' : '' }, mid, 'th'.includes(c.duel[0]) && h('div.sd-vs', ['A', 'B'].map(r => h('div', { class: `r${r}` + (w === r ? ' w' : '') }, h('b', val(r)), h('span', L.name(r))))), h('p', w === 'D' ? 'Berabere! İkiniz de kazandınız.' : [h('b', { class: 'r' + w }, L.name(w)), ' kazandı!']), w !== 'D' && h('small', '+1 pas hakkı hediye'));
}
