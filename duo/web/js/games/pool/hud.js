// Arayüz: oyuncu plakaları (süre halkası, kalan toplar), durum satırı, güç kolu, falso topu, ince ayar tekeri, muziplikler, yakın çekim merceği.
import { h, clamp, ek, sigdir } from '../../core/util.js';
import { adOturt } from '../../shared/ad.js';
import { avatar, icon } from '../../core/ui.js';
import { topRenk } from './sahne.js';
import { R } from './masa.js';

const onbellek = new Map();
/** Küçük top resmi (canvas → dataURL) */
export function topResim(n, px = 64) {
  const k = n + ':' + px; if (onbellek.has(k)) return onbellek.get(k); const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), m = px / 2, r = m * .94;
  g.save(); g.beginPath(); g.arc(m, m, r, 0, 7); g.clip(); g.fillStyle = n > 8 || !n ? '#f7f1e2' : topRenk(n); g.fillRect(0, 0, px, px); if (n > 8) { g.fillStyle = topRenk(n); g.fillRect(0, m - r * .56, px, r * 1.12); }
  if (n) { g.fillStyle = '#fbf6e8'; g.beginPath(); g.arc(m, m, r * .5, 0, 7); g.fill(); g.fillStyle = '#17131f'; g.font = `800 ${r * (n > 9 ? .68 : .82)}px "Baloo 2",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const q = g.measureText(n); g.fillText(n, m, m + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); }
  let s = g.createRadialGradient(m * .8, m * .6, r * .1, m, m, r); s.addColorStop(0, 'rgba(255,255,255,.42)'); s.addColorStop(.38, 'rgba(255,255,255,0)'); s.addColorStop(.72, 'rgba(0,0,20,.10)'); s.addColorStop(1, 'rgba(0,0,20,.62)'); g.fillStyle = s; g.fillRect(0, 0, px, px); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(m * .72, m * .46, r * .17, r * .10, -.5, 0, 7); g.fill(); g.restore();
  const u = c.toDataURL(); onbellek.set(k, u); return u;
}
const topEl = (n, cls = '') => h('i.pl-t', { class: cls, dataset: { n }, style: { backgroundImage: `url(${topResim(n)})` } });
const KEDI = `<svg viewBox="0 0 260 120"><defs><linearGradient id="kd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffb765"/><stop offset=".5" stop-color="#f2923c"/><stop offset="1" stop-color="#c96a22"/></linearGradient></defs>
<path class="ky" d="M52 60C20 58 10 38 22 22" fill="none" stroke="#e58533" stroke-width="13" stroke-linecap="round"/><path class="ky" d="M27 30L22 22" stroke="#fff1dc" stroke-width="12" stroke-linecap="round" fill="none"/>
<g fill="#e8892f"><ellipse class="kp a" cx="84" cy="26" rx="15" ry="9"/><ellipse class="kp b" cx="84" cy="94" rx="15" ry="9"/><ellipse class="kp b" cx="158" cy="28" rx="16" ry="9"/><ellipse class="kp a" cx="158" cy="92" rx="16" ry="9"/></g><g fill="#fff1dc"><ellipse class="kp a" cx="95" cy="26" rx="6" ry="8"/><ellipse class="kp b" cx="95" cy="94" rx="6" ry="8"/><ellipse class="kp b" cx="171" cy="28" rx="6" ry="8"/><ellipse class="kp a" cx="171" cy="92" rx="6" ry="8"/></g>
<path d="M44 60C44 30 74 26 112 30C150 26 184 34 184 60C184 86 150 94 112 90C74 94 44 90 44 60Z" fill="url(#kd)"/><g stroke="#b85a18" stroke-width="7" stroke-linecap="round" opacity=".75" fill="none"><path d="M76 38Q82 60 76 82M100 35Q107 60 100 85M126 35Q133 60 126 85M150 38Q156 60 150 82"/></g>
<g class="kk"><path d="M196 34L204 12L222 30ZM196 86L204 108L222 90Z" fill="#e8892f"/><path d="M203 32L207 20L217 31ZM203 88L207 100L217 89Z" fill="#ffb9c8"/><ellipse cx="212" cy="60" rx="32" ry="33" fill="url(#kd)"/><path d="M190 48q9 12 0 24M200 44q8 16 0 32" stroke="#b85a18" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/><ellipse cx="230" cy="60" rx="14" ry="15" fill="#fff1dc"/><path d="M243 56l5 4-5 4z" fill="#ff7f9b"/><circle cx="228" cy="45" r="5" fill="#26351a"/><circle cx="228" cy="75" r="5" fill="#26351a"/><circle cx="230" cy="44" r="1.7" fill="#fff"/><circle cx="230" cy="74" r="1.7" fill="#fff"/><path d="M236 50l16-9M237 53l18-4M236 70l16 9M237 67l18 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g></svg>`;
const DUDAK = '<svg viewBox="0 0 120 90"><g fill="#e0245e"><path d="M6 44C20 26 36 8 48 12c6 2 9 6 12 6s6-4 12-6c12-4 28 14 42 32-20-6-34-3-54-3S26 38 6 44Z"/><path d="M10 48c18 2 32 1 50 1s32 1 50-1C98 70 80 82 60 82S22 70 10 48Z"/></g><g stroke="#fff" stroke-opacity=".34" stroke-width="1.6" fill="none"><path d="M30 26l4 12M42 16l2 22M54 18v20M66 18v20M78 16l-2 22M90 26l-4 12M34 52l4 18M48 51l2 28M60 51v29M72 51l-2 28M86 52l-4 18"/></g></svg>';
export const MUZIP = [{ k: 'opucuk', ad: 'Öpücük', ic: 'heart' }, { k: 'lamba', ad: 'Işığı kıs', kis: 'Işık', ic: 'lamp' }, { k: 'kedi', ad: 'Kediyi sal', kis: 'Kedi', ic: 'smile' }];

export function kurHud(ctx, cb) {
  if (!document.querySelector('link[data-pool]')) document.head.append(h('link', { rel: 'stylesheet', href: 'js/games/pool/style.css', dataset: { pool: 1 } }));
  const kok = ctx.root, plaka = {}, C = 2 * Math.PI * 25;
  for (const r of ['A', 'B']) { const p = ctx.players[r], hl = h('span.pl-h', { html: `<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="25"/><circle class="s" cx="28" cy="28" r="25" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg>` }), av = h('div.pl-av', avatar(p, 40), hl), ad = h('b.pl-ad', p.name), sk = h('span.pl-sk'), tp = h('div.pl-tp'); plaka[r] = { el: h('div.pl-p', { class: r }, av, h('div.pl-bi', h('div.pl-us', ad, sk), tp)), halka: hl.querySelector('.s'), sk, tp, av, ad, son: '' }; }
  const ust = h('div.pl-ust', plaka.A.el, plaka.B.el);
  // durum satırı
  const durT = h('span'), dur = h('div.pl-dur', durT);
  // güç kolu
  const gd = h('i.gd'), kol = h('div.kol', h('i.uc'), h('i.sp')), yuz = h('b.yz'), guc = h('div.pl-guc', { role: 'slider', 'aria-label': 'Güç', dataset: { atismaKacin: 1 } }, h('i.iz'), gd, h('div.cz', Array.from({ length: 9 }, () => h('i'))), kol, yuz, h('small', 'ÇEK'));
  // falso
  const nk = h('i.nk'), nkB = h('i.nk'), fal = h('button.pl-fal', { 'aria-label': 'Falso' }, h('i.fb', nk)), falB = h('div.pl-fpk', h('div.fk', h('div.fbb', h('i.ar'), nkB), h('p', 'Beyaza nereden vuracaksın?'), h('div.fl', h('span', 'Üst: ilerler'), h('span', 'Alt: geri gelir'), h('span', 'Yan: bantta kıvrılır'))));
  // teker
  const tk = h('div.pl-tk', { 'aria-label': 'İnce ayar' }, h('i.ds'), h('i.or'), icon('chevron-left', 18), icon('chevron-right', 18));
  // muziplik
  const idB = [['e', 'check'], ['h', 'x']].map(([v, ic]) => h('button.id', { class: v, dataset: { v }, onclick: () => cb.iddia?.(v === 'e') }, icon(ic, 20), h('b'))), idN = h('span.pl-fn', h('i'), h('i'), h('i')), rozet = {};
  const mz = h('div.pl-mz', { class: ctx.params.muz === 'kapali' ? 'yok' : '' }, h('div.pl-id', idB, idN), MUZIP.map(m => h('button', { 'aria-label': m.ad, dataset: { k: m.k }, onclick: () => cb.muzip?.(m.k) }, icon(m.ic, 21), h('small', m.kis || m.ad))));
  for (const r of ['A', 'B']) plaka[r].el.append(rozet[r] = h('span.pl-rz'));
  const alt = h('div.pl-alt', fal, tk, mz), mer = h('canvas.pl-mer'), ip = h('div.pl-ip'), et = h('div.pl-et'), kart = h('div.pl-kart'), num = h('div.pl-num'); mer.width = mer.height = 220;
  kok.append(ust, num, guc, dur, alt, mer, falB, et, ip, kart); adOturt(ctx, ['A', 'B'].map(r => ({ el: plaka[r].ad, ad: ctx.players[r].name })), 15);
  const H = {
    ust, alt, dur, guc, plaka, et, falB, kart, elAlt: 0,
    /** Ekranı böl; masaya kalan dikdörtgeni döndür */
    yerles() {
      const w = kok.clientWidth, y = kok.clientHeight, kisa = y < 720; kok.classList.toggle('pl-kisa', kisa); const cs = getComputedStyle(alt), sb = parseFloat(cs.paddingBottom) || 0, st = parseFloat(getComputedStyle(ust).top) - 8 || 0, uh = kisa ? 60 : 78, ah = kisa ? 62 : 74, dh = kisa ? 28 : 36, sag = 60;
      const ty = st + 8 + uh + 4, tb = y - sb - ah - dh - 2, r = { x: 5, y: ty, w: w - sag - 6, h: tb - ty }, s = Math.min(r.w / 1.238, r.h / 2.228), mh = s * 2.228, my = r.y + (r.h - mh) / 2; r.alt = my + mh; r.ust = my; r.sol = r.x + (r.w - s * 1.238) / 2;
      const gy = Math.max(st + 180, my + 4), gb = r.alt - 2; Object.assign(guc.style, { top: gy + 'px', height: Math.max(150, gb - gy) + 'px' }); H.kolBoy = Math.max(150, gb - gy) - (kisa ? 84 : 96); dur.style.top = r.alt + (tb + dh - r.alt - (kisa ? 26 : 32)) / 2 + 'px'; H.elAlt = ah; num.style.top = my + 10 + 'px'; return r;
    },
    skor(D) { for (const [i, r] of ['A', 'B'].entries()) { const n = D.tip === 'h' ? 0 : D.tur >= 5 ? 3 : D.tur >= 3 ? 2 : 1, a = n ? 'x' + D.puan[i] + '/' + n : 'p' + D.puan[i]; if (plaka[r].sk.dataset.v === a) continue; plaka[r].sk.dataset.v = a; plaka[r].sk.replaceChildren(...(n > 1 ? Array.from({ length: n }, (_, k) => h('i', { class: k < D.puan[i] ? 'd' : '' })) : n ? [] : [h('b', String(D.puan[i])), h('small', 'puan')])); } },
    /** Plakadaki toplar */
    toplar(D, sekizde) {
      for (const [i, r] of ['A', 'B'].entries()) { const P = plaka[r]; let l = [], a = '';
        if (D.tip === '8') { const g = D.grup[i]; if (!g) a = 'acik'; else { const b = g === 'd' ? 1 : 9; l = Array.from({ length: 7 }, (_, k) => ({ n: b + k, y: !D.toplar[b + k] })); if (sekizde(D, i)) l = [{ n: 8, s: 1 }]; a = g; } }
        else if (D.tip === '9') { for (let n = 1; n < 10; n++) if (D.toplar[n]) l.push({ n }); if (D.sira !== i || D.evre !== 'oyun') l = []; a = l.length ? '9' : 'bos'; } else { a = 'h'; }
        const key = a + JSON.stringify(l) + (D.tip === 'h' ? JSON.stringify([D.eller, D.sonuc]) : ''); if (P.son === key) continue; P.son = key; P.tp.classList.toggle('dokuz', a === '9');
        if (D.tip === 'h') { const e = D.eller.map(x => x[r]); P.tp.replaceChildren(...Array.from({ length: Math.max(D.eller.length + (D.evre === 'oyun' ? 1 : 0), D.tur >= 5 ? 12 : D.tur >= 3 ? 8 : 4) }, (_, k) => { const v = k < e.length ? e[k] : k === e.length && D.evre === 'oyun' && D.sonuc[i] != null ? +D.sonuc[i] : null; return h('i.pl-n', { class: v == null ? '' : v ? 'ok' : 'yok' }); })); }
        else P.tp.replaceChildren(...(l.length ? l.map((x, k) => { const t = topEl(x.n, (x.y ? 'y' : '') + (x.s ? ' s' : '') + (D.tip === '9' && !k ? ' ilk' : '')); return t; }) : [h('small', a === 'acik' ? 'Açık masa' : D.tip === '9' ? 'Bekliyor' : '')])); }
    },
    sira(i, oyun) { ['A', 'B'].forEach((r, k) => plaka[r].el.classList.toggle('on', oyun && k === i)); },
    sure(i, k, az) { ['A', 'B'].forEach((r, n) => { const v = n === i ? k : 0; plaka[r].halka.style.strokeDashoffset = C * (1 - v); plaka[r].el.classList.toggle('az', n === i && az); }); },
    durum(t, cls = '') { if (dur.dataset.t === t + cls) return; dur.dataset.t = t + cls; dur.className = 'pl-dur ' + cls; durT.textContent = t; dur.classList.remove('gir'); void dur.offsetWidth; sigdir(15, 12, .5, p => { durT.style.fontSize = p + 'px'; }, () => durT.scrollWidth <= durT.clientWidth); /* uzun adla da tek satır, kesilmeden */ dur.classList.add('gir'); },
    kontrol(ben, acik) { kok.classList.toggle('pl-ben', ben); kok.classList.toggle('pl-acik', acik); },
    gucYaz(g, tut) { guc.style.setProperty('--g', g); guc.classList.toggle('tut', !!tut); kol.style.transform = `translateY(${g * (H.kolBoy || 300)}px)`; yuz.textContent = g > .02 ? '%' + Math.round(g * 100) : ''; guc.setAttribute('aria-valuenow', Math.round(g * 100)); },
    falsoYaz(a, b) { for (const e of [nk, nkB]) { e.style.left = 50 + a * 84 + '%'; e.style.top = 50 - b * 84 + '%'; } fal.classList.toggle('var', Math.abs(a) + Math.abs(b) > .02); },
    falsoAc(v) { falB.classList.toggle('on', v); },
    tekerYaz(x) { tk.style.setProperty('--x', x + 'px'); },
    muzipYaz(l) { mz.querySelectorAll('button[data-k]').forEach(b => { b.disabled = !l.includes(b.dataset.k); }); if (!l.length) idB.forEach(b => { b.disabled = true; }); },
    /** Tahmin düğmeleri. t: seçilen 'e'|'h'|null, acik: seçilebilir mi, n: tazelemeye giden doğru sayısı (0-2) */
    iddiaYaz(t, acik, huner, n) { idB.forEach((b, i) => { b.disabled = !acik; b.classList.toggle('on', t === b.dataset.v); b.classList.toggle('sol', !!t && t !== b.dataset.v); const y = huner ? ['Olur', 'Olmaz'][i] : ['Girer', 'Kaçar'][i]; if (b.lastChild.textContent !== y) b.lastChild.textContent = y; }); [...idN.children].forEach((e, i) => e.classList.toggle('d', i < n)); },
    /** Plakanın altındaki küçük künye: tahmini ya da sonucu */
    rozet(r, t, iyi, sonuc) { for (const k of ['A', 'B']) if (k !== r && !sonuc && !rozet[k].classList.contains('son')) rozet[k].className = 'pl-rz'; const e = rozet[r]; clearTimeout(e._t); if (!t) { if (!e.classList.contains('son')) e.className = 'pl-rz'; return; } e.textContent = t; e.className = `pl-rz on ${iyi ? 'iyi' : 'kotu'}${sonuc ? ' son' : ''}`; if (sonuc) e._t = setTimeout(() => { e.className = 'pl-rz'; }, 2400); },
    ipucu(t, yer, hedef) { if (ip.dataset.t === (t || '') + yer) return; ip.dataset.t = (t || '') + yer; if (!t) return void ip.classList.remove('on'); ip.className = 'pl-ip on ' + (yer || ''); { ip.replaceChildren(h('i.el', icon('hand', 26)), h('span', t)); if (hedef) { ip.style.left = hedef.x + 'px'; ip.style.top = hedef.y + 'px'; } else ip.style.left = ip.style.top = ''; } },
    etiket(t, x, y, cls = '') { const e = h('div.pl-yz', { class: cls, style: { left: x + 'px', top: y + 'px' } }, t); et.append(e); setTimeout(() => e.remove(), 1500); },
    numara(m, no, say) { num.replaceChildren(...(m ? [h('small', `Numara ${no}/${say}`), h('b', m.ad), h('span', m.ip), h('i', Array.from({ length: 3 }, (_, i) => { const s = icon('star', 15); if (i < m.z) s.classList.add('on'); return s; }))] : [])); num.classList.toggle('on', !!m); clearTimeout(H.numT); if (m) H.numT = setTimeout(() => num.classList.remove('on'), 3200); },
    /** El sonu kartı */
    kartAc(baslik, satir, D, w) { const A = ctx.players.A, B = ctx.players.B; kart.replaceChildren(h('div.k', { class: w == null ? '' : 'AB'[w] }, h('h3', baslik), satir && h('p', satir), h('div.s', h('div', avatar(A, 52), h('b', A.name)), h('strong', h('span', { class: w === 0 ? 'y' : '' }, String(D.puan[0])), '–', h('span', { class: w === 1 ? 'y' : '' }, String(D.puan[1]))), h('div', avatar(B, 52), h('b', B.name))))); kart.classList.add('on'); }, kartKapat() { kart.classList.remove('on'); },
    /** Yakın çekim: çarpışma anı. o: {n, ox,oy (hedef top), gx,gy (hayalet), c,s, hx,hy, kotu} */
    mercek(o, yan) {
      mer.classList.toggle('on', !!o); if (!o) return; mer.classList.toggle('sag', yan === 'sag'); mer.classList.toggle('altta', o.gy > .1); const g = mer.getContext('2d'), S = 220, k = 760, mx = (o.ox + o.gx) / 2, my = (o.oy + o.gy) / 2, X = x => S / 2 + (x - mx) * k, Y = y => S / 2 - (y - my) * k, r = R * k; g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 3, 0, 7); g.clip(); g.fillStyle = o.cuha; g.fillRect(0, 0, S, S); const l = g.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S / 2); l.addColorStop(0, 'rgba(255,240,200,.18)'); l.addColorStop(1, 'rgba(0,0,20,.45)'); g.fillStyle = l; g.fillRect(0, 0, S, S);
      g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(o.gx - o.c), Y(o.gy - o.s)); g.lineTo(X(o.gx), Y(o.gy)); g.stroke(); if (o.hx != null) { g.strokeStyle = 'rgba(255,214,120,.95)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(o.ox), Y(o.oy)); g.lineTo(X(o.ox + o.hx), Y(o.oy + o.hy)); g.stroke(); }
      const im = H.res(o.n); if (im.complete) g.drawImage(im, X(o.ox) - r, Y(o.oy) - r, r * 2, r * 2); g.beginPath(); g.arc(X(o.gx), Y(o.gy), r - 1.5, 0, 7); g.fillStyle = 'rgba(255,255,255,.20)'; g.fill(); g.lineWidth = 3; g.strokeStyle = o.kotu ? '#ff7d7d' : '#fff'; g.stroke(); g.beginPath(); g.arc((X(o.gx) + X(o.ox)) / 2, (Y(o.gy) + Y(o.oy)) / 2, 4, 0, 7); g.fillStyle = '#ffd27a'; g.fill(); g.restore();
    },
    _r: {}, res(n) { let i = H._r[n]; if (!i) { i = H._r[n] = new Image(); i.src = topResim(n, 96); } return i; },
    kedi(y, sag) { const e = h('div.pl-kedi', { class: sag ? 'sag' : '', html: KEDI, style: { top: y + 'px' } }); et.append(e); setTimeout(() => e.remove(), 4300); }, opucuk(x, y) { const e = h('div.pl-opu', { html: DUDAK, style: { left: x + 'px', top: y + 'px', '--rz': Math.random() * 50 - 25 + 'deg' } }); et.append(e); setTimeout(() => e.remove(), 4200); },
    fal, tk, topEl,
  };
  return H;
}
export const tamAd = (p, t) => ek(p.name, t);
