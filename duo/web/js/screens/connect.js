// Eşleşme: oda kur (kod + QR) / koda katıl (tuş takımı + kamera) → iki ip birleşir. Eşleşmişse bağlantı yönetimi.
// params: {yeni:1} eşleşmiş olsa bile kişi ekleme akışı, {defter:id} bağı kopmuş bir kişiyi yeniden bağlama, {game, level} eşleşince oyuna geç
import { h, ek } from '../core/util.js';
import { icon, btn, ibtn, avatar, sheet, confirmBox, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic, keepAwake, canShareApk, shareApk } from '../core/native.js';
import { store, local, defterler } from '../core/store.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { qrcode } from '../../vendor/qrcode.mjs';
import { Sky, burst } from './sh-sky.js';
import { heroArt } from './sh-logo.js';
import { cagir, cagirYazisi } from './sh-bildirim.js';
import { fitName, connState, pName, pEk, partnerCard, pairThreads, inviteText, doShare, launch } from './sh-lib.js';
import { pairOrder } from './sh-couple.js';
import { sinceSheet, togetherText } from './sh-form.js';
import { css as lifeCss } from './lf-kit.js';
import { etiket, etiketSheet, kisiAdi, yuz, cikarSheet, kisiEkle, kisiCss, esli } from './kisiler.js';

const pretty = c => c.slice(0, 3) + ' ' + c.slice(3);
export function mount(el, p, app) {
  const sky = new Sky(el, { c1: '#6fdcf5', c2: '#ff8fc4', sky: ['#0b1238', '#2a1650'] }), body = h('div.cnx'); el.append(body); audio.music?.('menu', { vol: .7 });
  lifeCss(); kisiCss(); const ek_ = !!p.yeni, hedef = p.defter && defterler.al(p.defter);
  let view = '', off = [], tm = [], stopScan = null; const later = (ms, f) => tm.push(setTimeout(f, ms));
  const show = (name, ...kids) => { tm.forEach(clearTimeout); tm = []; stopScan?.(); view = name; body.replaceChildren(h('div.cn-v', { class: name }, ...kids)); };
  const head = (t, back) => h('div.topbar', ibtn('chevron-left', back, { aria: 'Geri', sfx: 'back' }), h('h2', t));
  const home = () => app.go('home', {}, { root: true });
  /** Yarım bırakılan eşleşmeden sonra açık defterin kişisine geri dön */
  const geriBagla = () => { if (session.pairCode) session.close(); if (session.paired && !session.link) session.resume(); };
  const cancel = () => { keepAwake(false); const c = local.get('roomCode'); if (c) local.set('roomCode', { ...c, quiet: true }); geriBagla(); choice(); };
  const sendApk = () => canShareApk && btn('Uygulamayı partnerine gönder', () => shareApk(), { cls: 'ghost block', ic: 'share-2' });
  const net = () => navigator.onLine || session.dev, up = () => session.dev || session.link?.channels?.some(c => c.up);

  // ---------- seçim ----------
  function choice() {
    show('choice', head(hedef ? 'Yeniden bağlan' : ek_ ? 'Kişi ekle' : 'Partnerine bağlan', ek_ ? () => app.back() : home), h('div.scroll.grow.cn-s', heroArt(),
      h('button.big-c.a', { onclick: () => { audio.sfx('pop'); haptic.tap(); host(); } }, h('span', icon('house', 30)), h('div', h('b', 'Oda kur'), h('p', ek_ ? 'Kodu sen al, ona gönder' : 'Kodu sen al, partnerine gönder')), icon('chevron-right', 22)),
      h('button.big-c.b', { onclick: () => { audio.sfx('pop'); haptic.tap(); join(); } }, h('span', icon('key-round', 30)), h('div', h('b', 'Koda katıl'), h('p', 'Kodu yaz ya da QR’ı okut')), icon('chevron-right', 22)),
      h('p.cn-n', icon('info', 17), hedef ? `${kisiAdi(hedef)} ile kaldığınız defterden sürersiniz.` : ek_ ? 'Ona ayrı bir defter açılır. Öbür kişilerle olan sohbetin, anıların ve puanların ona gitmez.' : 'Bir kez eşleşmeniz yeter. Sonraki açılışlarda telefonlarınız kendiliğinden bağlanır.'), sendApk(),
      !ek_ && btn('Şimdilik tek başıma dene', home, { cls: 'ghost block', ic: 'bot' })));
  }
  /** Bekleme çubuğu: ipler + durum + 40 sn sonra ipuçları */
  function waiting(role, tips) {
    const line = h('b'), sub = h('p.dim'), tip = h('div.cn-tips', { hidden: true }), th = h('div.cn-th', avatar(session.me, 54), pairThreads('search'), h('div.avatar.q', icon('heart', 24))); if (role === 'B') th.append(th.firstChild), th.prepend(th.querySelector('.q')), th.insertBefore(th.querySelector('.pth'), th.lastChild);
    const box = h('div.cn-w', th, line, sub, tip); let t0 = Date.now();
    const draw = () => { const s = (Date.now() - t0) / 1000; if (!net()) { line.textContent = 'İnternet bağlantısı yok'; sub.textContent = 'Wi-Fi’ı ya da mobil veriyi aç; aramaya kendiliğinden devam edeceğiz.'; }
      else if (session.status === 'pairing') { line.textContent = 'Birbirinizi buldunuz!'; sub.textContent = 'Son dokunuşlar yapılıyor…'; } else if (!up() && s > 9) { line.textContent = 'Buluşma noktasına ulaşılamıyor'; sub.textContent = 'İnternetin zayıf olabilir. Denemeyi sürdürüyoruz.'; }
      else { line.textContent = role === 'A' ? 'Partnerin bekleniyor…' : 'Oda aranıyor…'; sub.textContent = role === 'A' ? 'Bu ekran açık kalsın.' : 'Partnerinin ekranı açık olmalı.'; }
      if (s > 40 && tip.hidden && session.status !== 'pairing') { tip.hidden = false; tip.append(h('b', 'Hâlâ buluşamadınız mı?'), h('ul', tips.map(t => h('li', t)))); tip.scrollIntoView({ behavior: 'smooth', block: 'end' }); } }; draw(); let on = false; const iv = setInterval(() => { if (box.isConnected) on = true; else if (on) return clearInterval(iv); draw(); }, 700); off.push(() => clearInterval(iv)); return box;
  }
  // ---------- kurucu ----------
  function host(fresh) {
    const old = local.get('roomCode'), code = session.host(!fresh && old && Date.now() - old.t < 12e5 ? old.c : undefined); local.set('roomCode', { c: code, t: Date.now() }); keepAwake(true); // kodu paylaşırken uygulama kapansa bile aynı oda açılır
    const msg = `DUO: Kalpten Kalbe’de seni bekliyorum! Uygulamada “Koda katıl”a dokun ve şu kodu gir: ${pretty(code)}`;
    show('host', head('Odan hazır', cancel), h('div.scroll.grow.cn-s', h('p.center.dim', 'Partnerin bu kodu yazsın ya da QR’ı okutsun.'), h('div.code', { 'aria-label': 'Oda kodu ' + pretty(code) }, [...code].map((c, i) => h('b', { style: { '--i': i } }, c))), qr('DUO:' + code),
      btn('Kodu gönder', () => doShare(msg), { cls: 'primary block', ic: 'send' }), sendApk(), waiting('A', ['İki telefonda da internet açık olmalı; aynı ağda olmanız gerekmez.', 'Partnerin “Oda kur” yerine “Koda katıl” seçmeli.', 'VPN ya da reklam engelleyici açıksa kapatıp yeniden deneyin.', 'Hiçbiri olmazsa yeni bir kod alın.']), btn('Yeni kod al', () => { local.set('roomCode', null); host(true); }, { cls: 'ghost block', ic: 'refresh-cw' })));
  }
  function qr(text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return h('div.qr', { role: 'img', 'aria-label': 'QR kodu', html: `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path d="${d}" fill="#141a42"/></svg>` }); }
  // ---------- katılan ----------
  function join(pre = '') {
    let v = pre; const cells = Array.from({ length: 6 }, () => h('i')), box = h('div.cells', cells), draw = () => cells.forEach((c, i) => { c.textContent = v[i] || ''; c.className = i === v.length ? 'cur' : v[i] ? 'on' : ''; });
    const key = k => { if (k === '<') { v = v.slice(0, -1); audio.sfx('back'); } else if (v.length < 6) { v += k; audio.sfx('key'); } haptic.tap(); draw(); if (v.length === 6) later(180, () => v.length === 6 && search(v)); };
    show('join', head('Koda katıl', choice), h('div.cn-j', h('p.center.dim', 'Partnerinin ekranındaki 6 haneli kodu gir.'), box, h('div.pad', ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => h('button', { onclick: () => key(k) }, k)), h('button.ic-k', { 'aria-label': 'QR okut', onclick: () => { audio.sfx('tap'); scan(); } }, icon('scan-line', 26), h('small', 'QR okut')), h('button', { onclick: () => key('0') }, '0'), h('button.ic-k', { 'aria-label': 'Sil', onclick: () => key('<') }, icon('arrow-left', 26), h('small', 'Sil')))));
    draw(); kb = e => { if (view !== 'join') return; if (/^\d$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('<'); };
  }
  let kb = null; const onKey = e => kb?.(e); addEventListener('keydown', onKey);
  function search(code) {
    session.join(code); keepAwake(true); const again = () => { geriBagla(); keepAwake(false); join(); };
    show('search', head('Koda katıl', again), h('div.scroll.grow.cn-s.mid', h('div.code.sm', [...code].map((c, i) => h('b', { style: { '--i': i } }, c))), waiting('B', ['Kod, partnerinin ekranındakiyle aynı mı? Bir rakam bile farklıysa buluşamazsınız.', 'Partnerinin “Odan hazır” ekranı açık kalmalı.', 'İki telefonda da internet açık olmalı.', 'VPN ya da reklam engelleyici açıksa kapatın.']), btn('Kodu yeniden gir', again, { cls: 'ghost block', ic: 'pencil' })));
  }
  let scanning = false; async function scan() {
    if (scanning) return; scanning = true; let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 960 } } }); } catch (e) { toast(e.name === 'NotAllowedError' ? 'Kamera izni verilmedi. Kodu elle yazabilirsin.' : 'Kamera açılamadı. Kodu elle yazabilirsin.', { ic: 'camera' }); return; } finally { scanning = false; }
    if (view !== 'join') return stream.getTracks().forEach(t => t.stop());
    const vid = h('video', { muted: true, playsInline: true }); vid.srcObject = stream; const wrap = h('div.scan', vid, h('div.scan-f', h('i')), h('p', 'Partnerinin ekranındaki QR kodu çerçeveye getir'), btn('Kodu elle yaz', () => stopScan?.(), { cls: 'ghost' })); el.append(wrap); vid.play().catch(() => {});
    let run = true; stopScan = () => { run = false; stopScan = null; stream.getTracks().forEach(t => t.stop()); wrap.remove(); };
    if (!globalThis.jsQR) await new Promise(r => { const s = h('script', { src: 'vendor/jsQR.js' }); s.onload = s.onerror = r; document.head.append(s); });
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    const loop = () => { if (!run) return; if (vid.videoWidth) { const k = Math.min(1, 480 / vid.videoWidth); c.width = vid.videoWidth * k; c.height = vid.videoHeight * k; g.drawImage(vid, 0, 0, c.width, c.height); const r = globalThis.jsQR?.(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' }), m = /DUO:(\d{6})/.exec(r?.data || ''); if (m) { stopScan(); audio.sfx('ok'); haptic.ok(); search(m[1]); return; } } setTimeout(loop, 140); }; loop();
  }
  // ---------- bu telefon kimin? ----------
  /** Buluşulan telefon tanınmıyor ve bu telefonda başka defterler var. Yanıt gelene dek hiçbir kayıt paylaşılmaz */
  function kim(a) {
    keepAwake(true); const ad = a.kisi.name, sec = id => { audio.sfx('ok'); haptic.ok(); session.kimSec(id); bekle(); }, bekle = () => show('kim', head('Eşleşiyorsunuz', cancel), h('div.scroll.grow.cn-s.mid', h('div.cn-w', h('div.cn-th', avatar(session.me, 54), pairThreads('join'), avatar(a.kisi, 54)), h('b', 'Defteriniz hazırlanıyor'), h('p.dim', `${ek(ad, 'da')} telefonunda onaylayınca biter.`))));
    const L = a.adaylar.slice().sort((x, y) => (y === hedef) - (x === hedef) || (kisiAdi(y).toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr')) - (kisiAdi(x).toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr'))), eski = async e => { if (await confirmBox(`${ad}, ${kisiAdi(e)} mi?`, `${kisiAdi(e)} ile olan sohbet, fotoğraflar ve puanların hepsi bu telefona gönderilecek.`, { yes: 'Evet, aynı kişi', no: 'Geri dön' })) sec(e.id); };
    audio.sfx('magic'); show('kim', head('Buluştunuz!', cancel), h('div.scroll.grow.cn-s', h('div.ks-bas', avatar(a.kisi, 96), h('h2', ad), h('p.dim', 'Bu telefonu ilk kez görüyoruz.')), h('button.big-c.b', { onclick: () => { haptic.tap(); sec(null); } }, h('span', icon('user', 30)), h('div', h('b', 'Yeni biri'), h('p', 'Ona ayrı, boş bir defter aç')), icon('chevron-right', 22)),
      h('p.dim', { style: { marginTop: '6px' } }, 'Yoksa tanıdığın biri, telefonunu mu yeniledi?'), h('div.kim-l', L.map(e => h('button', { onclick: () => { audio.sfx('tap'); haptic.tap(); eski(e); } }, yuz(e, 46), h('span.grow', h('b', kisiAdi(e)), h('small', `${etiket(e).ad} • defteriniz kaldığı yerden sürer`)), icon('chevron-right', 20))))));
  }
  // ---------- buluşma anı ----------
  function success() {
    local.set('roomCode', null); keepAwake(false); const [a, b] = pairOrder(); sky.k = 1.15; const since = store.get('since'), line = h('p.gold.since-t', since ? togetherText(since) : '');
    const es = () => esli(), et = h('button.ok-et', { 'aria-label': 'Etiketi değiştir', onclick: () => { audio.sfx('tap'); haptic.tap(); etiketSheet(defterler.id, etYaz); } }), etYaz = () => { const t = etiket(defterler.aktif); et.style.setProperty('--c', t.c); et.replaceChildren(icon(t.ic, 19), h('span', defterler.aktif.tur || defterler.aktif.ad ? t.ad : 'Senin neyin?'), icon('pencil', 15)); if (add && !es()) add.remove(); };
    const add = !since && es() && btn('İlk gününüzü ekleyin', () => sinceSheet(), { cls: 'ghost block', ic: 'calendar-heart' });
    off.push(store.on('since', v => { if (v) { line.textContent = togetherText(v); add && add.remove(); } }));
    show('ok', h('div.grow'), h('div.meet', h('div.mt.l', avatar(a, 108)), pairThreads('join'), h('div.mt.r', avatar(b, 108)), h('i.mt-h', icon('heart', 46))), h('h1.center', { style: fitName(a.name + ' ' + b.name, 316, 36) }, a.name + ' & ' + b.name), h('p.center.cn-ok', 'Artık birbirinize bağlısınız.'), et, line, h('div.grow'),
      h('div.wl-foot', add, btn(p.game ? 'Oyuna geç' : 'Göğümüze çıkalım', () => { audio.sfx('go'); if (p.game) { app.stack = [{ name: 'home', params: {} }]; app.go('levels', { game: p.game }, { replace: true }); if (session.online) launch(p.game, p.level || 1); } else home(); }, { cls: 'primary block big', ic: 'sparkles' })));
    etYaz(); if (!defterler.aktif.tur && !defterler.aktif.ad) later(2300, () => etiketSheet(defterler.id, etYaz));
    later(950, () => { audio.sfx('win'); haptic.big(); const r = body.querySelector('.meet').getBoundingClientRect(), q = el.getBoundingClientRect(); for (const n of [0, 260]) later(n, () => burst(el, q.width / 2, r.top - q.top + r.height / 2, { n: 70, v: 380 })); });
  }
  // ---------- eşleşmiş ----------
  function manage() {
    const th = h('div'), t = h('h1.center'), s = h('p.dim.center'), act = h('div.col');
    const draw = () => { const [a, b] = pairOrder(), c = connState(), on = c.tone === 'on'; th.replaceChildren(h('div.cs-top', h('div.cs-p', { class: on || session.side === 'A' ? '' : 'away' }, avatar(a, 88), h('b', { style: fitName(a.name, 116, 19) }, a.name)), pairThreads(on ? 'join' : 'search'), h('div.cs-p', { class: on || session.side === 'B' ? '' : 'away' }, avatar(b, 88), h('b', { style: fitName(b.name, 116, 19) }, b.name))));
      t.textContent = on ? 'Bağlısınız' : c.key === 'net' ? 'İnternet yok' : c.key === 'lost' ? 'Yeniden bağlanıyor' : `${pName()} bekleniyor`; s.textContent = on ? (session.quality === 'doğrudan' ? 'Telefonlarınız doğrudan konuşuyor.' : 'Bağlantı internet üzerinden aktarılıyor.') : c.key === 'net' ? 'Wi-Fi’ı ya da mobil veriyi açınca kendiliğinden bağlanırsınız.' : `${pName()} uygulamayı açınca kendiliğinden bağlanırsınız.`;
      act.replaceChildren(...[!on && btn(cagirYazisi(), () => cagir(), { cls: 'primary block', ic: 'bell' }), !on && btn('Mesajla haber ver', () => doShare(inviteText()), { cls: 'ghost block', ic: 'send' }), !on && btn('Yeniden dene', () => { session.resume(); toast('Yeniden aranıyor…', { ic: 'refresh-cw' }); }, { cls: 'cyan block', ic: 'refresh-cw' }), on && btn('Oynayalım', home, { cls: 'primary block', ic: 'play' }), sendApk(),
        btn('Kişi ekle', kisiEkle, { cls: 'ghost block', ic: 'plus' }), defterler.liste.length > 1 && btn('Kişiler', () => app.go('kisiler'), { cls: 'ghost block', ic: 'users' }), btn('Kişiyi çıkar', () => cikarSheet(defterler.id, ok => ok && (session.paired ? app.go('home', {}, { root: true }) : choice())), { cls: 'ghost block', ic: 'unlink' })].filter(Boolean)); };
    show('manage', head('Bağlantı', () => app.back()), h('div.scroll.grow.cn-s.mid', th, t, s, act)); draw(); refresh = draw;
  }
  let refresh = null;
  off.push(session.on('paired', () => success()), session.on('status', () => view === 'manage' && refresh?.()), session.on('partner', () => view === 'manage' && refresh?.()), session.on('unpaired', () => !session.pairCode && view !== 'ok' && choice()), session.on('kim', a => kim(a)));
  app.cur && (app.cur.onBack = () => { if (stopScan) return void stopScan(); if (view === 'host' || view === 'search' || view === 'kim') return void cancel(); if (view === 'join') return void choice(); if (view === 'ok') return void home(); return false; });
  if (session.paired && !ek_) manage(); else if (local.get('roomCode') && !local.get('roomCode').quiet && Date.now() - local.get('roomCode').t < 12e5) host(); else choice();
  return () => { stopScan?.(); tm.forEach(clearTimeout); off.forEach(f => f()); removeEventListener('keydown', onKey); if (!session._bt) geriBagla(); if (!runtime.active) keepAwake(false); sky.destroy(); };
}
