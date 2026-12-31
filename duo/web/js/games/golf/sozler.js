// Atışma sözleri: ben = anı yaşayan, o = karşısındaki. '!' ile başlayanlar iğneli.
export const SOZLER = {
  basla: { ben: ['Bugün bayrak benim', 'Sopamı öptüm, hazırım', 'İlk top aşkımıza {ad}', '!Çimi tanı, çok kalacaksın'], o: ['Göster bakalım hünerini', 'Kaybeden dondurma alır', 'Tuttuğun sopa ters değil mi?', '!Isınma turu sana yeter'] },
  ace: { ben: ['Tek vuruş, tek aşk', 'Gördün mü? Tek seferde!', 'Bunu çerçevelet {ad}', '!Sen say, ben sokarım'], o: ['Yok artık! Alkış sana', 'Şans öpücüğü benden gitti', 'Bir daha yap da göreyim', '!Gözün kapalıydı, gördüm'] },
  altpar: { ben: ['Parın altı, keyfin üstü', 'Kolay geldi bana', 'Çim beni seviyor', '!Not al, böyle yapılır'], o: ['Fena değil, tamam', 'Güzeldi, itiraf ediyorum', 'Bu tempoyla yanarım ben', '!Daha dokuz fırın var önünde'] },
  girdi: { ben: ['Girdi mi? Girdi!', 'Yavaş ama emin', 'Kupanın sesi ne tatlı', '!Sıra sende, terlemeye başla'], o: ['Nihayet!', 'O delik seni bekliyordu', 'Hoş geldin top hanım', '!Mevsim değişti be {ad}'] },
  su: { ben: ['Yüzmeyi seviyor topum', 'Serinlemek istedi, kıyamadım', 'Balıklara selam yolladım', '!Bilerek attım, sana umut olsun'], o: ['Mayosunu giymiş mi topun?', 'Havlu getireyim mi canım?', 'Balıklar sana puan verdi', '!Golf bu, yüzme değil {ad}'] },
  itti: { ben: ['Pardon, yol benimdi', 'Bir dokundum, uçtu', 'Seni biraz ittim, sevgiden', '!Çekil bakayım kenara'], o: ['Hey! Topuma dokunma', 'Bunun hesabını sorarım', 'Topum bana küstü şimdi', '!İyi, yolumu açtın sağ ol'] },
  itsu: { ben: ['Topun terlemişti, yıkadım', 'Aa, su mu varmış orada?', 'Aşk böyle bir şey {ad}', '!Güle güle küçük top'], o: ['Bunu bana nasıl yaparsın?', 'Bu gece koltukta uyursun', 'Kalbim de ıslandı', '!Kendi topuna dikkat et artık'] },
  itgir: { ben: ['Rica ederim {ad}', 'Senin yerine ben soktum', 'Bu iyilik unutulmaz', '!Ne yaptım ben ya'], o: ['Teşekkürler aşkım!', 'Birlikte daha güzeliz', 'Hep böyle yardım et', '!Benim için mi oynuyorsun?'] },
  dudak: { ben: ['Öptü, girmedi!', 'Kupa beni kandırdı', 'Döndü dolaştı, çıktı', '!Bu çim eğri, ölçtürün'], o: ['Ay, ucundan kaçtı!', 'Dudaktan döndü, tanıdık', 'Az kalsın alkışlıyordum', '!Kupa seni istemedi'] },
  kilpayi: { ben: ['Bir nefes kaldı', 'Üfle de girsin {ad}', 'Yanağından öptü deliğin', '!Bir sonraki kesin'], o: ['Kıl payı! İçim gitti', 'Bir üfleseydin girerdi', 'Tam deliğin kapısında', '!Yaklaşmak puan değil'] },
  sinir: { ben: ['Bu deliği sevmedim', 'Manzarayı izliyordum', 'Sayı saymayı bıraktım', '!Bu delik kapalıymış, itiraz!'], o: ['Tamam canım, yeter bu kadar', 'Top yoruldu, dinlensin', 'Çimi ezberledin artık', '!Taksi çağırayım mı topuna?'] },
  iddia: { ben: ['Demiştim! Bir puan daha', 'Sözüm söz {ad}', 'Kendime hep güvenirim', '!Bana karşı bahse girilmez'], o: ['Bu özgüven nereden?', 'Tamam, şapka çıkardım', 'İddiayı da aldın kalbi de', '!Bir dahakine tutmaz'] },
  iddiasiz: { ben: ['Biraz iddialı oldu', 'Puan benden sana hediye', 'Büyük konuşmuşum', '!Sevin bakalım, bir kerelik'], o: ['Puan için sağ ol canım', 'Büyük lokma ye derler', 'Yine iddia etsene', '!Laf çok da sopa yok'] },
  delikal: { ben: ['Bu delik benim!', 'Bayrağı diktim', 'Puanlar cebime {ad}', '!Alışsan iyi olur'], o: ['Bir delik, bir maç değil', 'Sıradaki benim', 'Tamam, bu sana hediyem', '!Isınıyordum daha'] },
  devret: { ben: ['Eşitiz, puan büyüyor', 'Sıradaki delik çifte', 'Kalp kalbe karşıymış', '!Kaçtın, şimdi iki puan yanar'], o: ['Aynı kafadayız {ad}', 'Büyük ikramiye geliyor', 'Eşitlik de tatlı', '!Şansın seni kurtardı'] },
  saka: { ben: ['Sürpriz!', 'Küçük bir hile, sevgiden', 'Cebimde ne varmış bak', '!Buna hazır mıydın?'], o: ['Hile kokusu alıyorum', 'Oyuncak mı bu {ad}?', 'Bana da kaldı, bekle', '!Hileyle de yenemezsin'] },
  ruzgar: { ben: ['Üfff! Tuttu mu?', 'Rüzgâr benden yana', 'Saçın da dağıldı mı?', '!Uçur bakalım topunu'], o: ['Kim açtı bu pencereyi?', 'Üfleme, gıdıklanıyorum', 'Rüzgârı da yenerim', '!Nefesin buna mı yetti?'] },
  bekle: { ben: ['Çimin eğimini okuyorum', 'Usta acele etmez {ad}', 'Heyecanı uzatıyorum', '!Korkunun tadını çıkar'], o: ['Hadi canım, çim büyüdü', 'Çay koyayım mı?', 'Vur artık, bayrak soldu', '!Donup kaldın galiba'] },
};
export const YELPAZE = ['Güzel vuruş!', 'Hadi vur!', 'Suya, suya!', 'Az kalsın!', 'Şans işte', 'Rövanş isterim', 'Bilerek yaptım', 'Dondurma senden'];
