// Okey arayüzü: oyuncu künyeleri, alt çubuk, ipucu, hedef halkaları, el sonu paneli. Kural bilmez.
import { h } from '../../core/util.js';
import { icon, avatar } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';

/** Küçük taş (tür 0..51, 52 sahte okey) */
export const mini = (t, cls = '') => h('i.ok-mt', { class: cls, style: { backgroundPosition: `${(t % 9) * 12.5}% ${(t / 9 | 0) * 20}%` } });
const dug = (ic, ad, fn, cls) => h('button.ok-dg', { class: cls, 'aria-label': ad, onclick: () => { haptic.tap(); fn(); } }, icon(ic, 19), h('span', ad));

export function createHud(ctx, { hedef, taslar, on }) {
  const kok = h('div.ok-hud', { class: 't-' + taslar }), ben = ctx.role, o = ctx.partnerRole, kunye = {};
  const kisi = (r, cls) => { const p = ctx.players[r], s = h('b.ok-pu', '0'), sa = h('em'), hal = h('i.ok-hl'), av = h('div.ok-av', hal, avatar(p, 40)); kunye[r] = { el: h('div.ok-ku', { class: `${cls} ${p.hue}` }, av, h('div', h('span.ok-ad', p.name), h('div.ok-ps', s, sa))), s, sa, hal, av, v: null }; return kunye[r].el; };
  const seri = dug('list', 'Seri', on.seri), cift = dug('copy', 'Çift', on.cift), bit = dug('trophy', 'Bitir', on.bitir, 'bit'), bar = h('div.ok-bar', kisi(ben, 'ben'), h('div.ok-ds', seri, cift, bit));
  const ip = h('div.ok-ip', { role: 'status' }), bk = h('div.ok-bk'), deste = h('div.ok-de'), oky = h('div.ok-oky'), hAt = h('div.ok-ht.at', h('span', 'At')), hBit = h('div.ok-ht.bt'), ok1 = h('div.ok-ok', icon('arrow-down', 30)), gr = h('div.ok-gr'), el = h('div.ok-el'), gos = h('button.ok-gs', { onclick: () => { haptic.tap(); on.goster(); } }, icon('eye', 18), h('span', 'Göstergeyi göster'), h('b', hedef > 1 ? '+1' : '')), son = h('div.ok-son'), amac = h('div.ok-am');
  kok.append(gr, hAt, hBit, deste, oky, kisi(o, 'o'), el, bar, bk, ip, gos, ok1, amac, son); ctx.root.append(kok); let ipK, okT;
  const yer = (e, x, y) => { e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; };
  const api = {
    kok, get avatar() { return kunye[o].av; }, get benAvatar() { return kunye[ben].av; },
    /** Y: ölçüler (index.js olc) */
    yerlestir(Y) { yer(deste, Y.de.x, Y.de.y); yer(oky, Y.ok.x, Y.ok.y); yer(hAt, Y.at.x, Y.at.y); hAt.style.width = Y.at.w + 'px'; hAt.style.height = Y.at.h + 'px'; yer(hBit, Y.go.x, Y.go.y); hBit.style.width = Y.go.w * 1.5 + 'px'; hBit.style.height = Y.go.h * 1.42 + 'px'; yer(ip, Y.W / 2, Y.ip); ip.style.maxWidth = Y.W - 2 * Y.at.w - 26 + 'px'; yer(bk, Y.W / 2, Y.iy - 3); yer(gos, Y.W / 2, Y.ip + 34); yer(el, 10, Y.st + 62); son.style.height = Y.H - Y.iy + 34 + 'px'; yer(amac, Y.W / 2, Y.iy - 10); },
    puan(r, v, ani) { const k = kunye[r]; if (k.v === v) return; const e = k.v; k.v = v; k.s.textContent = v; if (ani && e != null) { k.sa.textContent = (v > e ? '+' : '−') + Math.abs(v - e); k.el.classList.remove('oyna'); void k.el.offsetWidth; k.el.classList.add('oyna'); } k.el.classList.toggle('az', hedef > 1 && v <= 2); },
    bilgi(t) { el.textContent = t; }, deste(n) { deste.textContent = n; deste.classList.toggle('az', n <= 10); },
    okey(t) { oky.replaceChildren(...(t == null ? [] : [h('span', 'Okey'), mini(t)])); oky.classList.toggle('on', t != null); },
    /** Süre halkası: q 1→0 ; kim: sırası gelen */
    sure(kim, q, sn) { for (const r of ['A', 'B']) { const k = kunye[r], var_ = r === kim; if (k.sira !== var_) { k.sira = var_; k.el.classList.toggle('sira', var_); } if (var_) { const a = Math.max(0, q).toFixed(3); if (k.a !== a) { k.a = a; k.hal.style.setProperty('--q', a); } k.el.classList.toggle('acele', sn <= 8); } } },
    ipucu(t, { ic, ton = '' } = {}) { const a = t ? t + ton : null; if (a === ipK) return; ipK = a; ip.className = 'ok-ip ' + ton + (t ? ' on' : ''); if (t) ip.replaceChildren(...[ic && icon(ic, 18), h('span', t)].filter(Boolean)); },
    /** Bir an görünüp eski ipucuna dönen uyarı */
    uyar(t, ic = 'info', sakin) { if (!sakin) audio.sfx('bad', { vol: .35 }); haptic.tap(); const e = h('div.ok-uy', { class: sakin ? 'sakin' : '' }, icon(ic, 18), h('span', t)); kok.querySelector('.ok-uy')?.remove(); e.style.top = ip.style.top; kok.append(e); setTimeout(() => { e.classList.add('bye'); setTimeout(() => e.remove(), 250); }, 1900); },
    bekler(l) { const a = l?.length ? l.map(x => x.t + '.' + x.kalan).join() : ''; if (bk.dataset.a === a) return; bk.dataset.a = a; bk.classList.toggle('on', !!a); if (!a) return; const n = l.reduce((x, y) => x + y.kalan, 0), c = l.slice(0, 6); bk.replaceChildren(...[h('span', 'Bir taş kaldı'), h('div', c.map(x => mini(x.t, x.kalan ? '' : 'yok'))), l.length > 6 ? h('small', '+' + (l.length - 6)) : null, h('b', n ? `${n} taş dışarıda` : 'Hepsi görüldü')].filter(Boolean)); },
    hedef(at, bit2, sicak) { hAt.classList.toggle('on', !!at); hAt.classList.toggle('sicak', sicak === 'at'); hBit.classList.toggle('on', !!bit2); hBit.classList.toggle('sicak', sicak === 'bit'); },
    dolu(n) { hAt.classList.toggle('dolu', n > 0); },
    ok(x, y) { clearTimeout(okT); if (x == null) return ok1.classList.remove('on'); yer(ok1, x, y); ok1.classList.add('on'); },
    dugme({ bitir, goster, sirala }) { bit.classList.toggle('on', !!bitir); bit.disabled = !bitir; gos.classList.toggle('on', !!goster); seri.disabled = cift.disabled = !sirala; },
    mod(c) { seri.classList.toggle('sec', !c); cift.classList.toggle('sec', c); },
    gruplar(l) { while (gr.children.length > l.length) gr.lastChild.remove(); l.forEach((g, i) => { const e = gr.children[i] || gr.appendChild(h('i')); e.style.transform = `translate(${g.x.toFixed(1)}px,${g.y.toFixed(1)}px)`; e.style.width = g.w.toFixed(1) + 'px'; e.className = g.cift ? 'cift' : ''; }); },
    /** İlk oyunlarda, taşlar dağıtılırken: amaç, iki örnekle */
    amac(ok) { amac.replaceChildren(h('b', 'On dört taşı gruplara böl, bitir'), h('div', h('span', h('i.sr', [17, 18, 19].map(t => mini(t))), 'Seri: tek renk, ardışık'), h('span', h('i.sr', [8, 34, 47].map(t => mini(t))), 'Per: aynı sayı, ayrı renk')), h('p', mini(ok), h('span', 'Bu elin jokeri: her taşın yerine geçer'))); amac.classList.add('on'); kok.classList.add('amacli'); }, amacKapat() { amac.classList.remove('on'); kok.classList.remove('amacli'); },
    /** El sonu. v: {baslik, alt, ton, satir, once, sonra, macBitti, kalan} */
    son(v) {
      if (!v) { son.classList.remove('on'); return; } const sut = r => { const b = h('b', String(v.once[r])), p = ctx.players[r]; if (v.once[r] !== v.sonra[r]) setTimeout(() => { const a = v.once[r], z = v.sonra[r], n = Math.abs(z - a); for (let i = 1; i <= n; i++) setTimeout(() => { if (!b.isConnected) return; b.textContent = a + Math.sign(z - a) * i; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); audio.sfx('tick', { pitch: 1.1 - i * .05 }); haptic(8); if (i === n) b.classList.add(z < a ? 'dus' : 'art'); }, i * 170); }, 700); return h('div.ok-sk', { class: `${p.hue}${v.kim === r ? ' kaz' : ''}` }, avatar(p, 46), h('span', p.name), b); };
      const d = v.macBitti ? null : h('button.btn.gold', { onclick: () => { audio.sfx('go'); haptic.tap(); on.devam(); } }, h('span', 'Sıradaki el')), bek = h('p.ok-bek');
      son.className = 'ok-son ' + (v.ton || ''); son.replaceChildren(h('h3', v.baslik), h('p', v.alt), h('div.ok-sks', sut(ben), h('i', '–'), sut(o)), ...(v.macBitti ? [h('p.ok-bek', 'Masa kapanıyor…')] : [d, bek])); void son.offsetWidth; son.classList.add('on'); api.bekle = (benH, oH) => { if (!d) return; d.disabled = benH; d.firstChild.textContent = benH ? 'Hazırsın' : 'Sıradaki el'; bek.textContent = benH && !oH ? `${ctx.partner.name} hazır olunca dağıtılıyor` : oH && !benH ? `${ctx.partner.name} seni bekliyor!` : ''; };
    }, bekle() {},
  };
  return api;
}
