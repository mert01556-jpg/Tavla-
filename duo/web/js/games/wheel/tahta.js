// Harf panosu: gizli kareler mor cam, açılan kare önce ışıldar sonra döner. Yazarken imleç ve oyuncunun renginde harfler.
import { h, clamp } from '../../core/util.js';
import { harfMi } from './motor.js';

export function createTahta(root) {
  const satirlar = h('div.ck-st'), katA = h('span'), katO = h('em'), kat = h('div.ck-kt', katA, katO), deger = h('div.ck-dg'), el = h('div.ck-tahta', { role: 'img' }, h('i.ck-tc'), satirlar, kat, deger); root.append(el);
  let K = [], T = '', dl = [], G = 0, Y = 0, acik = new Set(), yil = -1;
  /** En büyük kareyi veren satır düzeni */
  function dizi(t, w, hh) { const s = t.split(' '), en = Math.max(...s.map(x => x.length)); let iyi = null; for (let c = en; c <= 16; c++) { const L = []; for (const k of s) { const l = L[L.length - 1]; if (l && l.reduce((a, x) => a + x.length, 0) + l.length * .6 + k.length <= c) l.push(k); else L.push([k]); } const u = Math.max(...L.map(l => l.reduce((a, x) => a + x.length, 0) + (l.length - 1) * .55)), g = Math.min(46, (w + 3) / u - 3, (hh + 4) / L.length / 1.2 - 4); if (!iyi || g > iyi.g + .4) iyi = { L, g }; } return iyi; }
  const api = {
    el, get kareler() { return K; },
    kur(t, k, ac, { anim } = {}) {
      T = t; acik = new Set(ac); katA.textContent = k; K = []; satirlar.replaceChildren(); dl.forEach(clearTimeout); dl = []; el.setAttribute('aria-label', k + ' sözü'); const d = dizi(t, G, Y); let i = 0; el.style.setProperty('--k', d.g.toFixed(1) + 'px');
      d.L.forEach((l) => { const s = h('div.ck-sr'); l.forEach((kel, m) => { if (m) i++; const g = h('span.ck-kl'); for (const c of kel) { const e = h('span.ck-h', { class: !harfMi(c) ? 'n' : acik.has(i) ? 'a' : 'g', style: { '--i': i } }, h('i'), h('b', !harfMi(c) || acik.has(i) ? c : '')); if (anim) e.classList.add('gir'); g.append(e); K[i++] = e; } s.append(g); }); i++; satirlar.append(s); });
      el.classList.remove('coz'); if (anim) dl.push(setTimeout(() => K.forEach(e => e?.classList.remove('gir')), 1300 + t.length * 24));
    },
    /** l: kare sıraları; her biri .32 sn arayla. olay(i, sıra) kare dönerken çağrılır */
    ac(l, { gec = 0, ara = .32, olay, hemen } = {}) { l.forEach((i, j) => { if (acik.has(i)) return; acik.add(i); const e = K[i]; if (!e) return; if (hemen) { e.className = 'ck-h a'; e.querySelector('b').textContent = T[i]; return; } dl.push(setTimeout(() => { e.classList.add('yan'); dl.push(setTimeout(() => { e.querySelector('b').textContent = T[i]; e.classList.remove('g', 'yaz', 'A', 'B', 'im'); e.classList.add('a', 'don'); olay?.(i, j); dl.push(setTimeout(() => e.classList.remove('yan', 'don'), 620)); }, 260)); }, (gec + j * ara) * 1000)); }); },
    /** Fazla açılmış kareleri geri kapat (zil, son harften önce basıldıysa) */
    kapat(l) { for (const i of l) { if (!acik.delete(i) || !K[i]) continue; K[i].className = 'ck-h g'; K[i].querySelector('b').textContent = ''; } },
    /** Yazılan harfleri göster. l: gizli kareler, m: yazılan metin */
    yaz(l, m, rol) { l.forEach((i, j) => { const e = K[i]; if (!e || acik.has(i)) return; const c = m[j]; e.querySelector('b').textContent = c || ''; const v = `ck-h ${c ? 'yaz ' + rol : 'g'}${j === m.length ? ' im ' + rol : ''}`; if (e.className !== v) e.className = v; }); },
    yazBitti(l, yanlis) { l.forEach(i => { const e = K[i]; if (!e || acik.has(i)) return; if (yanlis) { e.classList.add('yn'); dl.push(setTimeout(() => { if (acik.has(i)) return; e.className = 'ck-h g'; e.querySelector('b').textContent = ''; }, 1100)); } else { e.className = 'ck-h g'; e.querySelector('b').textContent = ''; } }); },
    parla() { el.classList.add('coz'); }, /** Turun sürprizi, kategorinin yanında */
    surpriz(x) { katO.textContent = x || ''; },
    /** Altın harf: yıldızlı kare (-1: kaldır) */
    yildizla(i) { yil = i; K.forEach((e, j) => e?.toggleAttribute('data-yil', j === i && !acik.has(j))); }, deger(x) { deger.textContent = x || ''; deger.classList.toggle('on', !!x); },
    orta(i) { const r = K[i]?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : [0, 0]; },
    boyut(x, y, w, hh) { G = w - 20; Y = hh - 26; Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' }); if (T) { const m = K.map(e => e && [e.className, e.querySelector('b').textContent]); api.kur(T, katA.textContent, acik); m.forEach((v, i) => { if (v && K[i]) { K[i].className = v[0]; K[i].querySelector('b').textContent = v[1]; } }); api.yildizla(yil); } },
    destroy() { dl.forEach(clearTimeout); },
  };
  return api;
}
