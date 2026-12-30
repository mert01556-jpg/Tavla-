# DUO oyun geliştirme sözleşmesi

Uygulama: iki Android telefonda eşzamanlı oynanan 22 oyunluk çift koleksiyonu (js/games/registry.js: `kapisma` birbirine karşı, `takim` birlikte, `biz` çift). Kod **derlemesiz ES modülleri**; `duo/web` olduğu gibi APK'nın içine girer (WebView, tamamen çevrimdışı varlıklar). CDN / uzak kaynak YOK. Hedef: orta seviye Android telefon, 60 fps, Chromium 113 (yeni CSS/JS özelliğinde yedek şart; `tools/denetle.mjs` yakalar).

## Dosya düzeni
```
duo/web/js/core/*          çekirdek (değiştirme; hata bulursan raporla)
duo/web/js/shared/*        ortak kitler (gfx3d.js, chibi.js …)
duo/web/js/screens/*       menü ekranları
duo/web/js/games/<id>/index.js   oyunun girişi  (+ aynı klasörde istediğin kadar modül)
duo/web/js/games/<id>/levels.js  bölüm listesi (hafif; menü bunu oyunu yüklemeden okur)
duo/web/js/games/<id>/style.css  (gerekirse; index.js içinden bir kez <link> ekle, seçicileri .game[data-game=<id>] ile sınırla)
duo/web/assets/games/<id>/*      oyunun görsel/ses varlıkları
```
Geliştirme araçları (üretici, denetçi, benzetim) `js/games/<id>/dev/`, `…/gen/` ya da klasör kökünde `*.mjs` olur: bunlar pakete girmez, oyun kodu bunları içe aktaramaz.

## levels.js
```js
export const chapters = [
  { title:'Fısıldayan Orman', sub:'Açıklama', color:'#5fe3c0', needStars:0,   // needStars: bu bölümü açmak için oyundaki toplam yıldız
    levels:[ { title:'İlk Adım', tag:'Yeni: kapılar' }, … ] },
];
// Bölüm numarası 1'den başlar ve tüm chapter'lar boyunca süreklidir. n, n-1 en az 1 yıldızla geçilince açılır.
```
Özel kurulum ekranı isteyen oyun (şarkı seçimi, kategori seçimi vb.) levels.js'ten `export function renderMenu(el, api)` da verebilir: `api = { launch(level, params), stars(level), best(level), totalStars, unlocked(level), solo, session, store, ui }`. Verilmezse kabuk standart bölüm haritasını çizer.

## index.js
```js
export default {
  create(ctx) { /* sahneyi ctx.root içine kur; HENÜZ BAŞLATMA (hazır ekranı arkasında duruyor) */
    return {
      async preload() {},        // varlıkları yükle; bitince “Hazırım” açılır
      start({resumed}) {},       // geri sayım bitti, oyun başladı
      pause(why) {}, resume() {},// 'me' | 'partner' | 'net' | 'end'
      destroy() {},              // GPU kaynaklarını, RAF'ları, sesleri bırak (ctx.loop/on/listen kendiliğinden kapanır)
      test: { … },               // otomatik test kancaları (bkz. aşağı)
    }; },
  createBot(ctx, view) { return { start(){}, pause(){}, resume(){}, destroy(){} }; }, // tek başına oynarken partner. view: insan tarafının create() dönüşü (hile yapabilir)
};
```

### ctx
| | |
|---|---|
| `root` | tam ekran div (390×844 civarı; 360×640 – 430×932 arası çalışmalı). Güvenli alan: `var(--st)` üst, `var(--sb)` alt. Sağ üstte kabuk 46 px duraklat düğmesi, onun altında tepki/mikrofon rayı çizer: **sağ üst 64×170 px boş kalsın** |
| `role` `'A'/'B'`, `isHost` (=A), `solo`, `isBot` | |
| `me`, `partner`, `players.A/B` | `{name, avatar, hue:'cyan'|'pink'}`. İsimleri asla sabit yazma. A daima camgöbeği, B daima pembe. `ctx.ek('in')` → “Elif’in” (in,i,e,le,de,den); `ek(ad,tur)` util.js |
| `level`, `params`, `seed`, `rng(salt)` | iki telefonda aynı → bölümleri deterministik üret |
| `time()` | **ortak oyun saati** (sn, iki telefonda <30 ms fark; duraklatmada durur; kopma sonrası birkaç sn geri sarabilir) |
| `now()` | ortak duvar saati (ms) |
| `running` | oyun akıyor mu |
| `loop((dt,time)=>…, {always})` | RAF; yalnız oyun akarken (always: duraklatmada da; sonuç ekranı oturunca, bitişten 1,6 sn sonra, o da durur) |
| `after(ms,fn)`, `every(ms,fn)` | duraklatmaya uyan zamanlayıcı; iptal fonksiyonu döner. Sayfa takılsa da gerçek süreyle ilerler (tek seferde en çok 3 sn), geç kalanlar vadesi sırasıyla çalışır |
| `resumed` / sürdürme | Tek telefon da iki telefon birden de kapanıp açılsa oyun `shared` + oyun saatiyle sürer (`core/yarim.js`, 24 saat). Bunun için kalıcı her şey `shared`da olmalı. Sınama: `node duo/tools/test-yarim-oyun.mjs <oyun>` |
| `send(type,data)` / `on(type,fn)` | güvenilir + sıralı mesaj |
| `state(kanal,obj)` / `onState(kanal,fn)` / `lastState(kanal)` | yalnız en yenisi önemli (konum). Her karede çağırılabilir; 30 Hz (aracılı bağlantıda ~8 Hz!) gider. Alıcıda **enterpolasyon/öngörü yap**. Küçük tut (<300 B) |
| `shared.get/set/update/on/all` | ortak sözlük; **oyunun kalıcı doğrusu burada durur** |
| `finish({win, stars, score, sync, stats:[{label,value}], title, text})` | iki tarafta da çağrılabilir; kurucununki geçerlidir. Kaybetme de finish({win:false}) |
| `memory({title,text,image,key})` | ortak albüme an ekle (yalnız özel anlarda, oyun başına en çok 1) |
| `react(emoji)`, `say(text)`, `on('#react')`, `on('#say')` | |
| `progress.stars(l)/best(l)/get(k)/set(k,v)` | çiftin kalıcı oyun kaydı (iki telefona eşitlenir) |
| `listen(el,ev,fn)`, `onCleanup(fn)`, `audio`, `haptic`, `toast` | |

### Eşitleme kuralları (ihlali = hata)
1. **Yeniden kurulabilirlik:** Bir telefon oyun ortasında kapanıp açılırsa `create()` baştan çağrılır, `ctx.resumed` true, `ctx.shared` dolu gelir. `start()` içinde shared + `ctx.time()` ile kalınan yerden devam et. Tek seferlik olaylara (send) dayalı kalıcı durum tutma; önemli her şey shared'da olsun.
2. **Tek yazar:** Bir shared anahtarını mümkünse tek rol yazsın (`A.x`, `B.x`) ya da kurucu hakem olsun. İki tarafın yazdığı anahtarlarda sonuç sıradan bağımsız olmalı.
3. **Gecikme dayanıklılığı:** 150–300 ms gecikme ve 1 sn'lik takılma oyunu bozmamalı. “Aynı anda bas” türü işlerde her taraf **kendi dokunuşunun ctx.time() değerini** yollar, fark ona göre ölçülür (tolerans ≥250 ms).
4. Kazanma/kaybetmeyi kurucu karar verir, `finish` çağırır.
5. Zorluk, partnerin beklemesini cezalandırmasın; kopma anında oyun zaten durur.

### Kalite çıtası
* Mockup'lardaki görsel düzeyde, dokununca tepki veren (parçacık, ses, titreşim, küçük animasyon), Türkçe karakterleri doğru (İ/ı, ğ, ş), yazım hatasız metin. Emoji'yi ikon niyetine kullanma: `icon()` (ui.js, lucide) ya da kendi çizimin.
* Uzun soluk: öğrenme eğrisi, birkaç bölümde bir yeni mekanik, 3 yıldız hedefleri, tekrar oynanabilirlik.
* İlk bölüm oynarken öğretir (kısa, bağlamsal ipuçları). Metin duvarı yok.
* Yazı kontrastı ve boyu: gövde ≥14 px, dokunma hedefi ≥44 px. Tek el erişimi: ana kontroller alt %45'te.
* Hiçbir metin kesilmez/taşmaz; isimler 16 karaktere kadar uzayabilir.
* Performans: kare başına çöp üretme; canvas DPR en çok 2; 3B'de `shared/gfx3d.js` kullan (kalite kademesi, bloom, dispose). Kademe yalnız art arda çizilen karelerin gerçek süresine bakar: bir şey değişmedikçe çizmemek serbesttir, kaliteyi düşürmez. Çözünürlük, MSAA, bloom ve gölge kademeden kendiliğinden gelir; nesne/parçacık sayısını `stage.quality.detail` ile sen çarp.
* Varlıklar: webp/glb(meshopt)/mp3; oyun başına ≤ 3.5 MB (ritim ≤ 14 MB). Yalnız CC0 / CC-BY / kendi üretimin; CC-BY ise `assets/games/<id>/CREDITS.json` → `[{"what","author","license","url"}]`.

### Test kancaları ve araçlar
`view.test` içinde en az: `autoplay(on)` — bu tarafı iyi bir oyuncu gibi oynatır (yalnız kendi rolünün yetkileriyle; ağdan gelen bilgiyi kullanır) ve `win()` YOK (hile bitirme yazma). Böylece iki sayfa otomatik oynatılıp gerçekten bitirildiği kanıtlanır. Botu da aynı otomatik oyuncuyla kurabilirsin.
```js
import { open, waitPhase, shot } from './duo.mjs';               // duo/tools içinden; dışarıdan tam yol
const D = await open(); const [A,B] = await D.pair('race', 1);        // iki telefon
await Promise.all([waitPhase(A,'play'), waitPhase(B,'play')]);
await Promise.all([A,B].map(p => p.evaluate(() => __duo.runtime.cur.view.test.autoplay(true))));
await shot(A, '/…/a.png'); /* … */ await D.close();
// tek telefon + bot: const p = await D.bot('race', 3);   kopma: page.evaluate(()=>__duoOffline=true/false)   yeniden açma: await B.reload()
```
`open({ hiz: 4 })` sayfaların saatini 4 kat hızlandırır (sıra tabanlı oyunlar için; gerçek zamanlı fizikte 1 bırak). `D.errors` yakalanan hatalar ve 4xx yanıtlar, `D.istekler` istenen dosyalar; `DUO_ISTEK=dosya` hepsini dosyaya yazar, `CHROME=yol` başka bir tarayıcıyla açar (ör. Chromium 113).

| Komut | Ne yapar |
|---|---|
| `node tools/denetle.mjs [--ayrinti]` | Tarayıcısız denetim (birkaç saniye): modüller ve dışa verilen adlar, her varlık yolu birebir, 22 oyunun görsel/anlatım/müziği, JSON, dış adres, Chromium 113, başvurusuz dosyalar. **Her değişiklikten sonra çalıştır.** |
| `node tools/test-oyunlar.mjs <oyun[:tür]> [--resim klasör]` | Oyunu iki telefonda doğal sonucuna kadar oynatır; kopma, yeniden açılma, sonuç eşitliği, rövanş, çıkış. Türler: `--liste` |
| `node tools/test-kullanici.mjs [klasör]` | İlk açılıştan başlayan gerçek kullanıcı yolu, gerçek eşleşme sunucusuyla |
| `node tools/test-core.mjs`, `test-net.mjs`, `test-audio.mjs`, `test-ses.mjs` | Çekirdek, bağlantı, ses motoru, konuşma hattı |

Ekranlar yazılımsal GPU ile çizilir: WebGL yavaştır (2–10 fps normal). Kareye değil zamana bağlı yaz ki test de doğru sonuç versin. Bir seferde en çok 1 tarayıcı aç, işin bitince kapat (`finally { await D.close() }`). Komutları `timeout 100` ile sınırla; uzunları böl. Makine paylaşımlı (4 çekirdek): Blender/ffmpeg'i `nice -n 10` ve 2 iş parçacığıyla çalıştır.

### audio (js/core/audio.js)
```js
audio.sfx(ad, {vol, pitch, pan})   // tap back pop ok bad star coin win lose count go whoosh react collect unlock door magic heart tick page key swoosh thud crystal
audio.tone({freq, type, dur, vol, attack, release, when, pan})   // sentez nota
audio.chime(i)                     // pentatonik gamda i. nota (artan toplamalar için)
audio.music(urlVeyaAd, {vol, fade, loop})  // tek arka plan müziği; adlar: menu calm mystery night adventure sky dream
audio.stopMusic(fadeSn), audio.pauseMusic(bool)   // duraklatmada kabuk çağırır
audio.ctx, audio.musicBus, audio.sfxBus           // AudioContext ve GainNode'lar (kilit açılmadan önce ctx null OLABİLİR → audio.ready() promise'i)
await audio.loadBuffer(url)  → AudioBuffer (önbellekli)
```
`pitch` oran (1 = özgün), `when` mutlak `audio.ctx.currentTime` değeridir.

### Merkez oyun (registry `hub:true` → ada)
Hazır ekranı, geri sayım, bot, ortak duraklatma ve finish YOKTUR. `ctx.solo` daima false, `ctx.isBot` yok; iki telefon bağımsız girip çıkar, tek başına/çevrimdışı da açılır. `ctx.partnerHere` (bool) partner şu an adada mı; `ctx.on('#here')` / `ctx.on('#left')` olayları. Girişte iki tarafın `ctx.shared` içeriği birleşir. Ortak zaman için `ctx.now()` kullan (ctx.time() her telefonda kendi girişinden başlar). Kalıcı her şey `store`'da durur. Partner adadayken `runtime.partnerHub === 'island'`; menü bunu `runtime.on('hub', (here, game)=>…)` ile öğrenir.


---

## Kapışma oyunları (registry `vs:true`)
Bölüm ve yıldız YOKTUR. A ve B birbirine karşı oynar; sonuç kazanan + skor + rövanştır.

**Bitirme:** `ctx.finish({ winner:'A'|'B'|null, points:{A:7,B:5}, rounds:[{A,B}…]?, stats:[{label,value}], title?, text? })`. `win/stars` kendiliğinden hesaplanır, verme. Kurucu (`ctx.isHost`) ya da `ctx.solo` çağırır. `ctx.series` → bu oyundaki tüm zamanlar galibiyeti `{A,B,draw}`.

**Kurulum ekranı:** oyunun `levels.js`'i şunu dışa verir, kabuk “Meydan” ekranını çizer (dünya görseli, aranızdaki skor, seçenekler, “Meydan oku”):
```js
export const setup = {
  options: [ { key:'zorluk', label:'Zorluk', def:'orta', items:[ {v:'kolay', t:'Kolay', d:'Kısa açıklama', ic:'leaf'}, … ] },   // 2-4 seçenek
             { key:'tur', label:'Kaç el?', def:3, items:[{v:1,t:'Tek el'},{v:3,t:'3 el'},{v:5,t:'5 el'}] } ],
  // isteğe bağlı: extra(el, api) → oyuna özel bölüm (kozmetik seçimi vb.); api = { get params(), set(key,v), store, session, ui, launch }
};
```
Seçimler `ctx.params` olarak iki telefona aynı gelir, `ctx.level` 0'dır. Botla oynarken `ctx.params.bot` = 'kolay'|'orta'|'zor' (kabuk sorar). Dev: `D.pair('tavla', 0, 'params=' + encodeURIComponent('{"tur":1}'))`, `D.bot('tavla', 0, …)`.

**Hakemlik:** Kurucu hakemdir; zar, deste, soru, çark sonucu kurucunun yazdığı `shared` durumundan ya da `ctx.rng(salt)`'tan çıkar. Hamleler `shared` içinde artan sırayla durur (`m/<n>` = hamle) → iki telefon aynı durumu yeniden kurar; yeniden açılışta kaldığı yerden sürer. Gerçek zamanlı oyunlarda (hokey, yarış, kuşlar) kendi nesnesine kendisi, ortak nesneye hakem karar verir; öngörü + yumuşak düzeltme şart. 300 ms gecikmede kimse “ben vurdum ama saymadı” dememeli: **kendi dokunuşunu yapan taraf lehine** karar ver.
Bekleme sıkıcı olmasın: sıra partnerdeyken onun hamlesi canlı izlenir (imleç/nişan/taş sürükleme `ctx.state` ile), süre sınırı nazikçe uyarır, süre dolunca makul otomatik hamle.
Gizli bilgi (el, ıstaka, filo) partnerin ekranında hiçbir zaman görünmez.

**Bot:** insan gibi düşünme süresi, üç zorluk; hile yok (gizli bilgiye bakmaz), laf atar.

## Atışma (js/shared/atisma.js) — bütün oyunlarda
Tatlı atışma bu uygulamanın ruhudur. Her oyunda oyun anlarına bağlı hazır sözler olmalı.
```js
import { createAtisma } from '../../shared/atisma.js';
const at = createAtisma(ctx, { sozler: {
   kirdi:  { ben:['Kırık pul koleksiyonun büyüyor','Hop, dışarı!'], o:['Bunun hesabı sorulur','Zar sende, vicdan bende'] },
   … } });                       // en az 10 an, an başına 4+4 söz; {ad} partner adı, {in} {e} {i} ekli hâli
at.an('kirdi', { kim:'A' });     // İKİ telefonda da yerel çağrılır. Olayın sahibi `ben` sözlerinden, öbürü `o` sözlerinden 3 seçenek görür (~5 sn, alt kenarda ince şerit; oyuna dokununca köşede küçük balona iner, şeridin üstünden başlayan sürükleme oyuna geçer; şeridin kaçınması gereken öğeye `data-atisma-kacin` ver, `disabled` olsa da sayılır). Seçilen söz partnerde balon + ses + küçük animasyon olur. Kendi soğuma süresi vardır; bol bol çağır.
at.duyur('DÜŞEŞ!', { alt:'6 – 6', ton:'altin' });   // ortada büyük, kısa, animasyonlu duyuru; ton: altin mavi pembe kirmizi yesil; {kim:'A'} verilirse o oyuncunun rengi
ctx.phrases(['Hadi be!', …]);    // ray üstündeki tepki yelpazesinde bu oyunun sözleri (6–8)
```
Üslup: sevgili arasında tatlı kızdırma; zekice, kısa (≤ 34 karakter), Türkçe deyim ve oyun argosu. Aşağılayan, küfürlü, cinsel, beden/zekâ/aile üstünden vuran söz YOK. Ayarlarda çift “Tatlı / İğneli / Kapalı” seçer; iğneli sözler dizide `'!'` ile başlar.
Takım oyunlarında aynı araç takılma + yüreklendirme için kullanılır.

## Yeni takım oyunlarında çıta
“Çok basit, bir yerden sonra kimse açmaz” kullanıcının ilk sürüm eleştirisidir. Zorluk gerçekten zorlamalı: iki kişinin konuşup plan yapması gerekmeli, ilk denemede çoğu bölüm geçilememeli ama haksızlık hissi olmamalı (hızlı yeniden başlama, kısa kontrol noktaları, okunur tehlikeler).

## Ses (js/core/voice.js) — iki telefon birbirini hep duyar
İkisi de uygulamadayken mikrofon **kendiliğinden açıktır** (menüler + bütün oyunlar); oyunların bir şey yapması gerekmez. Eşleşmeden sonra bir kez izin açıklaması çıkar. Oyun akarken gösterge raydaki mikrofon düğmesi, diğer her yerde kenar kulakçığıdır (dokun: sustur/aç, basılı tut: panel, sürükle: taşı).
```js
import { voice } from '../../core/voice.js';
voice.state      // 'off' hat yok | 'ask' izin bekliyor | 'denied' | 'live' doğrudan | 'relay' şifreli yedek hat | 'muted' | 'room' yan yanayız
voice.enabled    // mikrofonum şu an partnere gidiyor mu;   await voice.toggle(v?) → bool (izin reddedilirse hata fırlatır)
voice.level, voice.remoteLevel (0..1), voice.talking, voice.partnerTalking, voice.partnerOn, voice.quality {bars, label, path}
voice.on('change'|'state'|'talk'|'room', fn)          // kapatma fonksiyonunu ctx.onCleanup'a ver;  'call' + voice.partnerCall: partner telefonla görüşüyor
const st = await voice.openMic({ music:true });       // şarkı/perde: gürültü bastırma + otomatik kazanç kapanır. voice.analyser (fftSize 2048)
voice.releaseMic({ music:true });                     // AYNI seçeneklerle bırak
await voice.openMic({ hold:true })                    // kayıt (sesli not): bu sırada sesin partnere canlı gitmez; releaseMic({hold:true}) ile sürer
voice.setRoom(true|false), voice.room                 // “Yan yanayız”: iki telefon da susar (ortak kayıt 'sameRoom' {v,at}, 6 saat)
voice.openPanel()                                     // ses paneli;   ayar: local 'voiceAuto' (varsayılan açık), 'volVoice'
```
* Müzik, partner konuşurken kendiliğinden kısılır. Partnerin ses düzeyine göre animasyon için `voice.remoteLevel` kullan; ses gecikmesi doğrudan yolda ~0,1–0,2 sn, yedek hatta ~0,5 sn: **ritim ve “aynı anda bas” işlerini sese bağlama.**
* `?dev` sayfalarında ses varsayılan **kapalıdır** (testler hafif kalsın). Sesli denemek için adrese `&ses` ekle: `D.pair('race', 1, 'ses')`. Uçtan uca ses testi: `node duo/tools/test-ses.mjs [dogrudan|yedek|gecis|yanyana]`.
* Android: `DuoNative.voiceMode(bool)` hoparlör/kulaklık yönünü, ses düzeyini ve telefon görüşmesini yönetir (VoiceAudio.java); JS'ye `__duoAudio('loss'|'gain'|'route:speaker|bt|wired')` döner.
