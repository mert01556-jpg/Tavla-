// Bildirimlerin ekrandaki yüzü: partneri çağırma, çağrının durumu, gelen davet, izin isteme, telefon markasına göre yol gösterme, ayarlar bölümü.
// Mantık: js/core/bildirim.js
import { h, ek } from '../core/util.js';
import { icon, btn, ibtn, sheet, toast, avatar, confirmBox, ov, topSheet } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic, shareText } from '../core/native.js';
import { local, defterler } from '../core/store.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { app } from '../core/app.js';
import { bildirim } from '../core/bildirim.js';
import { gameById } from '../games/registry.js';

let cssP; const css = () => cssP ||= new Promise(res => { const l = h('link', { rel: 'stylesheet', href: 'css/bildirim.css' }); l.onload = l.onerror = () => res(); document.head.append(l); setTimeout(res, 1500); });
const kim = () => session.partner?.name || 'Partnerin', eki = t => session.partner?.name ? ek(session.partner.name, t) : { in: 'Partnerinin', i: 'Partnerini', e: 'Partnerine', le: 'Partnerinle' }[t], mesgul = () => ['play', 'count', 'pause'].includes(runtime.phase), sahne = () => document.body.dataset.screen;
const adi = e => e?.yerel.pair?.partner?.name || 'Partnerin';
export const cagirYazisi = () => kim().length > 10 ? 'Partnerini çağır' : `${eki('i')} çağır`;
const metin = () => `${session.me.name} seni DUO: Kalpten Kalbe’de bekliyor! Uygulamayı aç, kendiliğinden bağlanacağız.`;
export async function mesajla() { const r = await shareText(metin()); if (r === 'copied') toast('Mesaj kopyalandı, istediğin yere yapıştırabilirsin', { ic: 'copy' }); else if (!r) toast('Paylaşım açılamadı', { ic: 'triangle-alert' }); }

// ---------- çağırma ----------
/** Partnerin telefonuna davet yolla: {game, level, params}; oyunsuz da olur. O gelince oyun kendiliğinden açılır */
export async function cagir(x = {}) {
  css(); if (!session.paired) return app.go('connect'); if (!navigator.onLine && !session.dev) return toast('Önce internetini aç, sonra çağıralım', { ic: 'wifi-off' }); haptic.ok(); audio.sfx('magic', { vol: .5 }); await bildirim.cagir(x); setTimeout(() => izinSor('cagri'), 5200);
}

const HAL = {
  gidiyor: () => [`${kim()} çağrılıyor`, 'Haber yola çıktı…'], gitti: () => [`${eki('e')} bildirim gitti`, 'Gelince kendiliğinden başlar'], ekranda: () => [`${kim()} DUO’da`, 'Davetin ekranında, bağlanıyorsunuz'],
  yok: () => [`${eki('in')} telefonu şu an ulaşılamıyor`, 'Telefonu ağa gelince haberi düşecek'], kapali: () => [`${eki('in')} bildirimleri kapalı`, 'Mesajla haber verebilirsin'], geliyor: () => [`${kim()} geliyor!`, 'Bağlanıyorsunuz, hazır ol'],
};
let kart = null, kapT = 0;
/** Çağrının kartı: durum değişince açılır, sonra sol kenara küçülür; dokununca yine açılır */
function cagriKarti(d, ac = true) {
  if (!d || d.oyunda) { kart?.remove(); kart = null; return; } const e = defterler.al(d.defter), burada = d.defter === defterler.id, [b, k] = (HAL[d.durum] || HAL.gidiyor)(), g = gameById(d.game);
  if (!kart?.isConnected) { kart = h('div.zb', { role: 'status', onclick: x => { if (kart.classList.contains('dar')) { audio.sfx('pop'); haptic.tap(); genis(); x.stopPropagation(); } } }); ov().append(kart); kart.i = h('span.zb-i'); kart.m = h('div.zb-m'); kart.s = h('div.zb-s'); kart.append(kart.i, kart.m, kart.s); }
  const im = g ? h('img', { src: `assets/art/worlds/${g.id}-s.webp`, alt: '', onerror: x => { x.target.src = `assets/art/worlds/${g.id}.webp`; x.target.onerror = null; } }) : avatar(e?.yerel.pair?.partner, 46), kal = Math.max(0, d.exp - Date.now());
  kart.dataset.hal = d.durum; kart.i.replaceChildren(im, h('i', { class: d.durum })); kart.i.style.setProperty('--ms', kal + 'ms'); kart.i.style.setProperty('--k', (kal / 9e5).toFixed(3)); kart.m.replaceChildren(h('b', b), h('small', g && ['gitti', 'geliyor'].includes(d.durum) ? `${g.title}: ${k[0].toLocaleLowerCase('tr')}${k.slice(1)}` : k));
  kart.s.replaceChildren(...[!burada && btn('Dön', () => import('./kisiler.js').then(m => m.gec(d.defter)), { cls: 'cyan sm' }), burada && ['yok', 'kapali'].includes(d.durum) && ibtn('send', () => mesajla(), { cls: 'zb-ms', aria: 'Mesajla haber ver' }), h('button.zb-x', { 'aria-label': 'Çağrıyı geri al', onclick: x => { x.stopPropagation(); audio.sfx('back'); haptic.tap(); bildirim.iptal(); } }, icon('x', 19))].filter(Boolean));
  if (ac) genis(); else kart.classList.add('dar');
}
function genis() { kart.classList.remove('dar'); clearTimeout(kapT); kapT = setTimeout(() => kart?.classList.add('dar'), 6500); }
const kartGit = () => { clearTimeout(kapT); const k = kart; kart = null; if (k) { k.classList.add('bye'); setTimeout(() => k.remove(), 260); } };

bildirim.on('davet', async (d, neden, eski) => {
  await css(); if (d?.oyunda) { if (neden === 'gitti') toast(`${eki('e')} bildirim gitti, gelince başlarsınız`, { ic: 'bell' }); else if (neden === 'yok') toast(`${eki('in')} telefonu şu an ulaşılamıyor`, { ic: 'bell' }); else if (neden === 'kapali') toast(`${eki('in')} bildirimleri kapalı`, { ic: 'bell' }); return; }
  if (d) { if (neden === 'gitti' || neden === 'geliyor') { audio.sfx(neden === 'geliyor' ? 'star' : 'ok', { vol: .6 }); haptic.ok(); } if (d === bildirim.davet) cagriKarti(d); return; } kartGit(); if (eski?.oyunda) return;
  if (neden === 'geldi') { audio.sfx('win', { vol: .5 }); if (!eski.game) toast(`${kim()} geldi!`, { ic: 'heart' }); } else if (neden === 'sonra') { audio.sfx('back'); toast(`${adi(defterler.al(eski.defter))} şimdi gelemiyor, sonraya bıraktı`, { ic: 'clock', ms: 3600 }); } else if (neden === 'gecti') toast('Çağrının süresi doldu. Dilediğin an yeniden çağırabilirsin.', { ic: 'clock', ms: 3400 });
});
/** O geldiğinde ben bota karşı oynuyorsam önce sor */
bildirim.on('sor', async d => { const g = gameById(d.game); if (!g) return; if (runtime.cur?.hub) return git(d); if (runtime.phase === 'play') runtime.pause(); if (await confirmBox(`${kim()} geldi!`, `${g.title} oynayacaktınız. Bu oyunu bırakıp başlayalım mı?`, { yes: 'Başlayalım', no: 'Birazdan' })) git(d); });
const git = d => { if (!session.online) return toast(`${kim()} yine ayrıldı`, { ic: 'clock' }); if (runtime.active) runtime.leave(true); runtime.play(d.game, d.level, d.params); };
if (bildirim.davet) css().then(() => cagriKarti(bildirim.davet, false));
// Oyun başlayınca kart görünmesin; ekranı kaplayan tek şey oyun olsun
runtime.on('phase', () => kart?.classList.toggle('gizli', runtime.active));

// ---------- gelen davet (uygulama açıkken) ----------
let gelenEl = null, bekleyen = null;
const gelenKapat = () => { const k = gelenEl; gelenEl = null; bekleyen = null; if (k) { k.classList.add('bye'); setTimeout(() => k.remove(), 260); } };
bildirim.on('gelen', async (m, acik) => { if (!m) return gelenKapat(); if (acik) return toast(`${kim()} seni çağırıyor, bağlanıyorsunuz…`, { ic: 'heart' }); await css(); bekleyen = m; gosterGelen(); });
async function gosterGelen() {
  const m = bekleyen; if (!m) return; if (m.exp < Date.now() || !defterler.al(m.defter)) return void (bekleyen = null); if (['play', 'count', 'ready'].includes(runtime.phase) || topSheet() || sahne() === 'connect') { if (runtime.phase === 'play' && !m.fisil) { m.fisil = 1; toast(`${adi(defterler.al(m.defter))} seni çağırıyor. Oyunun bitince daveti burada`, { ic: 'bell', ms: 3600 }); haptic.tap(); } return setTimeout(gosterGelen, 2000); } bekleyen = null; // oyun ortasında kart açılmaz: küçük bir haber, kart oyundan sonra
  const e = defterler.al(m.defter), g = gameById(m.game), K = await import('./kisiler.js'); await K.kisiCss(); for (const x of document.querySelectorAll('.ks-z')) x.remove(); gelenEl?.remove();
  const k = gelenEl = h('div.zg', { role: 'alertdialog', 'aria-label': `${adi(e)} seni çağırıyor`, style: { '--c': K.etiket(e).c } }, g && h('div.zg-r', { style: { backgroundImage: `url(assets/art/banner/${g.id}.webp)` } }), h('div.zg-g', K.yuz(e, 54), h('div.grow', h('b', `${adi(e)} seni çağırıyor`), h('small', g ? `${g.title} oynamak istiyor` : 'DUO’da seni bekliyor'))), h('div.row', btn('Şimdi değil', () => { bildirim.yanitla(false); gelenKapat(); }, { cls: 'ghost grow' }), btn(g ? 'Kabul et' : 'Yanına geç', () => { bildirim.yanitla(true); gelenKapat(); gidis(m); }, { cls: 'primary grow', ic: 'heart' })));
  ov().append(k); audio.sfx('magic'); haptic([14, 60, 14, 200, 14, 60, 14]); setTimeout(() => gelenEl === k && gelenKapat(), Math.min(45000, Math.max(8000, m.exp - Date.now())));
}
bildirim.on('mesaj', async (id, m, e) => { const son = m.l?.[m.l.length - 1]?.x; toast(`${adi(e)}: ${String(son || 'sana yazdı').slice(0, 70)}`, { ic: 'message-circle', ms: 3800 }); });

// ---------- bildirime dokununca ----------
/** Çağıran kişinin yanına git ve onu bekle */
async function gidis(m) {
  const id = m.defter; if (id !== defterler.id) { const K = await import('./kisiler.js'); if (!await K.gec(id)) return; } if (runtime.active && !runtime.cur?.solo && !runtime.cur?.hub) return; if (session.online) return;
  const g = gameById(m.game), s = h('p.dim.center', 'Bağlantı kuruluyor…'), cag = btn('Ben de onu çağırayım', () => { S.close(); cagir({ game: m.game, level: m.level || 0 }); }, { cls: 'primary block', ic: 'bell' }); cag.hidden = true;
  const S = sheet((el, close) => [h('div.zb-git', g ? h('img', { src: `assets/art/worlds/${g.id}.webp`, alt: '' }) : avatar(session.partner, 96), h('h3', `${eki('in')} yanına gidiyorsun`), s, h('span.zb-nk', h('i'), h('i'), h('i'))), h('div.col', { style: { gap: '10px', marginTop: '14px' } }, cag, btn('Vazgeç', () => close(), { cls: 'ghost block' }))], { mid: true, onClose: () => { off.forEach(f => f()); clearTimeout(t); } });
  const off = [session.on('online', () => S.close()), runtime.on('enter', () => S.close()), session.on('defter', () => S.close())], t = setTimeout(() => { s.textContent = `${kim()} şu an uygulamada değil. Geldiğini ona haber verdik, dönünce başlarsınız.`; cag.hidden = false; }, 18000);
}
bildirim.on('acilis', async a => {
  if (['deneme'].includes(a.t)) return; const once = defterler.id; if (a.defter !== once && !app.cur && local.get('onboarded')) await session.gec(a.defter); // açılış sahnesi sürerken: ana ekran doğrudan o kişiyle kurulsun
  let n = 0; while ((!app.cur || document.documentElement.classList.contains('ac')) && n++ < 300) await new Promise(r => setTimeout(r, 100)); if (!defterler.al(a.defter) || sahne() === 'welcome') return; await css();
  if (a.t === 'mesaj') { if (a.defter !== defterler.id) return void (await import('./kisiler.js')).gec(a.defter, { ekran: 'voice' }); if (!runtime.active) app.go('voice', {}, { tab: true }); return; }
  if (a.t === 'davet') return gidis(a); if (a.defter !== defterler.id) (await import('./kisiler.js')).gec(a.defter); else if (a.t === 'kacan' && !session.online && !runtime.active) app.go('levels', { game: a.game || 'tavla' });
});

// ---------- izin ----------
const DERIN = 5 * 864e5;
/** Uygun anda, en çok üç kez ve aralıklı sorar. neden: 'cagri' | 'esles' | 'acilis' | 'ayar' (ayardan: her zaman) */
export async function izinSor(neden) {
  const d = bildirim.durum(); if (!d || d.izin === 'granted') return; const s = local.get('zilSor', { n: 0, t: 0 }); if (neden !== 'ayar') { if (!session.paired || s.n >= 3 || Date.now() - s.t < DERIN || topSheet() || runtime.active || document.hidden || !['home', 'levels', 'world', 'voice', 'connect'].includes(sahne()) || document.documentElement.classList.contains('ac')) return; }
  if (d.izin === 'denied') { if (neden === 'ayar') bildirim.ac('bildirim'); return; } await css(); local.set('zilSor', { n: s.n + 1, t: Date.now() }); let evet = false;
  sheet((el, close) => [h('div.zb-iz', h('div.zb-tel', avatar(session.partner || { name: '?' }, 50), h('span', h('b', `${kim()} seni çağırıyor`), h('small', 'Tavla için meydan okuyor')), h('i', icon('bell', 20))), h('h3', `${kim()} çağırınca haberin olsun mu?`), h('p.dim', 'DUO kapalıyken de telefonun haber verir; dokununca doğrudan yanına gidersin. Yalnız davetler ve mesajlar, reklam yok.')),
    h('div.col', { style: { gap: '10px', marginTop: '18px' } }, btn('Haber ver', () => { evet = true; close(); bildirim.izin(); }, { cls: 'primary block', ic: 'bell' }), btn('Şimdi değil', () => close(), { cls: 'ghost block' }))], { cls: 'zb-izs' }); void evet;
}
let sonIzin = bildirim.durum()?.izin;
bildirim.on('durum', t => { const d = bildirim.durum(); if (!d) return; const eski = sonIzin; sonIzin = d.izin; if (d.izin === 'granted' && eski && eski !== 'granted') { toast('Bildirimler açık, artık haberin olur', { ic: 'bell' }); audio.sfx('ok'); if (d.marka && !d.pil && !local.get('zilRehber')) setTimeout(() => !topSheet() && !runtime.active && rehber(true), 1500); } else if (t === 'izin' && d.izin === 'denied') toast('Bildirimler kapalı kaldı. Ayarlar’dan dilediğin an açabilirsin.', { ic: 'bell', ms: 3400 }); });
session.on('paired', () => setTimeout(() => izinSor('esles'), 9000)); setTimeout(function bak() { if (document.documentElement.classList.contains('ac') || !app.cur) return setTimeout(bak, 1500); setTimeout(() => izinSor('acilis'), 3500); }, 4000);

// ---------- markaya göre yol gösterme ----------
const REHBER = {
  xiaomi: ['Xiaomi, Redmi ve POCO', ['Aşağıdaki düğmeyle açılan listede DUO’yu bul, “Otomatik başlat”ı aç.', 'Uygulama bilgisi → Pil tasarrufu → “Kısıtlama yok”u seç.']], samsung: ['Samsung', ['Pil sayfasında “Arka plan kullanım sınırları”na gir.', '“Asla uykuya geçmeyen uygulamalar” listesine DUO’yu ekle.']],
  huawei: ['Huawei', ['Açılan listede DUO’yu bul, “Otomatik yönet”i kapat.', 'Çıkan üç düğmeyi de açık bırak.']], honor: ['Honor', ['Açılan listede DUO’yu bul, “Otomatik yönet”i kapat.', 'Çıkan üç düğmeyi de açık bırak.']],
  oppo: ['Oppo, realme ve OnePlus', ['Açılan listede DUO’nun otomatik başlamasına izin ver.', 'Uygulama bilgisi → Pil → “Arka planda çalışmaya izin ver”i aç.']], vivo: ['vivo', ['Açılan listede DUO’nun arkada başlamasına izin ver.', 'Pil → “Arka planda yüksek güç tüketimi” içinde DUO’yu aç.']],
};
export async function rehber(ilk) {
  await css(); const d = bildirim.durum(); if (!d) return; local.set('zilRehber', 1); const [ad, L] = REHBER[d.marka] || ['Telefonun', ['Uygulama bilgisi → Pil bölümüne gir.', 'DUO için “Sınırsız” ya da “Kısıtlanmamış”ı seç.']];
  sheet((el, close) => [h('h3', ilk ? 'Bir küçük adım daha' : 'Haber gelmiyorsa'), h('p.dim', `${ad === 'Telefonun' ? 'Bazı telefonlar' : ad + ' telefonları'} pil kazanmak için kapalı uygulamaları susturur. Bir kez ayarlayınca davetler zamanında gelir.`), h('ol.zb-ol', L.map((t, i) => h('li', h('i', i + 1), h('span', t)))), h('div.col', { style: { gap: '10px', marginTop: '16px' } }, REHBER[d.marka] && btn('Ayarı aç', () => bildirim.ac('marka'), { cls: 'primary block', ic: 'settings' }), btn('Uygulama bilgisi', () => bildirim.ac('pil'), { cls: (REHBER[d.marka] ? 'ghost' : 'primary') + ' block', ic: 'info' }), btn(ilk ? 'Sonra bakarım' : 'Tamam', () => close(), { cls: 'ghost block' }), h('p.zb-not', 'Adlar telefonun sürümüne göre biraz değişebilir.'))]);
}

// ---------- deneme ----------
async function dene() {
  await css(); const satir = (ic, ad) => { const s = h('small', '…'), el = h('div.zb-dn', { dataset: { hal: 'bek' } }, icon(ic, 24), h('span.grow', h('b', ad), s), h('i')); return { el, yaz: (hal, t) => { el.dataset.hal = hal; s.textContent = t; } }; }, a = satir('smartphone', 'Bu telefon'), b = session.paired && satir('user', `${eki('in')} telefonu`);
  sheet((el, close) => [h('h3', 'Bildirim denemesi'), h('div.col', { style: { gap: '10px', margin: '14px 0 18px' } }, a.el, b && b.el), btn('Tamam', () => close(), { cls: 'cyan block' })]); a.yaz('bek', 'Örnek bildirim yollanıyor…'); b && b.yaz('bek', 'Aranıyor…');
  const d = bildirim.durum(), g = bildirim.dene(); setTimeout(() => a.yaz(g ? 'ok' : 'kotu', g ? 'Çalışıyor. Yukarıda örneğini görmüş olmalısın.' : d?.izin === 'granted' ? '“Oyun davetleri” kanalı kapalı. Sistem ayarlarından aç.' : 'Bildirim izni kapalı.'), 700);
  if (b) { const r = await bildirim.yokla(); b.yaz(r === 'gosterildi' || r === 'ekranda' ? 'ok' : r === 'kapali' ? 'kotu' : 'bek2', { gosterildi: 'Ulaşılıyor. DUO kapalıyken de haberi olur.', ekranda: `${kim()} şu an DUO’da.`, kapali: 'Ulaşılıyor ama bildirimleri kapalı. Ayarlardan açması gerek.' }[r] || 'Şu an ulaşılamıyor. Kapalı, ağsız ya da eski sürümde olabilir.'); }
}

// ---------- ayarlar ----------
/** Ayarlar ekranının “Bildirimler” satırları (settings.js). → {satirlar, birak} */
export function ayarSatirlari(toggle) {
  if (!bildirim.var) return { satirlar: [], birak() {} }; css(); const s = h('small'), son = h('span.zb-et'), bas = h('button.st-l', { onclick: () => { audio.sfx('tap'); haptic.tap(); const d = bildirim.durum(); if (d.izin === 'granted') bildirim.ac(d.davet ? 'bildirim' : 'davet'); else izinSor('ayar'); } }, icon('bell', 22), h('span.grow', 'Davet ve mesaj bildirimleri', s), son);
  const ks = h('small'), tg = toggle(bildirim.kapaliyken, v => { local.set('kapaliZil', v); ciz(); }, 'Kapalıyken de haber ver'), kap = h('div.st-l', { onclick: () => tg.click() }, icon('moon', 22), h('span.grow', 'Kapalıyken de haber ver', ks), tg);
  const li = (ic, t, a, f) => h('button.st-l', { onclick: () => { audio.sfx('tap'); haptic.tap(); f(); } }, icon(ic, 22), h('span.grow', t, h('small', a)), icon('chevron-right', 18));
  const ciz = () => { const d = bildirim.durum() || {}, ok = d.izin === 'granted'; s.textContent = !ok ? d.izin === 'prompt' ? 'Dokun, izin ver' : 'Telefonunun ayarlarından kapalı, dokun ve aç' : !d.davet ? '“Oyun davetleri” kapatılmış, dokun ve aç' : !d.mesaj ? 'Davetler açık, mesajlar kapalı' : 'Ses ve görünüş için dokun'; son.textContent = ok && d.davet ? 'Açık' : 'Kapalı'; son.classList.toggle('on', !!(ok && d.davet)); kap.classList.toggle('sonuk', !ok); ks.textContent = !bildirim.kapaliyken ? 'Yalnız DUO açıkken ya da yeni kapanmışken haber gelir' : d.kisitli ? 'Telefonun DUO’yu arkada kısıtlıyor' : 'Küçük, şifreli bir hat açık kalır, pili az harcar'; };
  ciz(); const off = bildirim.on('durum', ciz); return { satirlar: [bas, kap, li('smartphone', 'Bildirimi dene', 'İki telefonda da çalışıyor mu bak', dene), li('battery-medium', 'Haber gelmiyorsa', 'Telefonunun pil ayarı', () => rehber())], birak: off };
}
