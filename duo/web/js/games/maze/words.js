// Kelime hazinesi: "kelime|ipucu". Küçük harf yazılır; büyük harf Türkçe kurala göre üretilir (i→İ, ı→I). Heceleme otomatiktir.
import { trUpper } from '../../core/util.js';

const RAW = `
sevgi|Paylaştıkça çoğalan tek şey
sevda|Türkülerin en eski konusu
sevgili|Kalbinde yer ayırdığın kişi
sevinç|İyi bir haberin yüzdeki hâli
mutluluk|Herkesin aradığı, küçük şeylerde saklı duygu
özlem|Uzaktakini düşününce içe çöken his
özlemek|Yokluğunda sesini aramak
hasret|Kavuşunca biten bekleyiş
vuslat|Ayrılığın sonundaki kavuşma
kavuşmak|Yolun sonunda sarılmak
öpücük|Yanağa konan küçük hediye
kucak|Sarılınca açılan yer
sarılmak|Kollarla söylenen söz
gülümseme|Yüzde beliren sessiz merhaba
gülmek|İki kişiyle daha güzel olan ses
kahkaha|Komik bir anın gürültülü sonu
şefkat|İncitmeden dokunan sevgi
merhamet|Başkasının acısına yer açmak
sadakat|Sözünde ve sevgisinde durmak
güven|Gözünü kapatıp elini uzatabilmek
huzur|Yanındayken susmanın rahatlığı
umut|Karanlıkta yanan küçük ışık
hayal|Gözler açıkken görülen rüya
rüya|Uykuda izlenen film
dilek|Yıldız kayınca tutulan şey
yemin|Bozulmaması için verilen söz
nişan|Yüzüklerin ilk takıldığı gün
düğün|İki ailenin birlikte oynadığı gece
gelin|Beyazlar içinde yürüyen kişi
damat|Düğünde papyonuyla bekleyen kişi
yüzük|Parmakta taşınan söz
evlilik|Aynı çatıya verilen imza
balayı|Düğünden sonraki ilk tatil
flört|Bakışmayla başlayan oyun
buluşma|Saatini iple çektiğin randevu
randevu|Takvimde kalp içine alınan saat
mektup|Zarfın içinde yolculuk eden söz
sürpriz|Beklemediğin anda gelen mutluluk
hediye|Kurdelesi çözülünce sevindiren kutu
çiçek|Vazoda duran sevgi
buket|Bir kurdeleyle toplanan çiçekler
papatya|Seviyor, sevmiyor diye sorulan çiçek
karanfil|Yakaya da takılan kokulu çiçek
menekşe|Saksıda mor mor açan çiçek
lavanta|Dolaba konan mor koku
sümbül|Baharı kokusuyla haber veren çiçek
nergis|Kışın açan sarı beyaz çiçek
zambak|Uzun saplı, zarif, beyaz çiçek
yasemin|Akşam olunca kokusu artan beyaz çiçek
orkide|Naz yapan zarif saksı çiçeği
gelincik|Tarlaları kırmızıya boyayan narin çiçek
kasımpatı|Sonbaharda açan katmerli çiçek
ayçiçeği|Yüzünü güneşe dönen sarı dev
begonvil|Ege duvarlarını pembeye boyayan sarmaşık
akasya|Baharda bal kokan ağaç
manolya|Kocaman beyaz çiçekli ağaç
yaprak|Sonbaharda düşen sayfa
orman|Ağaçların kalabalık olduğu yer
ağaç|Gölgesinde oturulan dost
toprak|Yağmurdan sonra mis gibi kokan
çimen|Çıplak ayakla basılan yeşil halı
bahçe|Evin nefes aldığı yer
fidan|Ağacın çocukluğu
tohum|İçinde koca bir ağaç saklayan tanecik
bahar|Doğanın uyanma mevsimi
ilkbahar|Dalların çiçek açtığı mevsim
sonbahar|Yaprakların renk değiştirdiği mevsim
mevsim|Yılda dört kez değişen sahne
yağmur|Şemsiyenin sevdiği hava
bulut|Gökyüzünün pamuk hâli
rüzgâr|Uçurtmanın motoru
fırtına|Denizin öfkelendiği an
şimşek|Gök gürültüsünden önce gelen ışık
gökkuşağı|Yağmurla güneşin birlikte çizdiği yay
gökyüzü|Başını kaldırınca gördüğün mavi
güneş|Sabahın lambası
yıldız|Geceleyin göz kırpan ışık
yıldızlar|Gecenin serpilmiş ışıkları
dolunay|Ayın yusyuvarlak gecesi
mehtap|Denize vuran ay ışığı
gezegen|Yıldızının etrafında dönen dünya
galaksi|Milyarlarca yıldızın mahallesi
evren|İçinde her şeyin olduğu büyüklük
uzay|Sessiz ve sonsuz karanlık
roket|Geri sayımla kalkan araç
astronot|Uzayda yürüyen insan
teleskop|Yıldızları yakına getiren boru
pusula|Kuzeyi hiç unutmayan alet
harita|Yolları kâğıda sığdıran çizim
deniz|Kıyıda dalgasını dinlediğin mavi
dalga|Kıyıya gelip geri dönen su
kumsal|Ayak izinin kısa sürdüğü yer
sahil|Denizle karanın el ele tutuştuğu çizgi
liman|Gemilerin dinlendiği yer
iskele|Vapurun yanaştığı yer
yelken|Rüzgârla dolan kumaş
yelkenli|Motorsuz süzülen tekne
kaptan|Dümenin başındaki kişi
vapur|Martıların eşlik ettiği yolculuk
martı|Simidini kapan beyaz kanat
yunus|Denizin gülümseyen yüzücüsü
balina|Denizlerin en büyüğü
ahtapot|Sekiz kollu denizci
denizatı|Yavrusunu babası taşıyan minik yüzücü
mercan|Denizin altındaki renkli bahçe
istiridye|İçinde inci saklayan kabuk
inci|İstiridyenin sırrı
yakamoz|Gece denizde yanan ışıltı
ırmak|Dağdan denize akan yol
nehir|Köprülerin altından geçen
şelale|Yüksekten dökülen su
pınar|Dağda buz gibi akan kaynak
göller|Dağların arasındaki aynalar
ada|Dört yanı deniz olan yer
vadi|İki dağın arasındaki yol
yayla|Yazın serinlenen yüksek yer
tepe|Manzaranın seyredildiği yükseklik
zirve|Dağcının bayrağı diktiği yer
mağara|Dağın içindeki karanlık oda
volkan|İçinde ateş saklayan dağ
kamp|Çadır, ateş ve yıldızlar
çadır|Kampta kurulan kumaş ev
kamp ateşi|Etrafında şarkı söylenen alev
fener|Geceleyin yolu gösteren ışık
yolculuk|Bavulla başlayan hikâye
seyahat|Yeni yerler görme işi
bavul|Tatilden önce zor kapanan
valiz|Havaalanında bandı beklenen
pasaport|Damgaları sayılan defter
bilet|Yolculuğun kâğıdı
uçak|Bulutların üstünden giden
tren|Rayların üstünde şarkı söyleyen
istasyon|Trenlerin durduğu, hasretin bittiği yer
otobüs|Cam kenarı kapışılan araç
bisiklet|İki tekerle rüzgâra karşı
motosiklet|Kaskla binilen iki teker
karavan|Tekerlekli ev
balon|Kapadokya sabahlarının süsü
uçurtma|İpin ucunda gökyüzü
paraşüt|Göğe açılan şemsiye
köprü|İki yakayı birleştiren
manzara|Fotoğrafını çekmeden geçemediğin
fotoğraf|Zamanı durduran kare
kamera|Anı yakalayan göz
albüm|Sayfa sayfa anılar
anı|Geçmişten kalan sıcaklık
hatıra|Yıllar sonra gülümseten şey
gurbet|Memleketten uzaktaki yer
memleket|Kokusunu özlediğin toprak
şehir|Işıkları hiç sönmeyen kalabalık
köy|Horoz sesiyle uyanılan yer
sokak|Çocukların oyun alanı
meydan|Buluşmaların ortak noktası
çarşı|Pazarlık yapılan yer
pazar|Tezgâhların kurulduğu gün
sinema|Karanlıkta mısır yenen salon
tiyatro|Perdesi açılan sahne
konser|Binlerce kişinin aynı şarkıyı söylediği gece
müze|Geçmişin sergilendiği yer
kitap|Sayfaları çevrilen dünya
kütüphane|Fısıltıyla konuşulan yer
roman|Bitmesin diye yavaş okunan
şiir|Az sözle çok şey
masal|Bir varmış bir yokmuş
hikâye|Anlatmaya bir yerden başlanan
şarkı|Dile takılan ezgi
türkü|Anadolu’nun sesi
melodi|Mırıldanılan ezgi
nağme|Kulağa hoş gelen ses
müzik|Notaların buluşması
gitar|Altı telli dost
piyano|Siyah beyaz tuşların sesi
keman|Omuzda çalınan çalgı
davul|Uzaktan sesi hoş gelen
flüt|Üflenerek çalınan ince ses
bağlama|Türkülerin yoldaşı
dans|Müziğe ayak uydurmak
tango|İki kişilik tutkulu dans
halay|Mendille başı çekilen oyun
zeybek|Ağır ağır, dimdik oynanan oyun
kahve|Kırk yıl hatırı olan
kahvaltı|Pazar sabahının en güzel saati
çaydanlık|Mutfakta fokurdayan ikili
demlik|İçinde çay dinlenen
fincan|Falına bakılan
bardak|İnce belli olanı makbul
simit|Susamlı halka
peynir|Kahvaltının beyazı
zeytin|Barış dalının meyvesi
reçel|Ekmeğe sürülen meyve
çilek|Kırmızı, kalbe benzeyen meyve
kiraz|Kulağa küpe olan meyve
vişne|Kirazın ekşi kardeşi
karpuz|Yazın ortadan ikiye bölünen
kavun|Peynirin yaz arkadaşı
şeftali|Tüylü yanaklı meyve
kayısı|Malatya’nın altını
üzüm|Salkım salkım toplanan
incir|İçi balla dolu meyve
nar|İçinde yüzlerce tane saklayan
mandalina|Dilim dilim paylaşılan kış meyvesi
portakal|Kışın sıkılan güneş
limon|Yüzü ekşiten sarı
elma|Yarısı sende, yarısı bende
armut|Pişip ağza düşmesi beklenen
muz|Sarı kabuklu gülümseme
ahududu|Tüylü, minik, kırmızı meyve
böğürtlen|Dikenli çalıda mor tatlı
fındık|Karadeniz’in kahverengi incisi
ceviz|Kabuğunun içinde beyin gibi duran
badem|Gözlere benzetilen yemiş
kestane|Kışın sobada patlayan
çikolata|Küslükleri bitiren tatlı
dondurma|Külahta eriyen yaz
baklava|Kırk kat incelikte tatlı
lokum|Kahvenin yanındaki yumuşak lokma
kurabiye|Evi vanilya kokutan küçük tatlı
pasta|Üstünde mum üflenen
künefe|Sıcak yenen peynirli tatlı
sütlaç|Üstü fırında kızaran tatlı
aşure|Komşuya da gönderilen tatlı
helva|İrmikle kavrulan tatlı
mantı|Bir kaşığa kırk tane sığan
börek|Kat kat açılan hamur işi
gözleme|Sacda pişen köy lezzeti
lahmacun|Limon sıkıp dürülen
karnıyarık|Ortası kıymayla dolan patlıcan
dolma|İçi pirinçle dolan yaprak
çorba|Sofranın ilk sıcağı
makarna|Acele akşamların kurtarıcısı
pilav|Tane tane olması beklenen
patates|Kızarınca kapışılan sebze
domates|Salatanın kırmızısı
biber|Tatlısı da acısı da olan sebze
salata|Limonu en son sıkılan tabak
ekmek|Sıcakken ucu koparılan
tarçın|Salebin üstündeki koku
vanilya|Pastaların beyaz kokusu
bal|Arının emeği
sofra|Etrafında toplanılan yer
mutfak|Evin en güzel kokan odası
tencere|Kapağını bulunca yuvarlanan
kaşık|Çorbanın küreği
yemek|Birlikte yapınca daha lezzetli
piknik|Örtüyü çimlere serdiğin gün
ev|Kapısını anahtarla açtığın huzur
yuva|Kuşun da insanın da sığınağı
kapı|Çalınca heyecanlandıran
pencere|Dışarıyı içeri alan
perde|Sabahı biraz geciktiren kumaş
balkon|Yaz akşamlarının oturma odası
salon|Misafirin ağırlandığı oda
yatak|Pazar günü bırakmayan
yastık|Başını koyduğun yumuşaklık
yorgan|Kışın paylaşılamayan
battaniye|Film gecesinin sıcak ortağı
koltuk|Film izlerken kapışılan köşe
halı|Yere serilen desen
masa|Etrafında oturulan
sandalye|Dört ayaklı oturak
lamba|Bir tıkla yanan
abajur|Loş ışığın ustası
mum|Elektrik kesilince hatırlanan
şömine|Kışın önünde oturulan ateş
soba|Üstünde kestane pişen
ayna|Sana seni gösteren
saat|Buluşmaya yaklaştıkça yavaşlayan
takvim|Günleri sayan kâğıt
anahtar|Kilidin sevdiği
sandık|İçinde çeyiz saklanan
çekmece|Kaybolan her şeyin çıktığı yer
vazo|Çiçeğin evi
saksı|Çiçeğin balkondaki evi
tablo|Duvardaki manzara
çerçeve|Fotoğrafı saran kenarlık
duvar|Resimlerin asıldığı yer
merdiven|Basamak basamak yükselen
asansör|Kat düğmesine basılan kutu
çatı|Yağmuru dinlediğin yer
baca|Dumanın çıkış kapısı
komşu|Kapısı çalınıp tuz istenen
misafir|Kapıda terlik verilen
aile|Soyadından büyük bağ
anne|İlk söylenen kelimelerden
baba|Omzunda dünyayı gezdiren
kardeş|Oyuncağını paylaşan
abla|Sırlarını bilen büyük
dede|Cebinden şeker çıkan
nine|Masalları bitmeyen
teyze|Annenin kız kardeşi
amca|Babanın erkek kardeşi
kuzen|Bayramda buluşulan akran
bebek|Uykusuz gecelerin tatlı sebebi
çocuk|Her şeyi soran
torun|Dedesini parmağında oynatan
arkadaş|Yolda yük olmayan
dostluk|Zamanla eskimeyen bağ
yoldaş|Aynı yolu paylaşan
kahraman|Pelerinli ya da pelerinsiz
bayram|El öpülüp şeker toplanan gün
doğum günü|Her yıl bir mum daha
yılbaşı|Geri sayımla gelen gece
kutlama|Konfetinin patladığı an
davet|Zarfla gelen çağrı
eğlence|Saatin nasıl geçtiğini unutturan
oyun|Kuralları olan neşe
bilmece|Cevabını düşündüren soru
bulmaca|Kareleri harfle dolan sayfa
satranç|Şahı korunan oyun
tavla|Zarla başlayan iki kişilik oyun
yapboz|Parça parça tamamlanan resim
labirent|Çıkışını birlikte aradığınız yer
salıncak|Gökyüzüne bir ileri bir geri
kaydırak|Tırmanıp kayılan
lunapark|Dönme dolabın evi
atlıkarınca|Müzikle dönen atlar
balerin|Parmak ucunda dans eden
sihirbaz|Şapkadan tavşan çıkaran
palyaço|Kırmızı burunlu güldüren
kukla|İpleriyle oynayan
robot|Fişi olan yardımcı
ejderha|Ağzından ateş çıkan masal canlısı
peri|Değneğiyle dilek gerçekleştiren
prenses|Masalda kulede bekleyen
şövalye|Zırhlı, atlı kahraman
hazine|Haritada çarpıyla gösterilen
korsan|Bir gözü bantlı denizci
kale|Surlarla çevrili taş yapı
saray|Sultanların evi
kervan|Çölde sıra sıra ilerleyen
piramit|Çölde üçgen gölge
deve|Hörgücünde yol taşıyan
çöl|Kumdan deniz
vaha|Çölün ortasındaki yeşillik
serap|Çölde görünen ama olmayan su
kaktüs|Suyunu dikenle saklayan
kedi|Mırıldayarak uyuyan
köpek|Kapıda kuyruk sallayan
tavşan|Uzun kulaklı havuç sever
sincap|Fındıklarını saklayan
kirpi|Sarılması zor sevimli
tilki|Masalların kurnazı
panda|Bambu yiyen siyah beyaz
penguen|Smokiniyle yürüyen kuş
koala|Ağaca sarılıp uyuyan
aslan|Ormanın yeleli kralı
kaplan|Çizgili avcı
zürafa|Yaprağa kolay yetişen
fil|Hortumuyla su püskürten
maymun|Daldan dala atlayan
papağan|Söylediğini tekrar eden
serçe|Pencereye konan minik kuş
güvercin|Barışın kanatlı simgesi
kırlangıç|Baharı müjdeleyen kuş
leylek|Bacada yuva yapan
baykuş|Gece uyanık kalan bilge
kartal|Yükseklerde süzülen
kuğu|Suda süzülen beyaz zarafet
ördek|Suda vaklayan
civciv|Yumurtadan çıkan sarı ponpon
kelebek|Tırtılın sürprizi
uğur böceği|Benekli şans
karınca|Yazın kış için çalışan
ateş böceği|Yaz gecesinin minik feneri
salyangoz|Evini sırtında taşıyan
kaplumbağa|Acele etmeyen gezgin
kurbağa|Öpülünce prens olan
balık|Akvaryumda baloncuk yapan
midilli|Küçük boylu at
ceylan|Zarif ve hızlı koşan
geyik|Dallı boynuzlu orman sakini
kuzu|Yumuşacık yavru
altın|Bütün yarışların birincisi
gümüş|Ay renginde maden
elmas|En sert parlayan
yakut|Kırmızı taş
zümrüt|Yeşil taş
kolye|Boyunda taşınan süs
küpe|Kulağın süsü
bilezik|Kolda şıngırdayan
kristal|Işığı renklere bölen
parfüm|Şişede saklanan koku
elbise|Döndükçe açılan
gömlek|Ütüsü zahmetli olan
kazak|Kışın içini ısıtan
atkı|Boynu saran örgü
eldiven|Ellerin kışlık evi
şapka|Güneşten koruyan
şemsiye|İki kişinin sığıştığı
ayakkabı|Hep çift gezen
terlik|Evin içinde dolaşan ayakkabı
gözlük|Dünyayı netleştiren
kalem|Fikirleri kâğıda döken
defter|Sırların yazıldığı
kâğıt|Uçak da olur, gemi de
zarf|Mektubun kıyafeti
okul|Zille başlayan yer
öğretmen|Tahtanın başındaki emek
öğrenci|Çantasıyla koşan
sınıf|Yan yana sıralar
karne|Yılda iki kez alınan
bilim|Merakla başlayan yolculuk
sanat|Duygunun şekil bulması
resim|Boyayla anlatılan
heykel|Taştan çıkan beden
boya|Beyazı renklendiren
renkler|Gökkuşağının yedi arkadaşı
mavi|Denizle göğün ortağı
yeşil|Baharın rengi
sarı|Güneşin rengi
pembe|Yanakların utanınca aldığı renk
kırmızı|Kalbin rengi
turuncu|Gün batımının rengi
beyaz|İlk karın rengi
mor|Lavantanın rengi
sabah|Günaydınla başlayan
akşam|Işıkların yandığı saat
gece|Yıldızların mesaisi
öğle|Günün tam ortası
bugün|Dünün yarını
yarın|Bugün hayalini kurduğun
gelecek|Birlikte planlanan zaman
geçmiş|Fotoğraflarda kalan zaman
zaman|Sevdiğinleyken hızla geçen
sonsuz|Bitişi olmayan
sonsuzluk|Yan yatmış sekiz
ömür|Bir kere verilen süre
hayat|Yaşadıkça yazılan
dünya|Üstünde yaşadığımız mavi top
barış|Beyaz güvercinin haberi
özgürlük|Kanatların hissi
cesaret|Korkuya rağmen atılan adım
sabır|Acı kökün tatlı meyvesi
emek|Alın teriyle verilen
başarı|Pes etmeyince gelen
zafer|Yarışın sonundaki sevinç
şans|Dört yapraklı yoncanın getirdiği
kısmet|Nasipte varsa olan
kader|Alna yazıldığı söylenen
mucize|Olmaz denilenin olması
sihir|Açıklaması olmayan güzellik
büyü|Masalda değnekle yapılan
gizem|Çözülmeyi bekleyen
sır|Kulağa fısıldanan
fısıltı|En alçak sesle söylenen
sessizlik|Kar yağarken duyulan
nefes|Bir alıp bir verilen
kalpler|Birlikte aynı ritimde atanlar
yürek|Cesaretin oturduğu yer
gözler|Kalbin penceresi
bakış|Sözsüz konuşma
dudak|Öpücüğün başladığı yer
yanak|Utanınca kızaran
gamze|Gülünce yanakta beliren çukur
kirpik|Gözün perdesi
saçlar|Rüzgârda savrulan
parmak|Yüzüğün takıldığı
avuç|El ele tutuşunca ısınan
omuz|Baş yaslanan yer
teşekkür|İyiliğe verilen güzel cevap
merhaba|İlk tanışmanın sözü
günaydın|Güne güzel başlatan söz
hoşça kal|Ayrılırken söylenen
lütfen|Kapıları açan kibarlık
nezaket|İnce davranmak
incelik|Düşünülmüş küçük ayrıntı
saygı|Sevginin yanında duran
özür|Küslüğü bitiren cesaret
affetmek|Kırgınlığı bırakmak
paylaşmak|Son lokmayı ikiye bölmek
dinlemek|Kulakla verilen değer
anlamak|Söylenmeyeni de duymak
inanmak|Görmeden de bilmek
beklemek|Saate bakıp durmak
gezmek|Ayakların mutluluğu
keşfetmek|İlk kez görmenin heyecanı
uyumak|Yastıkla buluşmak
uyanmak|Alarmı susturup kalkmak
yürümek|Adım adım gitmek
koşmak|Kavuşmaya acele etmek
yüzmek|Suda kulaç atmak
uçmak|Kuşların günlük işi
bakmak|Gözle dokunmak
sevmek|Kalbin en güzel fiili
ıhlamur|Kışın balla içilen çiçek çayı
ıspanak|Temel Reis’in gücü
ılık|Ne sıcak ne soğuk
ışık|Karanlığın korktuğu
ışıltı|Gözlerdeki parlaklık
kırağı|Sabah otların üstündeki ince buz
kardelen|Karı delip açan çiçek
kar tanesi|Hiçbiri diğerine benzemeyen
kardan adam|Burnu havuçtan
buzul|Kutupların soğuk dağı
kutup|Dünyanın en soğuk ucu
tatil|Alarmın kurulmadığı günler
güneşlenmek|Kumsalda yatıp bronzlaşmak
şezlong|Plajın yatağı
hamak|İki ağaç arasında uyku
limonata|Yazın buzlu serinliği
şerbet|Bayramda ikram edilen soğuk tatlı içecek
salep|Kış gecesinin tarçınlı içeceği
boza|Leblebiyle içilen kış içeceği
ayran|Köpüğüyle sevilen
süt|Kurabiyenin arkadaşı
şeker|Bayramda cebe dolan
çınar|Yüzyıllık gölge
söğüt|Dallarını suya sarkıtan
sarmaşık|Duvara tırmanan yeşil
kavak|İnce uzun ağaç
palmiye|Sahil yolunun ağacı
defne|Yemeğe kokusunu veren yaprak
nane|Ferahlatan yaprak
kekik|Dağların kokusu
biberiye|Mavi çiçekli mis kokulu dal
fesleğen|Dokununca kokan saksı otu
meşale|Karanlık yolda elde taşınan ateş
kandil|Eski gecelerin yağ lambası
çeşme|Mahallede suyu paylaşılan
fıskiye|Havuzun ortasında dans eden su
değirmen|Rüzgârla ya da suyla dönen
kuyu|Kovayla su çekilen
kulübe|Ormandaki küçük ev
kule|Merdiveni bitmeyen yapı
kemer|Taşları omuz omuza veren yay
sütun|Tapınağı ayakta tutan
tapınak|Sütunların arasında sessizlik
efsane|Dilden dile büyüyen hikâye
destan|Kahramanların uzun şiiri
kehanet|Geleceği söyleyen söz
tılsım|Kötülüğe karşı taşınan
büyücü|Kazanında iksir kaynatan
iksir|Masalda içince değiştiren
gölge|Işığın arkanda bıraktığı
yankı|Dağın sana cevabı
serüven|Nereye varacağı bilinmeyen yol
macera|Kalbi hızlandıran yolculuk
kâşif|Haritada olmayanı bulan
gezgin|Yolu evi bilen
dağcı|Zirveye tırmanan
denizci|Pusulasıyla yaşayan
çiftçi|Toprağı bereketlendiren
aşçı|Tencerenin ustası
ressam|Fırçasıyla konuşan
şair|Duyguyu dizeye döken
yazar|Kelimelerle dünya kuran
doktor|Dinleyip iyileştiren
pilot|Bulutların şoförü
terzi|İğneyle ipliğin ustası
bereket|Bolluğun güzel adı
nazar|Mavi boncuğun kovduğu
boncuk|İpe dizilen renkli tane
kurdele|Hediyenin fiyongu
dantel|İnce ince işlenen örgü
kadife|Dokununca yumuşacık kumaş
ipek|Kozadan çıkan parlak kumaş
pamuk|Bulut gibi beyaz tarla
tüy|Kuşun hafifliği
köpük|Sabunun balonu
damla|Yağmurun en küçüğü
çisenti|İnce ince yağan
ayaz|Gökyüzü açıkken gelen soğuk
şafak|Güneşten önceki ilk ışık
ufuk|Denizle göğün birleştiği çizgi
gün batımı|Güneşin turuncu vedası
gündüz|Gecenin aydınlık kardeşi
kıvılcım|Ateşin ilk hâli
alev|Mumun dansı
kül|Ateşin ardında kalan
çizgi|Noktaların yürüyüşü
nokta|Cümlenin sonu
cümle|Kelimelerin sırası
kelime|Bu labirentte aradığınız
harfler|Kelimenin taşları
hece|Kelimenin nefesi
fidanlık|Küçük ağaçların okulu
denizaltı|Periskopuyla bakan gemi
sevgi dolu|Kalbi taşan
nostalji|Eski güzel günlere özlem
romantik|Mum ışığında yemek gibi
heyecan|Karnındaki kelebekler
merak|Soruları doğuran his
neşe|Evin içinde şarkı söyleten
coşku|İçine sığmayan sevinç
keyif|Kahveyi yudumlarken alınan
iyilik|Yapıp denize atılan
gurur|Göğsü kabartan duygu
minnet|İyiliği unutmayan his
telefon|Sesini yakına getiren
mesaj|Bildirimiyle gülümseten
emanet|Gözün gibi bakılan
tebessüm|Gülmenin en zarif hâli
tesadüf|Planlanmamış güzel karşılaşma
muhabbet|Çayla koyulaşan sohbet
sohbet|Saatlerce süren tatlı söz
selam|Yolda verilen ilk söz
serenat|Pencere altında söylenen şarkı
`;
const VOW = 'aıoueiöüâîû';
/** Türkçe heceleme: her hecede bir ünlü; ünlüden önceki tek ünsüz o heceye geçer. */
export function syllables(w) { const s = [...w.toLocaleLowerCase('tr-TR')], v = s.map((c, i) => VOW.includes(c) ? i : -1).filter(i => i >= 0), cut = []; for (let k = 1; k < v.length; k++) cut.push(v[k] - v[k - 1] === 1 ? v[k] : v[k] - 1); const out = []; let p = 0; for (const c of [...cut, s.length]) { out.push(s.slice(p, c).join('')); p = c; } return out; }

const seen = new Set();
/** [{w:'SEVGİ', syl:['SEV','Gİ'], pat:'3-2', clue}] — boşluklu ve çok kısa/uzun sözler elenir */
export const WORDS = RAW.trim().split('\n').map(l => { const [w, clue] = l.split('|'); return { raw: w, clue }; }).filter(x => { const n = [...x.raw].length, ok = !x.raw.includes(' ') && n >= 4 && n <= 10 && !seen.has(x.raw) && syllables(x.raw).length > 1; seen.add(x.raw); return ok; })
  .map(x => { const syl = syllables(x.raw).map(trUpper); return { w: syl.join(''), syl, pat: syl.map(s => [...s].length).join('-'), clue: x.clue }; });

/** Hecelerin sahipleri sırayla değişir. first: ilk hecenin sahibi. */
export const splitWord = (e, first) => { const L = []; e.syl.forEach((s, i) => { const r = (i % 2 === 0) === (first === 'A') ? 'A' : 'B'; for (const ch of s) L.push({ ch, r, s: i }); }); return L; };
export const clean = (e, first) => ['A', 'B'].every(r => { const c = splitWord(e, first).filter(x => x.r === r).map(x => x.ch); return new Set(c).size === c.length; });
const pools = new Map();
/** strict: aynı oyuncuda aynı harf iki kez geçmesin (gizli kelimeli bölümler) */
export function pool(pat, first, strict) { const k = pat + first + (strict ? 1 : 0); if (!pools.has(k)) pools.set(k, WORDS.filter(e => e.pat === pat && (!strict || clean(e, first)))); return pools.get(k); }
export const ALPHABET = [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'];
