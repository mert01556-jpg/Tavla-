# DUO oyun geliştirme sözleşmesi

Uygulama: iki Android telefonda eşzamanlı oynanan 10 oyunluk çift koleksiyonu. Kod **derlemesiz ES modülleri**; `duo/web` olduğu gibi APK'nın içine girer (WebView, tamamen çevrimdışı varlıklar). CDN / uzak kaynak YOK. Hedef: orta seviye Android telefon, 60 fps, Chrome 105+.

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
Yalnızca KENDİ klasörlerine yaz. Geçici dosyalar: scratchpad/<ajan-adı>/ . Git commit atma.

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
| `loop((dt,time)=>…, {always})` | RAF; yalnız oyun akarken (always: her zaman) |
| `after(ms,fn)`, `every(ms,fn)` | duraklatmaya uyan zamanlayıcı; iptal fonksiyonu döner |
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
* Performans: kare başına çöp üretme; canvas DPR en çok 2; 3B'de `shared/gfx3d.js` kullan (kalite kademesi, bloom, dispose).
* Varlıklar: webp/glb(meshopt)/mp3; oyun başına ≤ 3.5 MB (ritim ≤ 14 MB). Yalnız CC0 / CC-BY / kendi üretimin; CC-BY ise `assets/games/<id>/CREDITS.json` → `[{"what","author","license","url"}]`.

### Test kancaları ve araçlar
`view.test` içinde en az: `autoplay(on)` — bu tarafı iyi bir oyuncu gibi oynatır (yalnız kendi rolünün yetkileriyle; ağdan gelen bilgiyi kullanır) ve `win()` YOK (hile bitirme yazma). Böylece iki sayfa otomatik oynatılıp gerçekten bitirildiği kanıtlanır. Botu da aynı otomatik oyuncuyla kurabilirsin.
```js
import { open, waitPhase, shot } from '/home/user/Tavla-/duo/tools/duo.mjs';
const D = await open(); const [A,B] = await D.pair('race', 1);        // iki telefon
await Promise.all([waitPhase(A,'play'), waitPhase(B,'play')]);
await Promise.all([A,B].map(p => p.evaluate(() => __duo.runtime.cur.view.test.autoplay(true))));
await shot(A, '/…/a.png'); /* … */ await D.close();
// tek telefon + bot: const p = await D.bot('race', 3);   kopma: page.evaluate(()=>__duoOffline=true/false)   yeniden açma: await B.reload()
```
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
