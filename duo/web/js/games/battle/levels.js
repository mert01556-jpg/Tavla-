// Amiral Battı kurulum ekranı (hafif; menü oyunu yüklemeden okur).
export const setup = {
  options: [
    { key: 'tahta', label: 'Deniz', def: 'klasik', items: [{ v: 'hizli', t: '8 × 8', d: 'Dört gemi, hızlı baskın', ic: 'zap' }, { v: 'klasik', t: '10 × 10', d: 'Beş gemi, tam filo savaşı', ic: 'waves' }] },
    { key: 'mod', label: 'Ateş düzeni', def: 'sira', items: [{ v: 'sira', t: 'Sırayla', d: 'Vuran bir atış daha yapar', ic: 'target' }, { v: 'salvo', t: 'Salvo', d: 'İkiniz de aynı anda ateşlersiniz. Bekleme yok', ic: 'flame' }] },
    { key: 'silah', label: 'Özel silahlar', def: 'acik', items: [{ v: 'acik', t: 'Açık', d: 'Radar, sonar, torpido, bomba, sis', ic: 'rocket' }, { v: 'kapali', t: 'Kapalı', d: 'Yalnız top ve sezgi', ic: 'compass' }] },
    { key: 'tur', label: 'Kaç savaş?', def: 1, items: [{ v: 1, t: 'Tek savaş', d: 'Kazanan her şeyi alır' }, { v: 3, t: '2 alan', d: 'En çok üç savaş, rövanş dahil' }] },
  ],
};
