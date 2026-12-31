// Isınma: günlük hayattan, hafif ve gülümseten kartlar.  Biçim: <tür><derinlik>[n|u] metin   (n: yan yana, u: uzaktan da olur)
export default `
d1 Bugün seni en çok ne gülümsetti?
d1 Sabah uyanınca aklından geçen ilk üç şey genelde ne oluyor?
d1 Telefonunda en çok kullandığın emoji hangisi ve kime atıyorsun?
d1 Kendine ait küçük ama vazgeçemediğin bir ritüelin var mı?
d1 {p:in} yaptığı hangi küçük şey gününü güzelleştiriyor?
d1 Bir şarkı seni anlatacak olsa hangisini seçerdin?
d1 En son ne zaman kendi kendine kahkaha attın, neye?
d1 Evde en sevdiğin köşe neresi ve orada ne yaparsın?
d1 Bir günlüğüne telefonlar yasaklansa ilk neyi özlerdin?
d1 Bu hafta kendinle ilgili fark ettiğin küçük bir şey var mı?
d1 {p:le} konuşmayı hep unuttuğun bir konu var mı? Şimdi tam zamanı!
d1 Üzgün olduğunda sana en iyi gelen yiyecek ne?
d1 Tatil deyince aklına gelen ilk koku ne?
d1 İnsanların sende ilk fark ettiği şey sence ne?
d2 Son bir ayda seni şaşırtan en güzel şey neydi?
d2 {p:in} hangi alışkanlığını fark etmeden sen de edindin?
d2 Yakınlarına kolay söyleyemediğin ama söylemek istediğin bir teşekkür var mı?
d2 Kendini en rahat hissettiğin hâlin nasıl görünür, üstünde ne var, neredesin?
d2 Hangi konuda herkesten biraz daha sabırlısın?
d2 {p} yanında yokken bile onu hatırlatan bir eşya, koku ya da yer var mı?
d2 Kimse bakmıyorken yaptığın masum bir tuhaflığı anlat.
d2 Bugünkü ruh hâlin bir hava durumu olsaydı nasıl olurdu? Nedenini de söyle.
d2 Bir konuda fikrini tamamen değiştirdiğin bir anı hatırlıyor musun?
d3 Son zamanlarda “iyiyim” deyip aslında iyi olmadığın bir gün oldu mu?
d3 Bugüne kadar aldığın en iyi tavsiye neydi, kim verdi?
d3 {p:in} seni en iyi anladığını hissettiğin an hangisiydi?
d3 Hayatında “iyi ki o gün oradaydım” dediğin bir gün var mı?
d3 Kendine şu sıralar en çok hangi cümleyi kuruyorsun?
t1 Kahvaltıda masada mutlaka olması gereken şey…
t1 {p:in} mesajını görünce ilk yaptığım şey…
t1 Pazar sabahını mükemmel yapan şey…
t1 Beni en çabuk neşelendiren ses…
t2 Kimseye çaktırmadan gurur duyduğum özelliğim…
t2 {p:le} aynı odadayken en sevdiğim sessizlik…
t2 Yorgun bir günün sonunda bana en iyi gelen cümle…
t3 İçimden geçip de söylemeye çekindiğim güzel bir şey…
t3 Bugün kendime bir söz verecek olsam…
a1 Çocukken en sevdiğin çizgi filmi ve onu nerede izlediğini anlat.
a1 İkinizin ilk konuşmasından hatırladığın bir ayrıntıyı anlat.
a1 Aldığın en komik hediyeyi anlat.
a2 {p:le} geçirdiğin sıradan ama unutulmaz bir günü anlat.
a2 Yolunu kaybettiğin ama sonu güzel biten bir anını anlat.
a3 Zor bir gününde yanında olan birini ve ne yaptığını anlat.
a3 {p:in} sana iyi geldiğini ilk fark ettiğin günü anlat.
c1u Şu an bulunduğun yeri bir emlakçı gibi abartarak tanıt.
c1u En sevdiğin şarkının nakaratını mırıldan, {p} bulmaya çalışsın.
c1u Bir dakika boyunca yalnızca soru sorarak konuş.
c1u Yanındaki ilk üç eşyayla küçücük bir masal uydur.
c1u {p:in} adının her harfiyle ona yakışan bir kelime söyle.
c1u Bugün çektiğin ya da gördüğün en güzel fotoğrafı {p:e} anlat.
c1u Yüzünü yıkıyormuş gibi yap ama ağır çekimde.
c1n {p:in} avucuna parmağınla bir kelime yaz, bulmasını bekle.
c1n {p:le} göz göze gelin ve ilk gülen kişi bir dilek tutsun.
c1n {p:e} evde bulduğun en şirin eşyayı bir ödül töreniyle takdim et.
c1n {p:in} omuzlarına bir dakikalık minik masaj yap.
c1n Kalkın ve birlikte otuz saniye esneyin. Hareketleri sen seç.
c1u {p:e} söylemek istediğin güzel bir şeyi robot sesiyle söyle.
c2u En sevdiğin filmden bir sahneyi tek başına canlandır.
c2u {p:e} hemen şimdi üç kelimelik bir şiir yaz ve oku.
c2u Gözlerini kapat ve {p:in} yüzünü ayrıntılarıyla tarif et.
c2n {p:in} saçına ya da yakasına şık bir dokunuş yap ve “hazırsın” de.
c2n Birlikte tek bir battaniyenin altına girin ve iki kart boyunca çıkmayın.
c2u Bugünü bir haber spikeri gibi otuz saniyede özetle.
c3u {p:e} onu tanımayan birine onu nasıl anlattığını söyle, kelimesi kelimesine.
c3n {p:in} elini tut ve bir dakika hiç konuşmadan otur.
c3u {p} için bir dilek tut ve bu kez dileğini yüksek sesle söyle.
i1 {p:in} gülüşünü tek cümleyle anlat.
i1 {p:in} bugünkü enerjisini bir renge benzet ve nedenini söyle.
i1 {p:in} en becerikli olduğu şeyi övgüyle anlat.
i1 {p:in} sesinde sana iyi gelen şeyi söyle.
i2 {p:in} kimsenin fark etmediği ince bir özelliğini söyle.
i2 {p:in} zor bir günü kolaylaştıran hâlini anlat.
i3 {p:in} seni daha iyi biri yaptığı bir konuyu söyle.
i3 {p:in} kalbini üç kelimeyle anlat, sonra birini açıkla.
y1 Sabahın erken saatinde sahilde kahvaltı|Gece yarısı mutfakta atıştırma
y1 Yağmurda ıslanarak yürümek|Camdan yağmuru izlemek
y1 Bir hafta boyunca aynı yemek|Bir hafta boyunca aynı şarkı
y1 Uzun bir araba yolculuğu|Uzun bir tren yolculuğu
y1 Evde film gecesi|Dışarıda uzun yürüyüş
y1 Her zaman on dakika erken gelmek|Her zaman on dakika geç kalmak
y2 Geçmişten bir günü yeniden yaşamak|Gelecekten bir güne bakmak
y2 Bütün dilleri konuşmak|Bütün enstrümanları çalmak
y2 Bir gün görünmez olmak|Bir gün uçabilmek
y2 Kar tatili|Yaz akşamı
y3 Hiçbir şeyi unutmamak|İstediğini unutabilmek
y3 Kalabalık bir kutlama|İkinize ait sessiz bir kutlama
s1 Şu an {p:le} birlikte yemek istediğin şey ne?
s1 Bu akşamı tek kelimeyle anlat.
s1 İkinizi anlatan bir hayvan seç ve nedenini yaz.
s2 İlişkinizin şu anki mevsimi hangisi? Nedenini de yaz.
s3 Bu hafta karşındakinde fark ettiğin ama söylemediğin güzel şey ne?
`;
