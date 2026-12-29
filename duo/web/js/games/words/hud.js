// Kelime Kapışması arayüzü (DOM): oyuncu levhaları, torba, süre, bilgi bandı, düğmeler, sürpriz kartı, joker seçimi, geçmiş. Kural bilmez.
import { h, fmt, mmss } from '../../core/util.js';
import { icon, avatar, sheet } from '../../core/ui.js';
import { surprizIkon } from './masa.js';
import { puan, HARF, SURPRIZ } from './motor.js';
import { sozluk, lower, baslik } from '../../shared/sozluk.js';

const R = 21, CEV = 2 * Math.PI * R;
export const tasIkon = (k, cls = '') => h('i.kk-tas', { class: cls }, k === '?' ? '♥' : k, h('u', k === '?' ? '' : puan(k)));
export function createHud(ctx, { hizli, gunun, on = {} } = {}) {
  const ben = ctx.role, o = ctx.partnerRole, kok = h('div.kk-hud', { class: hizli ? 'hizli' : '' }); ctx.root.append(kok);
  const levha = r => {
    const p = ctx.players[r], ad_ = p.name.length > 9 ? p.name.trim().split(/\s+/)[0] : p.name, av = h('span.kk-av', { html: `<svg viewBox="0 0 48 48"><circle class="z" cx="24" cy="24" r="${R}"/><circle class="s" cx="24" cy="24" r="${R}" stroke-dasharray="${CEV}"/></svg>` }, avatar(p, 38)), sk = h('strong', '0'), seri = h('em.kk-se'), dr = h('span.kk-dr');
    const el = h(r === o ? 'button.kk-pl' : 'div.kk-pl', { class: `${r} ${r === ben ? 'ben' : 'o'}`, ...(r === o ? { 'aria-label': 'Dürt', onclick: () => on.durt?.() } : {}) }, av, h('span.kk-pb', h('b', { style: { fontSize: ad_.length > 7 ? '13px' : '' } }, ad_), h('span', sk, seri, dr))); kok.append(el); return { el, av, sk, seri, dr, halka: av.querySelector('.s'), son: 0 };
  };
  const L = { [ben]: levha(ben), [o]: levha(o) }, mini = h('div.kk-mn', { class: o, 'aria-hidden': 'true' }, Array.from({ length: hizli ? 0 : 7 }, () => h('i'))), torbaN = h('b', ''), torba = h('button.kk-to', { 'aria-label': 'Kelimeler ve kalan harfler', onclick: () => on.gecmis?.() }, surprizIkon('torba', 34), torbaN), sure = h('div.kk-su', icon('timer', 17), h('b', '')), gun = gunun ? h('div.kk-gn', { 'aria-label': 'Günün kelimesi ' + gunun }, icon('star', 15), h('b', gunun), h('small', '+30')) : null;
  const orta = h('div.kk-s2', !hizli && torba, sure, gun), serit = h('button.kk-sn', { onclick: () => on.gecmis?.() }), bant = h('div.kk-bt', { role: 'status' }); kok.append(mini, orta, bant); if (!hizli) kok.append(serit);
  // düğmeler
  const dg = (cls, ic, t, f) => { const b = h('button.kk-d', { class: cls, onclick: f }, icon(ic, 21), h('span', t)); return b; }, D = {}; const cubuk = h('div.kk-cb');
  if (!hizli) { D.karistir = dg('kar', 'shuffle', 'Karıştır', () => on.karistir?.()); D.degis = dg('deg', 'refresh-cw', 'Değiştir', () => on.degis?.()); D.fisilti = dg('fis', 'lightbulb', 'Fısıltı', () => on.fisilti?.()); D.pas = dg('pas', 'skip-forward', 'Pas', () => on.pas?.()); D.gonder = h('button.kk-go', { onclick: () => on.gonder?.() }, h('span', 'Gönder'), h('b')); cubuk.append(D.karistir, D.degis, D.fisilti, D.pas, D.gonder); D.fisilti.append(h('u')); kok.append(cubuk); }
  let bantT, kart, bantK = '';
  const H = {
    kok, L, D, cubuk, get avatar() { return L[o].av; },
    yerlestir(l) { const s = kok.style; kok.classList.toggle('kucuk', !!l.kucuk); s.setProperty('--by', l.by + 'px'); s.setProperty('--db', l.btn + 'px'); if (l.bant) { s.setProperty('--bt', l.bant[0] + 'px'); s.setProperty('--bb', l.bant[1] - l.bant[0] + 'px'); } },
    yer(el) { const a = el.getBoundingClientRect(), b = ctx.root.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; },
    oYer() { return H.yer(hizli ? L[o].av : mini); }, torbaYer() { return H.yer(torba); }, puanYer(r) { return H.yer(L[r].sk); },
    puan(r, v, ani) { const l = L[r]; if (v === l.son && !ani) return; const a = l.son; l.son = v; if (ani) { l.sk.textContent = fmt(v); return; } l.el.classList.remove('zip', 'dus'); void l.el.offsetWidth; l.el.classList.add(v > a ? 'zip' : 'dus'); const t0 = performance.now(), n = Math.min(700, 160 + Math.abs(v - a) * 16), ad = () => { if (l.son !== v || !kok.isConnected) return; const q = Math.min(1, (performance.now() - t0) / n); l.sk.textContent = fmt(a + (v - a) * q); if (q < 1) requestAnimationFrame(ad); }; ad(); setTimeout(() => { if (l.son === v) l.sk.textContent = fmt(v); }, n + 60); },
    onde(r) { for (const q of ['A', 'B']) L[q].el.classList.toggle('onde', q === r); },
    seri(r, n) { L[r].seri.replaceChildren(...(n >= 2 ? [icon('flame', 15), '×' + n] : [])); L[r].seri.classList.toggle('on', n >= 2); },
    durum(r, l) { const k = l.join(); if (L[r].dk === k) return; L[r].dk = k; L[r].dr.replaceChildren(...l.map(x => surprizIkon(x, 22))); },
    sira(r) { for (const x of ['A', 'B']) L[x].el.classList.toggle('sira', x === r); kok.classList.toggle('bende', r === ben); },
    sure(q, sn, r) { for (const x of ['A', 'B']) { const v = x === r || r === '*' ? q : 1; L[x].halka.style.strokeDashoffset = CEV * (1 - v); L[x].el.classList.toggle('acele', (x === r || r === '*') && sn != null && sn <= 10); } sure.hidden = sn == null; if (sn != null) { const t = mmss(sn); if (sure.lastChild.textContent !== t) sure.lastChild.textContent = t; sure.classList.toggle('acele', sn <= 10); } },
    torba(n) { torbaN.textContent = n; torba.classList.toggle('az', n < 8); }, torbaZip() { torba.classList.remove('zip'); void torba.offsetWidth; torba.classList.add('zip'); },
    gununBitti(kim) { gun?.classList.add('bul', kim); },
    mini(n, kalkan = 0, tut) { [...mini.children].forEach((e, i) => { e.className = i >= n ? 'yok' : i >= n - kalkan ? 'git' : tut && i === (n - kalkan - 1) ? 'kalk' : ''; }); },
    serit(e) { serit.replaceChildren(...(e ? [].concat(e) : [])); serit.classList.toggle('on', !!e); },
    /** Bilgi bandı: ton '' | ben | o | iyi | kotu | altin ; ms verilirse geçici (öncelikli) */
    bant(t, { ton = '', ms, k } = {}) { if (!ms && bantT) { bantK = { t, ton, k }; return; } const an = k ?? (typeof t === 'string' ? t + ton : null); if (an && an === bant.dataset.k && !ms) return; bant.dataset.k = an || ''; bant.className = 'kk-bt ' + ton + (t ? ' on' : ''); kok.classList.toggle('bantli', !!t); if (t) bant.replaceChildren(h('div', ...[].concat(t))); if (ms) { clearTimeout(bantT); bantT = setTimeout(() => { bantT = null; const b = bantK; bantK = ''; if (b) H.bant(b.t, b); else H.bant(null); }, ms); } },
    dugme({ acik, koyulu, puan: p, ok, degis, fisilti, degisN, plan }) {
      D.karistir.replaceChildren(icon(koyulu ? 'undo-2' : 'shuffle', 21), h('span', koyulu ? 'Geri al' : 'Karıştır')); D.degis.disabled = !acik || !degis; D.pas.disabled = !acik; D.fisilti.disabled = !acik || !fisilti; D.fisilti.lastChild.textContent = fisilti;
      const m = degisN != null; kok.classList.toggle('degis', m); D.degis.classList.toggle('on', m); D.gonder.classList.toggle('hazir', m ? degisN > 0 : !!ok && acik); D.gonder.classList.toggle('plan', !!plan); D.gonder.disabled = m ? !degisN : !acik || !koyulu; D.gonder.children[0].textContent = m ? 'Değiştir' : plan ? 'Plan' : 'Gönder'; D.gonder.children[1].textContent = m ? (degisN || '') : ok ? '+' + p : '';
    },
    /** Yıldızdan çıkan sürpriz */
    surpriz(k, kim, metin) { kart?.remove(); const e = kart = h('div.kk-kr', { class: kim }, h('i.kk-is'), surprizIkon(k, 128), h('b', SURPRIZ[k].ad), h('p', metin)); kok.append(e); return () => { e.classList.add('bye'); setTimeout(() => e.remove(), 300); if (kart === e) kart = null; }; },
    /** Joker: harf seç → Promise<harf|null> */
    joker() { return new Promise(r => { let v = null; sheet((el, close) => [h('h3', 'Joker hangi harf olsun?'), h('p.dim', 'Kalpli taş her harfin yerine geçer, puanı sıfırdır.'), h('div.kk-jk', [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'].map(k => h('button', { 'aria-label': k, onclick: () => { v = k; close(); } }, k)))], { cls: 'kk-sh', onClose: () => r(v) }); }); },
    /** Kelimeler ve görülmeyen harfler */
    gecmis({ kayit, gorunmeyen, N }) {
      const ad = q => ctx.players[q].name, l = [...kayit].reverse();
      sheet((el, close) => [h('h3', 'Bu maçın sözleri'), h('div.scroll.kk-gc', l.length ? l.map(x => {
        if (x.t !== 'k') return h('div.kk-gs', { class: x.p }, h('small', ad(x.p)), h('p', x.t === 'p' ? 'Pas geçti' : `${x.n} harf değiştirdi`));
        return h('div.kk-gs', { class: x.p }, h('small', ad(x.p), x.y.length ? h('span', x.y.map(y => surprizIkon(y, 20))) : null), h('div', x.k.map(k => { const i = sozluk.info(k), kk = i.kok && i.kok !== lower(k) ? `${baslik(i.kok)} sözünden` : sozluk.common(lower(k)) < .2 ? 'Nadir söz' : null; return h('span.kk-gk', h('b', k), kk && h('small', kk)); })), h('strong', '+' + x.puan)); }) : h('p.dim', 'Henüz söz söylenmedi. İlk kelime tarihe geçer.'),
        h('h4', 'Görmediğin harfler'), h('p.dim', `Torbada ya da ${ctx.ek('in')} ıstakasında`), h('div.kk-gh', Object.keys(HARF).filter(k => gorunmeyen[k]).map(k => h('span', tasIkon(k), h('em', gorunmeyen[k]))))), h('button.btn.cyan.block', { onclick: () => close() }, 'Oyuna dön')], { cls: 'kk-sh' }); void N;
    },
    /** Maç sonu: elde kalanlar düşer */
    son({ el, dus, neden, bitiren, sonra, kacan }) { const sat = q => h('div.kk-ss', { class: q }, avatar(ctx.players[q], 42), h('div', h('b', ctx.players[q].name), h('div.kk-st', el[q].length ? el[q].map(k => tasIkon(k)) : h('small', 'Istakası boş'))), h('em', { class: dus[q] > 0 ? 'art' : '' }, dus[q] ? (dus[q] > 0 ? '+' : '−') + Math.abs(dus[q]) : ''), h('strong', fmt(sonra[q]))); kok.append(h('div.kk-so', h('div', h('h3', neden === 'el' ? `${ctx.players[bitiren].name} harflerini bitirdi` : 'Söz bitti'), h('p.dim', neden === 'el' ? 'Kalan harflerin puanı ona geçiyor' : 'Elde kalan harfler puandan düşüyor'), sat(ben), sat(o), kacan ? h('p.kk-ka', icon('eye', 18), h('span', 'Gözünden kaçan: ', h('b', kacan.k), ` ${kacan.p} puan`)) : null))); },
    destroy() { clearTimeout(bantT); kok.remove(); },
  };
  return H;
}
