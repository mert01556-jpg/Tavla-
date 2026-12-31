// Ada modülleri: ev, çiftlik, keşif… Her biri kendi klasöründe durur ve buraya bir satırla takılır. Sözleşme: docs/oyunlar/ada.md → “Modül”.
// Modül: export default { id, async yukle(ada) {}, kur(ada) { return { kare(dt, t) {}, yavas() {}, partner(var) {}, kapat() {} } } }
export const MODULLER = [
  () => import('./birlikte/index.js'),
  () => import('./ev/index.js'),
  () => import('./ciftlik/index.js'),
  () => import('./kesif/index.js'),
];
