// Bot düşünürken oyun takılmasın: arama ayrı iş parçacığında. {id, b, o:{guclu, zor}} → {id, m}
import { sec } from './zeka.js';
onmessage = e => { const { id, b, o } = e.data; let r; try { r = sec(Int8Array.from(b), o); } catch (x) { r = { hata: String(x) }; } postMessage({ id, m: r.m || null, der: r.der, d: r.d, hata: r.hata }); };
