// Planlayıcı işçisi: ortak yol araması ana iş parçacığını (60 fps) bekletmesin.
import { Model } from './model.js';
let M; onmessage = e => { const { L, id, S, o } = e.data; if (L) { M = new Model(L); return; } let p = null; try { p = M.plan(S, o); } catch {} postMessage({ id, p }); };
