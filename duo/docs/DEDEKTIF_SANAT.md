# Dedektif sanat kitaplığı

`web/assets/games/detective/manifest.js` üç sözlük verir: `scenes`, `items`, `people`. Görsel yolları `assets/games/detective/` köküne göredir. Dosya üretilir, elle düzenlenmez. Hepsi çevrimdışıdır; toplam sınır 30 MB'tır. Lisanslar: `web/assets/games/detective/CREDITS.json` (3B model ve dokular Poly Haven, karakter temeli MakeHuman; hepsi CC0).

## Sahneler

`scenes[id] = {img, w, h, title, uv?, fg?, anchors, light}`

* `w`×`h` = 2400×1350. Çizimlerin tümü bu uzaydadır.
* `anchors[i] = {x, y, s, rot, z, tag, c}`
  * `x, y` 0–1 arası. `duz` eşyanın **ortası**, `dik` eşyanın **alt ortası** bu noktaya oturur.
  * `s` ölçek: çizim eni `item.w * s` (2400×1350 uzayında). Uzaktaki noktalarda küçülür.
  * `rot` derece. Yalnız `duz` eşyaya uygulayın; ayakta duran eşya dönünce havada kalmış gibi görünür.
  * `tag` yüzey: `zemin`, `masa`, `raf`, `duvar`. Her sahnede en çok üç `duvar` noktası vardır; bunlara yalnız belge türü (kâğıt, fotoğraf, bilet) yakışır.
  * `c` o noktanın ışık rengi. Eşya görüntüsünü bu renkle çarpın (`multiply`); sahneye oturması buna bağlıdır.
  * `z: 1` olan nokta öndeki eşyanın arkasındadır. Eşyayı `img` ile `fg` arasına çizin. `fg` sahneyle aynı ölçüde saydam bir ön katmandır, yalnız bu noktaların çevresini içerir.
* `uv` mor ışık görüntüsüdür (1280×720, `img` ile birebir aynı kadraj; `w`×`h` boyuna büyütün). İçinde parlayan izler vardır: ayak izi, el izi, sıçrama, sürükleme, silinmiş yazı, ok. Hangi sahnelerde olduğu `uv` alanından anlaşılır.
* `light = {dir, col, amb}` sahnenin baskın ışığı; ek efekt çizecekseniz kullanın.

## Eşyalar

`items[id] = {img, name, w, h, close?, tags}`

* `tags[0]`: `duz` (yatar) ya da `dik` (ayakta). Sonrakiler tür: `belge kisisel giysi taki alet esya kap saglik elektronik yiyecek para iz`.
* `img` en çok 256 piksel, yumuşak temas gölgesi içindedir. Ayrıca gölge eklemeyin.
* `close` önemli ipuçlarının büyük görüntüsüdür (en çok 640 piksel), inceleme penceresi içindir.
* Belgelerin üzerindeki yazılar bilerek okunaksızdır. Metni oyun, büyük görüntünün üstünde ya da yanında gösterir.
* `ayak_izi`, `parmak_izi`, `lastik_izi` sahnede açık renkli toz izidir, koyu ve açık zeminde okunur; büyük görüntüleri cetvelli delil kartıdır. `kan_lekesi` saydam lekedir. Dördü de zemine ya da masaya yakışır, duvara değil.
* `mavi_fincan` ve `makara` yalnız vakanın kendi listesinde kullanılır, dolgu eşyası olarak çıkmaz (`core.js`, `yasak`).

## Kişiler

`people[id] = {sex: 'e' | 'k', age, look, img: {normal, mutlu, gergin, kizgin, uzgun, saskin}}`

* 600×600, saydam zemin, baş ve omuz. Altı ifadenin kadrajı ve gövdesi aynıdır; aralarında kısa bir geçişle değiştirebilirsiniz.
* Tümü kurgusaldır, gerçek bir kişiye benzetilmemiştir. Adlarını vaka yazarı verir; `look` yalnız görünüş ve meslek tarifidir.
* `gergin` ifadesinde bakış kaçar, şakakta ter damlası belirir.

## Yeni görüntü eklerken

* Aynı kimliği koruyun; vakalar kimliğe bağlıdır.
* Sahne kadrajı değişirse noktalar da yeniden üretilmelidir: nokta, ışık rengi ve `fg` aynı üretimden gelir.
