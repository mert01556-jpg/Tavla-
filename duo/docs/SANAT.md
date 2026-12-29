# Sanat yönü

Kullanıcının mockup'ları: `/tmp/claude-0/s/958485513561/scratchpad/ref/` → baglan.jpg, menu.jpg, 1-race.jpg, 2-maze.jpg, 3-beat.jpg, 4-mystery.jpg, 5-telepathy.jpg, 6-worlds.jpg, 9-wave.jpg, 10-island.jpg, kelime-alt.jpg (alternatif kelime oyunu). Kendi oyununun görselini **Read ile aç, dikkatle incele**; atmosferi, kompozisyonu, renkleri ve arayüz dilini yakala. Aynısını kopyalamak değil, *oynanabilir ve aynı kalitede* halini yapmak hedef. Mockup resminin tamamını sahne diye kullanma. (7 ve 8 için mockup yok; menu.jpg'deki küçük resimlerine ve genel dile bak.)

**Genel dünya:** gece yarısı laciverti (#0b1230 → #231540), iki ışık: camgöbeği (oyuncu A, #6fdcf5) ve pembe (oyuncu B, #ff8fc4); ikisi birleşince **altın** (#ffd27a). “İki renk buluşunca altın olur” bütün oyunların ortak görsel dili: bağ, senkron, başarı = altın.
**Yazı:** başlık/sayı `var(--display)` (Baloo 2 700/800), arayüz `var(--ui)` (Barlow). Yarı saydam lacivert paneller, 1.5 px ince açık kontur, büyük yarıçap; neon parıltı ölçülü.
**Hareket:** yumuşak, yaylı; başarı anında altın parçacık + kısa titreşim. `prefers-reduced-motion`'a saygı.
**Kaçın:** jenerik düz degrade + emoji görünümü, programcı sanatı (düz kutular), boş karanlık alanlar, okunmayan ince yazılar.

## Araçlar
* **Blender (bpy 5.3, Cycles/EEVEE CPU)**: `/tmp/claude-0/s/958485513561/scratchpad/venv/bin/python script.py` → `import bpy`. Yüksek kaliteli arka plan/sprite/ikon render'ı ya da .glb modelleme için. Cycles + denoise, 64–128 örnek, 2 iş parçacığı.
* Aynı venv'de numpy, pillow, opencv, librosa, soundfile. Sistemde ffmpeg, ImageMagick (convert).
* **Poly Haven (CC0)**: `https://api.polyhaven.com/assets?t=models|textures|hdris`, `/files/<ad>`; indirme `dl.polyhaven.org`. PBR doku/model/HDRI. **OpenGameArt**, **freepd.com** (CC0 müzik), **incompetech.com** (CC-BY 4.0 müzik; `https://incompetech.com/music/royalty-free/pieces.json`).
* glTF küçültme: `cd /tmp/claude-0/s/958485513561/scratchpad/npm && npx gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024`.
* three.js r180: `import * as THREE from 'three'`, `three/addons/...` (vendor klasöründe).
Kapalı site hatası alırsan o siteyi zorlama; listedekilerle ilerle.
Kendi ekran görüntülerine **Read ile bak ve mockup'la karşılaştırıp eleştir**; “bir stüdyonun yayımlayacağı oyun gibi mi?” sorusuna evet diyene kadar yinele (en az 3 tur).


## Sürüm 2 ekleri
* Kullanıcı ilk sürümün grafiklerini ve renklerini çok beğendi: **aynı görsel dil korunur**, yeni oyunlar bu koleksiyonun parçası gibi durur (gece göğü, camgöbeği + pembe ışık, altın vurgu, cam yüzeyler, Baloo 2 başlık + Barlow metin), ama her oyunun kendi dünyası ve malzemesi olur (tavla: sedef kakma ceviz; okey: fildişi taş; hokey: neon buz).
* Dünya görselleri `assets/art/worlds/<id>.webp` (900 px, saydam) ve `<id>-s.webp`; yan menü şeritleri `assets/art/banner/<id>.webp` (960×320, tam kare, saydam değil, solunda başlık için koyu/yumuşak alan).
* 12 yeni bir oyun için gerekirse kenney.nl (CC0), opengameart.org, freesound.org (yalnız CC0/CC-BY), polyhaven kullanılabilir. Lisansı kaynağında doğrula, CREDITS.json yaz.
