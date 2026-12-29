// Kaleci defteri: çiftin son şutları ve uçuşları maçtan maça saklanır. Kaleci şutörün, şutör kalecinin huyunu görür; ezber bozmak oyunun parçası.
import { h } from '../../core/util.js';
const SON = 20, GOR = 8, ORTA = .72, yuv = v => Math.round(v * 20) / 20;
const bos = () => ({ s: [], d: [], seri: 0, en: 0 }), dizi = a => Array.isArray(a) ? a.filter(q => Array.isArray(q) && q.every(Number.isFinite)) : [];
/** Bir maçın kayıtlarını eskilerin üstüne ekler */
export function ekle(eski, L) {
  const o = {}; for (const r of 'AB') { const e = eski?.[r] || {}; o[r] = { ...bos(), s: dizi(e.s), d: dizi(e.d), seri: e.seri | 0, en: e.en | 0 }; }
  for (const { A, s, k, r } of L) { const a = o[A.sut], b = o[A.kale]; a.s.push([yuv(s.x), yuv(Math.min(2.6, s.y)), r.r === 'gol' ? 1 : 0]); b.d.push(k.t == null ? [yuv(k.x0), .9] : [yuv(k.x), yuv(k.y)]); if (r.r === 'gol') a.en = Math.max(a.en, ++a.seri); else a.seri = 0; }
  for (const r of 'AB') { o[r].s = o[r].s.slice(-SON); o[r].d = o[r].d.slice(-SON); } return o;
}
/** En sık yön: {yer:-1|0|1 (dünya x'i), kac, tum} ya da null */
export function huy(L) { const l = L.slice(-GOR), n = [0, 0, 0]; if (l.length < 3) return null; for (const [x] of l) n[x < -ORTA ? 0 : x > ORTA ? 2 : 1]++; const i = n.indexOf(Math.max(...n)); return { yer: i - 1, kac: n[i], tum: l.length, belli: n[i] / l.length >= .5 }; }
const X = x => 60 + Math.max(-2.75, Math.min(2.75, x)) * 20, Y = y => 53 - Math.min(2.4, y) * 20;
export function kurDefter(ctx) {
  const el = h('div.pk-df', h('b'), h('i'), h('span')), al = () => ctx.solo ? null : ctx.progress.get('df', null); let ilk = al(), n = -1;
  return { el, 
    /** Bakan kaleciyse karşının şutları (kale arkasından görüldüğü yönle), şutörse kalecinin uçuşları */
    goster(E, L, bakan) {
      if (n === E.n) return; n = E.n; const o = ekle(ilk, L), kim = E.A[bakan === E.A.sut ? 'kale' : 'sut'], sut = kim === E.A.sut, l = (sut ? o[kim].s : o[kim].d).slice(-GOR), v = huy(l); el.classList.toggle('var', !!v); if (!v) return; const yon = sut ? -1 : 1, y = v.yer * yon;
      el.className = 'pk-df var ' + kim; el.children[0].textContent = `${ctx.ek && kim !== ctx.role ? ctx.ek('in') : ''} ${sut ? 'şutları' : 'uçuşları'}`.trim();
      el.children[1].innerHTML = `<svg viewBox="0 0 120 56"><path d="M12 53V11H108V53" class="d"/><path d="M12 25H108M12 39H108M36 11V53M60 11V53M84 11V53" class="g"/>${l.map((q, i) => { const g = i === l.length - 1, op = (.3 + .7 * (i + 1) / l.length).toFixed(2); return `<circle cx="${X(q[0] * yon).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="${g ? 6 : 4.6}" class="${sut ? (q[2] ? 'gol' : 'yok') : 'uc'}" opacity="${op}"/>`; }).join('')}</svg>`;
      el.children[2].textContent = v.belli ? `${y < 0 ? 'Sola' : y > 0 ? 'Sağa' : 'Ortaya'} düşkün: ${v.kac}/${v.tum}` : 'Belli etmiyor';
    },
    ac(v) { el.classList.toggle('on', !!v); },
    /** Maç bitti: kurucu yazar. Yeni seri rekoru kırıldıysa kim ve kaç */
    kaydet(S) { if (ctx.solo || ilk?.m === ctx.seed) return null; const o = ekle(ilk, S.L); let rek = null; const es = Math.max(ilk?.A?.en | 0, ilk?.B?.en | 0); for (const r of 'AB') if (o[r].en > es && o[r].en >= 4 && o[r].en > (rek?.kac || 0)) rek = { kim: r, kac: o[r].en }; if (ctx.isHost) ctx.progress.set('df', { ...o, m: ctx.seed }); return rek; } };
}
