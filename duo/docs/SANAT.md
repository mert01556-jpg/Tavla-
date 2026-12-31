# Sanat yönü

DUO'nun görsel dili ilk maketlerden doğdu; bütün oyunlar aynı dünyanın odaları gibi durur. Maket sahne diye kullanılmaz: atmosferi, kompozisyonu, renkleri ve arayüz dili yakalanır, *oynanabilir ve aynı kalitede* hali yapılır.

**Genel dünya:** gece yarısı laciverti (#0b1230 → #231540), iki ışık: camgöbeği (oyuncu A, #6fdcf5) ve pembe (oyuncu B, #ff8fc4); ikisi birleşince **altın** (#ffd27a). “İki renk buluşunca altın olur” bütün oyunların ortak görsel dili: bağ, senkron, başarı = altın.
**Yazı:** başlık/sayı `var(--display)` (Baloo 2 700/800), arayüz `var(--ui)` (Barlow). Yarı saydam lacivert paneller, 1.5 px ince açık kontur, büyük yarıçap; neon parıltı ölçülü.
**Hareket:** yumuşak, yaylı; başarı anında altın parçacık + kısa titreşim. `prefers-reduced-motion`'a saygı.
**Kaçın:** jenerik düz degrade + emoji görünümü, programcı sanatı (düz kutular), boş karanlık alanlar, okunmayan ince yazılar.

## Araçlar
* **Blender (bpy 5.3, Cycles/EEVEE CPU)**: `python3 -m venv venv && venv/bin/pip install bpy` → `import bpy`. Yüksek kaliteli arka plan/sprite/ikon render'ı ya da .glb modelleme için. Cycles + denoise, 64–128 örnek, 2 iş parçacığı.
* Aynı venv'de numpy, pillow, opencv, librosa, soundfile. Sistemde ffmpeg, ImageMagick (convert).
* **Poly Haven (CC0)**: `https://api.polyhaven.com/assets?t=models|textures|hdris`, `/files/<ad>`; indirme `dl.polyhaven.org`. PBR doku/model/HDRI. **OpenGameArt**, **freepd.com** (CC0 müzik), **incompetech.com** (CC-BY 4.0 müzik; `https://incompetech.com/music/royalty-free/pieces.json`).
* glTF küçültme: `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024`.
* three.js r180: `import * as THREE from 'three'`, `three/addons/...` (vendor klasöründe).
Hazır üretim betikleri: `tools/uretim/` (ortak ışık ve malzeme kitleri orada; yeni ada ya da afiş için `afis-a/kit3.py`, `afis-b/kitb.py` ile başla).
Ekran görüntüsünü al, aç ve eleştir; “bir stüdyonun yayımlayacağı oyun gibi mi?” sorusuna evet diyene kadar yinele (en az 3 tur; 390×844 ve 360×640).


## Sürüm 2 ekleri
* **Aynı görsel dil korunur**: yeni oyunlar bu koleksiyonun parçası gibi durur (gece göğü, camgöbeği + pembe ışık, altın vurgu, cam yüzeyler, Baloo 2 başlık + Barlow metin), ama her oyunun kendi dünyası ve malzemesi olur (tavla: sedef kakma ceviz; okey: fildişi taş; hokey: neon buz).
* Dünya görselleri `assets/art/worlds/<id>.webp` (900 px, saydam) ve `<id>-s.webp`; yan menü şeritleri `assets/art/banner/<id>.webp` (960×320, tam kare, saydam değil, solunda başlık için koyu/yumuşak alan).
* Yeni bir oyun için gerekirse kenney.nl (CC0), opengameart.org, freesound.org (yalnız CC0/CC-BY), polyhaven kullanılabilir. Lisansı kaynağında doğrula, CREDITS.json yaz.
