// Açılış ekranı: iskelede iki kişi, karşıda adaları, altta iki yandan dolup ortadaki kalpte buluşan yükleme çubuğu ve kayan sevgi sözleri.
// Sahnenin kendisi index.html'de durur (ilk karede görünsün diye); bu modül onu canlandırır, uygulamayı arkada hazırlar ve sonunda sahnenin içinden menüye geçer.
//  * Bütün hareketler WAAPI/CSS ile birleştiricide akar: modüller yüklenirken ana iş parçacığı dolsa da görüntü takılmaz, ekranın kendi hızında (60/90/120 Hz) çizilir.
//  * Süre: 4,5 sn (hiç 4 sn'nin altına inmez); yükleme gerçekten uzunsa bekler. Kısa açılış (yarım maç, davet, #hizli): en az 1,5 sn.
//  * Hiç açılmadığı yerler: ?dev (görmek için ?dev&acilis) ve aynı pencerede yeniden yükleme. Arka plandan dönünce sayfa durduğu için zaten açılmaz.
//  * Kabuk: DuoNative.sahneHazir() ilk kare çizilince Android'in kapak resmini kaldırır (MainActivity.kapak).
import { ek, fmt, dayKey, daysBetween } from '../core/util.js';
import { local, store, blobs, defterler } from '../core/store.js';
import { SOZLER, ILK, ozelSoz } from './acilis-soz.js';

const N = globalThis.DuoNative, kok = document.getElementById('acilis'), $ = s => kok.querySelector(s), bekle = ms => new Promise(r => setTimeout(r, ms)), simdi = () => performance.now();
const iki = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), bekle(160)]), sakin = !!local.get('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAM = 4500, KISA = 1500, SOZ = 1480, YUMUSAK = 'cubic-bezier(.22,.7,.2,1)', AVATAR = ['can', 'elif', 'deniz', 'mira', 'kedi', 'tilki', 'panda', 'tavsan'];

/** Açılış işleri ve çubuktaki payları (toplamı 100). Çubuk yalnız biten işler kadar dolar. */
const ISLER = { resim: 10, cekirdek: 18, yazi: 8, ekranlar: 14, menu: 16, adalar: 10, ses: 6, uc: 8, oyunlar: 6, partner: 4 };

export const acilis = {
  acik: !!kok, bitti: null, t0: 0, sure: TAM,
  /** Açılışı kısalt: davetle gelindi, yarım maç bekliyor, partner oyunu açtı */
  kisalt(ms = KISA) { this.sure = Math.min(this.sure, ms); cubuk.guncelle(); },
  /** main.js çağırır: uygulamayı sahnenin arkasında hazırla, sonra içeri gir. Açılış yoksa hemen açar */
  async yurut(x) { return kok ? yurut(x) : ac(x); },
};
/** Uygulamanın ilk ekranı (açılışsız yol) */
function ac({ app, session, ilk }) { if (ilk) return app.go('welcome'); session.resume(); return app.go('home'); }

// ---------- yükleme çubuğu ----------
const cubuk = {
  biten: 0, x: 0, anim: [], bas: 0, son: 0, ms: 1,
  bitir(ad) { if (!kok || !(ad in ISLER)) return; this.biten += ISLER[ad]; delete ISLER[ad]; this.guncelle(); },
  get simdiki() { return this.x + (this.son - this.x) * Math.min(1, Math.max(0, (simdi() - this.bas) / this.ms)); },
  /** Hedefe düzgün hızla git: bir değer hiçbir zaman süredeki payından önce görünmez */
  guncelle() {
    if (!acilis.t0) return; const g = simdi() - acilis.t0, S = acilis.sure, hepsi = this.biten >= 99.9, h = hepsi ? 1 : Math.min(.985, this.biten / 100 + .02), var_ = this.simdiki; if (h < var_) return;
    this.git(h, Math.max(260, (hepsi ? S - 120 : S * h) - g), hepsi ? null : () => { const sira = Object.values(ISLER)[0] || 4; this.git(Math.min(.985, this.biten / 100 + .02 + sira / 100 * .7), 5200); }); // iş uzarsa çubuk donmaz, sıradakinin payına doğru ağırdan yürür
  },
  git(h, ms, sonra) {
    const a = this.simdiki; if (h <= a) return; this.x = a; this.son = h; this.bas = simdi(); this.ms = ms; for (const [i, e] of [$('.ac-dl'), $('.ac-dr')].entries()) { const y = v => `translate3d(${((v - 1) * 100 * (i ? -1 : 1)).toFixed(2)}%,0,0)`, n = e.animate([{ transform: y(a) }, { transform: y(h) }], { duration: ms, fill: 'forwards' }); this.anim[i]?.cancel(); this.anim[i] = n; }
    const no = this.no = {}; clearTimeout(this.tm); if (sonra) this.tm = setTimeout(() => this.no === no && sonra(), ms);
  },
  yaz() { const t = Math.min(100, Math.round(this.simdiki * 100)); if (t !== this.yazili) $('.ac-yz').textContent = `%${this.yazili = t}`; },
};

// ---------- sözler ----------
const kisi = () => { const p = local.get('pair')?.partner?.name?.trim(); return p ? p.split(/\s+/)[0] : ''; };
function bilgiler() { const d = new Date(), s = store.get('since'), gun = s ? daysBetween(s, dayKey(d)) + 1 : 0, [y, a, g] = (s || '0-0-0').split('-').map(Number); return { ad: kisi(), cift: defterler.esli(), gun, saat: d.getHours(), ay: d.getMonth() + 1, gunu: d.getDate(), yil: s ? d.getFullYear() - y : 0, yilDonumu: s && a === d.getMonth() + 1 && g === d.getDate() }; }
/** Sözü doldur; gereken bilgi yoksa null */
export function doldur(s, b) { if (s[0] === '~') { if (!b.cift) return null; s = s.slice(1); } if (/\{ad/.test(s) && !b.ad || /\{gun/.test(s) && !(b.gun > 1)) return null; const t = s.replace(/\{ad(?::(\w+))?\}/g, (_, k) => k ? ek(b.ad, k) : b.ad).replace(/\{gun\}(\.)?/g, (_, n) => n ? b.gun + n : fmt(b.gun)); return t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1); }
/** Söylenmemişlerden n söz. Hepsi söylenene dek hiçbiri yinelenmez (yerel kayıt 'acSoz': söylenenlerin sırası) */
export function sozSec(n, b = bilgiler(), r = Math.random) {
  if (!local.get('onboarded')) return [...ILK].slice(0, n); const im = s => { let h = 7; for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) >>> 0; return h.toString(36); };
  let eski = local.get('acSoz', []); const uyan = SOZLER.filter(s => doldur(s, b)), out = [], tur = s => s.startsWith('İpucu') ? 'i' : /\{ad/.test(s) ? 'a' : /\{gun/.test(s) ? 'g' : 's';
  const al = l => { const k = l.splice(Math.floor(r() * l.length), 1)[0]; out.push(k); return k; }; let kalan = uyan.filter(s => !eski.includes(im(s)));
  while (out.length < n && uyan.length) { if (!kalan.length) { const taze = uyan.filter(s => !out.includes(s)); if (!taze.length) break; eski = eski.filter(e => !uyan.some(s => im(s) === e)); kalan = taze; } const son = out.map(tur), cesit = kalan.filter(s => !son.includes(tur(s))), s = al(cesit.length ? cesit : [...kalan]); kalan = kalan.filter(x => x !== s); eski = [...eski, im(s)]; }
  local.set('acSoz', eski.slice(-200)); const o = ozelSoz(b).map(s => doldur(s, b)).filter(Boolean), kutlama = o.length === 1 && (b.yilDonumu || b.gun > 0 && b.gun % 100 === 0); const l = out.map(s => doldur(s, b));
  if (o.length && (kutlama || r() < .4)) l[0] = o[Math.floor(r() * o.length)]; return l;
}
const yazar = {
  el: null, sira: [], no: 0,
  goster(t) {
    const eski = this.el, e = this.el = document.createElement('p'); e.textContent = t; $('.ac-soz').append(e); const kay = sakin ? 0 : 46;
    e.animate([{ transform: `translate3d(${kay}px,0,0)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: eski ? 110 : 0, easing: YUMUSAK, fill: 'backwards' });
    if (eski) { const a = eski.animate([{ transform: 'none', opacity: 1 }, { transform: `translate3d(${-kay}px,0,0)`, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' }); a.onfinish = () => eski.remove(); }
  },
  basla() { const don = () => { if (this.dur) return; if (this.no >= this.sira.length) this.sira.push(...sozSec(3)); this.goster(this.sira[this.no++]); const g = simdi() - acilis.t0; this.tm = setTimeout(don, g < TAM - SOZ ? SOZ : 2300); }; don(); },
  sus() { this.dur = true; clearTimeout(this.tm); },
};

// ---------- sahne ----------
const canli = [];
const oynat = (e, k, o) => { const a = e.animate(k, { fill: 'both', ...o }); canli.push(a); return a; };
function sahne() {
  if (sakin) return; const el = (c, html = '') => { const i = document.createElement('i'); i.className = c; i.innerHTML = html; return i; }, r = (a, b) => a + Math.random() * (b - a);
  // kamera ağır ağır yaklaşır: her katman uzaklığı kadar
  const K = { duration: 9000, easing: 'cubic-bezier(.25,.4,.5,1)' }; oynat($('.ac-gok'), [{ transform: 'none' }, { transform: 'scale(1.025)' }], K); oynat($('.ac-ada'), [{ transform: 'none' }, { transform: 'scale(1.065)' }], K); oynat($('.ac-on'), [{ transform: 'none' }, { transform: 'translate3d(0,.6%,0) scale(1.05)' }], K);
  oynat($('.ac-dizi'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(.55deg)' }, { transform: 'rotate(0deg)' }, { transform: 'rotate(-.55deg)' }, { transform: 'rotate(0deg)' }], { duration: 6800, iterations: Infinity, easing: 'ease-in-out' });
  // suda güneş kırıntıları: dört pul katmanı sırayla parlar
  for (const [i, e] of [...kok.querySelectorAll('.ac-pul')].entries()) oynat(e, [{ opacity: .05 }, { opacity: 1, offset: .35 }, { opacity: .3, offset: .6 }, { opacity: .05 }], { duration: 1500 + i * 330, delay: -i * 520, iterations: Infinity, easing: 'ease-in-out' });
  // ampuller tek tek nefes alır
  for (const e of kok.querySelectorAll('.ac-amp')) oynat(e, [{ opacity: .45 }, { opacity: 1 }, { opacity: .55 }, { opacity: .9 }, { opacity: .45 }], { duration: r(2200, 3900), delay: -r(0, 3000), iterations: Infinity, easing: 'ease-in-out' });
  // ateş böcekleri ve yükselen kalpler
  const uc = $('.ac-uc'); for (let i = 0; i < 12; i++) { const e = el('ac-ates'), x = r(4, 96), y = r(47, 80), b = r(.6, 1.25), p = [0, 1, 2, 3].map(() => `translate3d(${r(-46, 46).toFixed(0)}px,${r(-40, 30).toFixed(0)}px,0) scale(${b.toFixed(2)})`); e.style.left = x + '%'; e.style.top = y + '%'; uc.append(e); oynat(e, [{ transform: p[0], opacity: 0 }, { transform: p[1], opacity: 1 }, { transform: p[2], opacity: .25 }, { transform: p[3], opacity: .95 }, { transform: p[0], opacity: 0 }], { duration: r(4200, 7600), delay: -r(0, 5000), iterations: Infinity, easing: 'ease-in-out' }); }
  for (let i = 0; i < 7; i++) { const e = el('ac-kalp', KALP), pembe = i % 2, b = r(.55, 1.2), x = r(-34, 34); e.style.color = pembe ? '#ff9ccb' : '#8fe6f8'; e.style.left = (pembe ? 55 : 38) + r(-7, 7) + '%'; uc.append(e); oynat(e, [{ transform: `translate3d(0,0,0) scale(${b * .3})`, opacity: 0 }, { transform: `translate3d(${x * .5}px,-9vh,0) scale(${b}) rotate(${r(-14, 14)}deg)`, opacity: .9, offset: .3 }, { transform: `translate3d(${x * 1.5}px,-31vh,0) scale(${b * .9}) rotate(${r(-22, 22)}deg)`, opacity: 0 }], { duration: r(3800, 5200), delay: i * 560 + 300, iterations: Infinity, easing: 'cubic-bezier(.3,.4,.6,1)' }); }
}
const KALP = '<svg viewBox="0 0 32 30" fill="currentColor"><path d="M16 29S2 20.500 2 10.300C2 5.200 5.800 2 9.700 2 12.700 2 15 3.800 16 6.300 17 3.800 19.300 2 22.300 2 26.200 2 30 5.200 30 10.300 30 20.500 16 29 16 29Z"/></svg>';
/** Çubuğun iki ucundaki yüzler: camgöbeği A solda, pembe B sağda. Partner bağlanınca halkası yanar */
async function yuzler() {
  const pr = local.get('pair'), b = pr?.side === 'B', ben = { name: local.get('name', ''), avatar: local.get('avatar') }, o = pr?.partner || null;
  const koy = async (e, p, burada) => { if (!p) return; const a = p.avatar; let src = AVATAR.includes(a) ? `assets/art/avatars/${a}.webp` : ''; if (!src && a?.startsWith?.('blob:')) src = await blobs.get(a.slice(5)).catch(() => 0) || ''; if (src) e.style.backgroundImage = `url(${src})`; else e.textContent = (p.name || '?')[0].toLocaleUpperCase('tr-TR'); e.classList.add('var'); if (burada) e.classList.add('burada'); };
  if (local.get('onboarded')) await Promise.all([koy($(b ? '.ac-yr' : '.ac-yl'), ben, true), koy($(b ? '.ac-yl' : '.ac-yr'), o, false)]);
}
/** Partner şimdi bağlı: rozet belirir, yüzünün halkası yanar */
function burada(ad) {
  if (acilis.bitti || !kok.isConnected || burada.ok) return; burada.ok = true; $(local.get('pair')?.side === 'B' ? '.ac-yl' : '.ac-yr').classList.add('burada'); const e = $('.ac-rozet'); e.lastElementChild.textContent = `${ad} seni bekliyor`; e.hidden = false;
  e.animate([{ transform: 'translate3d(0,14px,0) scale(.7)', opacity: 0 }, { transform: 'translate3d(0,-3px,0) scale(1.05)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'ease-out' });
}

// ---------- akış ----------
const hazirSahne = !kok ? null : (async () => {
  await Promise.race([Promise.all([...[...kok.querySelectorAll('img')].map(i => i.decode().catch(() => {})), document.fonts.load('800 40px "Baloo 2"', 'DUO').catch(() => {})]), bekle(N?.sahneHazir ? 8000 : 2500)]); /* kabukta kapak resmi örtüyor: ağır telefonda katmanlar çözülmeden kalkarsa sahne eksik görünür */ kok.classList.add('hazir'); await iki(); acilis.t0 = simdi(); try { N?.sahneHazir?.(); } catch {} // buradan sonra kapak kalkar
  try { sessionStorage.setItem('duo.acildi', 1); } catch {}
  sahne(); yuzler(); yazar.sira = sozSec(3); setTimeout(() => yazar.basla(), 260); cubuk.bitir('resim'); const say = () => { if (!kok.isConnected) return; cubuk.yaz(); setTimeout(say, 90); }; say();
})();
if (kok && /hizli|davet/.test(location.hash)) acilis.sure = KISA;
if (!kok) try { N?.sahneHazir?.(); } catch {} // sahne hiç açılmadıysa kapak beklemesin

/** İş biter ya da `ms` dolarsa çubuğa yazılır; hata açılışı durdurmaz */
const is = (ad, p, ms = 9000) => Promise.race([Promise.resolve().then(() => typeof p === 'function' ? p() : p).catch(e => console.warn('açılış', ad, e)), bekle(ms)]).then(() => cubuk.bitir(ad));
/** Olmasa da açılır: süre dolunca beklenmez (yavaş telefonda açılış uzamasın), geç kaldıysa hiç başlamaz ki çıkış akıcı kalsın */
const gecen = () => simdi() - acilis.t0, istege = (ad, p, sonBas = 3600) => gecen() > sonBas ? cubuk.bitir(ad) : is(ad, p, Math.max(0, 5000 - gecen()));
/** Ana iş parçacığı nefes alsın: dokunma ve sayaç yazısı takılmasın */
const nefes = () => new Promise(r => setTimeout(r, 24));

async function yurut({ app, session, runtime, audio, ilk }) {
  const oyunaGir = [runtime.on('invited', () => acilis.kisalt(900)), runtime.on('enter', () => acilis.kisalt(900)), session.on('online', () => kisi() && burada(kisi()))];
  const geri = globalThis.__back; globalThis.__back = () => kok.isConnected || geri(); // açılışta geri tuşu görünmeyen menüye gitmesin
  await hazirSahne; cubuk.bitir('cekirdek'); if (N) audio.unlock(); // kabukta ses için dokunma gerekmez: müzik açılışla başlar
  if (!ilk) session.resume(); if (session.online && kisi()) burada(kisi());
  import('../core/yarim.js').then(async m => { await m.yarim.hazir; if (m.yarim.kayit) acilis.kisalt(2200); }).catch(() => {});
  const yazi = is('yazi', () => Promise.all(['800 40px "Baloo 2"', '700 20px "Baloo 2"', '500 16px Barlow', '600 16px Barlow', '700 16px Barlow', '400 16px Barlow'].map(f => document.fonts.load(f, 'AaĞğİıŞş'))), 3000);
  const partner = is('partner', () => ilk || !session.paired || session.online ? 0 : new Promise(r => session.once('online', r)), 2600);
  const zorunlu = (async () => { // sırayla: her adım arasında kısa nefes
    await is('ekranlar', async () => { for (const n of ilk ? ['welcome', 'connect', 'home'] : ['home', 'game', 'levels', 'sh-drawer', 'sh-rulet', 'world']) { await import(`./${n}.js`); await nefes(); } });
    const L = await import('./sh-lib.js'), { GAMES } = await import('../games/registry.js'), i = Math.max(0, GAMES.findIndex(g => g.id === local.get('homeWorld')));
    await Promise.all([is('menu', async () => { if (ilk) return; if (!app.cur) await app.go('home'); await iki(); if (kok.isConnected && !acilis.bitti && !runtime.active) (await import('./sh-sky.js')).skyCore().run(false); /* görünmeyen gökyüzü açılıştan kare çalmasın; çıkışta sürer */ }), istege('adalar', async () => { const l = ilk ? ['tavla', 'race', 'detective', 'hockey', 'okey'] : [GAMES[i], GAMES[i + 1], GAMES[i - 1], GAMES[i + 2]].filter(Boolean).map(g => g.id); await Promise.all(l.map(g => { L.warmArt(g); const m = new Image(); m.src = `assets/art/worlds/${g}.webp`; return m.decode().catch(() => {}); })); }, 1e9)]);
    // Kalan süre boşa gitmesin: sesler, 3B kitaplık ve en çok oynanan oyunların kodu
    await Promise.all([istege('ses', () => Promise.all(['tap', 'back', 'pop', 'ok', 'whoosh', 'swoosh', 'go', 'magic', 'heart'].map(n => audio.loadBuffer(`assets/sfx/${n}.ogg`)))), (async () => { await istege('uc', ucBoyut, 3000); await nefes();
      await istege('oyunlar', async () => { if (ilk) return; const l = [...new Set([...L.recents(), ...L.favs.mine(), GAMES[i].id, 'tavla'])].filter(g => g !== 'island').slice(0, 2); for (const g of l) { if (gecen() > 4000) return; L.loadLevels(g).catch(() => {}); await import(`../games/${g}/index.js`).catch(() => {}); await nefes(); } }); })()]);
  })();
  await Promise.all([yazi, partner, zorunlu]); const kal = () => acilis.t0 + acilis.sure - simdi(); while (kal() > 0) await bekle(Math.min(120, kal()));
  await gir({ app, runtime, audio, ilk }); globalThis.__back = geri; oyunaGir.forEach(f => f());
}
/** 3B kitaplığını yükle; telefon buraya hızlı geldiyse oyunların ortak gölgelendiricilerini de arka planda derle (yalnız derleme: ortam ışığı ve çizim ekran kartını kilitler, sahne takılır) */
async function ucBoyut() {
  const { createStage, THREE } = await import('../shared/gfx3d.js'); if (local.get('gfx') === 'dusuk' || (navigator.deviceMemory || 4) < 4 || gecen() > 2200) return; await nefes();
  const el = document.createElement('div'); el.className = 'ac-isit'; document.body.append(el); let s; try { s = createStage(el, { shadows: true }); s.sun({ map: 256 }); s.scene.add(new THREE.HemisphereLight('#fff', '#223', 1), new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#888' })), new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true }))); await s.warm({ hepsi: false }); } finally { s?.dispose(); el.remove(); }
}

// ---------- çıkış: iki renk kalpte buluşur, kamera iskeleden göğe süzülür, menü sahnenin içinden gelir ----------
async function gir({ app, runtime, audio, ilk }) {
  const { skyCore } = await import('./sh-sky.js');
  yazar.sus(); cubuk.yaz(); kok.classList.add('doldu'); const V = document.getElementById('app'), kalp = $('.ac-kb'); acilis.bitti = true; if (!runtime.active) skyCore().run(true);
  if (sakin) { if (ilk && !app.cur) await app.go('welcome'); await kok.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }).finished.catch(() => {}); return kaldir(); }
  if (ilk && !app.cur) { const j = app.go('welcome'); await Promise.race([j.catch(e => console.error(e)), bekle(900)]); }
  kalp.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.75)', offset: .45, easing: 'ease-out' }, { transform: 'scale(1.35)' }], { duration: 420, fill: 'forwards' }); sacil(kalp); if (!ilk) audio.sfx('magic', { vol: .6 }); await bekle(300);
  const o = (ms, delay = 0, easing = 'cubic-bezier(.55,0,.55,1)') => ({ duration: ms, delay, easing, fill: 'forwards' }), git = (e, k, op) => { const c = getComputedStyle(e), bas = {}; for (const n in k) bas[n] = c[n]; const a = e.animate([bas, k], op); canli.push(a); return a; }; // başlangıç açıkça verilir: süren kamera hareketinden sıçramasız devralır
  // ilk açılışta logo sönmez: karşılama ekranındaki yerine uçar (yerler #app büyütülmeden ölçülür)
  const L = $('.logo'), hedef = ilk && V.querySelector('.screen .logo .lg-1'); let ucus; if (hedef) { const a = L.querySelector('.lg-1').getBoundingClientRect(), b = hedef.getBoundingClientRect(), t = L.getBoundingClientRect(); hedef.parentNode.style.visibility = 'hidden'; L.classList.add('ucar'); L.style.transformOrigin = `${a.left + a.width / 2 - t.left}px ${a.top - t.top}px`; ucus = `translate3d(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top - a.top}px,0) scale(${b.height / a.height})`; }
  const oyunda = runtime.active; V.animate([{ transform: oyunda ? 'none' : 'scale(.93)' }, { transform: 'none' }], { duration: 900, delay: 160, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
  git($('.ac-ui'), { opacity: 0, transform: 'translate3d(0,26px,0)' }, o(300)); git($('.ac-golge'), { opacity: 0 }, o(420)); 
  if (hedef) git(L, { transform: ucus }, o(820, 0, 'cubic-bezier(.45,0,.2,1)')); else git(L, { opacity: 0, transform: 'translate3d(0,-60px,0) scale(1.12)' }, o(420));
  git($('.ac-dizi'), { opacity: 0, transform: 'translate3d(0,-60%,0)' }, o(520));
  git($('.ac-on'), { transform: 'translate3d(0,30%,0) scale(1.5)', opacity: 0 }, o(560, 0, 'cubic-bezier(.5,0,.75,.6)')); git($('.ac-uc'), { opacity: 0 }, o(300)); git($('.ac-ada'), { transform: 'scale(1.85)' }, o(900, 0, 'cubic-bezier(.5,0,.7,.7)')); git($('.ac-gok'), { transform: 'scale(1.3)' }, o(900, 0, 'cubic-bezier(.5,0,.7,.7)'));
  kok.style.background = 'none'; await git($('.ac-r'), { opacity: 0 }, o(560, 300, 'ease-in-out')).finished.catch(() => {}); if (hedef) hedef.parentNode.style.visibility = ''; kaldir();
}
function sacil(e) { const R = e.getBoundingClientRect(), Q = kok.getBoundingClientRect(), x = R.left - Q.left + R.width / 2, y = R.top - Q.top + R.height / 2; for (let i = 0; i < 16; i++) { const p = document.createElement('i'), a = i / 16 * 6.283 + Math.random() * .3, d = 70 + Math.random() * 110, b = .5 + Math.random() * .8; p.className = 'ac-sac'; p.innerHTML = KALP; p.style.cssText = `left:${x}px;top:${y}px;color:${['#ffd27a', '#ff9ccb', '#8fe6f8'][i % 3]}`; kok.append(p); p.animate([{ transform: 'translate3d(0,0,0) scale(.2)', opacity: 1 }, { transform: `translate3d(${Math.cos(a) * d}px,${Math.sin(a) * d - 34}px,0) scale(${b}) rotate(${Math.random() * 80 - 40}deg)`, opacity: 1, offset: .55 }, { transform: `translate3d(${Math.cos(a) * d * 1.25}px,${Math.sin(a) * d + 20}px,0) scale(${b * .7})`, opacity: 0 }], { duration: 900 + Math.random() * 250, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }); } }
function kaldir() { canli.forEach(a => a.cancel()); clearTimeout(cubuk.tm); kok.remove(); acilis.acik = false; document.documentElement.classList.remove('ac'); }
