# Rüya Adamız: ev modülü

Kod `web/js/games/ada/ev/`, varlık `web/assets/games/ada/ev.bin`, `ev-kucuk.webp` (87 küçük resim, 10 sütun), `ev-asama.webp` (5 evre resmi).

## Dosyalar
| Dosya | İş |
|---|---|
| `katalog.js` | 87 eşya (ada parası `f`, sevgi puanı `kalp`), renkler, duvar kâğıdı, zemin, dış cephe |
| `plan.js` | 5 evre (oda, kapı, pencere, çatı, hazır eşya) + ortak kayıttan ek odalar → tek plan |
| `yapi.js` | plan → tek ağ, engeller, iskele, havuz çevresi · `gerec.js` gölgelendirici, kesit ve saydamlaşma · `isikev.js` dilim dilim ışık |
| `esya.js` | yerleşen eşyaların çizimi · `kullan.js` oturma, yatak, lamba, ateş, gramofon, piyano, ocak, teleskop |
| `insa.js` | iskele, birlikte çekiç, açılış filmi, büyütme paneli |
| `doseme.js` | Döşe ve Boya: hologram, yapışma, döndürme, geri alma, depo · `usta.js` kendi odası, duvar, kapı, pencere, çatı · `havuz.js` su ve yüzme |

## Ortak kayıt (ön ek `ada/`)
`ev/asama` en yüksek evre · `ev/insa` {a, t} · `ev/emek/<evre>` sayaç, iki telefon toplanır · `ev/gor/<rol>` kişinin gördüğü evre (yokken büyüyen ev sonradan izlenir) · `ev/boya/<oda>/d|z`, `ev/boya/dis|kapi` · `ev/plak` {p, t0} · `ev/u/o/<id>` {k, x0, z0, x1, z1, c: duz|besik|tek|yok} · `ev/u/k/<kenar>` K P C A D Y B · `esya/<id>` {t, x, z, r, k, c, l}; `x` yoksa depodadır, `h…` kimlikler mağazadan sevgi puanıyla alınmıştır ve satılmaz.
`E.ek()` yalnız geçerli oda ve kenarları okur: bozuk tek bir kayıt iki telefonda evi düşürmesin.
Canlı kanallar: `evh` hologram, `evk` kip, `evu2` çizilen oda; iletiler `evc` çekiç, `eva` başla/açılış, `evb`, `evub`, `evu`.

## Fiyatlar (ada parası)
Kulübe ücretsiz, köy evi 900, teraslı ev 4 000, taş ve ahşap ev 11 000. Usta: oda 40 + karesi 12, kapı 30, pencere 20, cam 40, duvar 10, yarım duvar 8. Kâğıt ve zemin 40, dış cephe 60, kapı rengi 30.

## Mağaza
`js/screens/shop-ada.js` aynı kataloğu sevgi puanıyla satar. Eski adadan satın alınmış `isl/i/` eşyaları `goc.js` ile benzer bir eşyaya çevrilip depoya düşer (`ada/esya/h-<id>`, işaret `ada/goc/<id>`); iki telefon aynı sonucu yazar, satılmazlar.

## Üretim ve test
`tools/uretim/ada21/` içinde: `python esya.py ev-katalog.py <çalışma>`, sonra `node paketle.mjs <çalışma> web/assets/games/ada <node_modules> --esya ev`; `ev-kucuk.mjs` küçük resimler, `ev-asama.mjs` evre resimleri.
`__duo.runtime.cur.view.test.ada.ev` = E; `E.insa.filmT` film saniyesi (yoksa -1).
