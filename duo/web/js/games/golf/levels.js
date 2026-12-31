export const setup = {
  options: [
    { key: 'delik', label: 'Kaç delik?', def: 3, items: [{ v: 3, t: '3 delik', d: 'Hızlı tur: 3–4 dakika' }, { v: 6, t: '6 delik', d: 'Tatlı tur: 7–8 dakika' }, { v: 9, t: '9 delik', d: 'Büyük tur: üç dünyanın hepsi' }] },
    { key: 'duzen', label: 'Nasıl?', def: 'sira', items: [{ v: 'sira', t: 'Sırayla', d: 'Birer vuruş. O oynarken nişanını al, sıra gelince top kendiliğinden gider', ic: 'target' }, { v: 'birden', t: 'Aynı anda', d: 'İkiniz de gizlice çekin, toplar birlikte fırlar. Hiç bekleme yok', ic: 'zap' }, { v: 'tek', t: 'Birlikte', d: 'Tek top, sırayla vuruş: parın altına birlikte inin', ic: 'heart' }] },
    { key: 'dunya', label: 'Nerede?', def: 'karisik', items: [{ v: 'karisik', t: 'Üç dünya', d: 'Bahçe, fenerler ve çatılar karışık', ic: 'sparkles' }, { v: 'bahce', t: 'Ada Bahçesi', d: 'Değirmen, sandal, çapraz köşe', ic: 'sun' }, { v: 'fener', t: 'Fener Gecesi', d: 'Kambur köprü, ejder, yanardağ', ic: 'moon' }, { v: 'cati', t: 'Karlı Çatılar', d: 'Buz, takla, çatıdan çatıya', ic: 'cloud' }] },
    { key: 'saka', label: 'Şakalar', def: 'acik', items: [{ v: 'acik', t: 'Şaka serbest', d: 'Üç delikte bir: Ağır Top, Mıknatıs, Rüzgâr. İkinize de eşit', ic: 'smile' }, { v: 'kapali', t: 'Şaka yok', d: 'Yalnız golf', ic: 'target' }] },
  ],
};
