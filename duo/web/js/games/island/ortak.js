// Yaşam eklentilerinin ortak takımı: model paketleri, küçük ağ kurucular, etkinlik sayaçları, tarih yardımcıları, dokunma sahnesi.
import { THREE } from '../../shared/gfx3d.js';
import { h, rng, dayKey } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { store as S } from '../../core/store.js';
import { coupleSeed } from '../../core/session.js';
import { readPack, mergeGeo } from './pack.js';
import { hayvanPaketi } from './varlik.js';
import { ESYA } from './data.js';
import './yasamveri.js';

const V = THREE.Vector3; export const SN = 1e3, DAK = 6e4, SAAT = 36e5, GUN = 864e5; export const mob = {}, yas = {}, hay = {}; let hazir;
/** Üç paket bir kez okunur */
export const paketler = () => hazir ||= Promise.all([readPack('mobilya.bin'), readPack('yasam.bin'), hayvanPaketi()]).then(([a, b, c]) => { Object.assign(mob, a); Object.assign(yas, b); Object.assign(hay, c); }).catch(e => { hazir = null; throw e; });
const I4 = new THREE.Matrix4();
/** Tek modelden ağ grubu. {M, golge} */
export function model(p, M, { golge = true, part, tint, kes } = {}) { const g = new THREE.Group(); if (p.s) { const m = new THREE.Mesh(mergeGeo([{ g: p.s, m: I4, part, tint }]), kes ? M.kesik : M.solid); m.castShadow = golge; m.receiveShadow = true; g.add(m); } if (p.l) { const m = new THREE.Mesh(mergeGeo([{ g: p.l, m: I4 }]), M.leaf); m.castShadow = golge; m.customDepthMaterial = M.leafDepth; g.add(m); } g.at = () => { g.parent?.remove(g); g.traverse(o => o.geometry?.dispose()); }; return g; }
export const tohumla = (...a) => rng(a.join('/') + coupleSeed()); export const gun = (d = new Date()) => dayKey(d); export const hafta = (d = new Date()) => { const t = new Date(d); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - (t.getDay() + 6) % 7); return dayKey(t); };
export const nf = n => Math.round(n).toLocaleString('tr-TR'), pr = (f, s = 'tap') => e => { audio.sfx(s); haptic.tap(); f?.(e); }; export const kucuk = s => s.toLocaleLowerCase('tr-TR');
export const kacSure = t => { const m = Math.round((Date.now() - t) / DAK); return m < 5 ? 'yeni geldi' : m < 60 ? `${m} dakikadır sizinle` : m < 1440 ? `${Math.floor(m / 60)} saattir sizinle` : `${Math.floor(m / 1440)} gündür sizinle`; };
export const once = ms => { const m = Math.round(ms / DAK); return m < 1 ? 'şimdi' : m < 60 ? m + ' dk önce' : m < 1440 ? Math.floor(m / 60) + ' saat önce' : Math.floor(m / 1440) + ' gün önce'; };

/** Etkinlik sayaçları. Toplam: isl/tp/<rol>/<tür>; hafta: isl/hf/<hafta>/<rol>/<tür>; gün: isl/gn/<gün>/<rol>/<tür> */
export const ETK = { hasat: 'ürün hasat etti', ekim: 'tohum ekti', topla: 'kaynak topladı', balik: 'balık tuttu', bocek: 'böcek yakaladı', cicek: 'kır çiçeği buldu', yemek: 'yemek pişirdi', hayvan: 'hayvan besledi', dost: 'kez dostunuzu sevdi', siparis: 'sipariş teslim etti', konus: 'adalıyla sohbet etti', suladi: 'kare suladı' };
export const say = (rol, tur, n = 1) => { S.inc(`isl/tp/${rol}/${tur}`, n); S.inc(`isl/hf/${hafta()}/${rol}/${tur}`, n); S.inc(`isl/gn/${gun()}/${rol}/${tur}`, n); };
export const toplam = (rol, tur) => S.count(`isl/tp/${rol}/${tur}`), haftalik = (rol, tur, w = hafta()) => S.count(`isl/hf/${w}/${rol}/${tur}`), gunluk = (rol, tur, d = gun()) => S.count(`isl/gn/${d}/${rol}/${tur}`);
export const ikisi = tur => toplam('A', tur) + toplam('B', tur);
/** Bir günde en çok `en` puan kazandıran sevgi */
export function sevgi(anahtar, n, en) { const k = `isl/sv/${gun()}/${anahtar}`, kal = Math.max(0, en - S.count(k)), v = Math.min(kal, Math.round(n)); if (v > 0) { S.inc(k, v); S.earn(v); } return v; }

/** Ekranı saran saydam dokunma katmanı + alt panel. Mini oyunların kabı. */
export function katman(ctx, cls = '') { const el = h('div.ykat', { class: cls }); ctx.root.append(el); return Object.assign(el, { kapat() { el.classList.add('bye'); setTimeout(() => el.remove(), 220); } }); }
/** El yazısı kalp, not, köpük parçacıkları DOM'da */
export function ucus(kok, x, y, txt, cls = '') { const e = h('span.yu', { class: cls, style: { left: x + 'px', top: y + 'px', '--dx': (Math.random() * 60 - 30).toFixed(0) + 'px' } }, txt); kok.append(e); setTimeout(() => e.remove(), 1400); }
/** Kapalı sahne: listedekiler dışında dünyayı gizler. ac(tut) her karede çağrılır, kapat() geri getirir */
export function perde(scene) { const giz = new Set(); return { ac(tut) { for (const o of scene.children) if (o.visible && !o.isLight && !tut.has(o)) { o.visible = false; giz.add(o); } }, kapat() { for (const o of giz) o.visible = true; giz.clear(); } }; }
/** Yakın çekim kamerası için önü açık yön: a'nın çevresinde yaw'a en yakın, d metre boyunca yapıya ve ağaca girmeyen, onde'nin de önünü kapatmadığı açı. Hiçbiri açık değilse en açığı, sığacak kadar yakın ve tepeden */
export function acikYon(api, a, yaw, d, onde) { let iyi = null; const oy = onde && Math.atan2(onde.x - a.x, onde.z - a.z); for (const k of [0, -1.5, .75, -.75, 1.5, 2.25, -2.25, 3.1]) { const w = yaw + k, s = Math.sin(w), c = Math.cos(w); if (onde && Math.cos(w - oy) > .72) continue; let u = .9; while (u < d + .3 && (api.carp.bos(a.x + s * u, a.z + c * u, null, .3) || api.carp.zemin(a.x + s * u, a.z + c * u) == null)) u += .3; if (u >= d + .3) return { yaw: w, d, p: 0 }; if (!iyi || u > iyi.u) iyi = { u, yaw: w }; } return { yaw: iyi.yaw, d: Math.max(d * .6, Math.min(d, iyi.u - .5)), p: .55 }; }
export const bekle = ms => new Promise(r => setTimeout(r, ms)); export const V3 = V; export const ad = id => ESYA[id]?.ad || id;
/** Kilerdeki herhangi bir balık (en ucuzundan) */
export const biriktir = (E, on) => Object.keys(ESYA).filter(k => k.startsWith(on) && E.kac(k) > 0 && k !== 'b.cizme' && k !== 'b.sise').sort((a, b) => ESYA[a].sat - ESYA[b].sat);
