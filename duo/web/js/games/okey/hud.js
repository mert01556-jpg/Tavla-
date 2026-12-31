// Okey arayüzü: oyuncu künyeleri, alt çubuk, ipucu, hedef halkaları, el sonu paneli. Kural bilmez.
import { h } from '../../core/util.js';
import { icon, avatar } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { adSig, kisaAd } from '../../shared/adsig.js';

/** Küçük taş (tür 0..51, 52 sahte okey) */
export const mini = (t, cls = '') => h('i.ok-mt', { class: cls, style: { backgroundPosition: `${(t % 9) * 12.5}% ${(t / 9 | 0) * 20}%` } });
const dug = (ic, ad, fn, cls) => h('button.ok-dg', { class: cls, 'aria-label': ad, onclick: () => { haptic.tap(); fn(); } }, icon(ic, 19), h('span', ad));

export function createHud(ctx, { hedef, taslar, katli, on }) {
  const kok = h('div.ok-hud', { class: 't-' + taslar }), ben = ctx.role, o = ctx.partnerRole, kunye = {}, ad = {};
  /** en: iki künyenin yazı yeri (px) */
  const adlar = en => { for (const r in ad) adSig(ad[r], ctx.players[r].name, en[r], { buyuk: 13, kalin: 600 }); };
  const kisi = (r, cls) => { const p = ctx.players[r], s = h('b.ok-pu', '0'), sa = h('em'), hal = h('i.ok-hl'), av = h('div.ok-av', hal, avatar(p, 40)); kunye[r] = { el: h('div.ok-ku', { class: `${cls} ${p.hue}` }, av, h('div', ad[r] = h('span.ok-ad', p.name), h('div.ok-ps', s, sa))), s, sa, hal, av, v: null }; return kunye[r].el; };
  const seri = dug('list', 'Seri', on.seri), cift = dug('copy', 'Çift', on.cift), bit = dug('trophy', 'Bitir', on.bitir, 'bit'), kup = h('button.ok-kup', { 'aria-label': 'Eli katla', onclick: () => { haptic.tap(); audio.sfx('tap'); on.kup(); } }, h('b', '×2')), kart = h('div.ok-kk', { role: 'dialog' }), bar = h('div.ok-bar', kisi(ben, 'ben'), h('div.ok-ds', seri, cift, bit));
  const ip = h('div.ok-ip', { role: 'status' }), bk = h('div.ok-bk'), deste = h('div.ok-de'), oky = h('div.ok-oky'), hAt = h('div.ok-ht.at', h('span', 'At')), zAt = h('div.ok-zo', h('span', icon('arrow-down', 18), 'Buraya at')), yuva = h('i.ok-yv'), hBit = h('div.ok-ht.bt'), ok1 = h('div.ok-ok', icon('arrow-down', 30)), gr = h('div.ok-gr'), el = h('div.ok-el'), gos = h('button.ok-gs', { onclick: () => { haptic.tap(); on.goster(); } }, icon('eye', 18), h('span', 'Göstergeyi göster'), h('b', hedef > 1 ? '+1' : '')), son = h('div.ok-son'), amac = h('div.ok-am');
  const satir = h('div.ok-sat', bk, ip); // yan ekranda ıstakanın üstünde tek satır; dikte çocukları kendi yerinde durur
  kok.append(yuva, gr, zAt, hAt, hBit, deste, oky, kisi(o, 'o'), el, bar, satir, gos, ok1, amac, kart, son); if (katli) hBit.after(kup); ctx.root.append(kok); let ipK, okT, kartK = null, kupK = '', bitK = 'bit';
  const yer = (e, x, y) => { e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; };
  const api = {
    kok, get avatar() { return kunye[o].av; }, get benAvatar() { return kunye[ben].av; },
    /** Y: ölçüler, R: ıstakam (index.js olc). Yan düzenin geri kalanı style.css’te: .game.yatay */
    yerlestir(Y, R) {
      const boy = (e, w, h) => { e.style.width = w.toFixed(1) + 'px'; e.style.height = h.toFixed(1) + 'px'; }, z = Y.zAt; ctx.root.style.setProperty('--iy', (Y.H - R.y).toFixed(1) + 'px'); ctx.root.style.setProperty('--yp', Y.yp + 'px'); ip.style.maxWidth = '';
      yer(deste, Y.de.x, Y.de.y); yer(oky, Y.ok.x, Y.ok.y); yer(kup, Y.kup.x, Y.kup.y); yer(hAt, Y.at.x, Y.at.y); boy(hAt, Y.at.w, Y.at.h); yer(hBit, Y.go.x, Y.go.y); boy(hBit, Y.go.w * 1.5, Y.go.h * 1.42); yer(zAt, z.x0, z.y0); boy(zAt, z.x1 - z.x0, z.y1 - z.y0);
      yer(kart, Y.W / 2, R.y - (Y.yan ? 4 : 10)); yer(amac, Y.W / 2, R.y - (Y.yan ? 4 : 10)); yer(gos, Y.yan ? Y.go.x : Y.W / 2, Y.yan ? R.y - 28 : Y.uy - (Y.kisa ? 12 : 0)); kok.style.setProperty('--uy', Y.uy + 'px'); adlar(Y.yan ? { [ben]: 79, [o]: 79 } : { [ben]: Y.W < 385 ? 58 : 60, [o]: 66 });
      if (Y.yan) { for (const e of [ip, bk, el]) e.style.left = e.style.top = ''; } else { yer(ip, Y.W / 2, Y.uy); ip.style.maxWidth = Y.W - 2 * Y.at.w - 40 + 'px'; yer(bk, Y.W / 2, R.y - 3); yer(el, 10, Y.st + 62); }
    },
    /** Bırakılınca taşın oturacağı yuva */
    yuva(x, y, w, b) { yuva.classList.toggle('on', x != null); if (x == null) return; yuva.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const k = w.toFixed(0) + '|' + b.toFixed(0); if (yuva.dataset.k !== k) { yuva.dataset.k = k; yuva.style.width = w.toFixed(1) + 'px'; yuva.style.height = b.toFixed(1) + 'px'; } },
    puan(r, v, ani) { const k = kunye[r]; if (k.v === v) return; const e = k.v; k.v = v; k.s.textContent = v; if (ani && e != null) { k.sa.textContent = (v > e ? '+' : '−') + Math.abs(v - e); k.el.classList.remove('oyna'); void k.el.offsetWidth; k.el.classList.add('oyna'); } k.el.classList.toggle('az', hedef > 1 && v <= 2); },
    bilgi(t) { el.textContent = t; }, deste(n) { deste.textContent = n; deste.classList.toggle('az', n <= 10); },
    okey(t) { oky.replaceChildren(...(t == null ? [] : [h('span', 'Okey'), mini(t)])); oky.classList.toggle('on', t != null); },
    /** Süre halkası: q 1→0 ; kim: sırası gelen */
    sure(kim, q, sn) { for (const r of ['A', 'B']) { const k = kunye[r], var_ = r === kim; if (k.sira !== var_) { k.sira = var_; k.el.classList.toggle('sira', var_); } if (var_) { const a = Math.max(0, q).toFixed(3); if (k.a !== a) { k.a = a; k.hal.style.setProperty('--q', a); } k.el.classList.toggle('acele', sn <= 8); } } },
    ipucu(t, { ic, ton = '' } = {}) { const a = t ? t + ton : null; if (a === ipK) return; ipK = a; ip.className = 'ok-ip ' + ton + (t ? ' on' : ''); if (t) ip.replaceChildren(...[ic && icon(ic, 18), h('span', t)].filter(Boolean)); },
    /** Bir an görünüp eski ipucuna dönen uyarı */
    uyar(t, ic = 'info', sakin) { if (!sakin) audio.sfx('bad', { vol: .35 }); haptic.tap(); const e = h('div.ok-uy', { class: sakin ? 'sakin' : '' }, icon(ic, 18), h('span', t)); kok.querySelector('.ok-uy')?.remove(); kok.append(e); kok.classList.add('uyarili'); setTimeout(() => { if (!e.isConnected) return; e.classList.add('bye'); kok.classList.remove('uyarili'); setTimeout(() => e.remove(), 250); }, 1900); },
    /** Istakanın üstündeki şerit: bitişe kaç taş kaldı; bir taş kalınca beklenenler. uz: {en, seri, cift} | null */
    bekler(l, uz) { const a = l?.length ? l.map(x => x.t + '.' + x.kalan).join() : uz ? `u${uz.en}${uz.cift < uz.seri}` : ''; if (bk.dataset.a === a) return; bk.dataset.a = a; bk.classList.toggle('on', !!a); bk.classList.toggle('tek', !!l?.length); if (!a) return;
      if (!l?.length) return bk.replaceChildren(h('span', uz.cift < uz.seri ? 'Yedi çifte' : 'Bitişe'), h('strong', String(uz.en)), h('span', 'taş'), h('i.ok-nk', Array.from({ length: 5 }, (_, i) => h('u', { class: i >= uz.en ? 'on' : '' })))); const n = l.reduce((x, y) => x + y.kalan, 0), c = l.slice(0, 6); bk.replaceChildren(...[h('span', 'Bir taş kaldı'), h('div', c.map(x => mini(x.t, x.kalan ? '' : 'yok'))), l.length > 6 ? h('small', '+' + (l.length - 6)) : null, h('b', n ? `${n} taş dışarıda` : 'Hepsi görüldü')].filter(Boolean)); },
    /** Bir taş daha yaklaştın */ yaklas() { bk.classList.remove('yak'); void bk.offsetWidth; bk.classList.add('yak'); },
    hedef(at, bit2, sicak) { zAt.classList.toggle('on', !!at); zAt.classList.toggle('sicak', sicak === 'at'); hAt.classList.toggle('on', !!at); hAt.classList.toggle('sicak', sicak === 'at'); hBit.classList.toggle('on', !!bit2); hBit.classList.toggle('sicak', sicak === 'bit'); },
    dolu(n) { hAt.classList.toggle('dolu', n > 0); },
    ok(x, y) { clearTimeout(okT); if (x == null) return ok1.classList.remove('on'); yer(ok1, x, y); ok1.classList.add('on'); },
    /** Katlama küpü. ac: şimdi katlayabilirim */
    kup(n, ac, ani) { const a = n + (ac ? '+' : ''); if (a !== kupK) { kupK = a; kup.className = 'ok-kup' + (n > 1 ? ' var' : '') + (ac ? ' ac' : ''); kup.firstChild.textContent = '×' + (ac ? n * 2 : n); } if (ani) { kup.classList.remove('hop'); void kup.offsetWidth; kup.classList.add('hop'); } },
    kupYer: () => ({ x: parseFloat(kup.style.left) - kup.offsetWidth / 2, y: parseFloat(kup.style.top) }),
    /** Katlama kartı: 'onay' (ben istiyorum) | 'cevap' (partner istedi) | null */
    kart(tip, ceza, kat, puan) { const a = tip && tip + ceza + kat; if (a === kartK) return; kartK = a; kart.classList.toggle('on', !!tip); kok.classList.toggle('kartli', !!tip); if (!tip) return void setTimeout(() => { if (!kartK) kart.replaceChildren(); }, 260); const p = kisaAd(ctx.partner.name), c = tip === 'cevap', d = (t, cls, f) => h('button', { class: cls, onclick: () => { haptic.tap(); audio.sfx(cls === 'ev' ? 'go' : 'tap'); f(); } }, t);
      kart.replaceChildren(h('b', c ? `${p} eli ×${kat} yapmak istiyor` : `Bu eli ×${kat} yapalım mı?`), h('p', c ? `Kabul edersen kaybeden ${kat > 2 ? 'dört' : 'iki'} kat öder. ${puan <= ceza ? 'Çekilirsen maçı kaybedersin!' : `Çekilirsen ${ceza} puan verip kurtulursun.`} Belki de blöf…` : `${p} kabul ederse kaybeden ${kat > 2 ? 'dört' : 'iki'} kat öder. Çekilirse el biter, ${ceza} puanı gider. Blöf serbest!`), h('div', c ? [d(`Çekil, −${ceza}`, 'ha', () => on.cevap(false)), d(`Kabul, ×${kat}`, 'ev', () => on.cevap(true))] : [d('Vazgeç', 'ha', on.vazgec), d(`Katla, ×${kat}`, 'ev', on.katla)])); },
    dugme({ cek, bitir, sessiz, goster, sirala }) { const m = cek ? 'cek' : 'bit'; if (m !== bitK) { bitK = m; bit.replaceChildren(icon(cek ? 'hand' : 'trophy', 19), h('span', cek ? 'Çek' : 'Bitir')); bit.setAttribute('aria-label', cek ? 'Taş çek' : 'Bitir'); bit.classList.toggle('cek', !!cek); } bit.classList.toggle('on', !!((bitir && !sessiz) || cek)); bit.disabled = !(bitir || cek); gos.classList.toggle('on', !!goster); seri.disabled = cift.disabled = !sirala; },
    mod(c) { seri.classList.toggle('sec', !c); cift.classList.toggle('sec', c); },
    gruplar(l) { while (gr.children.length > l.length) gr.lastChild.remove(); l.forEach((g, i) => { const e = gr.children[i] || gr.appendChild(h('i')); const t = `translate(${g.x.toFixed(1)}px,${g.y.toFixed(1)}px)`, w = g.w.toFixed(1) + 'px'; if (e._t !== t) e.style.transform = e._t = t; if (e._w !== w) e.style.width = e._w = w; const c = g.cift ? 'cift' : g.yarim ? 'yarim' : ''; if (e.className !== c) e.className = c; }); },
    sonBoy(y) { son.style.height = y.toFixed(1) + 'px'; },
    /** İlk oyunlarda, taşlar dağıtılırken: amaç, iki örnekle */
    amac(ok) { amac.replaceChildren(h('b', 'On dört taşı gruplara böl, bitir'), h('div', h('span', h('i.sr', [17, 18, 19].map(t => mini(t))), 'Seri: tek renk, ardışık'), h('span', h('i.sr', [8, 34, 47].map(t => mini(t))), 'Per: aynı sayı, ayrı renk')), h('p', mini(ok), h('span', 'Bu elin jokeri: her taşın yerine geçer'))); amac.classList.add('on'); kok.classList.add('amacli'); }, amacKapat() { amac.classList.remove('on'); kok.classList.remove('amacli'); },
    /** El sonu. v: {baslik, alt, ton, satir, once, sonra, macBitti, kalan} */
    son(v) {
      if (!v) { son.classList.remove('on'); return; } api.amacKapat(); const sut = r => { const b = h('b', String(v.once[r])), p = ctx.players[r]; if (v.once[r] !== v.sonra[r]) setTimeout(() => { const a = v.once[r], z = v.sonra[r], n = Math.abs(z - a); for (let i = 1; i <= n; i++) setTimeout(() => { if (!b.isConnected) return; b.textContent = a + Math.sign(z - a) * i; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); audio.sfx('tick', { pitch: 1.1 - i * .05 }); haptic(8); if (i === n) b.classList.add(z < a ? 'dus' : 'art'); }, i * 170); }, 700); return h('div.ok-sk', { class: `${p.hue}${v.kim === r ? ' kaz' : ''}` }, avatar(p, 46), h('span', p.name), b); };
      const d = v.macBitti ? null : h('button.btn.gold', { onclick: () => { audio.sfx('go'); haptic.tap(); on.devam(); } }, h('span', 'Sıradaki el')), bek = h('p.ok-bek');
      const goz = h('button.ok-bak', { 'aria-pressed': 'false', onclick: e => { e.stopPropagation(); const k = son.classList.toggle('kis'); haptic.tap(); audio.sfx('tick'); goz.setAttribute('aria-pressed', k); goz.replaceChildren(icon(k ? 'chevron-up' : 'eye', 18), h('span', k ? 'Sonuca dön' : 'Masaya bak')); } }, icon('eye', 18), h('span', 'Masaya bak'));
      son.className = 'ok-son ' + (v.ton || ''); son.replaceChildren(goz, h('h3', v.baslik), h('p', v.alt), v.bekl ? h('div.ok-kp', { class: v.bekl.tam ? 'tam' : '' }, h('span', v.bekl.ad), h('div', v.bekl.l.slice(0, v.bekl.tam ? 3 : 6).map(t => mini(t))), v.bekl.l.length > (v.bekl.tam ? 3 : 6) ? h('small', '+' + (v.bekl.l.length - (v.bekl.tam ? 3 : 6))) : null, v.bekl.tam ? h('b', 'Sıradaki taş oydu!') : null) : '', h('div.ok-sks', sut(ben), h('i', '–'), sut(o)), ...(v.macBitti ? [h('p.ok-bek', 'Masa kapanıyor…')] : [d, bek])); void son.offsetWidth; son.classList.add('on'); api.bekle = (benH, oH) => { if (!d) return; d.disabled = benH; d.firstChild.textContent = benH ? 'Hazırsın' : 'Sıradaki el'; bek.textContent = benH && !oH ? `${kisaAd(ctx.partner.name)} hazır olunca dağıtılıyor` : oH && !benH ? `${kisaAd(ctx.partner.name)} seni bekliyor!` : ''; };
    }, bekle() {},
  };
  return api;
}
