// Dedektif — ortak arayüz: üst levha, kartlar, notlar, defter, portre, delil kartı, ses yardımcıları.
import { h, mmss, clamp, trUpper } from '../../core/util.js';
import { avatar } from '../../core/ui.js';
import { icon, btn } from './simge.js';
import { arr, other } from './core.js';

export { icon, btn };
const ROOT = new URL('../../../assets/games/detective/', import.meta.url).href;
export const url = p => !p ? '' : /^(https?:|data:|blob:|\/)/.test(p) ? p : p.startsWith('assets/') ? new URL('../../../' + p, import.meta.url).href : ROOT + p;
const imgs = new Map();
/** Görseli yükle (bir kez). Bulunamazsa null döner, oyun yer tutucuyla sürer. */
export function img(p) { const u = url(p); if (!u) return Promise.resolve(null); if (!imgs.has(u)) imgs.set(u, new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode?.() || Promise.resolve()).then(() => res(i), () => res(i)); i.onerror = () => res(null); i.src = u; })); return imgs.get(u); }
export const birak = () => { imgs.clear(); fotolar.clear(); };
/** Büyük sahne görsellerini bellekten bırak (yeniden istenirse önbellekten gelir) */
export const birakG = L => { for (const p of L) if (p) imgs.delete(url(p)); };
const KUC = new URL('./a/t/', import.meta.url).href;
/** Küçük görsel: kartlarda tam boy sahne ve portre açılmasın */
export const kucuk = (ad, tam) => h('img', { src: KUC + ad + '.webp', alt: '', decoding: 'async', draggable: false, onerror: e => { const i = e.currentTarget; if (!i.dataset.y) { i.dataset.y = 1; i.style.visibility = ''; i.src = url(tam); } } });
export const yuzK = (M, id) => kucuk('p-' + id, M.people[id]?.img.normal), sahneK = (M, id) => kucuk(id, M.scenes[id]?.img);
export const itemImg = (M, id, big) => { const m = M.items[id]; return m ? (big && m.close) || m.img : ''; };
export const tl = s => s.toLocaleLowerCase('tr-TR');
/** İsimleri yerine koy: {A} {B} {ben} {o} ve ekli {A.in} {o.e}. kim: {ben} kim olsun (sorguda soruyu soran) */
export const doldur = (X, s, kim = X.role) => String(s).replace(/\{(A|B|ben|o)(?:\.(in|i|e|le|de|den|da))?\}/g, (_, k, t) => { const r = k === 'ben' ? kim : k === 'o' ? (kim === 'A' ? 'B' : 'A') : k; return t ? X.ek(r, t) : X.N[r]; });

/** Dosyadaki eski fotoğraflar: sahne + kişilerden sepya bir baskı üretir (delil.foto = { sahne, kes:[x,y,genişlik], kisi:[ad], kazi:sıra, renk }) */
const fotolar = new Map();
function fonCiz(g, tur, w, H) { const s = g.createLinearGradient(0, -H / 2, 0, H / 2); s.addColorStop(0, '#9db7cf'); s.addColorStop(1, '#efe0c4'); g.fillStyle = s; g.fillRect(-w / 2, -H / 2, w, H); const ucg = (x, y, b, y2, r, r2) => { g.fillStyle = r; g.beginPath(); g.moveTo(x, y); g.lineTo(x + b, y2); g.lineTo(x - b, y2); g.fill(); g.fillStyle = r2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + b * .3, y + (y2 - y) * .3); g.lineTo(x + b * .06, y + (y2 - y) * .22); g.lineTo(x - b * .1, y + (y2 - y) * .32); g.lineTo(x - b * .28, y + (y2 - y) * .28); g.fill(); };
  if (tur === 'dag') { ucg(-150, -130, 230, 200, '#6d7f96', '#f6f8fb'); ucg(120, -170, 280, 210, '#58697f', '#fff'); g.fillStyle = '#e9eef4'; g.beginPath(); g.ellipse(0, 210, 420, 110, 0, 0, 7); g.fill(); return; }
  if (tur === 'peri') { for (const [x, b, y] of [[-215, 44, -40], [-120, 62, -120], [5, 50, -70], [120, 66, -140], [225, 48, -30]]) { g.fillStyle = '#d8b98c'; g.beginPath(); g.moveTo(x - b * .42, y); g.quadraticCurveTo(x - b * .6, 60, x - b, 210); g.lineTo(x + b, 210); g.quadraticCurveTo(x + b * .6, 60, x + b * .42, y); g.fill(); g.fillStyle = '#8a6748'; g.beginPath(); g.moveTo(x - b * .74, y + 6); g.quadraticCurveTo(x, y - 76, x + b * .74, y + 6); g.fill(); } }
  if (tur === 'kazi') { g.fillStyle = '#c9a877'; g.fillRect(-w / 2, 20, w, H); for (let i = 0; i < 5; i++) { const x = -230 + i * 112, h2 = [150, 190, 90, 170, 120][i]; g.fillStyle = '#e8d9bd'; g.fillRect(x, 60 - h2, 30, h2); g.fillStyle = '#d3c09d'; g.fillRect(x + 18, 60 - h2, 12, h2); g.fillStyle = '#efe3ca'; g.fillRect(x - 8, 60 - h2 - 12, 46, 14); } }
}
export function fotoYap(X, E) {
  const F = E.foto; if (!F) return Promise.resolve(null); const an = JSON.stringify(F); if (fotolar.has(an)) return fotolar.get(an);
  const is = Promise.all([img(X.M.scenes[F.sahne]?.img), ...(F.kisi || []).map(k => img(X.M.people[k]?.img[F.yuz || 'mutlu'] || X.M.people[k]?.img.normal))]).then(([sc, ...P]) => {
    if (!sc && !F.fon) return null; const c = document.createElement('canvas'), W = c.width = 660, H = c.height = 520, g = c.getContext('2d'), w = 560, H2 = 400, [kx, ky, kw] = F.kes || [.2, .02, .6], sw = (sc?.naturalWidth || 1) * kw, sh = sw * H2 / w; g.translate(W / 2, H / 2); g.rotate(-.045); g.fillStyle = '#f3e9d3'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.fillRect(-w / 2 - 20, -H2 / 2 - 20, w + 40, H2 + 40); g.shadowColor = 'transparent';
    g.save(); g.beginPath(); g.rect(-w / 2, -H2 / 2, w, H2); g.clip(); const sf = F.renk ? 'brightness(1.15)' : `sepia(.85) contrast(.95) brightness(${F.fon ? .9 : 1.2})`; g.filter = sf; if (F.fon) fonCiz(g, F.fon, w, H2); else g.drawImage(sc, sc.naturalWidth * kx, sc.naturalHeight * ky, sw, sh, -w / 2, -H2 / 2, w, H2);
    P.forEach((p, i) => { if (!p) return; const k = P.length > 2 ? .62 : .8, ph = H2 * k * (1 + (i % 2) * .04), pw = ph * p.naturalWidth / p.naturalHeight, x = (i + .5 - P.length / 2) * Math.min(w / P.length, pw * .82); g.drawImage(p, x - pw / 2, H2 / 2 - ph + 6, pw, ph); if (F.kazi === i) { g.filter = 'none'; g.strokeStyle = '#f3e9d3'; g.lineCap = 'round'; for (let n = 0; n < 34; n++) { g.lineWidth = 3 + n % 4 * 2; g.globalAlpha = .85; g.beginPath(); g.moveTo(x - 46 + (n * 37) % 80, H2 / 2 - ph * .86 + (n * 23) % 96); g.lineTo(x - 30 + (n * 53) % 76, H2 / 2 - ph * .82 + (n * 41) % 100); g.stroke(); } g.globalAlpha = 1; g.filter = sf; } });
    g.filter = 'none'; const v = g.createRadialGradient(0, 0, 160, 0, 0, 380); v.addColorStop(0, 'rgba(70,40,10,0)'); v.addColorStop(1, 'rgba(60,30,8,.5)'); g.fillStyle = v; g.fillRect(-w / 2, -H2 / 2, w, H2); g.restore(); const u = c.toDataURL('image/webp', .86); c.width = c.height = 0; return u; }).catch(() => null);
  fotolar.set(an, is); return is;
}
export const YUZ = { normal: 'Sakin', mutlu: 'Rahat', gergin: 'Gergin', kizgin: 'Öfkeli', uzgun: 'Üzgün', saskin: 'Şaşkın' };
/** Canlı portre: ifadeler arası geçiş, nefes, ter. */
export function portre(X, kisi, { yuz = 'normal', cls = '' } = {}) {
  const P = X.M.people[kisi], el = h('div.por', { class: cls }, h('div.po-g')), g = el.firstChild, ter = h('div.po-t'); let cur = null, on = null; el.append(ter);
  const api = { el, get yuz() { return cur; }, async set(y = 'normal') { if (y === cur) return; cur = y; const p = P?.img?.[y] || P?.img?.normal, i = await img(p) || await img(P?.img?.normal); if (cur !== y) return; const n = i ? h('img', { src: i.src, alt: '', draggable: false }) : h('div.po-y', icon('user', 120)), old = on; on = n; g.append(n); requestAnimationFrame(() => n.classList.add('on')); if (old) setTimeout(() => old.remove(), 420); }, ter(v) { ter.style.opacity = clamp(v); if (v > .05 && !ter.firstChild) for (let i = 0; i < 6; i++) ter.append(h('i', { style: { left: 32 + i * 7 + (i % 2) * 3 + '%', animationDelay: -i * .83 + 's' } })); }, nefes(v) { el.style.setProperty('--nf', (3.6 - 1.9 * clamp(v)).toFixed(2) + 's'); }, sars() { el.classList.remove('sars'); void el.offsetWidth; el.classList.add('sars'); } };
  api.set(yuz); return api;
}
/** Önceden yükle: vaka kişilerinin ifadeleri */
export const kisiYukle = (M, id, all) => { const P = M.people[id]; return P ? Promise.all((all ? Object.values(P.img) : [P.img.normal]).map(img)) : Promise.resolve(); };

export const SURE = s => { s = Math.max(0, Math.round(s)); return s >= 3600 ? `${s / 3600 | 0} sa ${(s % 3600) / 60 | 0} dk` : mmss(s); };

export function makeUI(X, root) {
  const { ctx, K, S } = X, { audio, haptic } = ctx, wrap = h('div.ded'), yerK = h('div.dk-yer'), slips = h('div.dk-slip', { 'aria-live': 'polite' }), kat = h('div.dk-kat'), ad = h('b.hl-ad'), alt = h('span.hl-t'), guv = h('span.hl-g', { 'aria-label': 'Müdürün güveni' }, Array.from({ length: 5 }, () => h('i'))); let cur = null, gOld = null;
  const defB = h('button.hl-b', { 'aria-label': 'Dosya defteri', onclick: () => { audio.sfx('page'); haptic.tap(); defter(); } }, icon('notebook-pen', 21)), ipB = h('button.hl-b.ip', { 'aria-label': 'İpucu', onclick: () => { audio.sfx('tap'); haptic.tap(); U.onipucu?.(); } }, icon('lightbulb', 21));
  const hud = h('div.hl', h('div.hl-m', ad, h('div.hl-r', guv, alt)), defB, ipB); root.append(wrap); wrap.append(yerK, hud, slips, kat);
  /** Ortada açılan kart */
  function kart({ cls = '', ust, baslik, metin = [], govde, dugme, kapat = true, onClose } = {}) {
    cur?.close(true); X.at?.kapat?.(); let done; const c = { el: null, close(sus) { if (done) return; done = true; el.classList.add('bye'); setTimeout(() => el.remove(), 200); if (cur === c) cur = null; onClose?.(sus); } };
    const el = c.el = h('div.dk-c', { class: cls }, h('div.dk-kart', { role: 'dialog' }, ust && h('div.dk-u', ust), baslik && h('h3', baslik), h('div.dk-gv.scroll', arr(metin).map(t => h('p', t)), govde), dugme !== null && h('div.dk-d', (dugme || [['Tamam']]).map(([t, f, k, ic]) => btn(t, () => { if (f?.() !== false) c.close(); }, { cls: k || 'gold', ic }))))); el.addEventListener('click', e => { if (kapat && e.target === el) c.close(); }); kat.append(el); cur = c; return c;
  }
  /** Önemli kartlar üst üste binmez: damga bitsin, açık kart kapansın, sonra gelir. */
  const sira = []; let sz = 0; function kartSira(o, ms = 1500, gecerli) { sira.push({ o, t: performance.now() + ms, gecerli }); if (sz) return; sz = setInterval(() => { if (!wrap.isConnected) { clearInterval(sz); sz = 0; return; } if (cur || performance.now() < sira[0].t) return; const k = sira.shift(); if (!sira.length) { clearInterval(sz); sz = 0; } if (!k.gecerli || k.gecerli()) kart(k.o); }, 150); }
  function slip(text, { kim, ic: n, ms, cls = '', tap } = {}) { const el = h('button.dk-s', { class: cls + (kim ? ' ' + kim : '') + (tap ? ' tik' : ''), onclick: () => { el.remove(); tap?.(); } }, kim ? avatar(ctx.players[kim], 30) : h('span.dk-si', icon(n || 'info', 18)), h('span', text)); slips.append(el); while (slips.children.length > 2) slips.firstChild.remove(); setTimeout(() => { el.classList.add('bye'); setTimeout(() => el.remove(), 260); }, ms || clamp(text.length * 85, 3200, 9000)); return el; }
  // ---------- defter: deliller, ifadeler, kişiler ----------
  function delilKart(d, o = {}) { const e = K.deliller[d], ok = X.incelendi(d); return h('button.dl', { class: (o.sec ? 'sec ' : '') + (o.cls || '') + ' t-' + (e.tur || 'esya'), onclick: () => o.tap ? o.tap(d) : delilAc(d) }, o.kim?.map(r => h('u', { class: r })), h('span.dl-i', delilGorsel(d)), h('b', e.ad), o.uzun && h('small', ok ? doldur(X, e.m) : 'Henüz incelenmedi')); }
  /** Seçim ızgarası: önce söz konusu kişiyle ilgili deliller, sonra ötekiler; her öbekte en yenisi üstte. kart(d) → düğme */
  function delilObek(kisiler, kart) { const D = [...X.deliller().keys()].reverse(), b = d => arr(K.deliller[d].kisi).some(k => kisiler.includes(k)), oz = D.filter(b), ot = D.filter(d => !b(d)); return [oz.length > 0 && ot.length > 0 && h('small.dl-b', kisiler.map(k => X.sup(k).ad).join(' ve ')), ...oz.map(kart), oz.length > 0 && ot.length > 0 && h('small.dl-b', 'Öteki deliller'), ...ot.map(kart)].filter(Boolean); }
  function delilGorsel(d, big) { const e = K.deliller[d], p = itemImg(X.M, e.img, big); if (p) { const i = h('img', { src: url(p), alt: '', loading: 'lazy', draggable: false }); if (big && e.foto) fotoYap(X, e).then(u => { if (u) i.src = u; }); return i; } const kp = e.kisi && X.sup(arr(e.kisi)[0]); if (e.tur === 'ifade' && kp?.kisi) { const i = yuzK(X.M, kp.kisi); i.className = 'kf'; return i; } return icon({ ifade: 'message-circle', lab: 'activity', belge: 'book-open', iz: 'footprints' }[e.tur] || 'search', big ? 72 : 34); }
  function delilAc(d) { const e = K.deliller[d], ok = X.incelendi(d); audio.sfx('page'); kart({ cls: 'evrak', ust: { ifade: 'İfade', lab: 'Laboratuvar raporu', belge: 'Belge', iz: 'İz' }[e.tur] || 'Delil', baslik: e.ad, govde: [h('div.ev-i', delilGorsel(d, true)), h('p', ok ? doldur(X, e.m) : 'Yakından incelemeden bir şey söylemek zor.')], dugme: [['Kapat', null, 'ghost']] }); }
  let sek = 'del';
  function defter(s = sek) {
    sek = s; const gv = h('div.df-g.scroll'), D = X.deliller(), tabs = h('div.df-t', [['del', 'Deliller', D.size], ['ifa', 'İfadeler', X.ifadeler().size], ['kis', 'Kişiler', 0]].map(([k, t, n]) => h('button', { class: k === sek ? 'on' : '', onclick: () => { audio.sfx('page'); defter(k); } }, t, n ? h('i', n) : null)));
    if (sek === 'del') gv.append(D.size ? h('div.df-l', [...D.keys()].map(d => delilKart(d, { uzun: true }))) : h('p.df-b', 'Defter henüz boş. Olay yeri sizi bekliyor.'));
    else if (sek === 'ifa') { const L = X.sorgular.flatMap(q => X.ifadeListe(q).map(i => [q, i])); gv.append(L.length ? h('div.df-if', L.map(([q, i]) => { const y = X.yakalandi(i.id), sp = X.sup(q.kisi); return h('div.if', { class: y ? 'yalan' : '' }, yuzK(X.M, sp.kisi), h('div', h('b', sp.ad), h('p', '“' + doldur(X, i.m) + '”'), y ? h('em', 'Yalan. ' + doldur(X, i.yalan.neden || '')) : (X.isaret(i.id, 'A') || X.isaret(i.id, 'B')) ? h('em.s', 'Söylerken huzursuzdu') : null)); })) : h('p.df-b', 'Henüz kimse konuşmadı.')); }
    else gv.append(h('div.df-k', [h('div.ki.k', yuzK(X.M, K.kurban.kisi), h('div', h('b', K.kurban.ad), h('small', `Kurban${K.kurban.yas ? ', ' + K.kurban.yas : ''} • ${K.kurban.is}`), h('p', doldur(X, K.kurban.not)))), ...K.supheliler.map(s => h('div.ki', s.kisi ? yuzK(X.M, s.kisi) : h('img', { src: url(itemImg(X.M, s.img)), alt: '' }), h('div', h('b', s.ad), h('small', `${s.yas ? s.yas + ' • ' : ''}${s.is || ''}`), h('p', doldur(X, s.bag)))))]));
    kart({ cls: 'defter', baslik: 'Dosya defteri', govde: [tabs, gv], dugme: [['Kapat', null, 'ghost']] });
  }
  const U = {
    wrap, yerK, hud, slips, kat, kart, kartSira, slip, defter, delilKart, delilObek, delilGorsel, delilAc, get acik() { return !!cur; }, get kartEl() { return cur?.el; }, kapat: () => cur?.close(), ipB,
    baslik(t) { ad.textContent = t; }, guven() { const g = X.guven; [...guv.children].forEach((e, i) => { e.className = i < g ? 'on' : ''; }); if (gOld != null && g < gOld) { guv.classList.remove('dus'); void guv.offsetWidth; guv.classList.add('dus'); } gOld = g; guv.classList.toggle('az', g <= 1); }, sure() { const t = SURE(X.now()); if (alt.textContent !== t) alt.textContent = t; },
    ipucuKart(k, liste, sonra) { const l = X.ipucuDuz(k), ac = liste.slice(0, l); kart({ cls: 'mini', ust: 'İpucu', baslik: l ? 'Arşivden not' : 'Yardım isteyelim mi?', metin: ac.length ? ac.map(t => doldur(X, t)) : [`Şimdiye dek ${X.ipucuSay()} ipucu kullandınız. İki ipucuna kadar yıldız kaybetmezsiniz.`], dugme: l < liste.length ? [['Vazgeç', null, 'ghost'], [l ? 'Bir ipucu daha' : 'İpucu aç', () => { X.ipucuAc(k); audio.sfx('magic'); haptic.ok(); sonra?.(X.ipucuDuz(k)); U.ipucuKart(k, liste, sonra); return false; }, 'gold', 'lightbulb']] : [['Tamam']] }); if (!l || l < liste.length) return; },
    /** Alt düğme: iki kişilik onay. */
    ikili(k, metin, { cls = 'gold', ic } = {}) { const b = btn(metin, () => { X.setHazir(k); audio.sfx('ok'); haptic.ok(); ciz(); }, { cls: cls + ' block ik', ic }), alt2 = h('small'), el = h('div.ikk', b, alt2), ciz = () => { const me = X.hazir(k, X.role), o = X.hazir(k, X.other); b.classList.toggle('bek', !!me); b.querySelector('span').textContent = me ? `${X.N[X.other]} bekleniyor…` : metin; b.disabled = !!me; alt2.textContent = !me && o ? `${X.N[X.other]} hazır, seni bekliyor` : ''; }; ciz(); return { el, ciz }; },
    burst(x, y, n = 18, c = '#ffe39c') { const b = h('div.brs', { style: { left: x + 'px', top: y + 'px' } }); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = 40 + Math.random() * 90; b.append(h('i', { style: { '--x': Math.cos(a) * r + 'px', '--y': Math.sin(a) * r + 'px', '--d': Math.random() * .12 + 's', '--s': 3 + Math.random() * 5 + 'px', background: c } })); } wrap.append(b); setTimeout(() => b.remove(), 1300); },
    damga(t, cls = '') { const d = h('div.dmg', { class: cls }, h('span', t)); wrap.append(d); setTimeout(() => d.classList.add('bye'), 1500); setTimeout(() => d.remove(), 1900); },
  };
  return U;
}

/** Daktilo etkisiyle konuşma. Dokununca tamamlanır. Dönüş: {bitti, tamamla, iptal} */
export function yaz(el, metin, { hiz = 34, ses, son } = {}) {
  const ks = [...metin]; let i = 0, iv; el.textContent = ''; const g = document.createElement('span'), z = document.createElement('span'); z.style.opacity = 0; z.textContent = metin; el.append(g, z); const o = { bitti: false, tamamla() { if (o.bitti) return; o.bitti = true; clearInterval(iv); g.textContent = metin; z.textContent = ''; son?.(); }, iptal() { o.bitti = true; clearInterval(iv); } };
  let last = performance.now(), acc = 0; iv = setInterval(() => { const n = performance.now(); acc += (n - last) / 1000 * hiz; last = n; const k = Math.min(ks.length, Math.floor(acc)); if (k === i) return; for (; i < k; i++) if (ses && i % 3 === 0 && /[a-zçğıöşü]/i.test(ks[i])) ses(ks[i]); g.textContent = ks.slice(0, i).join(''); z.textContent = ks.slice(i).join(''); if (i >= ks.length) o.tamamla(); }, 30); return o;
}
/** Konuşma sesi: kişiye göre tınlayan kısa mırıltı */
export const mirilti = (X, kisi) => { const P = X.M.people[kisi] || {}, f0 = (P.sex === 'k' ? 210 : 118) * (1 - ((P.age || 40) - 40) / 260); return c => { const v = 'aeıioöuü'.indexOf(tl(c)); X.ctx.audio.tone({ freq: f0 * (1 + (v < 0 ? 0 : (v - 3) * .035) + (Math.random() - .5) * .08), type: 'triangle', dur: .045, vol: .09, attack: .008, release: .05, reverb: .05 }); }; };
export { h, avatar, clamp, trUpper, mmss, other };
