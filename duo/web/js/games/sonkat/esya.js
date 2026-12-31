// Ortak eşya: porselen sigorta, ampul, palet UV'si. Geometriler bir kez kurulur (userData.ortak: kat bitince silinmez).
import { THREE } from '../../shared/gfx3d.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
/** palet.webp'deki renkler (4×4) */
export const PALET = ['pirinc', 'fildisi', 'petrol', 'kara', 'nar', 'beyaz', 'ceviz', 'celik', 'eskipirinc', 'krem', 'koyupetrol', 'kursun', 'altin', 'lacivert', 'bakir', 'gece'];
/** Geometrinin bütün UV'sini tek renge götür: farklı renkte parçalar tek ağda, tek çizimde birleşir */
export function boya(g, renk) { const i = PALET.indexOf(renk), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, (i % 4 + .5) / 4, (Math.floor(i / 4) + .5) / 4); return g; }
export const birles = (l) => { const g = mergeGeometries(l.map(x => x.index ? x.toNonIndexed() : x)); l.forEach(x => x.dispose()); return g; };
export const torna = (p, n = 24) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);
let sig, sigC, amp, duy; const ortak = g => { g.userData.ortak = true; g.computeBoundingSphere(); return g; };
/** Porselen sigorta: taban y=0, boy .165, yarıçap .055. cift: kırmızı kuşaklı */
export function sigortaAg(otel, cift = false) { void otel; if (cift ? sigC : sig) return cift ? sigC : sig; const l = [boya(torna([[0, 0], [.040, 0], [.046, .004], [.046, .024], [.040, .028]], 20), 'pirinc'), boya(torna([[.040, .026], [.052, .030], [.055, .038], [.055, .058], [.050, .062], [.050, .102], [.055, .106], [.055, .126], [.052, .134], [.040, .138]], 26), 'beyaz'), boya(torna([[.040, .136], [.046, .140], [.046, .160], [.040, .165], [.012, .165], [.010, .171], [0, .171]], 20), 'pirinc')]; for (let i = 0; i < 6; i++) { const b = new THREE.BoxGeometry(.004, .036, .006); b.translate(0, .082, .0515); b.rotateY(i * Math.PI / 3 + .52); l.push(boya(b, cift ? 'nar' : 'eskipirinc')); } if (cift) for (const y of [.048, .116]) { const t = new THREE.CylinderGeometry(.0565, .0565, .008, 26, 1, true); t.translate(0, y, 0); l.push(boya(t, 'nar')); } const g = ortak(birles(l)); if (cift) sigC = g; else sig = g; return g; }
/** Cam ampul (taban y=0) ve pirinç duyu */
export const ampulAg = () => amp ||= ortak(torna([[.016, .012], [.018, .028], [.026, .046], [.040, .066], [.046, .088], [.042, .112], [.028, .130], [.010, .138], [0, .139]], 20)), duyAg = () => duy ||= ortak(boya(torna([[0, -.012], [.024, -.012], [.026, .004], [.022, .012], [.024, .018], [.018, .026]], 18), 'pirinc'));
