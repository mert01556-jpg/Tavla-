# Üretim betikleri

Uygulamadaki görsel, ses, model ve sözlük dosyalarını üreten kaynaklar. Pakete girmez; oyunu çalıştırmak için gerekmez. Yeniden üretmek ya da bir sahneyi değiştirmek isteyen için buradadır.

## Kurulum

```bash
tools/uretim/kur.sh            # betikleri /tmp/duo-uretim altında bekledikleri düzene açar
/tmp/duo-uretim/venv/bin/python …
```

Betikler Blender'ı Python paketi olarak kullanır (`pip install bpy`), ayrıca numpy, OpenCV, Pillow, soundfile ve ffmpeg ister. Dokular, modeller ve müzik parçaları depoda değildir: kaynak adresleri `web/assets/**/CREDITS.json` içindedir, `dl.py` betikleri indirir. Çıktı klasörleri (`out`, `cache`, `ph`, `dl`) çalışma klasöründe oluşur. Bunlar üretim günlerinde yazılmış atölye betikleridir: yolları ve kısa değişken adlarını hoş görün.

## Klasörler

| Klasör | Ürettiği |
|---|---|
| `art` | İlk ada görselleri (`sc_<oyun>.py`), logo, simge, gece göğü, avatarlar; ortak ışık ve malzeme kiti `kit.py`, `kit2.py` |
| `afis-a`, `afis-b` | Sürüm 2'nin ada ve afiş görselleri (`w_<oyun>.py`, `sc_<oyun>.py`), ortak kit `kit3.py`, `kitb.py`, renk işleme `post3.py`, `postb.py` |
| `acilis` | Açılış ekranının katmanlı gün batımı sahnesi ve Android kapağı (sıra: `docs/ART_ASSETS.md`). `disaaktar.mjs`, `hayvan.mjs`, `bl.py` ve `ada21/ciftlik_simge.py` 2.0'ın ada paketinden okur: yeniden üretmek için `git archive d8aa7e1 duo/web` ile o sürümü açın |
| `dedektif` | 32 olay yeri, 160 eşya, 56 kişi: `sahne.py` + `sc1–sc6.py` sahneler, `esya*.py` eşyalar, `cast.py` + `person.py` kişiler, `manifest.py` oyunun okuduğu liste |
| `ada21` | Rüya Adamız: arazi, yapı, ev, eşya, hayvan, ekin modelleri, ışık pişirme, paketleyici, kapak resmi (`docs/oyunlar/ada.md`) |
| `kit3d` | Ortak küçük insan modelleri (`chibi-*.bin`): `sculpt.py` beden/giysi/aksesuar, `saclar.py` saç modelleri. Yalnız saç değiştiyse `python sac.py <paket klasörü> [model,model]` yeter; ikisinden sonra da `chibi-seyrek.mjs` çalıştırılır |
| `chibi-seyrek.mjs`, `worlds/seyrek.mjs` | Hazır modellerden seyrek üçgen dizinleri: gölge ve uzak görünüş (`web/assets/shared/chibi-seyrek.bin`, `web/assets/games/worlds/kit-seyrek.bin`). Yalnız üretimde meshoptimizer (MIT) ister: `npm i meshoptimizer`, sonra `NODE_MODULES=<klasör> node tools/uretim/chibi-seyrek.mjs`. Model değişirse yeniden çalıştır |
| `tavla` | Tahta takımları, sesler ve kendi kendine oynayarak öğrenen tavla ağının eğiticisi (`td.c`, paketleme `paket.py`, ölçüm `t*.mjs`) |
| `battle`, `birds`, `draw`, `four`, `hockey`, `life`, `names`, `okey`, `penalty`, `pisti`, `pool`, `quiz`, `race`, `secrets`, `tassur`, `telepathy`, `wheel`, `words`, `worlds`, `xox` | O oyunun masa, sahne, model, doku ve sesleri |
| `sonkat` | Pervane Oteli: `kit.py` (parça kiti, ışık haritası pişirme), oda başına bir betik (`asansor`, `cati`, `kasa`, `camasir`, `lobi`), eldiven `el.py`, dokular `doku.py`, gece manzarası `gece.py`, müzik `muzik.py` + `rend.c`, efektler `ses.py`; Davul Zurna ve Cam Koridor: `balo.py`, `kuyu.py`, `doku-hareket.py`, `ses-hareket.py`; Papaz Kaçtı, Birini Çek ve Saatli Bavul: `salon.py`, `tiyatro.py`, `emanet.py`, kukla eldivenler `el2.py`, `bavul.py`, kartlar ve portre `kartlar.mjs`, düğme resimleri `simge.py`, bordo kadife `bordo.py`, sesler `ses-kart.py`; menü adası `afis.py`; model küçültme `kucult.mjs`. Hızlı önizleme: `python cati.py hizli` |
| `audio` | Ortak ses efektleri ve müzik döngüleri |
| `sozluk` | Türkçe sözlük (aşağıda) |

## Sözlük

`web/assets/shared/sozluk/*` dosyaları şu sırayla üretilir (ayrıntı: `docs/SOZLUK.md`). Büyük ara dosyalar ve kaynak paketler depoda yoktur.

1. `gen1.py`, `lex.py`: açık kaynak kelime ve sıklık listelerini toplar → `D.pkl`, `fr.pkl`
2. `build/gen.py`: kökleri ekleriyle çoğaltır → `words.txt`, `lem.txt`, `out.pkl`
3. `build/out1.py`: yaygınlık puanı; `build/dawg.py`: sıkıştırılmış ağaç → `kelime.bin`
4. `build/out2.py`: elle seçilmiş listelerden (`build/isim/*.txt`, `build/cark/*.txt`) → `isim.json`, `cark.json`, `cizim.json`

Sınama: `node tools/uretim/sozluk/test/test.mjs` (`words.txt` yoksa kaynakla karşılaştırma adımları atlanır).

## Lisans

Betikler bu projeye aittir. Kullanılan üçüncü taraf doku, model ve sesler CC0 ya da CC BY'dır; eser adları ve sahipleri `CREDITS.json` dosyalarında ve uygulamanın jenerik ekranında yazar.
