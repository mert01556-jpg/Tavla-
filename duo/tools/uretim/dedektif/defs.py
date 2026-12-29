# -*- coding: utf-8 -*-
SCENES="""kosk_salon|Köşk Salonu
kutuphane|Kütüphane
mutfak|Köşk Mutfağı
yatak_odasi|Yatak Odası
otel_lobi|Otel Lobisi
otel_oda|Otel Odası
tren|Tren Vagonu
iskele|Eski İskele
balikci|Balıkçı Teknesi
yat|Yat Güvertesi
antikaci|Antikacı Dükkânı
atolye|Marangoz Atölyesi
tiyatro|Tiyatro Kulisi
muze|Müze Salonu
cati|Çatı Katı
bodrum|Bodrum
sera|Sera
kahvehane|Kahvehane
restoran|Restoran
pastane|Pastane
baraka|Sahil Barakası
dag_evi|Dağ Evi
hastane|Hastane Koridoru
laboratuvar|Laboratuvar
garaj|Garaj
depo|Liman Deposu
sokak|Gece Sokağı
park|Park
ofis|Müdür Odası
sorgu|Sorgu Odası
kaptan|Kaptan Köşkü
fener|Deniz Feneri"""
UV="kosk_salon kutuphane mutfak yatak_odasi otel_oda tren antikaci bodrum garaj laboratuvar sokak depo".split()
# id|ad|en,boy|yer|etiketler|*=yakın plan
ITEMS="""mektup|Mektup|200,150|duz|belge|*
zarf|Mühürlü zarf|200,140|duz|belge|*
gunluk|Günlük sayfası|170,200|duz|belge|*
fotograf|Eski fotoğraf|180,140|duz|belge|*
yirtik_foto|Yırtık fotoğraf|170,150|duz|belge|*
tren_bileti|Tren bileti|180,90|duz|belge|*
tiyatro_bileti|Tiyatro bileti|180,90|duz|belge|*
harita|Harita|230,170|duz|belge|*
kartvizit|Kartvizit|140,90|duz|belge|*
fis|Yazar kasa fişi|100,200|duz|belge|*
recete|Reçete|150,190|duz|belge|*
vasiyet|Vasiyetname|180,230|duz|belge|*
kupur|Gazete kupürü|190,170|duz|belge|*
burusuk_not|Buruşuk not|140,130|duz|belge|*
kimlik|Kimlik kartı|160,110|duz|belge|*
pasaport|Pasaport|150,190|duz|belge|*
ajanda|Ajanda|170,210|duz|belge|*
kartpostal|Kartpostal|190,130|duz|belge|*
nota|Nota kâğıdı|180,230|duz|belge|*
sozlesme|İmzalı sözleşme|180,230|duz|belge|*
otel_karti|Otel oda kartı|150,100|duz|belge|*
iskambil|Kupa ası|110,150|duz|belge|*
banknot|Banknot destesi|190,110|duz|para|*
kroki|Kroki|210,170|duz|belge|*
negatif|Film negatifi|210,90|duz|belge|*
rontgen|Röntgen filmi|180,220|duz|belge|*
kitap|Kitap|200,150|duz|belge|
defter|Not defteri|180,170|duz|belge|*
gazete|Gazete|230,150|duz|belge|
anahtar|Anahtar|150,80|duz|kisisel|*
eski_anahtar|Pirinç anahtar|190,80|duz|kisisel|*
anahtarlik|Anahtarlık|170,150|duz|kisisel|*
eldiven|Deri eldiven|170,200|duz|giysi|*
lateks|Lateks eldiven|170,190|duz|giysi|
mendil|Lekeli mendil|190,160|duz|giysi iz|*
fular|İpek fular|230,170|duz|giysi|*
atki|Yün atkı|230,180|duz|giysi|
kravat|Kravat|220,130|duz|giysi|
kol_dugmesi|Kol düğmesi|110,100|duz|taki|*
dugme|Düğme|100,90|duz|giysi|*
kupe|İnci küpe|100,120|duz|taki|*
yuzuk|Yüzük|110,100|duz|taki|*
kolye|Madalyonlu kolye|210,180|duz|taki|*
bros|Broş|130,130|duz|taki|*
gerdanlik|Elmas gerdanlık|220,190|duz|taki|*
kol_saati|Kol saati|190,130|duz|taki|*
cep_saati|Köstekli saat|170,190|duz|taki|*
cakmak|Çakmak|100,150|dik|kisisel|*
izmarit|Sigara izmariti|120,70|duz|kisisel iz|*
kultablasi|Kül tablası|180,110|dik|esya|
pipo|Pipo|190,120|duz|kisisel|*
gozluk|Gözlük|200,110|duz|kisisel|
kirik_gozluk|Kırık gözlük|200,120|duz|kisisel|*
gunes_gozlugu|Güneş gözlüğü|200,100|duz|kisisel|
cuzdan|Cüzdan|180,150|duz|kisisel|*
el_cantasi|El çantası|220,220|dik|kisisel|
ruj|Ruj|90,170|dik|kisisel|*
parfum|Parfüm şişesi|130,170|dik|kisisel|*
tarak|Tarak|210,90|duz|kisisel|
toka|Saç tokası|150,90|duz|kisisel|*
sac_teli|Saç teli|170,130|duz|iz|*
semsiye|Şemsiye|256,150|duz|kisisel|
baston|Baston|256,110|duz|kisisel|
fotr|Fötr şapka|230,150|dik|giysi|
kasket|Kasket|210,130|dik|giysi|
tespih|Tespih|200,170|duz|kisisel|*
ayakkabi|Erkek ayakkabısı|230,140|dik|giysi|
topuklu|Topuklu ayakkabı|210,160|dik|giysi|*
terlik|Terlik|200,120|duz|giysi|
ayak_izi|Ayak izi|120,230|duz|iz|*
parmak_izi|Parmak izi|110,130|duz|iz|*
lastik_izi|Lastik izi|230,140|duz|iz|*
kan_lekesi|Kırmızı leke|190,140|duz|iz|*
cam_kirigi|Cam kırıkları|190,130|duz|iz|*
kumas|Yırtık kumaş|170,150|duz|iz|*
balo_maskesi|Balo maskesi|220,140|duz|giysi|*
bavul|Bavul|250,210|dik|esya|
cekic|Çekiç|240,130|duz|alet|*
tornavida|Tornavida|220,80|duz|alet|
ingiliz_anahtari|İngiliz anahtarı|240,110|duz|alet|*
levye|Levye|256,90|duz|alet|*
testere|Testere|256,130|duz|alet|
makas|Makas|210,130|duz|alet|*
bicak|Bıçak|240,90|duz|alet|*
mektup_acacagi|Mektup açacağı|220,80|duz|alet|*
caki|Çakı|190,110|duz|alet|*
pense|Pense|210,120|duz|alet|
halat|Halat parçası|220,160|duz|alet|*
zincir|Zincir|220,140|duz|alet|
asma_kilit|Asma kilit|140,180|duz|alet|*
maymuncuk|Maymuncuk takımı|200,160|duz|alet|*
el_feneri|El feneri|230,110|duz|alet|*
koli_bandi|Koli bandı|160,120|duz|alet|
kablo|Kablo|210,160|duz|alet|
samdan|Şamdan|130,250|dik|esya|*
heykelcik|Tunç heykelcik|130,250|dik|esya|*
kupa|Ödül kupası|170,240|dik|esya|*
buyutec|Büyüteç|210,140|duz|alet|
durbun|Dürbün|210,150|dik|alet|*
pusula|Pusula|150,130|duz|alet|*
kum_saati|Kum saati|130,220|dik|esya|
mum|Mum|100,190|dik|esya|
gemici_feneri|Gemici feneri|160,250|dik|esya|
olta_ignesi|Olta iğnesi|150,140|duz|alet|*
siringa|Şırınga|220,90|duz|saglik|*
ilac_sisesi|İlaç şişesi|110,180|dik|saglik|*
hap|Hap tableti|180,110|duz|saglik|*
zehir|Zehir şişesi|120,190|dik|saglik|*
deney_tupu|Deney tüpü|200,80|duz|saglik|*
stetoskop|Stetoskop|220,190|duz|saglik|
termometre|Termometre|200,70|duz|saglik|
sarap_sisesi|Şarap şişesi|90,256|dik|kap|*
kadeh|Kadeh|120,220|dik|kap|*
kirik_kadeh|Kırık kadeh|180,150|duz|kap iz|*
viski|Viski bardağı|130,130|dik|kap|
cay_bardagi|Çay bardağı|130,150|dik|kap|*
kahve_fincani|Kahve fincanı|170,120|dik|kap|*
caydanlik|Çaydanlık|210,190|dik|kap|
termos|Termos|100,230|dik|kap|
catal|Çatal|200,70|duz|kap|
sekerlik|Şekerlik|150,150|dik|kap|
pasta|Pasta dilimi|180,140|dik|yiyecek|
simit|Simit|170,120|duz|yiyecek|
elma|Isırılmış elma|130,130|dik|yiyecek|*
lokum|Lokum kutusu|210,150|dik|yiyecek|
telefon|Cep telefonu|140,200|duz|elektronik|*
kirik_telefon|Kırık telefon|140,200|duz|elektronik|*
usb|USB bellek|160,80|duz|elektronik|*
kamera|Fotoğraf makinesi|210,160|dik|elektronik|*
kaset|Kaset|180,120|duz|elektronik|*
ses_kayit|Ses kayıt cihazı|120,200|duz|elektronik|*
radyo|Cep radyosu|190,160|dik|elektronik|
telsiz|Telsiz|110,240|dik|elektronik|
kulaklik|Kulaklık|200,190|duz|elektronik|
hesap_makinesi|Hesap makinesi|130,190|duz|elektronik|
ahizeli_telefon|Ahizeli telefon|230,180|dik|elektronik|
plak|Plak|220,200|duz|esya|*
oyuncak_ayi|Oyuncak ayı|190,220|dik|esya|
satranc|Satranç taşı|100,200|dik|esya|*
zar|Zar|130,100|duz|esya|
gul|Solmuş gül|240,120|duz|esya|*
dolma_kalem|Dolma kalem|210,90|duz|esya|*
murekkep|Mürekkep hokkası|150,150|dik|esya|
muhur|Mühür|110,170|dik|esya|*
mucevher_kutusu|Mücevher kutusu|210,180|dik|esya|*
sikke|Altın sikkeler|160,110|duz|para|*
tablo_rulosu|Rulo tuval|250,120|duz|esya|*
vazo|Çini vazo|150,240|dik|esya|
kirik_vazo|Kırık vazo|210,160|duz|esya iz|*
masa_saati|Masa saati|180,200|dik|esya|
boya_tupu|Boya tüpü|190,90|duz|esya|
firca|Boya fırçası|230,70|duz|esya|
keman|Keman|256,150|duz|esya|
kibrit|Kibrit kutusu|150,110|duz|kisisel|*
deniz_kabugu|Deniz kabuğu|140,120|duz|esya|
rozet|Polis rozeti|140,160|duz|kisisel|
kase|Kaşe|120,140|dik|esya|
kum_torbasi|Para torbası|180,190|dik|para|
can_yelegi|Can simidi|230,220|duz|esya|
capa|Küçük çapa|190,220|duz|esya|"""
PEOPLE="""yasli_denizci|e|68|Beyaz sakallı, lacivert bereli emekli denizci
balikci_reis|e|52|Kalın bıyıklı, örgü bereli, sarı muşambalı balıkçı
kaptan|e|58|Kır sakallı, kaptan şapkalı gemi kaptanı
garson|e|24|Beyaz gömlekli, papyonlu, yelekli genç garson
sef|e|46|Tombul, bıyıklı, uzun aşçı şapkalı şef
doktor|e|42|Kirli sakallı, gözlüklü, beyaz önlüklü doktor
is_adami|e|54|Kır saçları geriye taranmış, takım elbiseli iş adamı
avukat|e|38|Bakımlı sakallı, lacivert takımlı avukat
banker|e|31|Tıraşlı, yandan ayrık saçlı, gri takımlı bankacı
emekli_ogretmen|e|69|Kel, gözlüklü, hırkalı emekli öğretmen
muzisyen|e|29|Omuza dek saçlı, deri ceketli müzisyen
ressam|e|41|Bereli, keçi sakallı, fularlı ressam
antikaci|e|63|Yuvarlak gözlüklü, pos bıyıklı, yelekli antikacı
tamirci|e|35|Kasketli, kirli sakallı, tulumlu tamirci
taksici|e|49|Sekiz köşe kasketli, bıyıklı taksici
kahveci|e|56|Göbekli, gür bıyıklı, önlüklü kahveci
bahcivan|e|61|Hasır şapkalı, güneş yanığı bahçıvan
bekci|e|45|Üniformalı, kasketli gece bekçisi
ogrenci|e|20|Kıvırcık saçlı, kapüşonlu üniversite öğrencisi
sporcu|e|27|Üç numara saçlı, eşofmanlı, atletik sporcu
dede|e|76|Beyaz bıyıklı, kasketli, yün yelekli dede
tiyatrocu|e|37|Kıvrık bıyıklı, papyonlu, kadife ceketli oyuncu
profesor|e|60|Dağınık beyaz saçlı, gözlüklü, laboratuvar önlüklü profesör
gazeteci|e|34|Fötr şapkalı, pardösülü gazeteci
kuyumcu|e|57|Tombul, kel, altın çerçeve gözlüklü kuyumcu
resepsiyonist|e|28|Lacivert ceketli, düzgün saçlı resepsiyonist
komiser|e|47|Kır şakaklı, kirli sakallı, pardösülü komiser
yazar|e|50|Balıkçı yakalı, sakallı, gözlüklü yazar
hanimefendi|k|66|Kır topuzlu, inci kolyeli köşk hanımefendisi
babaanne|k|75|Oyalı yemenili, hırkalı babaanne
ogretmen|k|36|Küt saçlı, gözlüklü öğretmen
kadin_doktor|k|40|At kuyruklu, beyaz önlüklü doktor
hemsire|k|27|Topuzlu, açık mavi formalı hemşire
kadin_avukat|k|42|Küt kahküllü, koyu takımlı avukat
aktris|k|32|Kızıl uzun saçlı, bordo elbiseli aktris
sarkici|k|46|Kabarık kıvırcık saçlı, iri küpeli şarkıcı
kadin_garson|k|22|At kuyruklu, yelekli garson
asci|k|51|Bandanalı, önlüklü aşçı
cicekci|k|39|Hasır şapkalı, örgülü çiçekçi
kadin_ressam|k|33|Kısa saçlı, boya lekeli gömlekli ressam
muhabir|k|30|Dalgalı saçlı, pardösülü muhabir
bilim_kadini|k|44|Gözlüklü, laboratuvar önlüklü bilim kadını
kiz_ogrenci|k|19|Çift örgülü, kapüşonlu öğrenci
basortulu_genc|k|28|Pudra rengi başörtülü grafik tasarımcı
basortulu_hanim|k|48|Lacivert ipek başörtülü, pardösülü hanım
is_kadini|k|47|Sarı küt saçlı, takım elbiseli iş kadını
falci|k|56|Renkli bandanalı, iri halka küpeli falcı
kadin_sporcu|k|25|Sıkı topuzlu, eşofmanlı voleybolcu
turist|k|61|Geniş kenarlı şapkalı, renkli gömlekli turist
koylu_kadin|k|58|Beyaz yazmalı, desenli yelekli köylü kadın
kutuphaneci|k|53|Zincirli gözlüklü, topuzlu kütüphaneci
rehber|k|29|Kasketli, boyun fularlı tur rehberi
terzi|k|50|Boynunda mezura, kısa kıvırcık saçlı terzi
kadin_polis|k|33|Polis şapkalı, lacivert üniformalı memur
sosyetik|k|37|Fötr şapkalı, siyah elbiseli sosyetik hanım
balerin|k|23|Sıkı topuzlu, pembe hırkalı balerin"""
EXP=['normal','mutlu','gergin','kizgin','uzgun','saskin']
def rows(s): return [r.split('|') for r in s.strip().split('\n')]
