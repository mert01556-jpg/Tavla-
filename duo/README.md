# DUO: Kalpten Kalbe

Sürüm **2.1.0** (Android sürüm kodu 5; `android/app/build.gradle`). İki telefonda da 2.1 kurulu olmalı: 2.0 ile oyunlar birlikte açılmaz, uygulama bunu söyler.

İki telefonda, iki kişi için oyun koleksiyonu. Kapışmalar (Son Kat, tavla, okey, pişti, pis yedili, bilardo, mini golf, masa hokeyi, yarış…), takım oyunları (dedektif, boyutlar arası, ışık kuşları…) ve çift köşesi (telepati, sırlar defteri, ortak ada). Bütün görsel, ses ve sözlük paketin içindedir; internet yalnız iki telefonu buluşturmak için gerekir.

## Klasörler

| | |
|---|---|
| `web/` | Uygulamanın kendisi: derlemesiz ES modülleri, olduğu gibi APK'nın içine girer |
| `web/js/core` | Oturum, bağlantı, oyun çalıştırıcı, kayıt, ses, konuşma hattı |
| `web/js/screens` | Menü, meydan, sonuç, albüm, mağaza, ayarlar |
| `web/js/games/<id>` | Oyunlar; liste `registry.js` |
| `web/js/shared` | 3B kit, karakterler, atışma, sözlük |
| `android/` | WebView kabuğu ve paketleme |
| `tools/` | Denetim ve iki telefonlu testler; `tools/uretim/` görsel, ses ve sözlük üreticileri |
| `docs/` | `GAME_API.md` oyun sözleşmesi, `SANAT.md` görsel dil, `KIT.md` ortak kitler, `BILDIRIM.md` bildirimler ve Firebase adımları, `MAGAZA.md` Google Play öncesi yapılacaklar, `oyunlar/*.md` oyun oyun ayrıntı |

## Çalıştırma

```bash
node tools/serve.mjs 8080                       # http://localhost:8080
# tek pencerede deneme:  /?dev&bot&game=tavla     menü:  /?dev&screen=home
node tools/denetle.mjs                          # durağan denetim, birkaç saniye
node tools/test-oyunlar.mjs pisti               # iki sanal telefonda baştan sona (Playwright gerekir)
```

## Android paketi

```bash
cd android && gradle assembleRelease            # DUO_KEYSTORE ve DUO_KEYPASS ortam değişkenleri imza içindir
```

`copyWeb` görevi `web/` klasörünü geliştirme araçları hariç kopyalar (`app/build.gradle`). İmza anahtarı depoya konmaz.

## Lisanslar

Üçüncü taraf varlıklar CC0, CC BY, OFL ya da benzeri açık lisanslıdır; eserler `CREDITS.json` dosyalarında ve uygulamada Ayarlar → Jenerik ekranında yazar.
