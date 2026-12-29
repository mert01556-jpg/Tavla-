// Hikâye ekranları: açılış, ara sahne, itiraf ve kapanış.
import { h, icon, url, img, portre, kisiYukle, yaz, mirilti, doldur, avatar } from './ui.js';
import { arr } from './core.js';
import { stars } from '../../core/ui.js';
/** Merkezdeki sabit kadro: vaka yazarları satırlarda bu anahtarları kullanır */
export const EKIP = { mudur: ['Müdür Kenan', 'komiser'], leyla: ['Dr. Leyla, Adli Tıp', 'bilim_kadini'], yonca: ['Memur Yonca', 'kadin_polis'], rifki: ['Arşivci Rıfkı Bey', 'emekli_ogretmen'], telsiz: ['Telsiz', null], telefon: ['Telefon', null] };
export function konusan(X, k) { if (k === 'A' || k === 'B') return { ad: X.N[k], oy: X.ctx.players[k], r: k }; if (EKIP[k]) return { ad: EKIP[k][0], kisi: EKIP[k][1], ic: k === 'telsiz' ? 'siren' : k === 'telefon' ? 'phone' : null }; const s = X.sup(k); if (s) return { ad: s.ad, kisi: s.kisi }; if (k === 'kurban') return { ad: X.K.kurban.ad, kisi: X.K.kurban.kisi }; return { ad: k || '', ic: 'message-circle' }; }

/** Satır satır diyalog. Dokununca ilerler; biten çağrılır. */
export function diyalog(X, U, kut, satirlar, son, satir) {
  const { audio } = X.ctx, yuz = h('div.dy-y'), ad = h('b'), m = h('p'), ok = h('span.dy-o', icon('chevron-down', 22)), box = h('button.dy', yuz, h('div.dy-m', ad, m), ok); kut.append(box); let i = -1, d = null, bit = false, P = null, pk = null;
  const gec = () => { if (bit) return; if (d && !d.bitti) { d.tamamla(); return; } audio.sfx('tap', { vol: .4 }); ileri(); };
  const ileri = () => { i++; if (i >= satirlar.length) { bit = true; ok.style.opacity = 0; son?.(); return; } const s = satirlar[i], k = konusan(X, s.k); satir?.(s); ad.textContent = k.ad; box.className = 'dy ' + (k.r || '') + (k.kisi ? ' kp' : ''); if (k.kisi) { if (pk !== k.kisi) { pk = k.kisi; P = portre(X, k.kisi, { yuz: s.yuz || 'normal' }); yuz.replaceChildren(P.el); } else P.set(s.yuz || 'normal'); } else { pk = null; yuz.replaceChildren(k.oy ? avatar(k.oy, 62) : h('span.dy-i', icon(k.ic || 'message-circle', 30))); } d = yaz(m, doldur(X, s.m), { hiz: 44, ses: k.kisi ? mirilti(X, k.kisi) : null }); };
  const dok = e => { if (bit) return alan.removeEventListener('click', dok); if (!e.target.closest('.btn,.dl')) gec(); }, alan = kut.parentNode || box; setTimeout(() => alan.addEventListener('click', dok), 60); // ekranın her yerine dokunmak ilerletir
  ileri(); return { el: box, gec, get bitti() { return bit; }, atla() { d?.tamamla(); i = satirlar.length - 1; ileri(); }, dur() { d?.iptal(); } };
}
/** Yağmur: önden akan damlalar */
function yagmur() { const c = h('canvas.yg'); let W = 0, H = 0, g, D = []; return { el: c, frame(dt) { if (W !== c.clientWidth || H !== c.clientHeight) { W = c.width = c.clientWidth; H = c.height = c.clientHeight; g = c.getContext('2d'); D = Array.from({ length: 80 }, () => [Math.random() * W, Math.random() * H, .4 + Math.random()]); } if (!g) return; g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(190,210,255,.28)'; g.lineWidth = 1.2; g.beginPath(); for (const d of D) { d[1] += dt * 900 * d[2]; d[0] -= dt * 130 * d[2]; if (d[1] > H) { d[1] = -20; d[0] = Math.random() * (W + 80); } g.moveTo(d[0], d[1]); g.lineTo(d[0] + 2.6 * d[2], d[1] - 18 * d[2]); } g.stroke(); } }; }
const fon = (X, el, sahne, cls = '') => { const b = h('div.hk-bg', { class: cls }); el.append(b); img(X.M.scenes[sahne]?.img).then(i => { if (i) b.style.backgroundImage = `url(${i.src})`; }); return b; };

export function acilisView(X, U, el) {
  const { ctx, K } = X, { audio } = ctx, A = K.acilis; el.classList.add('hk'); fon(X, el, A.sahne); const yg = yagmur(); el.append(yg.el); let as = 0, D = null, end = null; const orta = h('div.hk-o'), alt = h('div.hk-a'); el.append(orta, alt); U.hud.classList.add('gizli');
  const bas = h('button.hk-k', h('span.hk-no', `Dosya No ${K.n}`), h('h1', K.title), h('i'), h('p', K.yer), h('p.dim2', K.zaman), h('small', 'Dosyayı açmak için dokun')); orta.append(bas); el.addEventListener('click', () => { if (as === 0) { audio.sfx('page'); git(1); } });
  function git(n) { if (as >= n) return; as = n; if (n === 1) { bas.classList.add('uc'); setTimeout(() => bas.remove(), 400); D = diyalog(X, U, alt, A.ihbar, () => git(2)); }
    if (n === 2) { D?.dur(); const V = K.kurban; end = U.ikili('acilis', 'Dosyayı devral', { ic: 'folder' }); alt.replaceChildren(end.el); audio.sfx('page'); orta.replaceChildren(h('div.kb', h('span.kl'), h('div.kb-f', h('img', { src: url(X.M.people[V.kisi]?.img.normal), alt: '' })), h('div.kb-m', h('small', 'Kurban'), h('h2', V.ad), h('p', `${V.yas ? V.yas + ' yaşında, ' : ''}${V.is}`), h('p', doldur(X, V.not))), h('div.kb-g', h('b', 'Görev'), h('p', doldur(X, A.gorev))))); } }
  if (X.hazir('acilis', X.role)) git(2);
  return { el, hazir: Promise.all([img(X.M.scenes[A.sahne]?.img), kisiYukle(X.M, K.kurban.kisi)]), frame(dt) { yg.frame(dt); }, refresh() { end?.ciz(); }, atla() { if (as === 0) git(1); else if (as === 1) D?.atla(); }, get as() { return as; }, geri() { return false; }, destroy() { D?.dur(); U.hud.classList.remove('gizli'); }, ipucu() { } };
}

export function araView(X, U, el, st) {
  el.classList.add('hk', 'ara'); fon(X, el, st.sahne || X.K.acilis.sahne); const orta = h('div.hk-o'), alt = h('div.hk-a'); el.append(orta, alt); let end = null, D = null; orta.append(h('div.ar-b', h('small', st.ust || 'Yeni gelişme'), h('h2', st.ad)));
  const bitir = () => { if (end) return; end = U.ikili('bit.' + st.id, 'Devam', { ic: 'arrow-right' }); const L = arr(st.delil); if (L.length) { X.ctx.audio.sfx('unlock'); orta.append(h('div.ar-d', L.map(d => U.delilKart(d, { uzun: true })))); } alt.append(end.el); };
  if (X.hazir('bit.' + st.id, X.role)) bitir(); else D = diyalog(X, U, alt, st.satirlar, bitir);
  return { el, hazir: Promise.resolve(), frame() { }, refresh() { end?.ciz(); }, atla: () => D?.atla(), destroy() { D?.dur(); }, ipucu() { D?.atla(); } };
}

export function sonView(X, U, el) {
  const { ctx, K } = X, { audio } = ctx, id = X.katiller[0], kp = X.sup(id), O = X.ozet(); el.classList.add('hk', 'son'); fon(X, el, K.sonSahne || 'sorgu'); const orta = h('div.hk-o'), alt = h('div.hk-a'); el.append(orta, alt); let end = null, D = null, P = null, as = 0; audio.sfx('win');
  if (kp?.kisi) { P = portre(X, kp.kisi, { yuz: 'saskin', cls: 'buyuk' }); orta.append(h('div.sn-p', P.el)); } U.damga('Suçlu bulundu', 'yes');
  const L = K.itiraf.map(s => ({ k: s.k || id, ...s })); const kapanis = () => { if (as) return; as = 1; orta.replaceChildren(h('div.kapan.scroll', h('small', `Dosya No ${K.n} kapandı`), h('h2', K.title), arr(K.son).map(t => h('p', doldur(X, t))), K.dosyaNotu && h('div.dn', h('b', 'Dosya notu'), h('p', doldur(X, K.dosyaNotu))), K.iz && h('div.dn.iz', h('b', 'Terzi’nin izi'), h('p', doldur(X, K.iz.m))))); end = U.ikili('son', 'Dosyayı kapat', { ic: 'folder' }); alt.replaceChildren(h('div.sn-o', stars(O.stars, 3, 30), h('span', `Güven ${Math.max(0, 5 - O.gk)}/5 • İpucu ${O.ip}`)), end.el); audio.sfx('star'); };
  if (X.hazir('son', X.role)) kapanis(); else D = diyalog(X, U, alt, L, kapanis, s => { if (s.k === id && P) P.set(s.yuz || 'normal'); });
  return { el, hazir: kp?.kisi ? kisiYukle(X.M, kp.kisi, true) : Promise.resolve(), frame() { }, refresh() { end?.ciz(); }, atla: () => D?.atla(), get as() { return as; }, destroy() { D?.dur(); }, ipucu() { } };
}
