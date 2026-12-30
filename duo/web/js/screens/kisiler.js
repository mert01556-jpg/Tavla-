// Kişiler: her kişinin ayrı defteri (sohbet, albüm, puan, ada). Defter değiştirme, etiketleme, çıkarma; başka defterdeki kişi gelince çıkan kart.
import { h, ek, fmt, dayKey, daysBetween } from '../core/util.js';
import { icon, btn, ibtn, sheet, avatar, toast, ov, topSheet } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { blobs, defterler } from '../core/store.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { app } from '../core/app.js';
import { zil } from '../core/zil.js';
import { holdBtn } from './lf-kit.js';
import { lifeSky } from './sh-sky.js';

export const TURLER = [
  { id: 'partner', ad: 'Partnerim', ic: 'heart', c: '#ff8fc4' }, { id: 'es', ad: 'Eşim', ic: 'gem', c: '#ffd27a' }, { id: 'anne', ad: 'Annem', ic: 'flower-2', c: '#ffa9c6' }, { id: 'baba', ad: 'Babam', ic: 'award', c: '#7fc4ff' },
  { id: 'kardes', ad: 'Kardeşim', ic: 'smile', c: '#8ce6b0' }, { id: 'dost', ad: 'Dostum', ic: 'star', c: '#ffbf74' }, { id: 'cocuk', ad: 'Çocuğum', ic: 'rocket', c: '#b9a4ff' }, { id: 'aile', ad: 'Ailemden', ic: 'house', c: '#6fdcf5' },
];
const BOS = { id: null, ad: 'Etiketsiz', ic: 'user', c: '#a9b2e8' };
/** Defterin etiketi: {ad, ic, c}. Kendi yazılan ad önce gelir */
export const etiket = e => { const t = TURLER.find(x => x.id === e?.tur) || BOS; return e?.ad ? { ...t, ad: e.ad } : t; };
export const esli = e => defterler.esli(e);
export const kisiAdi = e => e?.yerel.pair?.partner?.name || (defterler.kisili(e) ? 'Eski defterin' : 'Boş defter');
/** Başka defterdeki kişinin yüzü: fotoğrafı kendi deposundan okunur */
export function yuz(e, size = 54) {
  const p = e.yerel.pair?.partner, a = p?.avatar, el = avatar(p ? { ...p, avatar: String(a).startsWith('blob:') && e.id !== defterler.id ? '' : a } : { name: '?' }, size); el.style.setProperty('--ring', etiket(e).c); if (!p) el.replaceChildren(icon('notebook-pen', Math.round(size * .46)));
  if (e.id !== defterler.id && String(a).startsWith('blob:')) blobs.disari(defterler.blobName(e.id), a.slice(5)).then(v => { if (v) { el.textContent = ''; el.style.backgroundImage = `url(${v})`; } }).catch(() => {}); return el;
}
let cssP; const css = () => cssP ||= new Promise(res => { const l = h('link', { rel: 'stylesheet', href: 'css/kisiler.css' }); l.onload = l.onerror = () => res(); document.head.append(l); setTimeout(res, 1500); });
const once = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 6e4); return m < 2 ? 'şimdi' : m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} saat önce` : m < 43200 ? `${Math.round(m / 1440)} gün önce` : `${Math.round(m / 43200)} ay önce`; };

export const kisiCss = css;

/** Deftere geç ve ana ekranı onunla kur */
export async function gec(id, { ekran = 'home' } = {}) {
  const e = defterler.al(id); if (!e) return false; if (id === defterler.id) { app.go(ekran, {}, { root: ekran === 'home' }); return true; }
  audio.sfx('page'); haptic.ok(); if (!await session.gec(id)) return false; await app.go(ekran, {}, { root: ekran === 'home' }); toast(e.yerel.pair?.partner ? `${ek(kisiAdi(e), 'in')} defteri açık` : 'Boş defter açık', { ic: 'book-open' }); return true;
}

// ---------- etiket ----------
/** Kişi senin neyin? Hazır etiketler ya da kendi sözün */
export function etiketSheet(id, done) {
  css(); let e = defterler.al(id); if (!e) return; let tur = e.tur, ad = e.ad || '';
  return sheet((el, close) => {
    const inp = h('input.input', { value: ad, maxLength: 14, placeholder: 'Ya da kendin yaz', 'aria-label': 'Kendi etiketin', autocomplete: 'off', oninput: () => { ad = inp.value; } }), L = h('div.ks-tl');
    const ciz = () => L.replaceChildren(...TURLER.map(t => h('button.ks-t', { class: t.id === tur ? 'on' : '', 'aria-pressed': t.id === tur, style: { '--c': t.c }, onclick: () => { tur = t.id; ad = inp.value = ''; audio.sfx('pop'); haptic.tap(); ciz(); } }, icon(t.ic, 24), h('span', t.ad)))); ciz();
    return [h('h3', e.yerel.pair?.partner ? `${kisiAdi(e)} senin neyin?` : 'Bu defter kimin?'), h('p.dim', 'Yalnız sende görünür, karşı tarafa gitmez.'), h('div.scroll', L, inp), h('div.row', { style: { marginTop: '14px' } }, btn('Vazgeç', () => close(), { cls: 'ghost grow' }), btn('Kaydet', () => { defterler.yaz(id, { tur, ad: ad.trim() }); audio.sfx('ok'); close(); done?.(); }, { cls: 'primary grow' }))];
  });
}

// ---------- çıkarma ----------
export function cikarSheet(id, done) {
  css(); const e = defterler.al(id); if (!e) return; const ad = kisiAdi(e), kisi = !!e.yerel.pair?.partner, bagli = defterler.bagli(e);
  const bitir = async (sil, close) => { close(); const ok = await session.cikar(id, sil); if (ok) { audio.sfx('whoosh'); toast(sil ? 'Defter bu telefondan silindi' : `${kisi ? ek(ad, 'le') : 'Bu kişiyle'} bağ kaldırıldı, defteri duruyor`, { ic: sil ? 'trash-2' : 'unlink', ms: 3400 }); } done?.(ok); };
  sheet((el, close) => [h('h3', kisi ? `${ad} kişilerden çıksın mı?` : 'Bu defter silinsin mi?'), h('p.dim', bagli ? 'Telefonlarınız artık birbirini aramaz. Defterinize ne olsun?' : 'Bu kişiyle bağınız zaten kaldırılmış.'),
    h('div.col', { style: { gap: '10px', marginTop: '16px' } }, bagli && h('button.ks-sec', { onclick: () => { audio.sfx('tap'); haptic.tap(); bitir(false, close); } }, icon('book-open', 24), h('span', h('b', 'Defter kalsın'), h('small', 'Sohbet, anılar ve puanlar burada durur. Yeniden eşleşirseniz kaldığınız yerden sürer.'))),
      h('div.ks-sec.sil', icon('trash-2', 24), h('span', h('b', 'Defteri de sil'), h('small', `Bu telefondaki sohbet, fotoğraflar, puanlar ve ada geri gelmez. ${kisi ? ek(ad, 'in') + ' telefonundakiler onda kalır.' : ''}`))), holdBtn('Silmek için basılı tut', () => bitir(true, close), { cls: 'primary block' }), btn('Vazgeç', () => close(), { cls: 'ghost block' }))]);
}

/** Bir kişinin sayfası */
function kisiSheet(id, ciz) {
  const e = defterler.al(id); if (!e) return; const t = etiket(e), o = defterler.ozet(id), bagli = defterler.bagli(e), acik = id === defterler.id, kisi = !!e.yerel.pair?.partner, st = (v, l) => h('div.cs-s', h('b', v), h('span', l));
  sheet((el, close) => [h('div.ks-bas', yuz(e, 78), h('h3', kisiAdi(e)), h('span.ks-et', { style: { '--c': t.c } }, icon(t.ic, 16), t.ad)),
    h('div.cs-grid', st(fmt(o.seviye), 'Ortak seviye'), st(fmt(o.oyun), 'Oyun'), st(fmt(o.ani), 'Anı'), st(fmt(o.mesaj), 'Mesaj')),
    h('div.col', !acik && btn(bagli ? 'Bu defteri aç' : 'Defterine bak', () => { close(); gec(id); }, { cls: 'primary block', ic: 'book-open' }), !bagli && kisi && btn('Yeniden bağla', () => { close(); app.go('connect', { yeni: 1, defter: id }); }, { cls: 'cyan block', ic: 'link' }), btn('Etiketi değiştir', () => { close(); etiketSheet(id, ciz); }, { cls: 'ghost block', ic: 'pencil' }), (defterler.kisili(e) || defterler.liste.length > 1) && btn(kisi ? 'Kişiyi çıkar' : 'Defteri sil', () => { close(); cikarSheet(id, ciz); }, { cls: 'ghost block', ic: 'unlink' }))]);
}

export const kisiEkle = () => { if (!defterler.sigar()) return toast('En çok 12 defter tutulabilir. Kullanmadığın birini silebilirsin.', { ic: 'info', ms: 3600 }); app.go('connect', { yeni: 1 }); };
/** Defterleri yan yana gösteren dar şerit (bağlantı sayfası) */
export function kisiSeridi(kapat) { css(); const L = defterler.liste.filter(e => defterler.kisili(e)); return h('div.ks-se', L.map(e => h('button', { class: (e.id === defterler.id ? 'on ' : '') + (zil.burada(e.id) ? 'bur' : ''), 'aria-label': `${kisiAdi(e)}, ${etiket(e).ad}`, onclick: () => { kapat?.(); if (e.id !== defterler.id) gec(e.id); } }, yuz(e, 50), h('span', kisiAdi(e)))), h('button.art', { 'aria-label': 'Kişi ekle', onclick: () => { audio.sfx('tap'); haptic.tap(); kapat?.(); kisiEkle(); } }, h('i', icon('plus', 24)), h('span', 'Ekle'))); }

export async function mount(el, params, app) {
  await css(); const list = h('div.ks-l'), sc = h('div.scroll.fill.ks-sc'), stop = [lifeSky(el, 'settings', { scroll: sc })];
  const kart = e => {
    const t = etiket(e), o = defterler.ozet(e.id), acik = e.id === defterler.id, bagli = defterler.bagli(e), burada = !acik && zil.burada(e.id), kisi = defterler.kisili(e), gun = o.since ? daysBetween(o.since, dayKey()) + 1 : 0;
    const durum = acik ? session.online ? ['on', 'Bağlısınız'] : bagli ? ['wait', 'Bekleniyor'] : kisi ? ['', 'Bağ kaldırılmış'] : ['', 'Henüz kimse yok'] : burada ? ['on', 'Seni bekliyor'] : bagli ? ['', once(o.son || e.t)] : ['', 'Bağ kaldırılmış'];
    return h('div.ks-k', { class: (acik ? 'acik ' : '') + (burada ? 'bur ' : '') + (bagli || acik ? '' : 'kop'), style: { '--c': t.c } }, h('button.ks-g', { 'aria-label': `${kisiAdi(e)} defterini aç`, onclick: () => acik ? kisiSheet(e.id, ciz) : gec(e.id) }, yuz(e, 60), h('span.grow', h('b', kisiAdi(e)), h('span.ks-et', { style: { '--c': t.c } }, icon(t.ic, 15), t.ad), h('small', `Seviye ${o.seviye}`, o.ani ? ` • ${fmt(o.ani)} anı` : '', gun > 0 && esli(e) ? ` • ${fmt(gun)}. gün` : ''), h('em', { class: durum[0] }, h('i'), durum[1]))),
      acik && h('span.ks-ac', 'Açık'), ibtn('sliders-horizontal', () => kisiSheet(e.id, ciz), { aria: `${kisiAdi(e)}: ayrıntılar` }));
  };
  let tm; const ciz = () => list.replaceChildren(...defterler.liste.map(kart)), sonra = () => { tm ||= setTimeout(() => { tm = 0; ciz(); }, 120); };
  sc.append(h('p.dim.ks-a', 'Her kişinin defteri ayrıdır. Sohbetiniz, anılarınız, puanlarınız ve adanız yalnız o kişiyle ortaktır, başkasına gitmez.'), list, btn('Kişi ekle', kisiEkle, { cls: 'primary block', ic: 'plus' }), h('p.ks-n', icon('bell', 18), 'Telefonun aynı anda bir kişiyle bağlanır. Başka defterdeki biri DUO’yu açınca ya da seni oyuna çağırınca haberin olur.'));
  el.append(sc, h('div.topbar.ks-top', ibtn('chevron-left', () => app.back(), { aria: 'Geri', sfx: 'back' }), h('h2', 'Kişiler'))); ciz();
  stop.push(session.on('status', sonra), session.on('partner', sonra), session.on('defter', sonra), session.on('blob', sonra), defterler.on('liste', sonra), zil.on('degisti', sonra), () => clearTimeout(tm)); return () => stop.forEach(f => f());
}

// ---------- kapı zili kartı ----------
let kartEl = null, sirada = null;
/** Başka defterdeki biri uygulamaya girdi. Oyun akarken beklenir, sonra gösterilir */
export async function haber(x) {
  const e = defterler.al(x.defter); if (!e || x.defter === defterler.id) return; await css(); if (['play', 'count', 'ready'].includes(runtime.phase) || topSheet() || document.body.dataset.screen === 'connect') { sirada = x; return; } if (document.body.dataset.screen === 'kisiler') return void (sirada = null); /* orada zaten görünüyor */
  sirada = null; kartEl?.remove(); const t = etiket(e), kap = () => { if (!k.isConnected) return; k.classList.add('bye'); setTimeout(() => k.remove(), 260); }, k = kartEl = h('div.ks-z', { role: 'status', style: { '--c': t.c } }, yuz(e, 46), h('div.grow', h('b', kisiAdi(e)), h('small', 'DUO’da, seni bekliyor')), btn('Yanına geç', () => { kap(); gec(e.id); }, { cls: 'cyan sm' }), h('button.ks-x', { 'aria-label': 'Kapat', onclick: () => { audio.sfx('back'); kap(); } }, icon('x', 18)));
  ov().append(k); audio.sfx('magic', { vol: .5 }); haptic([14, 60, 14]); setTimeout(kap, 9000);
}
setInterval(() => { if (!sirada) return; if (!zil.burada(sirada.defter)) sirada = null; else haber(sirada); }, 2000);

/** Doğru odadaki telefon tanınmadı: kişi telefonunu değiştirmiş olabilir. Yanıt gelmeden hiçbir şey paylaşılmaz */
export async function yabanciSor(y) {
  await css(); const e = defterler.aktif, bilinen = kisiAdi(e); let karar = false;
  const s = sheet((el, close) => [h('div.ks-bas', avatar(y, 78), h('h3', 'Tanımadığımız bir telefon')), h('p.dim.center', `${ek(bilinen, 'in')} defterine yeni bir telefondan bağlanılmak isteniyor${y.name && y.name !== bilinen ? `. Adı “${y.name}”` : ''}. ${bilinen} telefonunu yenilediyse ya da DUO’yu baştan kurduysa sorun yok.`), h('div.col', { style: { marginTop: '16px' } }, btn(`Evet, bu ${bilinen}`, () => { karar = true; close(); }, { cls: 'primary block', ic: 'check' }), btn('Hayır, bağlanma', () => close(), { cls: 'ghost block' }))], { mid: true, lock: true, onBack: () => s.close(), onClose: () => { if (session.yabanci === y) session.kabul(karar); } });
}
