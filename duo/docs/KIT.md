# Ortak kitler (`duo/web/js/shared`)

| Dosya | Ne işe yarar |
|---|---|
| `gfx3d.js` | 3B sahne: işlem hattı (bloom, ton eşleme), otomatik kalite, gökyüzü, parçacık, neon bağ, etiket, seçme, kamera |
| `chibi.js` | Çiftin 3B karakterleri: kıyafet, ifade, animasyon, bakış, ikili pozlar, hologram |
| `looks.js` | Hazır kombinler, saç/aksesuar listeleri ve fiyatları (ada mağazası) |
| `fx.js` | 2B oyunlar için havuzlu parçacık katmanı |
| `golge.js` | `shadowRange(mesh, bas, adet)`: gölge geçişinde aynı dizin tamponunun sonundaki seyrek üçgenler çizilir; ek tampon ya da çizim çağrısı yok |
| `../core/util.js` `sigdir` | `sigdir(enCok, enAz, adim, koy, sigar)`: yazıyı kutusuna sığdırır; basamakları tek tek değil ikiye bölerek dener (20 basamak ≤ 5 düzen hesabı) |

`chibi-parts.js`, `chibi-face.js`, `chibi-anim.js` iç modüllerdir; doğrudan içe aktarma. Hepsi dosya başında da belgelidir.

## gfx3d.js

```js
import { createStage, THREE, gradientSky, starField, dust, createParticles, createBond, createTrail, glowSprite, blobShadow, loadGLTF, loadTexture } from '../../shared/gfx3d.js';

create(ctx) {
  const stage = createStage(ctx, { hfov: 34, bloom: .6, shadows: true });   // tuvali ctx.root'un en altına koyar
  const { scene, camera } = stage; let P;
  return {
    async preload() {
      gradientSky(stage, { stops: [[-.1,'#0b1230'],[0,'#5a3f86'],[.3,'#28306e'],[1,'#0b1230']], aurora: .6 });
      starField(stage); dust(stage, { count: 60 });
      scene.add(new THREE.HemisphereLight('#a8b8ff', '#5a3a70', 1.5)); stage.sun({ pos: [-3,5,4], color: '#ffe0d0', size: 6 });
      const { scene: kule } = await loadGLTF('assets/games/<id>/kule.glb', { shadows: true }); scene.add(kule);
      P = createParticles(stage); await stage.warm();                        // shader'lar hazır, ilk karede takılma yok
      ctx.loop((dt, t) => { /* oyun mantığı */ stage.render(dt); }, { always: true });
    },
    destroy() { stage.dispose(); },                                           // ctx kapanınca zaten kendiliğinden de çağrılır
  };
}
```

**createStage seçenekleri:** `bloom` (0 = kapalı), `threshold` (.95; bunun üstündeki parlaklık ışıldar), `shadows`, `fov` (dikey) ya da `hfov` (yatay görüş sabit: dar/geniş telefonda aynı genişlik; dikey telefonda genelde bunu iste), `exposure`, `tone: 'soft'|'aces'|'agx'|'neutral'`, `alpha` (DOM üstüne saydam), `maxDpr`, `near/far`, `vignette`, `saturation`, `contrast`, `background`.
Varsayılan `soft`: hex renkler ekranda verdiğin gibi görünür, gece laciverti ezilmez (ACES koyuları neredeyse siyaha çeker). **Bir şeyi ışıldatmak** için rengini 1'in üstüne çıkar: `new THREE.Color('#6fdcf5').multiplyScalar(2.5)` (MeshBasicMaterial) ya da `emissiveIntensity: 2.5`.

**Canlı ayarlar** `stage.composer`: `.bloom .threshold .vignette .saturation .contrast .fade` (0..1, geçişler) `.fadeColor .tint`.

| Yöntem | |
|---|---|
| `render(dt)` | karede bir kez. Sıra: `onTick` → kamera takibi + sarsıntı → çizim → etiketler |
| `onTick(f)`, `onResize(f)`, `onRestore(f)` | iptal fonksiyonu döner. onRestore: WebGL bağlamı geri gelince (kendi RenderTarget'ını yeniden üret) |
| `sun({pos,target,color,intensity,size,map})` | gölgeli yön ışığı. `size` gölge alanı yarıçapı: küçük tut. Hareketli sahnede `isik.follow(oyuncuPos)` |
| `env({top,mid,bottom,panels})` | dosyasız yansıma ortamı (araç boyası, su, cam için MeshStandard/Physical ile) |
| `toScreen(v3)` | `{x,y,visible,behind,depth,scale}` css px |
| `label(el, nesne/v3/fn, {dy,clampPad,scaleAt})` | HTML etiketi yapıştırır; kaldırma fonksiyonu döner |
| `pick(x,y,nesneler)`, `pickPlane(x,y,y0)` | clientX/Y ile seçme |
| `follow({offset,look,k})` | `cam.target.copy(p); cam.heading = açı; cam.snap()` |
| `shake(güç, sn)`, `setFov(f)`, `snapshot(genişlik)` | snapshot → dataURL (albüm anısı) |
| `quality.detail` 0.4–1, `quality.low` | nesne/parçacık sayısını sahne kurarken buna göre seç |

Kalite: `local 'quality'` = `auto | yuksek | dusuk`. `auto` kare süresine göre 5 kademe arasında gezinir ve ekranın kendi hızını (60/90/120 Hz, `quality.T` ms) ölçü alır; yalnız iç çözünürlük, bloom derinliği, MSAA ve gölge haritası değişir. Yazılımsal GPU'da (testler) kademe sabittir. Performans için: tekrar eden nesneleri `InstancedMesh` yap, ışık ≤ 1 yönlü + 1 yarımküre + 2 nokta, sahne ≤ 150 çizim çağrısı.

**Neon bağ (camgöbeği → altın ← pembe)**
```js
const bond = createBond(stage, { width: .4, amp: .1, sag: .2 });
bond.set(aPos, bPos);          // her karede (Vector3)
bond.gold = senkron;           // 0..1: ne kadar altın
bond.energy = 1;               // 0..1: azaldıkça titrer ve kopar
bond.pulse();                  // aynı anda dokunuş: iki uçtan ortaya nabız
```
**Parçacık:** `P.emit({pos, count, color|colors, speed:[1,3], size:[.08,.2], life:[.5,1], gravity, drag, dir, spread, spin})`, `P.success(pos, güç)`. Tür: `createParticles(stage,{map})`, map: `glow dot spark star heart smoke ring petal leaf streak note`. `dust()` ortam zerresi; karla/yaprakla: `dust(stage,{map:'petal', additive:false, intensity:1, spin:1, blink:0, drift:[.2,-.3,0]})`.
**İz:** `const t = createTrail(stage,{color,width}); t.push(pos)` (ışınlanınca `t.reset(pos)`).
**Gök:** `sun:{dir,color,size,glow,power}`, `clouds:{amount,color,shade,speed,height}`, `aurora`; canlı: `sky.set({stops, sun, aurora})`.
**Yükleyiciler:** `loadGLTF` / `loadTexture` önbelleklidir; oyuna özel olanlar dispose'da bırakılır, `assets/shared/` kalır. Önbellekte kalan doku, geometri ve malzemeler kapanan sahneyi tutmaz: three'nin taktığı 'dispose' dinleyicilerini `shared/bag.js` söker. Kendi `WebGLRenderer`'ını açan kod da `const birak = bagla(renderer)` alıp kapatırken çağırmalı.

## chibi.js

```js
import { loadChibi, createChibi, pair } from '../../shared/chibi.js';
import { lookFor } from '../../shared/looks.js';
await loadChibi();                                     // ≈ 0,9 MB, bir kez
const can = createChibi(lookOf(store, rol, avatar));     // shared/items.js: çiftin mağazada seçtiği görünüm; hiç giyinmemişse kapüşon (tür verilmeyen lookFor da öyle)
scene.add(can.group); can.group.position.set(-1, 0, 0);
can.play('walk', { speed: .8 });                       // hız birim/sn → ayak kaymaz; can.setSpeed(v) ile canlı
can.setLook(elif.group.position);                      // baş + göz takip eder (Vector3 | Object3D | fonksiyon | null)
can.setEmotion('love', 1.5);                           // 1,5 sn sonra neutral
ctx.loop(dt => { can.update(dt); elif.update(dt); stage.render(dt); }, { always: true });
```
Ayaklar `y=0`, yüz `+Z`, boy ≈ 1,45 birim; yön için `group.rotation.y`. Küçük harita karakteri için `group.scale.setScalar(.5)` (yürüme `speed`'ini de aynı oranda böl: `speed: hız/.5`).

**Animasyonlar:** `idle walk run jump wave cheer clap dance sit point think push sad hold hug`. `jump` tek seferliktir (`{height, onEnd}`; zıplamayı kendi fiziğinle yapıyorsan `height: 0`), bitince önceki döngüye döner. `sit {seat}`, `point {dir:[x,y,z], arm:'L'|'R'}`, `wave {arm}`.
**Duygular:** `neutral happy laugh surprised love sad wink think calm`. Neşeli pozlar duyguyu kendisi ayarlar; istemezsen `play('cheer', {emotion:false})` (kendi ayarladığın duygu ise sen değiştirene dek kalır).
**El uzatma:** `can.reach('R', dünyaNoktası | () => v3 | null)` (kaldıraç, düğme, el ele). **Konuşma:** `can.talk(true)`.
**İkili poz:** `const birak = pair(a, b, 'hold'|'hug'|'sit', { pos, yaw, seat, gap })`; `a` ekranda soldaki. Oturma yüzeyinin üstü `seat` yüksekliğinde olmalı.
**Hologram:** `createChibi({ ...lookFor('boy','gezgin'), holo:'cyan' })` (B için `'pink'`); `can.uniforms` ve `can.material.uniforms.uGlow` ile parlaklık.
**Seçme:** `stage.pick(x, y, can.group)` ucuz kutu testi kullanır. **Etiket:** `stage.label(el, () => can.headTop())`.
**Işık:** hologram dışındakiler sahne ışığına bağlıdır; `HemisphereLight(…, 1.5) + sun(2–2.6)` iyi başlangıçtır. Kontur ışığı rengi: `createChibi({rim:'#ffb27a', rimPower:.7})`. Varsayılan olarak gölge düşürür, almaz (`receiveShadow:true` ile alır).

Karakter başına 1 çizim çağrısı (+1 gölge), 9–11 bin üçgen, 21 kemik. Gölge geçişi kendiliğinden ~1,3 bin üçgenlik seyrek dizini kullanır.
**Küçük görünen karakter** (ekranda ~90 pikselden kısa): `createChibi({ …, lod: 1 })` → ~4,5 bin üçgen, aynı kemikler ve pozlar. Seyrek dizinler `assets/shared/chibi-seyrek.bin` (üretim: `tools/uretim/chibi-seyrek.mjs`); dosya yoksa tam model çizilir.

### Görünüm ve mağaza (`looks.js`)
`OUTFITS.boy / .girl` (10'ar kombin: `{id, name, price, look}`), `HAIR_STYLES`, `ACCESSORIES`, `HAIRS`, `SKINS`, `EYES`, `lookFor(kind, kombinId, {hairStyle, hair, skin, eyes, accessory})`.
Mağaza küçük resimleri: `const [url…] = await portraits([lookFor('girl','lila'), {...lookFor('boy','dj'), frame:'bust'}], {w:240, h:320})`. Kendi geçici WebGL bağlamını açar; oyun içinde değil menüde, sonucu saklayarak kullan.

Parçaları elle de kurabilirsin:
`top.type`: `tisort kazak kapuson ceket gomlek` + kızda `elbise bluz hirka` · `bottom.type`: `kot sort bol` + `etek` · `shoes.type`: `spor bot babet` · `accessory`: `gozluk kulaklik bere atki canta tac` + erkekte `sapka`, kızda `kurdele cicek kedi kanat`.
Renk alanları: `color color2 trim accent inner`; `pattern`: `orgu cizgi kot kalp kareli yildiz puan degrade bant`; `print` (göğüste): `kalp yildiz ay hedef`. Kapüşonun ve düz tişörtün sırtında iki kalpli amblemimiz vardır (tişörtte rengi `top.arma`). At kuyruğunun tokası: `tie`.
**Ölçüler:** `chibi-anim.js` içindeki `BOY` (bacak uzatması) ve `KAFA` (baş ölçeği) bütün pozlara ve eklere işler; modelin kendisi eski ölçüdedir.

Model kaynağı: beden, giysi, aksesuar SDF heykel + marching cubes (`tools/uretim/kit3d/sculpt.py`); saçlar tutam tutam ağ (`sac.py`, modeller `saclar.py`; köşe başına saç yönü ve tutam bilgisi taşır, parıltı ve tel deseni ondan çizilir); `assets/shared/chibi-*.bin` (gzip, delta kodlu). Kendi üretimimiz, lisans yükümlülüğü yok.

## fx.js

```js
import { createFx } from '../../shared/fx.js';
const fx = createFx(ctx);                       // dokunmayı geçiren üst katman, boşken çizmez
fx.success(x, y); fx.text(x, y, '+250'); fx.hearts(x, y); fx.sparks(x, y, { color:'#6fdcf5' });
fx.ring(x, y, { r: 90 }); fx.stardust(x, y); fx.confetti(); fx.flash('#ff7d86', .4); fx.trail(x, y);
fx.fly(x0, y0, x1, y1, { shape:'star', color:'#ffd27a', onEnd: () => skoruArttir() });
fx.burst(x, y, { shape:'petal', colors:['#ff8fc4'], count:20, gravity:90, spin:3 });
```
Koordinatlar root'a göre css px. Şekiller: `glow spark dot star heart rect petal drop note`. Kendi tuvalin varsa `createFx(ctx, {canvas:false})` + `fx.step(dt)` + `fx.draw(g)`. En çok 420 parçacık; `prefers-reduced-motion` açıksa üçte birine iner.
