// Atışma: oyun anlarına bağlı hazır sözler, partnerden gelen konuşma balonu ve büyük duyurular. Belgesi: docs/GAME_API.md → “Atışma”.
// Görünüm css/duel.css içinde (.at-*). Katman oyunun kök öğesinde durur, oyunla birlikte silinir.
import { h, clamp, ek } from '../core/util.js';
import { icon, avatar, sheet, btn, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store, local } from '../core/store.js';
import { session } from '../core/session.js';

// ---------- ton (çiftin ortak ayarı) ----------
export const TONLAR = [
  { v: 'tatli', t: 'Tatlı', ic: 'heart', d: 'Şımarık ve sevecen takılmalar' },
  { v: 'igneli', t: 'İğneli', ic: 'flame', d: 'Daha sivri dilli, yine gülümseten' },
  { v: 'kapali', t: 'Kapalı', ic: 'volume-x', d: 'Oyunda söz şeridi çıkmaz' },
];
export const ton = () => { const v = store.get('taunt/tone') ?? local.get('atisma'); return TONLAR.some(x => x.v === v) ? v : 'tatli'; };
export function tonSec(v) { local.set('atisma', v); store.set('taunt/tone', v); }
store.on('taunt/tone', (v, remote) => { if (remote && v) local.set('atisma', v); });

// ---------- çiftin kendi sözleri: [{id, x, w:'hep'|'ben'|'o'}] ----------
export const ozelSozler = () => { const l = store.get('taunt/custom', []); return Array.isArray(l) ? l.filter(s => typeof s?.x === 'string' && s.x) : []; };
const ozelYaz = l => store.set('taunt/custom', l.slice(0, 30));

// ---------- hazır sözler: oyun kendi sözünü vermediyse bu anlar her oyunda çalışır ----------
const GENEL = {
  basla: { ben: ['Hazır mısın {ad}? Ben hazırım', 'Bugün acımak yok, haberin olsun', 'Kemerini bağla, başlıyoruz', 'Kaybeden sarılır, kazanan da', '!Sonunu şimdiden söyleyeyim mi?', '!Mendilini yanına aldın mı?'], o: ['Hadi bakalım, göster kendini', 'Bol şans, lazım olacak', 'Isınmam bitti, dikkat et', 'Önce öp, sonra yen', '!Yenilince küsmek yok ama', '!Bahanelerini hazırladın mı?'] },
  iyi: { ben: ['Gördün mü {ad}? Bir daha ister misin?', 'Bunu senin için yaptım', 'Alkışı buradan duyuyorum', 'Ustalık böyle bir şey', '!Not al, ders bitmek üzere', '!İzlemesi bedava, tadını çıkar'], o: ['Tamam, bu güzeldi', 'Şans bu, şans!', 'Bir öpücük hak ettin', 'Kıskanmadım. Belki azıcık', '!Bir kere oldu diye şımarma', '!Bozuk saat bile bazen doğrudur'] },
  kotu: { ben: ['Bu sayılmaz, hapşırdım', 'Seni sevindirmek istedim', 'Isınma hareketiydi o', 'Gözüm sana takıldı', '!Kusura bakma, sana acıdım', '!Dur, asıl numarayı saklıyorum'], o: ['Olur öyle, canın sağ olsun', 'Gel, bir sarılayım', 'Teşekkürler, çok naziksin', 'Bunu bir yere yazdım', '!Hediyeni aldım, sağ ol', '!Bunu bilerek mi yaptın?'] },
  one: { ben: ['Arkamdan el salla {ad}', 'Manzara buradan çok güzel', 'Öndeyim, bekleyeyim mi?', 'Yetişirsen haber ver', '!Toz yutmayasın, mesafeyi koru', '!Dürbün getireyim mi sana?'], o: ['Keyfini çıkar, geliyorum', 'Kısa sürdü, uyarayım', 'Bırakayım da biraz sevin', 'Son gülen kim, görürüz', '!Bu rahatlık pahalıya patlar', '!Tadını çıkar, ödünç verdim'] },
  esit: { ben: ['Eşitlendik. Kalp atışın hızlandı mı?', 'Yakaladım seni!', 'Şimdi asıl oyun başlıyor', 'Yan yana olmak yakışıyor bize', '!Ensendeyim, hissettin mi?'], o: ['Yakalaman hoşuma gitti', 'Heyecan olsun diye bekledim', 'Tamam, artık ciddiyim', 'Berabere bitirip sarılsak mı?', '!Sevinme, nefesleniyordum'] },
  az: { ben: ['Bir adım kaldı, nefesini tut', 'Kutlama şarkımı seçtim bile', 'Bitiş çizgisi bana göz kırptı', '{ad}, elini tutayım mı?', '!Teslim olursan söz, anlatmam'], o: ['Daha bitmedi, bekle', 'Bitmeden kutlama olmaz', 'Mucizelere inanır mısın?', 'Son sözü ben söylerim', '!O kupayı fazla sıkı tutma'] },
  sans: { ben: ['Şans değil, gönül bağı', 'Yıldızlar benden yana', 'Bunu ben de beklemiyordum', '!Şansım bile seni kıskandı'], o: ['Kahve falında da çıkmıştı', 'O şansı biraz bana üfle', 'Hayatta bu kadar şans olmaz', '!Beceri diye bir şey de var ha'] },
  bekle: { ben: ['Düşünüyorum, güzel şeyler zaman alır', 'Sabır, sanat yapıyorum', 'Gözlerini kapat, sürpriz', '!Seni merakta bırakmak güzel'], o: ['Çay koydum, sen acele etme', 'Uyudun mu {ad}?', 'Ben buradayım, sen düşün', '!Yaşlandık burada, hadi', '!Hamleyi postayla mı yolladın?'] },
  geri: { ben: ['Küllerimden doğdum!', 'Bittim mi sandın?', 'Geri geldim, özledin mi?', '!Fazla erken sevinmişsin'], o: ['Hop, nereden çıktın sen?', 'Heyecan arttı, hoşuma gitti', 'Demek ki uyanıkmışsın', '!Son çırpınışların tatlı'] },
  takim: { ben: ['Bizden iyisi yok!', '{ad}, sen bir harikasın', 'Aklımı okudun!', 'Bu sensiz olmazdı', '!Yine seni kurtardım, not et'], o: ['Seninle her şey kolay', 'Çak bakalım!', 'İşte benim takım arkadaşım', 'Birlikte süperiz', '!Fena değildin, yaklaşıyorsun'] },
  takimAz: { ben: ['Aklımı değil, havayı okudun', 'Beni baştan tanıman lazım {ad}', 'Sıfır çeksen de gönlüm sende', 'Bu akşam ders çalışalım mı?', 'Isındık say, asıl tur şimdi', 'Olsun, sürprizi severim', '!Aynı evdeyiz sanıyordum', '!Ruh eşim değil, ruh komşum'], o: ['Seni şaşırtmayı severim', 'Gizemli kalayım dedim', 'Bir daha, bu kez gözüme bak', 'Bizi çözmek kolay değil', '!Kopya bile çekemedin mi?', '!Bir bakışta anlaşırdık hani?'] },
  kazandi: { ben: ['{ad}, gel de tebrik et', 'Taç bana yakışmadı mı?', 'Sevgim eksilmedi, skorun eksildi', 'İmza ister misin?', 'Bir dahakine belki. Belki', 'Kazandım ama kalbim sende', '!Bu galibiyeti çerçeveletiyorum', '!Rövanşta bir el arkamda oynarım', '!Üzülme, ikincilik de güzel'], o: ['Kalbini kazandım ya, yeter', 'Rövanş! Hemen, şimdi!', 'Bilerek yaptım, sevin diye', 'Hakkındı, gel öpeyim', 'Bu daha ilk yarıydı', 'Tebrikler, bugünlük senin', '!Tadını çıkar, ömrü kısa', '!Tacı alıştırma, geri alacağım', '!Bir maçla bayram olmaz'] },
  berabere: { ben: ['Ruh eşi dediğin böyle olur', 'Kimse kaybetmedi, sarılalım', 'Berabere sevmem. Bir daha!', 'Aklımız bir, skorumuz bir', '!Son anda seni kurtardım, bil'], o: [] },
  olmadi: { ben: ['Pardon! Bir daha deneyelim', 'Benim hatam, öperim', 'Bir nefes, sonra yeniden', '!Sen de uyarmadın ama'], o: ['Olsun, buradayım', 'Dert etme, bu sefer olacak', 'Beraber battık, beraber çıkarız', '!Planımız bu değildi sanki'] },
};
const CEVAP = { tatli: ['Güldürdün beni', 'Seni duyamıyorum, kazanıyorum', 'Laf çok, icraat bekliyorum', 'Bir de öpücük at bari', 'Bunu akşam konuşuruz', 'Tatlı dilin beni kandıramaz', 'Sen söyle, ben oynayayım', 'Kalbimi kırdın. Yapıştır'], igneli: ['!Dilin elinden hızlı', '!Laf rüzgârın iyi serinletti', '!Onu gel de skora anlat', '!Büyük laf, küçük hamle', '!Not aldım, faiziyle öderim'] };

/** {ad} {in} {e} {i} {le} {de} {den} → partnerin adı, ekiyle. {kim} → opts.kim oyuncusunun adı */
export function doldur(s, ad, kim) { ad = kisaAd(ad); return String(s).replace(/^!/, '').replace(/\{(ad|in|e|i|le|de|den|kim)\}/g, (_, k) => k === 'ad' ? ad : k === 'kim' ? kisaAd(kim || ad) : ek(ad, k)); }
export const kisaAd = ad => { ad = String(ad || 'Partnerin').trim(); return ad.length > 10 && /\s/.test(ad) ? ad.split(/\s+/)[0] : ad; };

// ---------- söz torbası: bir an’ın sözleri tükenmeden tekrar etmez (oyunlar arasında da hatırlanır) ----------
const torbalar = local.get('atTorba', {}); let tt;
function sec(anahtar, liste, n) {
  if (!liste.length) return []; const b = torbalar[anahtar], gor = new Set(b?.n === liste.length ? b.g : []), out = [];
  while (out.length < Math.min(n, liste.length)) { let k = liste.map((_, i) => i).filter(i => !gor.has(i) && !out.includes(i)); if (!k.length) { gor.clear(); for (const i of out) gor.add(i); k = liste.map((_, i) => i).filter(i => !out.includes(i)); } const i = k[Math.random() * k.length | 0]; out.push(i); gor.add(i); }
  torbalar[anahtar] = { n: liste.length, g: [...gor] }; clearTimeout(tt); tt = setTimeout(() => { const ks = Object.keys(torbalar); for (const k of ks.slice(0, Math.max(0, ks.length - 400))) delete torbalar[k]; local.set('atTorba', torbalar); }, 1500);
  return out.map(i => liste[i]);
}
const tonla = (l, t) => t === 'igneli' ? l : l.filter(s => s[0] !== '!');

// ---------- küçük efektler ----------
const KALP = '<svg viewBox="-10 -9 20 18"><path d="M0 7C-9 0-8-8-3-8-1-8 0-6 0-5 0-6 1-8 3-8 8-8 9 0 0 7Z" fill="currentColor"/></svg>', ALEV = '<svg viewBox="0 0 20 24"><path d="M10 0c1 5 8 8 8 15a8 8 0 0 1-16 1c0-4 3-5 3-9 2 1 3 3 3 5 2-3 3-7 2-12z" fill="currentColor"/><path d="M10 11c1 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7z" fill="#fff3c4"/></svg>', YILDIZ = '<svg viewBox="-10 -10 20 20"><path d="M0-9Q1.4-1.4 9 0 1.4 1.4 0 9-1.4 1.4-9 0-1.4-1.4 0-9Z" fill="currentColor"/></svg>';
const sakin = () => !!local.get('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
function sac(host, x, y, { svg = YILDIZ, n = 10, renk = ['#ffd27a'], r = 90, yuk = 0, boy = [10, 20], ms = 900, yay = Math.PI * 2, yon = -Math.PI / 2 } = {}) {
  if (sakin()) return; const f = document.createDocumentFragment(), l = [];
  for (let i = 0; i < n; i++) { const e = h('i.at-p', { html: svg, style: { left: x + 'px', top: y + 'px', color: renk[i % renk.length], width: boy[0] + Math.random() * (boy[1] - boy[0]) + 'px' } }); f.append(e); l.push(e); }
  host.append(f); for (const e of l) { const a = yon + (Math.random() - .5) * yay, d = r * (.35 + Math.random() * .75), dx = Math.cos(a) * d, dy = Math.sin(a) * d - yuk, rz = (Math.random() - .5) * 160; e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: `translate(calc(-50% + ${dx * .6}px),calc(-50% + ${dy * .6}px)) rotate(${rz * .5}deg) scale(1)`, opacity: 1, offset: .3 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${rz}deg) scale(.3)`, opacity: 0 }], { duration: ms * (.7 + Math.random() * .6), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }).onfinish = () => e.remove(); }
}

// ---------- konuşma balonu (kabuk da kullanır: hazır sözler, sohbet) ----------
let acik; // aynı anda tek balon
export const balonKapat = () => acik?.(true);
/** balon(host, kim, metin, {ton:'tatli'|'igneli'|'ozel'|'soz'|'mesaj', capa: öğe|()=>öğe, tikla}) → kapat() */
export function balon(host, kim, metin, { ton: t = 'soz', capa, capaYon, tikla, sessiz } = {}) {
  acik?.(true); const uzun = metin.length > 64; if (uzun && t !== 'mesaj') metin = metin.slice(0, 62) + '…';
  const pay = h('div.at-bt', { class: metin.length > 40 ? 'u' : '' }, t === 'mesaj' && icon('message-circle', 17), h('span', metin)), av = h('div.at-ba', avatar(kim, 48)), el = h('div.at-b', { class: `${t} ${kim?.hue === 'cyan' ? 'cyan' : 'pink'}`, role: 'status', onclick: () => { if (tikla) tikla(); kapat(); } }, pay, av);
  host.append(el); const H = host.getBoundingClientRect(), k = typeof capa === 'function' ? capa() : capa, r = k?.getBoundingClientRect?.();
  if (r?.width) { const x = r.left + r.width / 2 - H.left, alt = capaYon ? capaYon === 'alt' : r.top - H.top < H.height * .55, y = alt ? r.bottom - H.top + 8 : r.top - H.top - 8 - el.offsetHeight, w = el.offsetWidth, l = clamp(x - w / 2, 8, Math.max(8, H.width - w - 8)); el.classList.add('capali', alt ? 'alt' : 'ust'); el.style.left = l + 'px'; el.style.right = 'auto'; el.style.top = y + 'px'; el.style.setProperty('--ok', clamp(x - l, 22, w - 22) + 'px'); }
  void el.offsetWidth; el.classList.add('on'); const b = (r?.width ? pay : av).getBoundingClientRect(), px = b.left - H.left + b.width / 2, py = b.top - H.top + b.height / 2;
  if (!sessiz) { audio.sfx('pop', { pitch: t === 'igneli' ? .86 : 1.08 }); if (t === 'igneli') { audio.sfx('swoosh', { vol: .5, pitch: 1.2 }); haptic([14, 40, 22]); } else if (t === 'ozel') { audio.sfx('magic', { vol: .6 }); haptic([10, 50, 10]); } else if (t === 'tatli') { audio.sfx('react', { vol: .7 }); haptic(12); } else haptic(10); }
  if (t === 'tatli') sac(host, px, py, { svg: KALP, renk: ['#ff7fb4', '#ffb3d3', '#ffd27a'], n: 9, r: 74, yuk: 34, yay: 2.6 }); else if (t === 'igneli') sac(host, px, py, { svg: ALEV, renk: ['#ff9a3c', '#ff6a4a', '#ffc85a'], n: 9, r: 66, yuk: 30, yay: 2.2, boy: [12, 22] }); else if (t === 'ozel') sac(host, px, py, { n: 12, renk: ['#ffd27a', '#fff3d0'], r: 86 });
  let done; const kapat = hizli => { if (done) return; done = true; clearTimeout(tm); if (acik === kapat) acik = null; el.classList.add('bye'); if (hizli === true) el.classList.add('hizli'); setTimeout(() => el.remove(), 260); }, tm = setTimeout(kapat, clamp(2400 + metin.length * 55, 3000, 6500)); acik = kapat; return kapat;
}

// ---------- söz şeridi ----------
/** Alt kenarda ince seçenek şeridi. sozler: [{x, n}] ; onSec(söz) → kapat() */
export function serit(host, sozler, onSec, { alt = 0, yer = 'alt', sure = 5200, renk = 'cyan', kacin, onKapat, sabit } = {}) {
  let done, tm, birak; const el = h('div.at-s', { class: `${renk} ${yer}${sabit ? ' sabit' : ''}`, role: 'group', 'aria-label': 'Hazır sözler', style: { '--alt': typeof alt === 'number' ? alt + 'px' : alt, '--sure': sure + 'ms' } });
  const kapat = () => { if (done) return; done = true; clearTimeout(tm); birak?.(); el.classList.remove('on', 'kucuk'); setTimeout(() => el.remove(), 280); onKapat?.(); };
  for (const s of sozler) { const b = h('button.at-c', { class: s.n || '', style: { '--w': clamp(s.x.length, 12, 30) } }, h('span', s.x)); el.append(b);
    b.addEventListener('click', () => { if (done || el.dataset.kay) return; audio.sfx('swoosh', { vol: .55, pitch: 1.25 }); haptic(10); if (sabit) el.classList.add('bitti'); const a = b.getBoundingClientRect(), H = host.getBoundingClientRect(), u = h('div.at-u', { class: `${renk} ${s.n || ''}`, style: { left: a.left - H.left + 'px', top: a.top - H.top + 'px', width: a.width + 'px', height: a.height + 'px' } }, h('span', s.x)); host.append(u); setTimeout(() => u.remove(), 620); b.style.visibility = 'hidden'; if (!sabit) kapat(); onSec(s, b); }); }
  if (!sabit) {
    // Oyun önce gelir: oyuna dokununca şerit küçük bir balona iner (dokunursan geri açılır); şeridin üstünden başlayan sürükleme alttaki oyuna geçer.
    const mini = h('button.at-m', { 'aria-label': 'Hazır sözleri aç', tabIndex: -1, onclick: () => { audio.sfx('pop'); haptic(8); delete el.dataset.kay; el.classList.remove('kucuk'); el.classList.add('on'); ac = performance.now(); sayac(); } }, icon('message-circle', 21)); el.append(mini);
    let p, ac = performance.now(), kt; const kucul = () => { clearTimeout(kt); kt = 0; if (done || el.classList.contains('kucuk')) return; el.classList.remove('on'); el.classList.add('kucuk'); clearTimeout(tm); tm = setTimeout(kapat, Math.max(3200, sure - (performance.now() - ac))); };
    const sayac = () => { clearTimeout(tm); tm = setTimeout(kapat, sure); };
    const dis = e => { if (el.contains(e.target) || kt || !e.isPrimary) return; kt = setTimeout(kucul, Math.max(140, 900 - (performance.now() - ac))); }; if (yer === 'alt' && kacin) { kacin.addEventListener('pointerdown', dis, { capture: true, passive: true }); birak = () => { clearTimeout(kt); kacin.removeEventListener('pointerdown', dis, { capture: true }); }; }
    /** Sürüklemeyi alttaki öğeye devret (aynı parmak, başladığı noktadan) */
    const gecir = e => { const [x, y, id, b] = p; p = null; el.dataset.kay = 1; kucul(); try { b.releasePointerCapture(id); } catch {} const alt2 = document.elementsFromPoint(x, y).find(n => !n.closest('.at-l')); if (!alt2 || !kacin?.contains(alt2)) return; const yolla = (t, cx, cy) => alt2.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: e.pointerType, isPrimary: e.isPrimary, width: e.width, height: e.height, pressure: e.pressure || .5, button: t === 'pointerdown' ? 0 : -1, buttons: 1, clientX: cx, clientY: cy, screenX: cx, screenY: cy, bubbles: true, cancelable: true, composed: true })); yolla('pointerdown', x, y); yolla('pointermove', e.clientX, e.clientY); };
    el.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY, e.pointerId, e.target]; delete el.dataset.kay; });
    const git = e => { if (!p || done || e.pointerId !== p[2] || el.classList.contains('kucuk')) return; const dx = e.clientX - p[0], dy = (e.clientY - p[1]) * (yer === 'ust' ? -1 : 1); if (dy > 16 && dy > Math.abs(dx) * 1.4) { el.dataset.kay = 1; el.style.setProperty('--gx', '0'); kapat(); } else if (e.type === 'pointermove' && Math.hypot(dx, dy) > 9 && !(dy > 0 && dy > Math.abs(dx) * 1.4)) gecir(e); if (e.type !== 'pointermove') p = null; };
    el.addEventListener('pointermove', git); el.addEventListener('pointerup', git); el.addEventListener('pointercancel', git);
  }
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click']) el.addEventListener(t, e => e.stopPropagation(), { passive: true }); // dokunuş oyuna geçmesin
  host.append(el);
  if (yer === 'alt' && kacin) { // oyunun düğmelerinin üstüne binme: gerekirse şeridi yukarı al
    const H = host.getBoundingClientRect(), hh = el.offsetHeight, taban = H.top + el.offsetTop + hh, rs = [...kacin.querySelectorAll('button,input,[role=button],[data-atisma-kacin]')].filter(b => !b.closest('.at-l') && (!b.disabled || b.matches('[data-atisma-kacin]'))).map(b => b.getBoundingClientRect()).filter(r => r.width > 8 && r.height > 8 && r.height < H.height * .3 && r.top < H.bottom && r.bottom > H.top + H.height * .5); let y = taban, yi = 0;
    for (; yi < 8; yi++) { const c = rs.filter(r => r.bottom > y - hh - 2 && r.top < y + 2); if (!c.length) break; y = Math.min(...c.map(r => r.top)) - 6; } if (yi && y - hh > H.top + H.height * .52) el.style.setProperty('--kac', taban - y + 'px'); }
  void el.offsetWidth; el.classList.add('on'); if (!sabit) tm = setTimeout(kapat, sure); return kapat;
}

// ---------- büyük duyuru ----------
const TON = { altin: ['#fff6d6', '#ffcf6e', '#c9701c', '#ffd27a'], mavi: ['#f1fcff', '#6fdcf5', '#1c6bb5', '#6fdcf5'], pembe: ['#fff1f8', '#ff8fc4', '#b3286d', '#ff8fc4'], kirmizi: ['#fff0ea', '#ff7a6a', '#a3222f', '#ff8a6a'], yesil: ['#f2fff5', '#7fe0a6', '#1c7a4f', '#7fe0a6'] };
const DSES = { altin: ['star', 'magic'], mavi: ['collect'], pembe: ['collect'], kirmizi: ['thud', 'bad'], yesil: ['ok'] };
/** Ortada büyük, kısa duyuru; host üstünde sıraya girer. Döner: Promise (bitince) */
export function duyuru(host, metin, { alt, ton: t = 'altin', sure = 1500, y = 43, sessiz } = {}) {
  const c = TON[t] || TON.altin, W = host.clientWidth || 390, H = host.clientHeight || 844, sozc = metin.split(/\s+/), enU = Math.max(...sozc.map(s => s.length)), tek = metin.length <= 11, satir = tek ? metin.length : Math.max(enU, Math.ceil(metin.length / 2)), px = clamp(W * .9 / (satir * .63), 30, 86);
  const bl = host.querySelector('.at-b'), bk = bl && bl.getBoundingClientRect().bottom - host.getBoundingClientRect().top; // partnerin balonu açıksa altına in
  if (bk && bk < H * .62) y = Math.max(y, Math.min(66, (bk + px * (tek ? .75 : 1.25) + 10) / H * 100));
  let i = 0; const el = h('div.at-d', { class: t, role: 'status', style: { '--t1': c[0], '--t2': c[1], '--t3': c[2], '--g': c[3], '--y': y + '%', '--fs': px.toFixed(1) + 'px' } }, h('i.at-dr'), h('i.at-dh'), h('div.at-dk', h('i.at-db'), h('b', { 'aria-label': metin }, sozc.map((s, j) => [j ? ' ' : null, h('span.w', { 'aria-hidden': 'true' }, [...s].map(ch => h('span', { style: { '--i': i++ }, dataset: { c: ch } }, ch)))])), alt && h('small', alt)));
  host.append(el); if (!sessiz) { const s = DSES[t] || DSES.altin; s.forEach((n, k) => audio.sfx(n, { vol: k ? .55 : .9 })); haptic(t === 'kirmizi' ? [30, 40, 30] : [16, 30, 16]); }
  setTimeout(() => el.isConnected && sac(host, W / 2, H * y / 100, { n: 26, renk: [c[1], c[0], '#ffd27a'], r: Math.min(230, W * .56), ms: 1100, boy: [9, 24] }), 130);
  return new Promise(res => setTimeout(() => { el.classList.add('bye'); setTimeout(() => { el.remove(); res(); }, 240); }, sure));
}

// ---------- oyunun kullandığı araç ----------
const yigin = []; // en son kurulan (ör. sonuç ekranı) gelen sözü üstlenir
/** createAtisma(ctx, {sozler, alt, yer:'alt'|'ust', capa, y}) — alt: şeridin alttan ek uzaklığı (px); capa: partnerin avatar öğesi (balon oradan çıkar; capaYon:'ust'|'alt' ile üstünde ya da altında); y: duyuru yüksekliği (%) */
export function createAtisma(ctx, { sozler = {}, alt = 0, yer = 'alt', capa, capaYon, y = 43, host, sure = 5200, cevapsiz } = {}) {
  const bos = { an() {}, duyur: async () => {}, soyle() {}, kapat() {}, destroy() {}, set() {} }; if (ctx.isBot || !(host || ctx.root)) return bos;
  const kap = host || ctx.root, renk = ctx.me?.hue === 'pink' ? 'pink' : 'cyan', oyun = ctx.game || '', tms = new Set(), offs = []; let kat, kapS, sonS = -1e9, sonAn = {}, sonBot = -1e9, kuyruk = Promise.resolve(), bekleyen = 0, olu, ayar = { alt, yer, capa, capaYon, y, cevapsiz };
  const katman = () => { if (!kat) kat = h('div.at-l'); if (!kat.isConnected || kat.parentNode !== kap) kap.append(kat); return kat; }, after = (ms, f) => { const t = setTimeout(() => { tms.delete(t); if (!olu) f(); }, ms); tms.add(t); };
  const havuz = (k, taraf, t) => tonla([(sozler[k] || GENEL[k])?.[taraf], GENEL[k]?.[taraf === 'o' ? 'ben' : 'o'], GENEL[k]?.ben].find((l, i) => l?.length && (!i || k === 'berabere')) || [], t), an_ = k => sozler[k] || GENEL[k], ben = { yigin: true };
  const paket = (s, ad, n) => ({ x: doldur(s, ad), n: n || (s[0] === '!' ? 'igneli' : 'tatli') });
  /** Üç seçenek: tona göre, tekrarsız, üç sütuna sığacak uzunlukta */
  function secenek(k, taraf, cevap) {
    const t = ton(), ad = ctx.partner?.name; let l = []; const oz = ozelSozler().filter(s => (s.w || 'hep') === 'hep' || s.w === taraf);
    let h1 = havuz(k, taraf, t); if (cevap || h1.length < 2) h1 = h1.concat(CEVAP.tatli, t === 'igneli' ? CEVAP.igneli : []);
    if (t === 'igneli') { const ig = h1.filter(s => s[0] === '!'), tt2 = h1.filter(s => s[0] !== '!'), a = sec(`${oyun}/${k}/${taraf}/!${cevap ? 'c' : ''}`, ig, 2), b = sec(`${oyun}/${k}/${taraf}/i${cevap ? 'c' : ''}`, tt2, 3 - a.length); l = [...b, ...a]; } else l = sec(`${oyun}/${k}/${taraf}/${cevap ? 'c' : ''}`, h1, 3);
    l = l.map(s => paket(s, ad)); if (oz.length && Math.random() < (cevap ? .35 : .55)) { const s = sec('ozel/' + taraf, oz.map(o => o.x), 1)[0]; l[l.length > 2 ? 2 : l.length] = paket(s, ad, 'ozel'); }
    const but = (kap.clientWidth || 390) * .215; let top = 0; return l.filter((s, i) => (top += Math.max(12, s.x.length)) <= but || i < 2).slice(0, 3);
  }
  function goster(k, taraf, derin) {
    const l = secenek(k, taraf, derin > 0); if (!l.length) return false; kapS?.(); sonS = performance.now();
    kapS = serit(katman(), l, s => { sonS = performance.now() + 3000; ctx.send('#at', { x: s.x, n: s.n, k, s: taraf, d: derin }); if (ctx.solo) botCevap(k, taraf, derin); }, { ...ayar, renk, sure: derin ? sure + 900 : sure, kacin: kap, onKapat: () => { kapS = null; } }); return true;
  }
  const botSoz = (k, taraf, derin) => { const t = ton(); if (t === 'kapali') return; let l = havuz(k, taraf, t); if (!l.length || (derin && Math.random() < .3)) l = tonla([...CEVAP.tatli, ...CEVAP.igneli], t); const s = sec(`${oyun}/bot/${k}/${taraf}/${t}`, l, 1)[0]; if (s) { sonBot = performance.now(); const p = paket(s, ctx.me?.name); gelen({ ...p, k, s: taraf, d: derin }); } };
  const botCevap = (k, taraf, derin) => { if (derin < 2 && Math.random() < (derin ? .4 : .75)) after(1100 + Math.random() * 1700, () => botSoz(k, taraf === 'ben' ? 'o' : 'ben', derin + 1)); };
  function gelen(m) {
    if (yigin[yigin.length - 1] !== ben || typeof m?.x !== 'string' || ton() === 'kapali') return; const n = ['tatli', 'igneli', 'ozel'].includes(m.n) ? m.n : 'soz', k = String(m.k || ''), d = clamp(m.d | 0, 0, 3);
    balon(katman(), { ...ctx.partner, hue: renk === 'pink' ? 'cyan' : 'pink' }, m.x.slice(0, 90), { ton: n, capa: ayar.capa, capaYon: ayar.capaYon }); if (d < 2 && !ayar.cevapsiz) after(700, () => { if (!kapS && (an_(k) || !k)) goster(k, m.s === 'ben' ? 'o' : 'ben', d + 1); });
  }
  const api = {
    /** Oyun anı: iki telefonda da çağrılır. {kim:'A'|'B', onem:true → soğumayı atla} */
    an(k, { kim, onem } = {}) {
      if (olu || ton() === 'kapali') return; const t = performance.now(), taraf = !kim || kim === ctx.role ? 'ben' : 'o'; if (!an_(k)) return void console.warn('atışma: tanımsız an', k);
      if (ctx.solo && t - sonBot > 9000 && Math.random() < (onem ? .6 : .34)) after(500 + Math.random() * 1300, () => botSoz(k, taraf === 'ben' ? 'o' : 'ben', 0));
      if (kapS && !onem) return; if (!onem && (t - sonS < 8500 || t - (sonAn[k + taraf] ?? -1e9) < 16000)) return; if (onem && t - sonS < 1500) return; if (goster(k, taraf, 0)) sonAn[k + taraf] = t;
    },
    /** Büyük duyuru; üst üste gelirse sıraya girer (en çok 3) */
    duyur(metin, { alt: a, ton: t, kim, sure: s, y: yy, sessiz } = {}) {
      if (olu || bekleyen > 3) return kuyruk; bekleyen++; if (kim) t = kim === 'A' ? 'mavi' : 'pembe'; const ad = ctx.partner?.name, kad = kim ? ctx.players?.[kim]?.name : ad;
      return kuyruk = kuyruk.then(async () => { if (!olu) await duyuru(katman(), doldur(metin, ad, kad), { alt: a && doldur(a, ad, kad), ton: t, sure: s ?? (bekleyen > 1 ? 1050 : 1500), y: yy ?? ayar.y, sessiz }); bekleyen--; });
    },
    /** Akışta duran kalıcı şerit (sonuç ekranı): seçtikçe yenisi gelir. Döner: öğe */
    kalici(k, taraf) {
      const r = globalThis.__duo?.runtime.cur?.result; if (k === 'takim' && !sozler.takim && r && !r.vs && r.sync < 45) k = 'takimAz'; // düşük uyumda övgü değil, takılma
      const el = h('div.at-k'); let l, kap2; const kur = () => { if (olu) return; el.replaceChildren(); l = ton() === 'kapali' ? [] : secenek(k, taraf); el.hidden = !l.length; if (l.length) kap2 = serit(el, l, s => { ctx.send('#at', { x: s.x, n: s.n, k, s: taraf, d: 1 }); if (ctx.solo) botCevap(k, taraf, 0); after(1300, kur); }, { renk, sabit: true }); };
      kur(); offs.push(store.on('taunt/tone', kur), () => kap2?.()); return el;
    },
    /** Partnere serbest söz (oyunun kendi düğmesi için) */
    soyle(x, n = 'soz') { if (!olu && x) ctx.send('#at', { x: doldur(x, ctx.partner?.name), n, d: 2 }); },
    /** Oyun sırasında yerleşimi değiştir: set({alt, yer, capa, y}) */
    set(o) { Object.assign(ayar, o); }, kapat() { kapS?.(); },
    destroy() { if (olu) return; olu = true; kapS?.(); tms.forEach(clearTimeout); offs.forEach(f => f?.()); const i = yigin.indexOf(ben); if (i >= 0) yigin.splice(i, 1); kat?.remove(); },
  };
  yigin.push(ben); offs.push(ctx.on('#at', gelen)); ctx.onCleanup?.(() => api.destroy()); return api;
}

// ---------- ayar sayfası ----------
const ORNEK = { tatli: ['Bunu senin için yaptım', 'Bir öpücük hak ettin'], igneli: ['Not al, ders bitmek üzere', 'Laf çok, icraat bekliyorum'], kapali: ['Söz şeridi susar, duyurular kalır'] };
const NE = [['hep', 'Her an'], ['ben', 'Ben iyiyken'], ['o', 'O iyiyken']];
/** Atışma ayarları: ton ve çiftin kendi sözleri. Duraklatma menüsünden ve Ayarlar’dan açılır. */
export function openTaunts() {
  let off = []; return sheet((el, close) => {
    const tn = h('div.at-tn'), orn = h('div.at-or'), liste = h('div.at-li'), giris = h('input.input', { maxLength: 40, placeholder: 'Yeni söz yaz…', 'aria-label': 'Yeni söz', enterKeyHint: 'done' }), ne = h('div.at-ne'), ekle = btn('Ekle', () => koy(), { cls: 'primary', ic: 'plus' }); let w = 'hep', duz = null;
    const cT = () => { const t = ton(); tn.replaceChildren(...TONLAR.map(o => h('button', { class: `${o.v}${o.v === t ? ' on' : ''}`, 'aria-pressed': o.v === t, onclick: () => { if (o.v !== ton()) tonSec(o.v); audio.sfx(o.v === 'igneli' ? 'swoosh' : 'pop'); haptic.tap(); cT(); } }, icon(o.ic, 24), h('b', o.t), h('small', o.d)))); orn.className = 'at-or ' + t; orn.replaceChildren(...ORNEK[t].map((x, i) => h('span', { class: i ? 'b' : 'a' }, x))); };
    const cN = () => ne.replaceChildren(...NE.map(([v, t]) => h('button', { class: v === w ? 'on' : '', 'aria-pressed': v === w, onclick: () => { w = v; audio.sfx('tick'); cN(); } }, t)));
    const cL = () => { const l = ozelSozler(); liste.replaceChildren(...(l.length ? l.map(s => h('div.at-sz', { class: duz === s.id ? 'duz' : '' }, h('button.at-szt', { 'aria-label': 'Düzenle: ' + s.x, onclick: () => { duz = s.id; giris.value = s.x; w = s.w || 'hep'; cN(); cL(); etiket(); giris.focus(); } }, h('span', s.x), h('small', NE.find(n => n[0] === (s.w || 'hep'))[1])), h('button.at-szx', { 'aria-label': 'Sil: ' + s.x, onclick: () => { audio.sfx('back'); if (duz === s.id) { duz = null; giris.value = ''; etiket(); } ozelYaz(ozelSozler().filter(o => o.id !== s.id)); cL(); } }, icon('trash-2', 19)))) : [h('p.at-bos', 'Henüz kendi sözünüz yok. Yalnızca sizin anladığınız o lafı ekle; oyunda en olmadık anda karşısına çıksın.')])); };
    const etiket = () => { ekle.querySelector('span').textContent = duz ? 'Kaydet' : 'Ekle'; };
    const koy = () => { const x = giris.value.trim().replace(/\s+/g, ' ').replace(/^!+/, ''); if (!x) return giris.focus(); const l = ozelSozler(); if (!duz && l.length >= 30) return toast('En çok 30 söz saklanır', { ic: 'info' }); if (duz) ozelYaz(l.map(s => s.id === duz ? { ...s, x, w } : s)); else ozelYaz([{ id: Date.now().toString(36) + (Math.random() * 1e4 | 0).toString(36), x, w }, ...l]); const duzen = duz; duz = null; giris.value = ''; audio.sfx('ok'); haptic.ok(); etiket(); cL(); const y = duzen ? [...liste.children].find(n => n.textContent.startsWith(x)) : liste.firstElementChild; y?.scrollIntoView({ block: 'nearest', behavior: sakin() ? 'auto' : 'smooth' }); y?.animate([{ background: 'rgba(255,210,122,.42)' }, {}], { duration: 1500, easing: 'ease-out' }); };
    giris.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); koy(); } }); cT(); cN(); cL(); off = [store.on('taunt/tone', cT), store.on('taunt/custom', cL)];
    return [h('h3', 'Atışma'), h('p.dim', session.partner?.name ? `Oyunda ${ek(kisaAd(session.partner.name), 'le')} nasıl atışalım? Seçiminiz iki telefonda da geçerli.` : 'Oyunda nasıl atışalım? Seçiminiz iki telefonda da geçerli.'), h('div.scroll.at-sc', tn, orn, h('h4', 'Bizim sözlerimiz'), h('div.at-ek', giris, ekle), ne, liste), btn('Tamam', () => close(), { cls: 'cyan block' })];
  }, { cls: 'at-ay', onClose: () => off.forEach(f => f()) });
}
