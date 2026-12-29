// Pistler ve zorluk ayarları. Yol tarifinin dili track.js içinde.
export const TRACKS = [
  { id: 'sahil', ad: 'Sahil Otoyolu', sub: 'Hızlı virajlar, sert kapışma', renk: '#46c8ff', look: 0,
    yol: 's: D220 b D90 S28/300 D90 n L46/190 D70 v: r1 D150 L38/210 b D110 S62/150 D90 p1 D110 s: L40/170 D60 K15 S92/120 D90 b D120 e2 D110 L70/140 n D100 S35/240 D90 b L40/190 D80 v: D110 h6/21 D90 S50/160 n L55/150 D120 r0 D130 b c: D100 S80/110 D110 p2 D90 L85/115 D100 b s: D120 S45/180 K15 L95/125 D130 n D100 S30/220 D110 p1 D90 L36/200 D80 n S52/150 D260' },
  { id: 'carsi', ad: 'Neon Çarşı', sub: 'Dar sokaklar, keskin köşeler', renk: '#ff5fb0', look: 1, closed: 1, laps: 3,
    yol: 'n: D150 b D90 S90/82 D70 L50/95 p1 D60 S105/80 c: D110 r1 D130 b K15 S90/92 D90 L80/88 D70 n n: S110/78 D90 S55/110 e1 D70 L40/120 S80/90' },
  { id: 'kopru', ad: 'Boğaz Köprüsü', sub: 'İki yakanın arası rampa dolu', renk: '#ff8fc4', look: 2,
    yol: 'v: D230 b D80 L35/230 D90 S55/160 D60 n k: D230 r1 D200 b D170 p1 L12/700 D180 r0 D190 S14/600 D150 b v: D90 S70/135 D90 K15 L105/115 D90 e0 s: D130 b S48/170 D90 h6/21 D80 L64/140 D90 n c: D90 L78/105 D110 p2 D80 S88/100 D90 b v: D110 S40/190 D90 r2 D130 L52/150 D90 n S70/125 D90 b L60/160 D110 p2 D90 S30/240 D260' },
  { id: 'dag', ad: 'Dağ Virajları', sub: 'Drift bilen kazanır', renk: '#5fe6c0', look: 3,
    yol: 'd: D200^18 b D80 S75/110^24 D80 L95/92^31 D80 n S120/84^39 D100 h6/21 D110 L140/82^47 b D90 S70/115^50 t: D170^46 p1 L40/190^40 D150 b d: D90^40 S150/80^48 D100 e1 L100/94^54 D100 h6/21 D130 n L60/140^46 K15 S130/100^36 D90 b L120/88^27 D100 r1 D130^21 t: S50/170^17 D170 n d: D80 L85/110^20 D90 b S60/150 D90 p2 D80 L75/105 D100 n S80/120 D250' },
  { id: 'liman', ad: 'Liman', sub: 'Konteynerlerin üstünden uç', renk: '#ffb45e', look: 0, closed: 1, laps: 3,
    yol: 'l: D110 b L28/150 S56/120 L28/150 D70 S95/84 D80 r1 D150 L55/100 D60 n S90/88 D70 p2 D80 K15 S100/90 b D110 r2 D120 L75/92 D60 e0 S85/86 D70 n S120/80' },
  { id: 'yeralti', ad: 'Yeraltı Halkası', sub: 'Tünelde son hız, sıfır hata', renk: '#b08cff', look: 1, closed: 1, laps: 3,
    yol: 't: D180 b D120 S80/125 p1 D110 L45/150 S70/115 D90 n c: D90 K15 S90/110 b D110 L60/105 r1 D130 S85/95 t: D110 p2 D90 S75/120 b D80 L55/140 S80/105 n D60 S40/150' },
  { id: 'firtina', ad: 'Fırtına Geçidi', sub: 'Yağmur, şimşek, kaygan zemin', renk: '#8fb4ff', look: 4, rain: 1,
    yol: 's: D210 b D80 L50/160 D90 n S70/130 v: D110 r1 D130 L60/140 D80 b k: D210 p2 D190 S10/800 D160 r0 D170 b d: L70/120^20 D70 S110/90^28 D80 e2 D60 L130/84^36 n D100 h6/21 D90 S80/105^30 t: D160^24 p1 L45/160 D100 b v: D90 K15 L95/118 D110 S65/130 D90 n s: D110 S50/170 b L80/125 D110 r2 D120 S40/190 D90 n L65/140 D90 p1 D80 S55/170 D250' },
  { id: 'ikiyaka', ad: 'İki Yaka Turu', sub: 'Şehrin tamamı, iki uzun tur', renk: '#ffd27a', look: 5, closed: 1, laps: 2,
    yol: 's: D170 b D110 S60/150 D80 n L40/170 D70 S75/120 k: D210 r1 D190 b S15/600 D150 p1 v: D90 S85/115 c: D100 e1 D70 K15 S95/105 b D100 L70/95 D90 n n: D80 L60/90 S85/82 D90 b t: D140 S90/110^10 D120 p2 L35/160 v: D80 r0 D110 S60/140 b D90 n' },
];
export const trackById = id => TRACKS.find(t => t.id === id);

/** Zorluk: hız, trafik, sürüş yardımı, toplanabilir bolluğu, polis */
export const ZOR = {
  kolay: { v: 47, out: .085, auth: 1.12, traf: 175, knock: .72, box: 1, wall: .55, rubber: 1.35, polis: 0, blok: 0, ters: 0, fill: 1.25, fren: 1 },
  orta: { v: 53, out: .20, auth: 1, traf: 112, knock: .6, box: 1, wall: .8, rubber: 1, polis: 1, blok: 1, ters: 0, fill: 1, fren: 0 },
  zor: { v: 60, out: .285, auth: .97, traf: 76, knock: .48, box: 0, wall: 1, rubber: .85, polis: 2, blok: 1, ters: .2, fill: .85, fren: 0 },
};
/** Tuzaklar. ag: ağırlık [öndeyken, gerideyken] */
export const ITEMS = {
  emp: { ad: 'EMP', ag: [1, 3], ipucu: 'Motorunu iki saniye susturur' },
  yag: { ad: 'Yağ', ag: [4, 1], ipucu: 'Arkana dök, üstünden geçen döner' },
  kalkan: { ad: 'Kalkan', ag: [3, 1.6], ipucu: 'İlk darbeyi geri çevirir' },
  cengel: { ad: 'Çengel', ag: [0, 3.4], ipucu: 'Öndekine takılır, seni çeker' },
  sis: { ad: 'Öpücük Sisi', ag: [1.6, 2.4], ipucu: 'Camını buharla ve öpücükle kaplar' },
};
export const KMH = 4.6;
