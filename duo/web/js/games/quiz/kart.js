// Soru kartı, seçenekler ve alt çubuk. Kuralları bilmez: dokunuşu `cb` ile bildirir, sonucu dışarıdan alır.
import { h, clamp, fmt } from '../../core/util.js';
import { avatar, icon } from '../../core/ui.js';
import { ikon, JOK } from './ikon.js';
import { KAT, BICIM } from './soru/banka.js';
import { bahisMiktar, JOKER } from './motor.js';
const RT = { A: '#6fdcf5', B: '#ff8fc4' };

const HARF = 'ABCD';
/** cb: {sec(v), goz(v|null), joker(j), gec(), ses(ad, o)} */
export function createKart(ctx, root, cb) {
  const ben = ctx.role, o_ = ben === 'A' ? 'B' : 'A';
  const et = h('div.qz-et'), dur = h('div.qz-dur'), metin = h('div.qz-metin', { role: 'heading', 'aria-level': 2 }), ciz = h('div.qz-ciz'), cub = h('i'), kart = h('div.qz-kart', h('div.qz-ust', et, dur), ciz, metin, h('div.qz-cubuk', cub)), sec = h('div.qz-sec'), alt = h('div.qz-alt'), alan = h('div.qz-alan', kart, sec, alt), ip = h('div.qz-ipucu', { role: 'status' });
  root.append(alan, ip);
  let q = null, a = null, op = [], dizi = [], acik = false, kilitli = false, sectigim = null, sil = new Set(), ust = null, sir = [], th = null, sisK = null, buzK = null, altMod = '', bekleyen = [], cizimF = null;
  const im = (r, cls = '') => h('span.qz-im', { class: r + ' ' + cls }, avatar(ctx.players[r], 28));
  const sonra = (ms, f) => { const t = setTimeout(f, ms); bekleyen.push(t); };

  /* ---------- metin sığdırma ---------- */
  function sigdir(el, en, az, kap) { let f = en; el.style.fontSize = f + 'px'; const H = () => kap ? kap() : el.parentNode.clientHeight; while (f > az && (el.scrollHeight > H() + 1 || el.scrollWidth > el.clientWidth + 1)) el.style.fontSize = (f -= 1) + 'px'; }
  const sigdirSec = () => { for (const b of op) if (b) { const t = b.querySelector('.qz-yz'); if (t) sigdir(t, +b.dataset.fs || 18, 14, () => b.clientHeight - 8); } };

  /* ---------- kurulum ---------- */
  let g_ = {}; function kur(adim, soru, dz, g = {}) {
    temizle(); g_ = g; a = adim; q = soru; dizi = dz || []; const kt = a.k && KAT[a.k]; let f = q?.f || a.t; const bi = q && BICIM[q.f];
    if (a.t === 'hizli') f = 'dy'; root.dataset.f = f; root.dataset.t = a.t; const renk = a.t === 'final' || a.t === 'bahis' ? '#ffd27a' : a.t === 'hizli' ? '#7fe0a6' : a.t === 'altin' ? '#ffd23f' : a.t === 'kat' ? '#a58bff' : kt?.r || '#ff9ad0'; alan.style.setProperty('--k', renk);
    const ad = a.t === 'kat' ? 'Kategorini seç' : a.t === 'bahis' ? 'Ya hep ya hiç' : a.t === 'hizli' ? 'Hızlı soru' : a.t === 'altin' ? 'Altın soru' : bi?.ad || kt?.ad || '', ic = a.t === 'kat' ? 'kure' : a.t === 'bahis' ? 'alev' : a.t === 'hizli' || a.t === 'altin' ? 'simsek' : bi?.ic || kt?.ic;
    et.replaceChildren(ikon(ic, renk), h('b', ad), a.cift ? h('em', '2×') : ''); dur.textContent = ''; ciz.replaceChildren(); metin.textContent = '';
    kart.className = 'qz-kart giris'; sec.className = 'qz-sec ' + f; sec.replaceChildren(...Array.from({ length: f === 'tahmin' ? 1 : ['dy', 'once', 'hizli'].includes(f) ? 2 : 4 }, (_, i) => h('i.qz-bos', { style: { '--g': i * 60 + 'ms' } }))); alan.classList.remove('sonuc');
    const bas = h('div.qz-buyuk', ikon(ic, renk), h('b', g.baslik || ad), g.alt && h('span', g.alt)); kart.append(bas); void kart.offsetWidth; kart.classList.add('gel'); cub.style.transform = 'scaleX(1)'; altCubuk(g.alt0 || 'bos');
  }
  function goster() { // soru metni
    kart.querySelector('.qz-buyuk')?.remove(); kart.classList.remove('giris'); kart.classList.add('soru');
    if (a.t === 'kat') metin.append('Hangi konuda iddialısın?', g_.durum ? h('small', g_.durum) : ''); else if (a.t === 'bahis') metin.append('Son sorunun konusu ', h('b', { style: { color: KAT[a.k].r } }, KAT[a.k].ad), '. Ne kadar koyuyorsun?', g_.durum && h('small', g_.durum)); else metin.replaceChildren(q.s, q.f === 'once' ? h('small', BICIM.once.yon) : '');
    if (q?.ciz) { ciz.innerHTML = q.ciz(); ciz.className = 'qz-ciz ' + q.tur; } metin.style.flex = 'none'; sigdir(metin, q?.f === 'gorsel' ? 18 : a.t === 'bahis' || a.t === 'kat' ? 19 : 23, 15, () => kart.clientHeight - et.parentNode.offsetHeight - (ciz.offsetHeight ? ciz.offsetHeight + 10 : 0) - 21); metin.style.flex = '';
  }
  const dugme = (i, cls, ...ic) => { const b = h('button.qz-op', { class: cls, type: 'button', dataset: { i } }, ...ic, h('span.qz-imler')); op[i] = b; return b; };
  function ac(bilgi = {}) { // seçenekler
    acik = true; op = []; sec.replaceChildren(); const f = q?.f;
    if (a.t === 'kat') a.o.forEach((k, j) => { const b = dugme(j, 'karo', ikon(KAT[k].ic, KAT[k].r), h('span.qz-yz', KAT[k].kisa || KAT[k].ad)), sahip = bilgi.taht?.[k]; if (sahip) b.append(h('span.qz-taht', { class: sahip, 'aria-label': ctx.players[sahip].name + ' bu konunun tahtında' }, avatar(ctx.players[sahip], 26), ikon('tac', RT[sahip]))); b.style.setProperty('--k', KAT[k].r); b.dataset.fs = 17; b.dataset.v = k; });
    else if (a.t === 'bahis') [[0, 'Pas'], [25, 'Çeyrek'], [50, 'Yarısı'], [100, 'Hepsi']].forEach(([v, t], j) => { const b = dugme(j, 'karo bahis b' + v, h('span.qz-yz', t), h('strong', v ? fmt(bahisMiktar(bilgi.top || 0, v, bilgi.rakip)) : '0'), h('small', v ? 'bilirsen ' + fmt((bilgi.top || 0) + bahisMiktar(bilgi.top || 0, v, bilgi.rakip)) : 'puanın güvende')); b.dataset.v = v; b.dataset.fs = 18; });
    else if (f === 'dy') [0, 1].forEach(i => dugme(i, 'karo dy ' + (i ? 'y' : 'd'), h('span.qz-dy', icon(i ? 'x' : 'check', 44)), h('span.qz-yz', q.o[i])));
    else if (f === 'once') dizi.forEach(i => { const b = dugme(i, 'karo once', h('span.qz-yz', q.o[i])); b.dataset.fs = 20; });
    else if (f === 'tahmin') { tahminKur(); return; }
    else if (f === 'sira') dizi.forEach(i => { dugme(i, 'satir sira', h('span.qz-hf', ''), h('span.qz-yz', q.o[i])); });
    else dizi.forEach((i, j) => dugme(i, f === 'gorsel' ? 'karo g' : 'satir', h('span.qz-hf', HARF[j]), h('span.qz-yz', q.o[i])));
    const sr = a.t === 'kat' || a.t === 'bahis' || f === 'dy' ? op.map((_, i) => i) : dizi; sr.forEach((i, j) => { op[i].style.setProperty('--g', j * 55 + 'ms'); sec.append(op[i]); }); void sec.offsetWidth; sec.classList.add('ac'); sigdirSec();
  }

  /* ---------- seçim: bas, kaydır, bırak ---------- */
  const deger = b => a.t === 'kat' || a.t === 'bahis' ? (a.t === 'bahis' ? +b.dataset.v : b.dataset.v) : +b.dataset.i;
  const secilir = () => acik && !kilitli && !buzK;
  const vur = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.qz-op'); return b && sec.contains(b) && !b.classList.contains('yok') ? b : null; };
  let basili = null, silme = false;
  const uste = b => { if (ust === b) return; ust?.classList.remove('uste'); ust = b; if (b) { b.classList.add('uste'); cb.ses('tick', { vol: .35, pitch: 1.3 }); } if (q?.f !== 'sira') cb.goz(b ? deger(b) : null); };
  const puf = e => { const p = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('qz-puf')); if (!p) return false; p.classList.add('git'); setTimeout(() => p.remove(), 380); cb.ses('whoosh', { vol: .18, pitch: 1.6 }); return true; };
  sec.addEventListener('pointerdown', e => { if (q?.f === 'tahmin' && a?.t === 'soru' && !buzK && !e.target.classList?.contains('qz-puf')) return; if (buzK) { kir(e); return; } if (!secilir()) return; if (puf(e)) { basili = e.pointerId; silme = true; return; } basili = e.pointerId; silme = false; uste(vur(e)); });
  const surukle = e => { if (basili !== e.pointerId) return; if (silme) { puf(e); return; } if (secilir()) uste(vur(e)); }; addEventListener('pointermove', surukle);
  const birak = e => { if (basili !== e.pointerId) return; basili = null; if (silme) { silme = false; return; } const b = ust; uste(null); if (!b || !secilir() || e.type === 'pointercancel') return; tikla(b); };
  addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
  sec.addEventListener('click', e => { if (e.detail === 0 && secilir()) { const b = e.target.closest('.qz-op'); if (b && !b.classList.contains('yok')) tikla(b); } }); // klavye
  function tikla(b) { if (q?.f === 'sira') siraDokun(+b.dataset.i); else cb.sec(deger(b)); }

  /* ---------- sıralama ---------- */
  function siraDokun(i) { const k = sir.indexOf(i); if (k >= 0) { sir.splice(k); cb.ses('back', { vol: .6 }); } else { sir.push(i); cb.ses('pop', { pitch: .9 + sir.length * .12 }); } siraCiz(); cb.goz(sir.length ? sir.join('') : null); if (sir.length === 3) { const s = [0, 1, 2, 3].find(x => !sir.includes(x)); sonra(260, () => { if (!kilitli && sir.length === 3) { sir.push(s); siraCiz(); cb.ses('pop', { pitch: 1.4 }); } }); } }
  function siraCiz() { op.forEach((b, i) => { const k = sir.indexOf(i); b.querySelector('.qz-hf').textContent = k < 0 ? '' : k + 1; b.classList.toggle('sr', k >= 0); }); altCubuk(sir.length === 4 && !kilitli ? 'onay' : cb.jokerli && a.t === 'soru' ? 'joker' : 'yer'); }

  /* ---------- tahmin çubuğu ---------- */
  function tahminKur() {
    const yaz = v => q.birim ? h('small', q.birim) : '', say = h('b'), br = yaz(), goster_ = h('div.qz-tv', say, br), dol = h('i.qz-td'), top = h('i.qz-tt'), yol = h('div.qz-ty', { role: 'slider', tabIndex: 0, 'aria-valuemin': q.en, 'aria-valuemax': q.ust, 'aria-label': 'Tahminin' }, dol, top), eks = h('button.qz-tb', { type: 'button', 'aria-label': 'Azalt' }, h('span', '−')), art = h('button.qz-tb', { type: 'button', 'aria-label': 'Artır' }, h('span', '+')), on = h('button.qz-onay', { type: 'button', onclick: () => { if (!kilitli && !buzK && acik) cb.sec(th.v); } }, icon('lock', 20), h('span', 'Kilitle'));
    const yil = !q.birim && q.ust > 1000 && q.ust < 2200; th = { v: 0, oynadi: false, yol, goster_, bic: v => yil || (!q.birim && q.ust <= 2200) ? String(Math.round(v)) : fmt(v) };
    const koy = (v, el) => { th.v = clamp(Math.round((v - q.en) / q.adim) * q.adim + q.en, q.en, q.ust); say.textContent = th.bic(th.v); const p = (th.v - q.en) / (q.ust - q.en) * 100; dol.style.width = p + '%'; top.style.left = p + '%'; yol.setAttribute('aria-valuenow', th.v); if (el) { th.oynadi = true; cb.goz(th.v); } }; th.koy = koy;
    const cek = e => { const r = yol.getBoundingClientRect(); koy(q.en + clamp((e.clientX - r.left) / r.width) * (q.ust - q.en), true); }; let pid = null, son = 0;
    yol.addEventListener('pointerdown', e => { if (kilitli || buzK) return; pid = e.pointerId; try { yol.setPointerCapture(pid); } catch {} yol.classList.add('tut'); cek(e); }); yol.addEventListener('pointermove', e => { if (pid !== e.pointerId || kilitli || buzK) return; cek(e); const n = performance.now(); if (n - son > 70) { son = n; cb.ses('tick', { vol: .2, pitch: 1 + (th.v - q.en) / (q.ust - q.en) }); } }); for (const t of ['pointerup', 'pointercancel']) yol.addEventListener(t, () => { pid = null; yol.classList.remove('tut'); });
    yol.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && !kilitli) koy(th.v + d * q.adim, true); });
    for (const [b, d] of [[eks, -1], [art, 1]]) { let tm, hiz; const dur_ = () => { clearTimeout(tm); }; b.addEventListener('pointerdown', () => { if (kilitli || buzK) return; hiz = 260; const g = () => { koy(th.v + d * q.adim, true); cb.ses('tick', { vol: .3 }); hiz = Math.max(45, hiz * .8); tm = setTimeout(g, hiz); }; g(); }); for (const t of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(t, dur_); bekleyen.push(() => dur_()); }
    koy(q.en + Math.round((q.ust - q.en) * .5 / q.adim) * q.adim); sec.append(h('div.qz-tah', goster_, h('div.qz-tr', eks, yol, art), h('div.qz-tu', h('span', th.bic(q.en)), h('span', th.bic(q.ust))), on)); void sec.offsetWidth; sec.classList.add('ac'); th.on = on;
  }

  /* ---------- işaretler ---------- */
  const kap = v => { if (v == null || !op.length) return null; if (a.t === 'kat' || a.t === 'bahis') return op.find(b => b && b.dataset.v === String(v)); return op[v]; };
  function isaret(r, v, cls = '') { alan.querySelectorAll('.qz-im.' + r).forEach(x => x.remove()); const b = kap(v); if (!b) return null; const e = im(r, cls); b.querySelector('.qz-imler').append(e); return b; }
  function kilitle(v, anim = true) { // benim cevabım
    if (kilitli) return; kilitli = true; sectigim = v; uste(null); cozul(); sisSil(); alan.classList.add('kilitli');
    if (th) { th.koy(v ?? th.v); th.on.disabled = true; th.on.replaceChildren(icon('lock', 20), h('span', 'Kilitlendi')); } else if (q?.f === 'sira') { sir = Array.isArray(v) ? v.slice() : []; siraCiz(); sec.classList.add('sabit'); }
    else { const b = isaret(ben, v, anim ? 'ben' : ''); b?.classList.add('benim'); op.forEach(x => x && x !== b && (x.classList.add('sonuk'), x.disabled = true)); }
  }
  /** Karşı tarafın gezinen parmağı: yalnız ben kilitlediysem görünür */
  function goz(v) { if (!kilitli || !acik || alan.classList.contains('sonuc')) return; if (th) { let e = th.yol.querySelector('.qz-tg'); if (v == null) return void e?.remove(); if (!e) th.yol.append(e = h('i.qz-tg', { class: o_ })); e.style.left = clamp((v - q.en) / (q.ust - q.en)) * 100 + '%'; return; }
    if (q?.f === 'sira') { op.forEach((b, i) => { let e = b.querySelector('.qz-sg'), k = v ? String(v).indexOf(String(i)) : -1; if (k < 0) return void e?.remove(); if (!e) b.querySelector('.qz-imler').append(e = h('span.qz-sg', { class: o_ })); e.textContent = k + 1; }); return; }
    if (v == null) alan.querySelectorAll('.qz-im.hayal').forEach(x => x.remove()); else if (!kap(v)?.querySelector('.qz-im.' + o_)) isaret(o_, v, 'hayal'); }

  /* ---------- joker etkileri ---------- */
  function yari(ids, anim) { ids.forEach((i, j) => { sil.add(i); const b = op[i]; if (b) { b.style.setProperty('--g', j * 120 + 'ms'); b.classList.add('yok'); if (anim) b.classList.add('uc'); b.disabled = true; } }); }
  function karistir(yeni) { if (!op.length || th) return; const once = op.map(b => b?.getBoundingClientRect()); dizi = yeni; yeni.forEach((i, j) => { sec.append(op[i]); if (q.f !== 'sira') { const f = op[i].querySelector('.qz-hf'); if (f) f.textContent = HARF[j]; } }); uste(null); basili = null; op.forEach((b, i) => { if (!b) return; const n = b.getBoundingClientRect(), dx = once[i].left - n.left, dy = once[i].top - n.top; b.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx * .5 + (i % 2 ? 26 : -26)}px,${dy * .5}px) scale(1.04) rotate(${i % 2 ? 3 : -3}deg)`, offset: .5 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.1,.2,1)' }); }); }
  function buz(sn) { if (buzK || kilitli) return; uste(null); buzK = h('div.qz-buz', { html: '<svg viewBox="0 0 300 200" preserveAspectRatio="none"><g fill="none" stroke="#fff" stroke-width="1.600" opacity=".0"><path class="c1" d="M150 100L96 62 40 70M96 62L84 14M150 100L214 58 262 72M214 58L228 8"/><path class="c2" d="M150 100L120 152 70 176M120 152L138 198M150 100L210 146 270 140M210 146L226 196"/><path class="c3" d="M150 100L150 20M96 62L120 152M214 58L210 146M40 70L20 130 70 176M262 72L286 110 270 140"/></g></svg>' }, h('b', 'Dondun!'), h('span', 'Hızlı hızlı dokun, buzu kır')); buzK.n = 0; sec.append(buzK); void buzK.offsetWidth; buzK.classList.add('on'); buzK.tm = setTimeout(cozul, sn * 1000); }
  function kir(e) { if (!buzK) return; buzK.n++; buzK.dataset.c = Math.min(3, Math.ceil(buzK.n / 2)); cb.kir?.(e.clientX, e.clientY, buzK.n); buzK.animate([{ transform: 'translate(3px,-2px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'none' }], 130); if (buzK.n >= 7) cozul(true); }
  function cozul(kirdi) { if (!buzK) return; const b = buzK; buzK = null; clearTimeout(b.tm); b.classList.add(kirdi === true ? 'kir' : 'eri'); setTimeout(() => b.remove(), 420); if (kirdi === true) cb.buzKirildi?.(); }
  function sis(sn) { if (sisK || kilitli) return; sisK = h('div.qz-sis'); const r = sec.getBoundingClientRect(), n = 20; for (let i = 0; i < n; i++) { const kol = i % 4, sat = i / 4 | 0; sisK.append(h('i.qz-puf', { style: { left: (kol + .5) * 25 + (Math.random() - .5) * 8 + '%', top: (sat + .5) * 20 + (Math.random() - .5) * 7 + '%', width: r.width * .42 + 'px', height: Math.max(74, r.height * .36) + 'px', '--g': i * 22 + 'ms', '--s': 3 + Math.random() * 3 + 's' } })); } sec.append(sisK); sisK.tm = setTimeout(sisSil, sn * 1000); }
  function sisSil() { if (!sisK) return; const s = sisK; sisK = null; clearTimeout(s.tm); s.classList.add('git'); setTimeout(() => s.remove(), 600); }
  function calUyari(ad) { alan.querySelector('.qz-cal')?.remove(); kart.append(h('div.qz-cal', ikon('cal', JOK.cal.r), h('span', 'Bilirsen puanın yarısı ' + ad))); }

  /* ---------- sonuç ---------- */
  /** Seçilenler belirir (doğru henüz belli değil). Dönen: {A: öğe, B: öğe} */
  function cevaplar(c) { alan.classList.add('sonuc'); alan.classList.remove('kilitli'); acik = false; kilitli = true; uste(null); cozul(); sisSil(); if (sec.lastChild && th) { sec.querySelectorAll('.qz-tg').forEach(x => x.remove()); } op.forEach(b => b && (b.classList.remove('sonuk', 'benim', 'yok', 'uc'), b.disabled = true)); const o = {}; if (!th && q?.f !== 'sira') for (const r of 'AB') { alan.querySelectorAll('.qz-im.' + r).forEach(x => x.remove()); const v = c[r]; o[r] = v == null ? null : isaret(r, v, 'dus'); } return o; }
  function dogru(R, c) { // doğru cevap yanar
    if (a.t === 'kat') { const k = R.kat; op.forEach(b => b.classList.add(b.dataset.v === k ? 'secildi' : k ? 'soluk' : c.A === b.dataset.v || c.B === b.dataset.v ? 'aday' : 'soluk')); return; }
    if (a.t === 'bahis') { op.forEach(b => b.classList.toggle('soluk', !b.querySelector('.qz-im'))); return; }
    if (q.f === 'tahmin') return tahminSonuc(R, c);
    if (q.f === 'sira') { const say = r => c[r]?.length ? c[r] : null; [0, 1, 2, 3].forEach(i => { const b = op[i], m = b.querySelector('.qz-imler'); m.replaceChildren(...['A', 'B'].map(r => { const v = say(r), k = v ? v.indexOf(i) : -1; return h('span.qz-sg', { class: r + (k === i ? ' ok' : ' no') }, k < 0 ? '–' : k + 1); })); b.querySelector('.qz-hf').textContent = i + 1; b.classList.remove('sr'); b.classList.add('dogru'); b.disabled = false; }); const once = op.map(b => b.getBoundingClientRect().top); [0, 1, 2, 3].forEach(i => sec.append(op[i])); op.forEach((b, i) => b.animate([{ transform: `translateY(${once[i] - b.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,1.300,.5,1)' })); return; }
    op.forEach((b, i) => { if (!b) return; if (i === q.dogru || c.A === i || c.B === i) b.disabled = false; // atışma şeridi açık düğmelerin üstüne binmez
      if (i === q.dogru) b.classList.add('dogru'); else if (c.A === i || c.B === i) b.classList.add('yanlis'); else b.classList.add('soluk'); });
  }
  function tahminSonuc(R, c) {
    const x = v => clamp((v - q.en) / (q.ust - q.en)) * 100, d = h('div.qz-son', h('div.qz-sb', { 'data-atisma-kacin': '' }, h('small', 'Doğru cevap'), h('b', th.bic(q.d), q.birim ? h('small', ' ' + q.birim) : ''))), yol = h('div.qz-sy'); const yer = { A: c.A, B: c.B };
    for (const r of 'AB') if (yer[r] != null) yol.append(h('div.qz-sn', { 'data-atisma-kacin': '', class: r + (R[r].ok ? ' ok' : ''), style: { left: x(yer[r]) + '%' } }, im(r), h('b', th.bic(yer[r])))); else yol.append(h('div.qz-sn', { class: r + ' bos', style: { left: r === 'A' ? '8%' : '92%' } }, im(r), h('b', 'Boş')));
    yol.append(h('i.qz-sd', { style: { left: x(q.d) + '%' } })); d.append(yol); sec.replaceChildren(d); void d.offsetWidth; d.classList.add('on');
  }

  /* ---------- alt çubuk ---------- */
  let jEl = {}, gecB = null, uzun = false, uzT; // basılı tut: jokerin ne yaptığını söyler
  function altCubuk(mod, v) {
    if (altMod === mod && mod !== 'bilgi' && mod !== 'yer') return; altMod = mod; alt.className = 'qz-alt ' + mod;
    if (mod === 'joker') { jEl = {}; alt.replaceChildren(...JOKER.map(j => jEl[j] = h('button.qz-jk', { type: 'button', style: { '--k': JOK[j].r }, 'aria-label': JOK[j].ad + ': ' + JOK[j].d, onclick: () => { if (uzun) { uzun = false; return; } cb.joker(j); }, onpointerdown: () => { uzun = false; clearTimeout(uzT); uzT = setTimeout(() => { uzun = true; cb.ses('page', { vol: .5 }); ipucu(JOK[j].d, 2.8); }, 380); }, onpointerup: () => clearTimeout(uzT), onpointerleave: () => clearTimeout(uzT), oncontextmenu: e => e.preventDefault() }, ikon(j, JOK[j].r), h('span', j === 'yari' ? 'Yarı' : JOK[j].ad)))); jokerCiz(); }
    else if (mod === 'yer') alt.replaceChildren(...(v ? [h('p.qz-not', v)] : []));
    else if (mod === 'onay') alt.replaceChildren(h('button.qz-onay', { type: 'button', onclick: () => { if (secilir() && sir.length === 4) cb.sec(sir.slice()); } }, icon('lock', 20), h('span', 'Sıram bu, kilitle')));
    else if (mod === 'bilgi') { gecB = h('button.qz-gec', { type: 'button', 'aria-label': 'Geç', onclick: () => cb.gec() }, h('span', 'Geç'), h('i.A'), h('i.B')); alt.replaceChildren(h('div.qz-bilgi', ikon('ampul', '#ffd23f'), h('p', v)), gecB); const p = alt.querySelector('p'); sigdir(p, 16, 14, () => alt.clientHeight - 8); }
    else alt.replaceChildren();
  }
  let jd = null; function jokerCiz(d = jd) { jd = d; if (altMod !== 'joker' || !d) return; for (const j of JOKER) { const b = jEl[j], var_ = d.el.has(j); b.classList.toggle('bitti', !var_); b.classList.toggle('kul', d.bu === j); b.disabled = !d.ok(j); b.classList.toggle('dolu', var_); } }
  const gectiCiz = r => gecB?.querySelector('i.' + r)?.classList.add('on');

  function temizle() { bekleyen.forEach(t => typeof t === 'function' ? t() : clearTimeout(t)); bekleyen = []; clearTimeout(buzK?.tm); clearTimeout(sisK?.tm); op = []; dizi = []; acik = kilitli = silme = false; basili = null; ust = null; sectigim = null; sil.clear(); sir = []; th = null; sisK = buzK = null; alan.classList.remove('kilitli', 'sonuc'); kart.querySelectorAll('.qz-buyuk,.qz-cal').forEach(x => x.remove()); }
  /** Kısa bağlam ipucu; ust: 'kart' | 'alt' */
  let ipT; function ipucu(m, sn = 4.2, yer = 'alt') { clearTimeout(ipT); ip.replaceChildren(icon('lightbulb', 18), h('span', m)); ip.dataset.y = yer; ip.classList.add('on'); ipT = setTimeout(() => ip.classList.remove('on'), sn * 1000); }
  return {
    el: alan, kart, sec, alt, kur, goster, ac, kilitle, goz, yari, karistir, buz, sis, calUyari, cevaplar, dogru, altCubuk, jokerCiz, gectiCiz, ipucu, ipucuKapat: () => ip.classList.remove('on'), siraDokun, kap,
    durum: t => { if (dur.textContent !== t) dur.textContent = t; }, sure: k => { cub.style.transform = `scaleX(${clamp(k).toFixed(4)})`; }, acil: on => kart.classList.toggle('acil', on),
    get kilitli() { return kilitli; }, get tahmin() { return th?.v; }, get oynadi() { return !!th?.oynadi; }, get sira() { return sir.length === 4 ? sir.slice() : null; }, get donuk() { return !!buzK; }, tahminKoy: v => th?.koy(v, true), jokerEl: j => jEl[j],
    destroy() { temizle(); clearTimeout(ipT); clearTimeout(uzT); removeEventListener('pointerup', birak); removeEventListener('pointercancel', birak); removeEventListener('pointermove', surukle); },
  };
}
