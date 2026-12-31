// Keşif ve birliktelik modülü: parçaları kurar, ortak iletiyi ('ks') dağıtır. Belgesi: docs/oyunlar/ada.md → "Keşif".
import { paketYukle } from '../paket.js';
import { araclar } from './araclar.js';
import { balikci } from './balik.js';
import { tekneci } from './tekne.js';
import { manzaraci } from './manzara.js';
import { sirci } from './sir.js';
import { masaci } from './masa.js';
import { keyifci } from './keyif.js';
import { fotocu } from './foto.js';
import { defterci } from './defter.js';
const Y = 'assets/games/ada/'; let P = null, atlas = null;
/** Yerleşimin tek çizim çağrısına giren türler; ötekiler ayrı ağ olarak kullanılır */
const TOPLU = /^(d_|o_|mantar|kristal|tumsek|zarf|tomar|buket|hediye|ortu|gramofon|fisek|dilek|masa)/;
export default {
  id: 'kesif',
  async yukle(ada) { const [p, a] = await Promise.all([paketYukle(Y + 'kesif.bin'), fetch(Y + 'kesif.json').then(r => r.json()), document.fonts?.load?.('800 16px sans-serif')]); P = p; atlas = a; await ada.yerlesim.topla(P, ad => TOPLU.test(ad)); await ada.yerlesim.katalog(Y + 'iskele.bin'); },
  kur(ada) {
    const X = araclar(ada, P, atlas), { ctx } = ada; X.al = {}; { /* iskele kumdan 0,8 m yüksek: kum tarafında tahta basamak */ const a = 53 * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), x = 15.4, z = 24.4; ada.yerlesim.ekle({ id: 'ks-basamak', tur: 'iskelebasamak', x, z, y: .15, r: a, engel: false }); ada.arazi.zemin({ x: x - s * .8, z: z - c * .8, w: 1.9, d: 1.4, aci: a, y: .28, y2: 1.02, gecit: true }); for (const u of [-1.02, 1.02]) ada.arazi.engel({ x: x - s * .42 + c * u, z: z - c * .42 - s * u, w: .1, d: .75, aci: a }); }
    X.balikVar = () => ada.kayit.say('kesif/oltasayi') > 0;
    ctx.on('ks', m => { try { X.al[m?.t]?.(m); } catch (e) { console.error('keşif', e); } });
    X.tekne = tekneci(X); X.balik = balikci(X, X); X.manzara = manzaraci(X); X.sir = sirci(X); X.masa = masaci(X); X.keyif = keyifci(X); X.foto = fotocu(X); X.defter = defterci(X);
    const L = [X.tekne, X.balik, X.manzara, X.sir, X.masa, X.keyif, X.foto, X.defter];
    // fotoğraf ve not, "Birlikte" menüsünde
    const menu = ada.hud.kok.querySelector('.ada-jest'); if (menu) for (const [ik, yz, fn] of [['kamera', 'Fotoğraf', X.foto.ac], ['kalem', 'Not', () => X.foto.yazPanel()]]) { const b = X.h('button', { html: X.simge(ik, 24) }); b.append(yz); ada.hud.bas(b, () => { menu.classList.remove('on'); ada.hud.kok.querySelector('[data-id=jest]')?.classList.remove('on'); fn(); }); menu.append(b); }
    ada.olay.on('birak', () => X.kipKapat());
    return {
      X, defter: X.defter.ac, balikSay: id => ada.kayit.say('kesif/balik/' + id), balikBasla: X.balik.basla,
      kare(dt, t) { for (let i = 0; i < L.length; i++) L[i].kare?.(dt, t); ada.kamera.poz.acik = ada.kamera.ozelde && (ada.ben.durum === 'otur' || !!X.kipte); }, yavas() { ada.yerlesim.buda?.(ada.stage.camera.position); for (let i = 0; i < L.length; i++) L[i].yavas?.(); },
      /** Bir uğraş açıkken yere dokunmak yürütmez */ dokun: () => X.kipte || !!X.keyif._.dans || X.manzara.fenerde,
      partner(v) { for (const o of L) o.partner?.(v); }, kapat() { X.olu = true; for (const o of L) o.kapat?.(); },
    };
  },
};
