// Bütün destelere karışan özel kartlar: mini düellolar ve zaman kapsülü.
// Tür adından sonraki * = yalnızca yan yana oynanır.
// Düello türleri: tap (mühür yarışı), hold (içinden say), rps (taş kâğıt makas), vote (kim kazandı? birlikte karar verin)
export default `
m1:tap On saniye! Mum sönmeden en çok mührü kim basacak?
m1:tap Parmaklar hazır mı? On saniyede en hızlı kim?
m2:tap Bu kez başparmak yasak. On saniyede en çok mührü kim basar?
m2:tap Diğer elinle! On saniyede kim daha çok mühür basar?
m1:hold İçinden 7 saniye say. Tam zamanında bırakan kazanır.
m2:hold İçinden 10 saniye say. Saat yok, yalnızca kalp atışın var.
m2:hold Gözlerin kapalı 5 saniye say ve bırak. Kim daha yakın?
m3:hold İçinden 12 saniye say. Bu sırada konuşup birbirinizin aklını karıştırabilirsiniz!
m1:rps Taş, kâğıt, makas! İkiye ulaşan kazanır.
m1:rps Kaybeden kazanana bir iltifat borçlu. Taş, kâğıt, makas!
m2:rps Seçmeden önce ne seçeceğini söyle. İster doğru söyle, ister blöf yap.
m1:vote* Birbirinize bakın. İlk gülen kaybeder!
m1:vote Bir dakikada en çok hayvan adını kim sayacak? Sırayla başlayın.
m1:vote* En komik yüzü kim yapacak? Üç deyince aynı anda!
m1:vote Aynı şarkının nakaratını sırayla söyleyin. Kim daha içten?
m2:vote “Evet” ve “hayır” demeden bir dakika sohbet edin. İlk söyleyen kaybeder.
m2:vote Otuz saniyede birbirinize kaç iltifat edebilirsiniz? Sayın!
m2:vote Birer cümleyle ortak bir masal anlatın. Kim daha beklenmedik bitirdi?
m2:vote Tek nefeste adını en uzun kim söyleyebilir?
m3:vote İlk buluşmanızın ayrıntılarını sırayla sayın. Kim daha çok hatırlıyor?
m3:vote Sırayla birbirinizin sevdiği bir şeyi söyleyin. Takılan kaybeder.
m3:vote Karşınızdakinin çocukluğundan birer ayrıntı söyleyin. En iyi kim biliyor?
z1 Bugünkü hâlinizden gelecekteki hâlinize birer not bırakın.
z1 Bir gün bu akşamı hatırlamak isteyeceksiniz. Neyi unutmasınlar?
z1 Gelecekteki ikinize birer dilek yazıp mühürleyin.
z2 Açıldığı gün gerçekleşmiş olmasını istediğin bir şey yaz.
z2 Karşındakine, o gün okuyacağı kısa bir mektup bırak.
z2 Bugün sizi güldüren bir şeyi yaz ki o gün yine gülün.
z3 Açıldığında birbirinize sarılmanızı sağlayacak bir cümle yaz.
z3 Bugün bildiğin ama o gün unutmuş olabileceğin bir gerçeği yaz.
`;
