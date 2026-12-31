// Pişti arayüzü: oyuncu levhaları, sayaçlar, hafıza şeridi, ipucu, hileli pişti düğmeleri, el sonu sayımı. Yalnız DOM; kural ve 3B bilmez.
import { h, fmt } from '../../core/util.js';
import { icon, avatar } from '../../core/ui.js';
import { adSig } from '../../shared/adsig.js';
import { SEMBOL, KURAL, takim, sayi } from './motor.js';

const TAKIM = ['M12 2C9 7 3 10 3 15a4.4 4.4 0 0 0 7.600 3L9.500 22h5l-1.100-4A4.400 4.400 0 0 0 21 15c0-5-6-8-9-13z', 'M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7-10 13z', 'M12 2a4.500 4.500 0 0 1 4 6.600A4.600 4.600 0 1 1 13.500 16l1.200 6H9.300l1.200-6A4.600 4.600 0 1 1 8 8.600 4.500 4.500 0 0 1 12 2z', 'M12 1.500 20 12l-8 10.500L4 12z'];
/** Küçük kart yüzü: gerçek karttan (k) ya da kural rozetinden ([büyük, küçük]) */
const kucukKart = k => h('i.ps-mk', { class: Array.isArray(k) ? 'kr' : takim(k) % 2 ? 'kir' : '' }, ...(Array.isArray(k) ? [h('b', { class: k[0].length > 2 ? 'uz' : '' }, k[0]), h('small', k[1])] : [h('b', SEMBOL[sayi(k)]), h('span', { html: `<svg viewBox="0 0 24 24"><path d="${TAKIM[takim(k)]}" fill="currentColor"/></svg>` })]));
const eksi = v => String(v).replace('-', '−');

const R = 21, CEV = 2 * Math.PI * R;
export function createHud(ctx, { hedef, hileli, yardim, onKapali, onKarar, onKararBas, onDevam }) {
  const kok = h('div.ps-hud'), ben = ctx.role, o = ctx.partnerRole; ctx.root.append(kok);
  const levha = r => { const p = ctx.players[r], hal = h('span.ps-av', { html: `<svg viewBox="0 0 48 48"><circle class="z" cx="24" cy="24" r="${R}"/><circle class="s" cx="24" cy="24" r="${R}" stroke-dasharray="${CEV}" stroke-dashoffset="0"/></svg>` }, avatar(p, 38)), puan = h('strong', '0'), ek = h('small'), el = h('div.ps-pl', { class: `${r} ${r === ben ? 'ben' : 'o'}` }, hal, h('div', adSig(h('b'), p.name, 80), h('span', puan, ek))); kok.append(el); return { el, hal, puan, ek, halka: hal.querySelector('.s'), son: 0 }; };
  const L = { [o]: levha(o), [ben]: levha(ben) }, bilgi = h('div.ps-bi'), kural = h('button.ps-ku', { hidden: true, onclick: () => { const k = KURAL[kural.dataset.k]; api.ipucu([h('b', k.ad + ': '), k.d + '.'], 3200); } }), yer = h('div.ps-yr'), say = { [ben]: h('div.ps-ct'), [o]: h('div.ps-ct'), d: h('div.ps-ct.d') }, ipucu = h('div.ps-ip', { role: 'status' }), hafiza = h('div.ps-hf', { hidden: !yardim }), parmak = h('div.ps-pr', { html: '<svg viewBox="0 0 48 60"><path d="M17 27V9a5 5 0 0 1 10 0v15l11 3c4 1 6 4 5 8l-3 14c-1 5-4 8-9 8h-7c-4 0-7-2-9-5L6 40c-2-3 1-7 5-6l6 4z" fill="#fff" stroke="#1b1745" stroke-width="2.6" stroke-linejoin="round"/></svg>' });
  kok.append(bilgi, kural, yer, say[ben], say[o], say.d, ipucu, parmak, hafiza);
  // hafıza şeridi
  const hf = SEMBOL.map(x => { const n = Array.from({ length: 4 }, () => h('i')), el = h('div', h('b', x), h('span', n)); hafiza.append(el); return { el, n, son: 0 }; }); hafiza.setAttribute('aria-label', 'Çıkan kartlar');
  // hileli pişti
  const kapBtn = h('button.ps-kp', { hidden: !hileli, 'aria-pressed': 'false', onclick: () => onKapali() }, icon('eye-off', 20), h('span', 'Kapalı at'), h('em', [0, 1, 2].map(() => h('i'))));
  const karBas = h('b'), karAlt = h('small'), karK = h('span'), karI = h('em'), kbtn = (c, t, y, ic) => h('button', { class: c, onclick: () => onKarar(y), onpointerdown: () => onKararBas(y) }, icon(ic, 22), t), karar = h('div.ps-kr', { hidden: true, onpointerup: () => onKararBas(-1), onpointercancel: () => onKararBas(-1) }, h('p', karK, h('span', karBas, karAlt, karI)), h('div', kbtn('ina', 'İnandım', 0, 'heart-handshake'), kbtn('yal', 'Yalan!', 1, 'triangle-alert')), h('i.ps-kz')); kok.append(kapBtn, karar);
  let sayim, ipT, secT;
  const api = {
    kok, L, kapBtn, avatar: L[o].hal,
    yerlestir({ ust, elUst, yer: y, top, topO, deste: d, ip }) { const s = kok.style; s.setProperty('--el', elUst + 'px'); s.setProperty('--ip', ip + 'px'); const k = (el, p) => { el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; }; k(yer, y); k(say[ben], top); k(say[o], topO); k(say.d, d); },
    bilgi(t) { bilgi.textContent = t; },
    /** Kahvehane: bu elin kuralı levhada durur, dokununca açıklaması çıkar */ kural(k) { kural.hidden = !k; if (k && kural.dataset.k !== k) { kural.dataset.k = k; kural.replaceChildren(h('span', KURAL[k].ad)); } },
    puan(r, v, ek) { const l = L[r]; l.ek.textContent = ek ? '+' + ek : ''; if (v !== l.son) { l.puan.textContent = fmt(v); if (v > l.son) { l.el.classList.remove('zip'); void l.el.offsetWidth; l.el.classList.add('zip'); } l.son = v; } },
    sira(r, karar) { for (const x of ['A', 'B']) L[x].el.classList.toggle('sira', x === r); kok.classList.toggle('bende', r === ben); },
    /** 1 → 0 kalan süre */ sure(r, q) { L[r].halka.style.strokeDashoffset = CEV * (1 - q); L[r].el.classList.toggle('acele', q < .34); },
    sayac({ ben: a, o: b, deste: d, yer: y }) { const t = (el, n) => { if (n > 0) el.textContent = n; el.classList.toggle('on', n > 0); }; t(say[ben], a); t(say[o], b); t(say.d, d); if (y > 1) yer.textContent = y + ' kart'; yer.classList.toggle('on', y > 1); yer.classList.toggle('cok', y > 7); },
    hafiza(cikan, elde, vurgu) { for (let i = 0; i < 13; i++) { const x = hf[i], n = cikan[i], e = elde[i]; x.n.forEach((el, j) => { el.className = j < n ? 'c' : j < n + e ? 'e' : ''; }); x.el.className = (n + e >= 4 ? 'bit ' : '') + (e ? 'var ' : '') + (vurgu === i ? 'vur' : ''); if (n > x.son) { x.el.classList.add('yeni'); setTimeout(() => x.el.classList.remove('yeni'), 700); } x.son = n; } },
    ipucu(t, ms) { clearTimeout(ipT); ipucu.classList.toggle('on', !!t); if (t) { ipucu.replaceChildren(...[].concat(t)); if (ms) ipT = setTimeout(() => ipucu.classList.remove('on'), ms); } },
    parmak(p) { parmak.classList.toggle('on', !!p); if (p) { parmak.style.left = p.x + 'px'; parmak.style.top = p.y + 'px'; } },
    kapali({ on, hak, acik }) { if (!hileli) return; kapBtn.hidden = false; kapBtn.disabled = !acik || hak < 1; kapBtn.classList.toggle('on', !!on); kapBtn.setAttribute('aria-pressed', !!on); kapBtn.querySelectorAll('em i').forEach((el, i) => el.classList.toggle('v', i < hak)); },
    karar(v) { if (v) { karK.replaceChildren(kucukKart(v.kart)); karBas.textContent = v.bas; karAlt.textContent = v.alt; karI.textContent = v.ilk || ''; karar.style.setProperty('--sn', v.sn + 's'); } if (karar.hidden === !v) return; karar.hidden = !v; kok.classList.toggle('kararda', !!v); },
    /** El sonu sayımı. d: motor.dokum, once/sonra: maç toplamları. satır satır açılır; ses(i, puan) her satırda çağrılır */
    sayim({ d, once, sonra, no, kazanan, elAlan, son, ses, hizli, kural: ku, secim }) {
      sayim?.remove(); const A = d.A, B = d.B, pl = ctx.players, r = (ad, alt, a, b, ic) => ({ ad, alt, a, b, ic });
      const sat = [r('En çok kart', `${A.kart} – ${B.kart}`, A.kartP, B.kartP), r('Aslar', '1’er puan', A.as, B.as), r('Valeler', '1’er puan', A.vale, B.vale), r('Güzel ikili', 'Sinek 2', A.s2, B.s2), r('Güzel onlu', 'Karo 10', A.k10, B.k10), r('Piştiler', `${A.pisti} – ${B.pisti}`, A.pistiP, B.pistiP), (A.ek || B.ek) && r('Blöf hesabı', 'Doğru bilene', A.ek, B.ek), (A.kural || B.kural) && r(KURAL[ku].ad, 'Elin kuralı', A.kural, B.kural)].filter(Boolean);
      const ust = Math.max(hedef > 1 ? hedef : 0, sonra.A, sonra.B, 1), kol = q => h('div.ps-sk', { class: q }, avatar(pl[q], 46), adSig(h('b'), pl[q].name, 97, { buyuk: 15 })), cubuk = q => { const b = h('strong', fmt(once[q])), i = h('i', { style: { width: Math.max(0, once[q] / ust * 100) + '%' } }), e = h('em'); return { q, b, i, e, el: h('div.ps-cb', { class: q }, b, h('div', i), e) }; }, cA = cubuk('A'), cB = cubuk('B');
      const dg = h('button.ps-dv', { onclick: () => { dg.disabled = true; dg.classList.add('ok'); dg.replaceChildren(icon('check', 20), ctx.solo ? 'Dağıtılıyor' : `${ctx.partner.name} bekleniyor`); onDevam(); } }, 'Sıradaki el', h('i')), rows = sat.map(x => h('div.ps-st', h('em.A', { class: x.a ? 'v' : '' }, x.a ? eksi(x.a) : '–'), h('span', h('b', x.ad), h('small', x.alt)), h('em.B', { class: x.b ? 'v' : '' }, x.b ? eksi(x.b) : '–')));
      // Kahvehane: geride kalan sıradaki elin kuralını üç adaydan seçer, öbürü seçimi burada görür
      const km = h('p.ps-km', { hidden: !secim || secim.ben }, h('b', ctx.partner.name), ' geride: sıradaki kuralı o seçiyor'), sr = h('i'); let secili;
      const secBtn = secim?.ben && h('button.ps-dv', { onclick: () => ac() }, 'Kuralı sen koy', h('i')), secP = secim?.ben && h('div.ps-ks', { hidden: true }, h('p', h('b', 'Geridesin, masanın kuralı senden.'), h('br'), 'Hangisi işine gelir?'), secim.aday.map(k => h('button', { onclick: () => sec(k), dataset: { k } }, kucukKart(KURAL[k].b), h('span', h('b', KURAL[k].ad), h('small', KURAL[k].d)))), sr);
      const ac = () => { if (!secBtn || secBtn.hidden) return; clearTimeout(secT); secBtn.hidden = true; secP.hidden = false; me.classList.add('secim'); secT = setTimeout(() => sec(secim.aday[Math.random() * 3 | 0]), 11000); }, sec = k => { if (secili) return; secili = k; clearTimeout(secT); ses?.(0, 5); secim.sec(k); };
      const baslik = kazanan ? (kazanan === ctx.role ? 'Masa senin!' : `Masa ${ctx.ek('in')}!`) : elAlan ? (elAlan === ctx.role ? 'Bu el senin' : `Bu el ${ctx.ek('in')}`) : 'Bu el berabere';
      sayim = h('div.ps-sy', { class: kazanan ? 'bitti ' + kazanan : '' }, h('div.ps-kt', h('small', hedef > 1 ? `${no + 1}. el · hedef ${hedef}` : no ? 'Uzatma eli' : 'Tek el'), h('h3', baslik), h('div.ps-kf', kol('A'), h('span', 'puan dökümü'), kol('B')), h('div.ps-sl', rows), h('div.ps-tp', cA.el, cB.el), km, secP, son ? h('p.ps-sn', son) : secBtn || dg)); kok.append(sayim); const me = sayim, zs = []; const bek = (ms, f) => hizli ? f() : zs.push(setTimeout(() => me.isConnected && f(), ms)); let top = { A: once.A, B: once.B };
      rows.forEach((el, i) => bek(500 + i * 420, () => { el.classList.add('on'); const x = sat[i]; if (!hizli) ses?.(i, x.a + x.b); for (const [c, v] of [[cA, x.a], [cB, x.b]]) if (v) { top[c.q] += v; c.b.textContent = fmt(top[c.q]); c.i.style.width = Math.max(0, Math.min(100, top[c.q] / ust * 100)) + '%'; } }));
      bek(700 + rows.length * 420, () => { me.classList.add('tam'); for (const c of [cA, cB]) c.e.textContent = (sonra[c.q] < once[c.q] ? '' : '+') + eksi(sonra[c.q] - once[c.q]); ses?.(-1); if (secBtn) secT = setTimeout(ac, hizli ? 2500 : 7000); });
      return { dugme: secBtn || dg, otoSec: () => secBtn ? (ac(), secP.querySelector('button').click()) : dg.click(),
        /** Seçilen kural kesinleşti */ kuralGeldi(k) { clearTimeout(secT); secili = k; if (secP) { secBtn.hidden = true; secP.hidden = false; me.classList.add('secim'); secP.classList.add('bitti'); secP.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.disabled = true; }); sr.textContent = ctx.solo ? 'Dağıtılıyor' : `${ctx.partner.name} bekleniyor`; } else { km.hidden = false; km.replaceChildren(h('b', ctx.partner.name), ' seçti: ', h('b.k', KURAL[k].ad), h('small', KURAL[k].d)); km.classList.add('geldi'); } }, kapat: () => { zs.forEach(clearTimeout); clearTimeout(secT); me.classList.add('bye'); setTimeout(() => me.remove(), 260); if (sayim === me) sayim = null; } };
    },
    destroy() { clearTimeout(ipT); clearTimeout(secT); sayim?.remove(); kok.remove(); },
  };
  return api;
}
