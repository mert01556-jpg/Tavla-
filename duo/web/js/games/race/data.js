// Bölüm mekaniği. Her satır: [bölge, uzunluk m, hız m/s, viraj 0..1, yol dizilimi, hedef, desen havuzu, zorunlu desenler, seçenekler]
// Yol dizilimi harfleri: s sahil · v su üstü viyadük · c şehir · k asma köprü · d dağ · t tünel
// Hedef: t süre · b ortalama bağ % · h kalp · n kıl payı · g ikiz kapı
const D = [
  // ── Sahil Yolu
  [0, 2700, 42, .45, 'vsv', 't', 'pair3 gold2 dance1', 'pair pair block', { easy: 1, nitro: 0 }],
  [0, 3000, 44, .5, 'svs', 't', 'pair2 traf3 gold1 dance1', 'traf traf', { easy: 1, nitro: 0 }],
  [0, 3300, 45, .5, 'vcv', 't', 'pair2 traf2 block1 dance1 gold1', 'gold traf', { easy: 1, fill: 1.6 }],
  [0, 3300, 46, .55, 'svs', 'g3', 'pair1 traf2 gates3 block1', 'gates gates', { easy: 1 }],
  [0, 3500, 47, .65, 'vsv', 'b72', 'pair2 traf2 block2 cross1 dance2', 'dance cross', {}],
  [0, 3500, 47, .6, 'svc', 'h55', 'pair3 gold2 cross2 dance2 traf1', 'cross dance', {}],
  [0, 3700, 48, .65, 'vsv', 't', 'puddle4 pair2 traf2 gates1', 'puddle puddle', {}],
  [0, 3800, 49, .6, 'scs', 'n10', 'traf6 pair2 block1', 'traf traf traf', { dense: 1.15 }],
  [0, 4200, 50, .8, 'vsvc', 't', 'traf3 gates2 puddle2 cross1 block2 dance1', 'gates chicane', {}],
  // ── Neon Merkez
  [1, 3800, 50, .5, 'c', 't', 'pads4 traf3 pair2 block1', 'pads pads', {}],
  [1, 3900, 50, .5, 'cvc', 't', 'split3 traf2 pair1 pads1 block1 gold1 cross1', 'split split', {}],
  [1, 4000, 50, .55, 'c', 'n12', 'lane5 traf2 pair1 pads1', 'lane lane', { dense: 1.15 }],
  [1, 4100, 52, .5, 'csc', 't', 'pads2 traf3 lane2 dance2 block1', 'dance pads', { slip: 1.6 }],
  [1, 4100, 51, .6, 'c', 'b76', 'wall3 traf2 gates2 cross1 pair1', 'wall wall', {}],
  [1, 4200, 52, .6, 'ctc', 'g7', 'gates6 lane2 cross1 split1', 'gates gates gates', {}],
  [1, 4200, 52, .65, 'c', 'h75', 'chicane2 gold2 cross2 lane2 dance2 split1', 'chicane cross', {}],
  [1, 4300, 52, .6, 'cvc', 't', 'drone3 traf2 gates1 pads2', 'drone drone', {}],
  [1, 4800, 55, .75, 'ctcv', 't', 'drone1 split2 lane3 gates2 pads2 wall1 chicane1', 'split wall drone', { dense: 1.1 }],
  // ── Boğaz Köprüsü
  [2, 4100, 51, .4, 'vkv', 't', 'ramp4 traf2 pair2', 'ramp ramp', {}],
  [2, 4200, 51, .4, 'vk', 't', 'wind4 traf2 gates1 gold1', 'wind wind', {}],
  [2, 4300, 53, .45, 'kvk', 't', 'ramp4 pads2 lane2 pair1', 'ramp ramp pads', {}],
  [2, 4400, 52, .45, 'vkv', 'b68', 'split3 wind2 traf2 cross1 ramp1', 'split wind split', {}],
  [2, 4400, 53, .4, 'kvk', 'g8', 'gates5 wind3 traf1', 'gates wind gates', { windgate: 1 }],
  [2, 4500, 52, .55, 'svk', 'b78', 'dance3 pair2 puddle2 traf2 wall1', 'dance wall', {}],
  [2, 4500, 54, .4, 'kvk', 't', 'convoy4 ramp2 lane2 pads1', 'convoy ramp convoy', {}],
  [2, 4600, 53, .5, 'vkv', 'h90', 'cross3 wind2 gold2 ramp2 dance2', 'cross wind ramp', {}],
  [2, 5000, 56, .6, 'kvkv', 't', 'ramp3 wind3 gates2 split1 lane2 convoy1 drone1', 'ramp wind gates', { dense: 1.1 }],
  // ── Dağ Tüneli
  [3, 4200, 52, .7, 'dtd', 't', 'traf3 pads2 chicane2 pair2', 'chicane pads', {}],
  [3, 4200, 51, .6, 'tdt', 't', 'mirror3 pair1 traf2 gates1 block1 gold1', 'mirror mirror', {}],
  [3, 4400, 52, .9, 'dtd', 't', 'oil4 traf2 pair1 block1', 'oil oil', {}],
  [3, 4400, 51, .75, 'dtd', 'b76', 'fog3 traf2 dance2 pair1 oil1', 'fog fog', {}],
  [3, 4600, 53, .65, 'tdt', 't', 'mirror3 gates2 lane2 pads1', 'mirror gates mirror', {}],
  [3, 4600, 53, 1, 'dtd', 'n14', 'oil3 lane3 chicane2 traf2', 'oil lane chicane', { dense: 1.1 }],
  [3, 4700, 56, .6, 't', 'g9', 'gates5 pads2 split2 lane1', 'gates split gates', {}],
  [3, 4700, 52, .8, 'dtd', 't', 'fog2 mirror2 traf2 wall1 oil1', 'fog mirror', {}],
  [3, 5200, 57, .9, 'dtdt', 't', 'mirror2 oil2 split2 gates2 lane2 fog1 ramp1', 'mirror split oil', { dense: 1.1 }],
  // ── Fırtına
  [4, 4500, 53, .6, 'vsv', 't', 'traf3 puddle3 pair1 gates1', 'puddle traf', { rain: 1 }],
  [4, 4600, 54, .5, 'dv', 't', 'meteor4 traf2 pair1 gates1 block1 pads1', 'meteor meteor', {}],
  [4, 4700, 54, .5, 'kv', 'b74', 'wind4 puddle2 traf2 cross1', 'wind wind', { rain: 1 }],
  [4, 4800, 56, .7, 'cvc', 't', 'drone4 lane2 pads2 split1', 'drone drone split', { rain: .6 }],
  [4, 4800, 54, .7, 'dtv', 't', 'mirror3 fog2 puddle2 traf2 gates1', 'mirror fog', { rain: 1 }],
  [4, 5000, 56, .6, 'vdv', 'g9', 'gates4 meteor3 lane1', 'meteor gates meteor gates', {}],
  [4, 5000, 55, .7, 'kvc', 'b78', 'wall2 dance2 wind2 oil1 cross2 traf1', 'wall wind dance', { rain: 1 }],
  [4, 5200, 58, .75, 'vtkd', 't', 'meteor2 drone2 ramp2 lane2 oil2 split1 mirror1', 'meteor ramp drone', { rain: .8, dense: 1.12 }],
  [4, 6400, 58, .7, 'svkdtc', 't', 'gates2 split2 ramp2 mirror1 meteor2 wind1 drone1 lane2 dance2 wall1', 'gates ramp mirror meteor dance', { rain: .7, dense: 1.05 }],
];
export const REG = ['Sahil Yolu', 'Neon Merkez', 'Boğaz Köprüsü', 'Dağ Tüneli', 'Fırtına', 'Sonsuz Gece'];
const pool = s => s.split(' ').map(x => { const m = /^([a-z]+)(\d*)$/.exec(x); return [m[1], +m[2] || 1]; });
/** Bölüm tanımı (1..45); 46 = Sonsuz Gece */
export function levelDef(n) {
  if (n > D.length) return { n, region: 5, len: 60000, v: 49, curve: .7, zones: 'svcktdvcks', goal: { k: 'e' }, pool: pool('pair2 traf3 gates2 split2 pads2 lane2 cross1 dance1 chicane1 ramp1 wind1 puddle1 oil1 drone1 meteor1 wall1 convoy1'), must: [], endless: true, nitro: 1, fill: 1.15, dense: 1, rain: 0, slip: 1 };
  const [region, len, v, curve, zones, g, p, m, o] = D[n - 1];
  return { n, region, len, v, curve, zones, goal: { k: g[0], n: +g.slice(1) || 0 }, pool: pool(p), must: m.split(' ').filter(Boolean), easy: 0, nitro: 1, fill: 1, dense: 1, rain: 0, slip: 1, ...o };
}
export const COUNT = D.length;
/** Takım geliştirmeleri (store g/race/up/<id>) */
export const UPGRADES = [
  { id: 'motor', icon: 'car', title: 'Motor', text: ['Azami hız', x => `+%${x * 2}`], price: [120, 220, 360, 560, 850] },
  { id: 'bag', icon: 'link', title: 'Neon Bağ', text: ['Bağın menzili', x => `+%${x * 7}`], price: [100, 190, 320, 500, 780] },
  { id: 'nitro', icon: 'flame', title: 'Ortak Nitro', text: ['Süre ve dolum', x => `+%${x * 8}`], price: [110, 200, 340, 530, 800] },
];
export const GOALS = {
  t: () => ['Süre dolmadan bitişe ulaşın', 'timer'], b: n => [`Bitişte ortalama bağ en az %${n} olsun`, 'link'], h: n => [`Birlikte ${n} kalp toplayın`, 'heart'], n: n => [`Birlikte ${n} kıl payı geçiş yapın`, 'zap'], g: n => [`${n} ikiz kapıdan birlikte geçin`, 'heart-handshake'], e: () => ['Süre kapılarına yetişin, en uzağa gidin', 'timer'],
};
