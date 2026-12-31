// Pis Yedili arayüzü: levhalar, ceza rozeti, çek/pas/tek/rövanş düğmeleri, renk seçimi, amaç kartı, el sonu. Yalnız DOM; kural ve 3B bilmez.
import { h, fmt } from '../../core/util.js';
import { icon, avatar } from '../../core/ui.js';
import { adSig } from '../../shared/adsig.js';
import { SEMBOL, TAK, takim, sayi, deger } from './motor.js';

export const TAKIM = ['M12 2C9 7 3 10 3 15a4.4 4.4 0 0 0 7.600 3L9.500 22h5l-1.100-4A4.400 4.400 0 0 0 21 15c0-5-6-8-9-13z', 'M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7-10 13z', 'M12 2a4.500 4.500 0 0 1 4 6.600A4.600 4.600 0 1 1 13.500 16l1.200 6H9.300l1.200-6A4.600 4.600 0 1 1 8 8.600 4.500 4.500 0 0 1 12 2z', 'M12 1.500 20 12l-8 10.500L4 12z'];
const svg = t => h('i.yd-t', { class: 't' + t, html: `<svg viewBox="0 0 24 24"><path d="${TAKIM[t]}" fill="currentColor"/></svg>` });
/** Küçük kart yüzü; alt: altına yazılacak puan */
const mini = (k, alt) => h('i.yd-mk', { class: 't' + takim(k) + (sayi(k) === 6 ? ' yedi' : '') }, h('b', SEMBOL[sayi(k)]), svg(takim(k)), alt != null && h('small', alt));
const levha = (t, dur) => h('i.yd-lv', { class: dur ? 'dur' : '' }, h('b', t));
const R = 21, CEV = 2 * Math.PI * R;

export function createHud(ctx, { K, on }) {
  const kok = h('div.yd-hud'), ben = ctx.role, o = ctx.partnerRole; ctx.root.append(kok);
  const kisi = r => { const p = ctx.players[r], hal = h('span.yd-av', { html: `<svg viewBox="0 0 48 48"><circle class="z" cx="24" cy="24" r="${R}"/><circle class="s" cx="24" cy="24" r="${R}" stroke-dasharray="${CEV}" stroke-dashoffset="0"/></svg>` }, avatar(p, 38)), n = h('strong', '0'), pu = h('small'), el = h('div.yd-pl', { class: `${r} ${r === ben ? 'ben' : 'o'}` }, hal, h('div', r !== ben && adSig(h('b'), p.name, 77), h('span', n, h('em', 'kart')), pu)); return { el, hal, n, pu, halka: hal.querySelector('.s'), son: 0 }; };
  const L = { [o]: kisi(o), [ben]: kisi(ben) }, dug = (c, f) => h('button', { class: 'yd-b ' + c, onclick: f }), ipucu = h('div.yd-ip', { role: 'status' }), rozet = h('div.yd-cz', h('i', h('b'))), kenar = h('div.yd-kn'), amac = h('div.yd-am'), parmak = h('div.yd-pr', { html: '<svg viewBox="0 0 48 60"><path d="M17 27V9a5 5 0 0 1 10 0v15l11 3c4 1 6 4 5 8l-3 14c-1 5-4 8-9 8h-7c-4 0-7-2-9-5L6 40c-2-3 1-7 5-6l6 4z" fill="#fff" stroke="#1b1745" stroke-width="2.6" stroke-linejoin="round"/></svg>' });
  const bCek = dug('cek', () => on.cek()), bTek = dug('tek', () => on.tek()), bRov = dug('rov', () => on.rovans()), bDiz = h('button.yd-dz', { 'aria-label': 'Eli diz', onclick: () => on.diz() }, 'Diz'), bYaka = dug('yaka', () => on.yaka()), bBuyuk = dug('buyuk', () => on.tek()), kuyruk = h('div.yd-bn', L[ben].el, bDiz, bTek, bRov, bCek);
  bTek.append('TEK!'); bBuyuk.append(h('b', 'TEK!'), h('small', 'Çabuk söyle!')); bYaka.append(h('b', 'Yakaladım!'), h('small', '“Tek” demedi')); bRov.append(icon('swords', 18), h('span', 'Rövanş')); for (const b of [bCek, bTek, bRov, bDiz, bYaka, bBuyuk]) b.hidden = true;
  const renk = h('div.yd-rn', { hidden: true }, h('p', 'Hangi renk?'), h('div', [0, 1, 2, 3].map(t => h('button', { 'aria-label': TAK[t], class: 't' + t, onclick: e => { e.stopPropagation(); on.renk(t); } }, svg(t), h('small'))))); renk.addEventListener('pointerdown', e => { if (e.target === renk) on.renkIptal(); });
  kok.append(kenar, L[o].el, kuyruk, rozet, ipucu, parmak, bYaka, bBuyuk, amac, renk); let sayim, ipT, sonCek = '';
  const api = {
    kok, L, avatar: L[o].hal,
    yerlestir({ bant, ip, halka }) { const s = kok.style; s.setProperty('--ip', ip + 'px'); s.setProperty('--hx', halka.x + 'px'); s.setProperty('--hy', halka.y + 'px'); api.bant(bant); },
    /** Düğme şeridi elin hemen üstünde durur; el büyüdükçe yukarı kayar */ bant(y) { kuyruk.style.transform = `translateY(${y.toFixed(1)}px)`; },
    kart(r, n, puan) { const l = L[r]; if (n !== l.son) { l.n.textContent = n; l.an?.cancel(); l.an = l.n.animate?.([{ transform: 'scale(1)' }, { transform: n > l.son ? 'scale(1.5)' : 'scale(1.2)', color: n > l.son ? '#ff9a7a' : '#9ff0c4' }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' }); l.el.classList.toggle('az', n === 1); l.son = n; } if (puan != null && l.pu.textContent !== puan) l.pu.textContent = puan; },
    sira(r) { for (const x of ['A', 'B']) L[x].el.classList.toggle('sira', x === r); }, sure(r, q) { L[r].halka.style.strokeDashoffset = (CEV * (1 - q)).toFixed(1); L[r].el.classList.toggle('acele', q < .3); },
    /** d: {cek:'yazı', vurgu, ceza, rov, tek:0|1|2, diz}; verilmeyen gizlenir */
    eylem(d = {}) { const y = d.cek || ''; if (y !== sonCek) { bCek.replaceChildren(h('span', y)); sonCek = y; } bCek.hidden = !y; bCek.classList.toggle('vur', !!d.vurgu); bCek.classList.toggle('ceza', !!d.ceza); bRov.hidden = !d.rov; bTek.hidden = !d.tek; bTek.classList.toggle('on', d.tek === 2); bTek.setAttribute('aria-pressed', d.tek === 2); bDiz.hidden = !d.diz || !!d.tek || !!d.rov; },
    tekAni(t) { bYaka.hidden = t !== 'yaka'; bBuyuk.hidden = t !== 'tek'; },
    rozet(n, p) { rozet.classList.toggle('on', n > 0); if (n > 0) { rozet.firstChild.firstChild.textContent = '+' + n; if (p) rozet.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; } }, rozetVur() { rozet.firstChild.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.45) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' }); },
    tehdit(v) { kenar.classList.toggle('on', !!v); },
    renk(v) { if (v) renk.querySelectorAll('small').forEach((s, i) => { s.textContent = v[i] ? `elde ${v[i]}` : 'elde yok'; }); renk.hidden = !v; }, get renkAcik() { return !renk.hidden; },
    ipucu(t, ms) { clearTimeout(ipT); ipucu.classList.toggle('on', !!t); if (t) { ipucu.replaceChildren(...[].concat(t)); if (ms) ipT = setTimeout(() => ipucu.classList.remove('on'), ms); } },
    parmak(p) { parmak.classList.toggle('on', !!p); if (p) { parmak.style.left = p.x + 'px'; parmak.style.top = p.y + 'px'; } },
    /** İlk maçlarda: amaç tek cümle, özel kartlar tek bakışta */
    amac() { const s = [[levha('+' + K.yedi), mini(1 * 13 + 6), K.karma ? '7 çektirir, 7 ya da As karşılar' : K.yig ? '7 çektirir, 7 ile karşılık verilir' : '7: karşındaki çeker'], K.as === 'bir' && [levha('+1'), mini(0), K.karma ? 'As: cezaya bir kart ekler' : 'As: karşındaki bir çeker'], [levha('DUR', 1), mini(2 * 13 + K.pas[0]), `${K.pas.map(p => SEMBOL[p]).join(' ve ')}: karşındaki bekler`], [h('i.yd-lv.rk', [0, 1, 2, 3].map(svg)), mini(3 * 13 + 10), K.as === 'renk' ? 'Vale ve As: rengi sen seçersin' : 'Vale: rengi sen seçersin']].filter(Boolean); amac.replaceChildren(h('h3', 'Elini ilk bitiren kazanır'), h('p', 'Yerdekiyle ', h('b', 'aynı rengi'), ' ya da ', h('b', 'aynı sayıyı'), ' at.'), h('div', s.map(([l, k, t]) => h('span', k, l, h('em', t))))); amac.classList.add('on'); }, amacKapat() { amac.classList.remove('on'); },
    /** El sonu: kaybedenin elinde kalanlar tek tek sayılır */
    sayim({ w, puan, el, once, sonra, no, kazanan, son, hizli, ses, vurgu }) {
      sayim?.kapat(); const y = w === 'A' ? 'B' : 'A', pl = ctx.players, puanli = !K.el, l = el.slice().sort((a, b) => deger(b) - deger(a)), zs = [], bek = (ms, f) => hizli ? f() : zs.push(setTimeout(() => me.isConnected && f(), ms)), ad = r => r === ctx.role ? 'Senin' : ctx.ek('in');
      const kt = h('div.yd-kl', { class: l.length > 14 ? 'cok' : '' }, l.map(k => mini(k, puanli ? deger(k) : null))), top = h('strong', '0'), hd = puanli ? K.hedef : K.el, cubuk = q => { const b = h('strong', fmt(once[q])), i = h('i', { style: { transform: `scaleX(${Math.min(1, once[q] / hd)})` } }); return { q, b, i, el: h('div.yd-cb', { class: q }, avatar(pl[q], 34), h('div', i), b) }; }, c = { A: cubuk('A'), B: cubuk('B') };
      const dg = h('button.yd-dv', { onclick: () => { dg.disabled = true; dg.classList.add('ok'); dg.replaceChildren(icon('check', 20), ctx.solo ? 'Dağıtılıyor' : `${ctx.partner.name} bekleniyor`); on.devam(); } }, 'Sıradaki el', h('i'));
      const me = h('div.yd-sy', { class: kazanan ? 'bitti' : '' }, h('div.yd-kt', h('small', puanli ? `${no + 1}. el · hedef ${K.hedef}` : K.el > 1 ? `${no + 1}. el · ${K.el} el alan kazanır` : 'Tek el'), h('h3', kazanan ? (kazanan === ctx.role ? 'Sokak senin!' : `Sokak ${ctx.ek('in')}!`) : w === ctx.role ? 'Elini bitirdin!' : `${pl[w].name} bitirdi`), vurgu && h('p.yd-vr', vurgu), h('p.yd-kc', `${ad(y)} elinde kalan`, h('span', l.length + ' kart')), kt, puanli && h('p.yd-tp', `${pl[w].name}`, h('span', '+', top)), (puanli || K.el > 1) && h('div.yd-cs', c.A.el, c.B.el), son ? h('p.yd-sn', son) : dg)); kok.append(me);
      let t = 0; const d = Math.min(150, 1500 / Math.max(1, l.length)); [...kt.children].forEach((e, i) => bek(420 + i * d, () => { e.classList.add('on'); t += deger(l[i]); top.textContent = t; if (!hizli) ses?.(i, deger(l[i])); }));
      bek(620 + l.length * d, () => { me.classList.add('tam'); top.textContent = puan; for (const q of ['A', 'B']) { c[q].b.textContent = fmt(sonra[q]); c[q].i.style.transform = `scaleX(${Math.min(1, sonra[q] / hd)})`; } ses?.(-1); });
      return sayim = { dugme: dg, otoSec: () => dg.click(), kapat() { zs.forEach(clearTimeout); me.classList.add('bye'); setTimeout(() => me.remove(), 260); sayim = null; } };
    },
    destroy() { clearTimeout(ipT); sayim?.kapat(); kok.remove(); },
  };
  return api;
}
