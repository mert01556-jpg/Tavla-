// Bilgi Düellosu: akış. Kurucu adımları ve sonuçları yazar (`adim/<n>`, `r/<n>`, `n`), herkes yalnız kendi cevabını (`<rol>.c/<n>`), jokerini (`<rol>.j/<n>`) ve “geç” işaretini (`<rol>.g`) yazar.
// Ekran her an bu kayıtlardan ve ortak saatten yeniden kurulur. Belge: docs/oyunlar/quiz.md
import { h, clamp, lerp, fmt, trUpper } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { session } from '../../core/session.js';
import { createFx } from '../../shared/fx.js';
import { ilkAd } from '../../shared/ad.js';
import { createAtisma } from '../../shared/atisma.js';
import { createSahne, RENK } from './sahne.js';
import { createKart } from './kart.js';
import { ikon, JOK } from './ikon.js';
import { SOZLER, TEPKI } from './sozler.js';
import { KAT, BICIM, tahtAd, soru, dizilim, hafiza } from './soru/banka.js';
import { ayarla, sureler, gosterim, sonraki, kapat, puan, ozet, jokerler, uyar, yariSil, karsi, toplamSoru, katsayi, bahisMiktar, kasa, tahtlar, TAHT, BOZ, SALDIRI } from './motor.js';
import { createBeyin } from './beyin.js';
import { createBot } from './bot.js';

if (!document.querySelector('link[data-quiz]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { quiz: 1 } }));

function create(ctx) {
  const ay = ayarla(ctx.params), T0 = String(ctx.seed), ben = ctx.role, o_ = karsi(ben), hakem = ctx.isHost || ctx.solo, oku = k => ctx.shared.get(k), P = ctx.players, root = ctx.root;
  const sahne = createSahne(ctx, root), fx = createFx(ctx, { zIndex: 9 }); let beyin = null, bitti = false, olu = false;
  const kart = createKart(ctx, root, { jokerli: ay.joker, ses: (a, o) => audio.sfx(a, o), sec: v => sec(v), goz: v => gozYolla(v), joker: j => jokerAt(j), gec: () => gec(), kir: (x, y) => { audio.sfx('crystal', { vol: .7, pitch: 1.1 + Math.random() * .5 }); haptic(12); fx.burst(...yer(x, y), { count: 7, shape: 'spark', colors: ['#dff6ff', '#8fdcff'], speed: [60, 220], size: [5, 12] }); }, buzKirildi: () => { audio.sfx('crystal', { pitch: .7 }); audio.sfx('ok', { vol: .5 }); haptic([10, 30, 20]); const r = kart.sec.getBoundingClientRect(); fx.burst(...yer(r.left + r.width / 2, r.top + r.height / 2), { count: 34, shape: 'spark', colors: ['#fff', '#bdeeff', '#6fc9f5'], speed: [120, 460], size: [8, 20], spread: r.width * .6 }); } });
  const at = createAtisma(ctx, { sozler: SOZLER, capa: () => sahne.K[o_].puan, capaYon: 'ust', y: 34 }); ctx.phrases(TEPKI);
  const tur = h('div.qz-tur'); root.append(tur);
  const yer = (x, y) => { const r = root.getBoundingClientRect(); return [x - r.left, y - r.top]; }, orta = e => { const r = e.getBoundingClientRect(); return yer(r.left + r.width / 2, r.top + r.height / 2); };

  let yerS = ''; function yerlestir() { const H = root.clientHeight, k = sahne.K.A; if (H + '/' + k.y === yerS) return; yerS = H + '/' + k.y; const kisa = H < 820, kt = Math.round(k.y + k.u * .67), sb = parseFloat(getComputedStyle(kart.el).bottom) || 8, y0 = kisa ? -clamp(Math.round(124 - (H - kt - sb - 257)), 0, 44) : 0; root.classList.toggle('kisa', kisa); sahne.kaydir(y0); root.style.setProperty('--kt', kt + y0 + 'px'); }

  /* ---------- kurucu: akış ---------- */
  const haf = hafiza(ctx.progress, session.side || ben);
  function hakemlik() {
    if (!hakem || bitti || !ctx.running) return; const n = oku('n') || 0, s = ctx.time();
    if (oku('son')) { if (s > oku('son').at + 2.6) bitir(n); return; } if (!n && !oku('taht0')) ctx.shared.set('taht0', ctx.solo ? {} : ctx.progress.get('taht') || {});
    if (n) { const a = oku('adim/' + n), r = oku('r/' + n); if (!a) return; if (!r) { const R = kapat(n, a, oku, T0, s, ay); if (R) { R.at = +s.toFixed(3); ctx.shared.set('r/' + n, R); if (R.taht && !ctx.solo) ctx.progress.set('taht', tahtlar(n, oku)); } return; }
      const q = a.q && soru(a.q), g = gosterim(a, q, r), hepsi = oku('A.g') === n && (oku('B.g') === n); if (!(s > r.at + g || (hepsi && s > r.at + (r.taht ? 4.8 : a.t === 'final' ? 5 : 2.2)))) return; }
    const y = sonraki(n, oku, ay, T0, haf.sec); if (!y) { const p = puan(n, oku); ctx.shared.set('son', { at: +s.toFixed(3), w: p.A.top === p.B.top ? null : p.A.top > p.B.top ? 'A' : 'B' }); return; }
    y.at = +(s + (n ? .25 : .6)).toFixed(3); ctx.shared.set('adim/' + (n + 1), y); ctx.shared.set('n', n + 1);
  }
  /* Sonuç ekranındaki el çipleri: her raundun sonundaki toplam (finalde eksiye düşen fark yerine) */
  const birik = l => { let A = 0, B = 0; return l.map(x => ({ A: A += x.A, B: B += x.B })); };
  function bitir(n) { if (bitti) return; bitti = true; const p = puan(n, oku), z = ozet(n, oku), w = oku('son').w, sn = v => v == null ? '–' : v.toFixed(1).replace('.', ','), iki = f => `${f('A')} – ${f('B')}`; ctx.finish({ winner: w, points: { A: p.A.top, B: p.B.top }, rounds: birik(z.raunt), stats: [{ label: 'Doğru cevap', value: iki(r => z[r].d) }, { label: 'En uzun seri', value: iki(r => z[r].enSeri) }, { label: 'En hızlı (sn)', value: iki(r => sn(z[r].hiz)) }, ...(ay.joker ? [{ label: 'Kullanılan joker', value: iki(r => z[r].jok) }] : [])], text: w ? '{kim} bu gecenin bilgesi!'.replace('{kim}', P[w].name) : 'Aklınız bir, puanınız bir. Ruh eşi dediğin böyle olur.' }); }

  /* ---------- benim yaptıklarım ---------- */
  let E = { n: -1, faz: '' }; const gecen = () => ctx.time() - E.a.at - E.z.ac;
  function sec(v) { if (E.faz !== 'cevap' || kart.kilitli || !ctx.running) return; const t = gecen(); if (t > E.z.sure + .5) return; const k = ben + '.c/' + E.n; if (oku(k)) return; ctx.shared.set(k, { i: v, t: +clamp(t, .05, E.z.sure).toFixed(3) }); ctx.state('goz', { n: E.n, v: null }); kilitlendim(v); }
  function kilitlendim(v) { kart.kilitle(v); at.set({ cevapsiz: false }); audio.sfx('thud', { vol: .8, pitch: 1.15 }); audio.sfx('key', { vol: .5 }); haptic([14, 26, 22]); sahne.kilit(ben, true); sahne.isilda(ben); sahne.hal(ben, 'goster', 1.2); const b = kart.kap(v); if (b) { const [x, y] = orta(b); fx.ring(x, y, { color: RENK[ben], r: 90 }); fx.sparks(x, y, { color: RENK[ben], count: 10 }); }
    jokerDurum(); if (E.a.t === 'soru' && ay.joker && !oku(`${o_}.c/${E.n}`)) ipucu('bekle', 'Beklerken de joker atabilirsin'); }
  let gozSon; function gozYolla(v) { if (E.faz !== 'cevap') return; gozSon = v; ctx.state('goz', { n: E.n, v }); }
  function jokerDurumu() { const j = jokerler(ben, E.n, oku); return { ...j, ok: x => E.faz === 'cevap' && ay.joker && E.a.t === 'soru' && !j.bu && j.el.has(x) && uyar(x, E.q) && (x === 'yari' ? !kart.kilitli : x === 'cal' || !oku(`${o_}.c/${E.n}`)) }; }
  const jokerDurum = () => { if (E.a?.t === 'soru') kart.jokerCiz(jokerDurumu()); };
  function jokerAt(j) {
    if (!ctx.running || !jokerDurumu().ok(j)) { audio.sfx('back', { vol: .5 }); return; } const b = kart.jokerEl(j); ctx.shared.set(`${ben}.j/${E.n}`, { j, t: +Math.max(.05, gecen()).toFixed(3) }); haptic([12, 30, 18]); audio.sfx('whoosh'); ipucuBitti('joker');
    if (j === 'yari') { yariUygula(true); audio.sfx('magic', { vol: .7 }); } else if (b) { const [x, y] = orta(b), k = sahne.kursuUst(o_); ucur(j, x, y, k.x, k.y); } jokerDurum(); if (SALDIRI[j]) at.an(j, { kim: ben }); }
  function ucur(j, x, y, x1, y1, sonra) { const e = ikon(j, JOK[j].r, 'qz-ucan'); root.append(e); const a = e.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.8)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(${(x + x1) / 2}px,${Math.min(y, y1) - 40}px) translate(-50%,-50%) scale(1.9) rotate(200deg)`, offset: .55 }, { transform: `translate(${x1}px,${y1}px) translate(-50%,-50%) scale(1) rotate(360deg)`, opacity: 1 }], { duration: 640, easing: 'cubic-bezier(.4,0,.5,1)' }); a.onfinish = () => { e.remove(); if (olu) return; fx.burst(x1, y1, { count: 16, color: JOK[j].r, speed: [60, 260], size: [8, 20] }); fx.ring(x1, y1, { color: JOK[j].r, r: 60 }); audio.sfx('collect', { vol: .6 }); sonra?.(); }; }
  const yariUygula = anim => { if (E.q) kart.yari(yariSil(T0, E.n, ben, E.q), anim); };
  function gec() { if (E.faz !== 'sonuc' || oku(ben + '.g') === E.n) return; ctx.shared.set(ben + '.g', E.n); if (ctx.isBot || ctx.solo) { /* bot kendi geçer */ } kart.gectiCiz(ben); }

  /* ---------- partnerin jokeri bana ---------- */
  const uygulanan = new Set();
  function saldiriBak() {
    const m = oku(`${o_}.j/${E.n}`); if (!m || uygulanan.has(E.n) || E.faz !== 'cevap') return; uygulanan.add(E.n); const g = gecen(), kal = m.t + 5 - g, benim = oku(`${ben}.c/${E.n}`);
    if (m.j === 'yari') { sahne.isilda(o_); kart.durum(P[o_].name + ' yarıladı'); return; }
    if (m.j === 'cal') { kart.calUyari(ctx.ek('in')); sald(m.j); return; }
    if (kal <= 0 || (benim && benim.t <= m.t) || kart.kilitli) return;
    sald(m.j, () => { if (E.faz !== 'cevap' || kart.kilitli) return; if (m.j === 'buz') { kart.buz(3); audio.sfx('crystal', { pitch: .8 }); fx.flash('#bdeeff', .5); haptic([40, 40, 40]); } else if (m.j === 'sis') { kart.sis(6.5); audio.sfx('whoosh', { pitch: .6 }); } else if (m.j === 'karistir') { const y = [...dizilim(E.q, T0, 'k' + E.n)]; kart.karistir(y); audio.sfx('swoosh'); haptic(20); } });
  }
  function sald(j, f) { const k = sahne.kursuUst(o_), r = kart.sec.getBoundingClientRect(), [x, y] = yer(r.left + r.width / 2, r.top + 60); audio.sfx('go', { vol: .5, pitch: .8 }); ucur(j, k.x, k.y, x, y, f); at.set({ cevapsiz: true }); if (kart.kilitli || ctx.solo) at.an(j, { kim: o_ }); if (!kart.kilitli) at.kapat(); kart.ipucu(JOK[j].o, 2.6, 'kart'); sahne.hal(ben, 'sasir', 1.6); sahne.hal(o_, 'gul', 1.6); }

  /* ---------- ipuçları: her biri telefonda bir kez ---------- */
  const gor = local.get('quizIpucu', {}); function ipucu(k, m, sn) { if (gor[k]) return; gor[k] = 1; local.set('quizIpucu', gor); kart.ipucu(m, sn); } const ipucuBitti = k => { if (!gor[k]) { gor[k] = 1; local.set('quizIpucu', gor); } };

  /* ---------- ekran ---------- */
  const turCiz = a => { tur.replaceChildren(); if (a.t === 'soru' || a.t === 'kat' || a.t === 'hizli') { const rk = rauntKonu(E.n); tur.append(h('b', rk && ikon(KAT[rk].ic, KAT[rk].r), a.ra === ay.raunt && ay.raunt > 1 ? 'Son raunt' : a.ra + '. raunt')); const d = h('span.qz-nok'); for (let i = 1; i <= ay.soru; i++) d.append(h('i', { class: (i === ay.soru ? 'oz ' : '') + (a.t === 'soru' ? i < a.si ? 'gec' : i === a.si ? 'sim' : '' : '') })); tur.append(d); } else tur.append(h('b', a.t === 'altin' ? 'Altın soru' : 'Final')); tur.classList.add('on'); };
  function skorYaz(n, hemen, odulsuz) { const p = puan(n, oku), R = odulsuz && oku('r/' + n); for (const r of 'AB') { sahne.puan(r, p[r].top - (R?.[r].odul || 0), hemen); sahne.seri(r, p[r].seri, katsayi(p[r].seri)); } return p; }
  function duyuru(n, a) { // adım başı gösterisi
    if (a.t === 'kat') { at.duyur(a.ra === ay.raunt && ay.raunt > 1 ? 'SON RAUNT' : a.ra + '. RAUNT', { alt: a.ra === ay.raunt && ay.raunt > 1 ? 'Bütün puanlar iki kat' : 'Önce konuyu kapışın', ton: a.ra === ay.raunt && ay.raunt > 1 ? 'altin' : 'mavi', sure: 1150, y: 22 }); }
    else if (a.t === 'soru' && a.si === 1 && !ay.duello) at.duyur(a.cift ? 'SON RAUNT' : a.ra + '. RAUNT', { alt: a.cift ? 'Bütün puanlar iki kat' : null, ton: a.cift ? 'altin' : 'mavi', sure: 1000, y: 22 });
    else if (a.t === 'hizli') at.duyur('HIZLI SORU', { alt: 'Bilen, kendi konusunu getirir', ton: 'yesil', sure: 1150, y: 22 }); else if (a.t === 'bahis') at.duyur('YA HEP YA HİÇ', { alt: 'Final sorusu geliyor', ton: 'altin', sure: 1400, y: 22 }); else if (a.t === 'altin') at.duyur('ALTIN SORU', { alt: 'Önce bilen kazanır', ton: 'altin', sure: 1400, y: 22 });
    if (a.t === 'kat' && a.ra === ay.raunt && ay.raunt > 1) { const p = puan(n - 1, oku), l = p.A.top === p.B.top ? null : p.A.top > p.B.top ? 'A' : 'B'; ctx.after(1500, () => at.an('sonraunt', { kim: l || 'A' })); }
  }
  function kurAdim(n) {
    const a = oku('adim/' + n); if (!a) return; const q = a.q ? soru(a.q) : null, z = sureler(a, q), s = ctx.time() - a.at, r = oku('r/' + n), taze = s < z.ac + 1 && !r; at.kapat(); at.set({ cevapsiz: false }); E = { n, a, q, z, faz: 'giris', taze }; kart.ipucuKapat(); turCiz(a); skorYaz(n - 1, !taze || n === 1); sahne.kilit('A', false); sahne.kilit('B', false); sahne.kristal('don'); sahne.sayac(null); kart.acil(false); acilS = -1;
    const p = puan(n - 1, oku), oz = a.oz && BICIM[a.oz]; kart.kur(a, q, q ? dizilim(q, T0) : [], { baslik: a.t === 'final' ? KAT[a.k].ad : a.t === 'hizli' ? 'Doğru mu, yanlış mı?' : undefined, alt: a.t === 'final' ? 'Final sorusu' : a.t === 'soru' ? `Soru ${a.no}/${toplamSoru(ay)}` + (a.cift ? ', çift puan' : '') : oz?.yon, alt0: altMod(a), durum: a.t === 'bahis' ? bahisDurum(n) : a.t === 'kat' ? katDurum(n, a) : null }); bahisEl?.remove(); jokerDurum();
    if (taze) { if (z.giris) kart.kart.style.setProperty('--gir', z.giris + 's'); duyuru(n, a); audio.sfx(a.oz || a.t === 'final' ? 'magic' : 'page', { vol: .7 }); if (a.oz) ctx.after(z.giris * 600, () => audio.sfx('star', { vol: .5 })); if (a.t === 'final') bahisYaz(a); } else if (a.t === 'final') bahisYaz(a);
    sahne.hal('A', 'bos'); sahne.hal('B', 'bos'); muzik(a); void p;
  }
  let bahisEl = null; function bahisYaz(a) { bahisEl?.remove(); bahisEl = null; const p = puan(E.n - 1, oku); bahisEl = h('div.qz-koz', ['A', 'B'].map(r => h('span', { class: r }, h('small', 'Bahis'), h('b', fmt(bahisMiktar(p[r].top, a.b[r], p[karsi(r)].top)))))); root.append(bahisEl); const K = sahne.K; [...bahisEl.children].forEach((e, i) => { const k = K['AB'[i]]; e.style.left = k.sx + 'px'; e.style.top = k.sy + 'px'; }); sahne.seri('A', 0); sahne.seri('B', 0); }
  let calan = ''; function muzik(a) { const m = ['final', 'altin', 'bahis'].includes(a.t) ? 'mystery' : a.cift ? 'adventure' : 'night'; if (m === calan) return; calan = m; audio.music(m, { vol: m === 'mystery' ? .5 : .38, fade: 1.2 }); }

  const altMod = a => a.t === 'kat' || a.t === 'bahis' ? 'bos' : a.t === 'soru' && ay.joker ? 'joker' : 'yer';
  const altNot = a => { if (a.t === 'hizli') return 'Önce bilen kendi konusunu getirir'; if (a.t === 'altin') return 'Önce bilen maçı kazanır'; if (a.t !== 'final') return; const p = puan(E.n - 1, oku), b = bahisMiktar(p[ben].top, a.b[ben], p[o_].top); return b ? `Bilirsen ${fmt(b)} puan kazanırsın, bilemezsen gider` : 'Bahis koymadın, puanın güvende'; };
  const acBilgi = n => { const p = puan(n - 1, oku); return { top: p[ben].top, rakip: p[o_].top, taht: ay.duello ? tahtlar(n - 1, oku) : null }; };
  /** Kategori kartının alt satırı: tahtlar ya da puan durumu, seçimi anlamlı kılar */
  const katDurum = (n, a) => { const t = tahtlar(n, oku), ad = P[o_].name, onun = a.o.filter(k => t[k] === o_).length, p = puan(n - 1, oku), f = p[ben].top - p[o_].top;
    if (onun === a.o.length) return `Dört taht da onun. Raundu al, birini devir: +${TAHT}`;
    if (onun) return `Taçlı konu onun. Raundu al, tahtı devir: +${TAHT}`;
    return n === 1 ? 'Raundu alan, konunun tahtına oturur' : f > 0 ? `${fmt(f)} puan öndesin, farkı aç` : f < 0 ? `${ad} ${fmt(-f)} puan önde, güvendiğin konuyu seç` : 'Durum eşit, güvendiğin konuyu seç'; };
  const bahisDurum = n => { const p = puan(n - 1, oku), b = p[ben].top, d = p[o_].top, f = Math.abs(b - d), ad = P[o_].name; return b === d ? 'Başa başsınız, son söz bahsin' : b > d ? `${fmt(f)} puan öndesin. ${ad} hepsini koyup bilirse ${fmt(d + bahisMiktar(d, 100, b))} olur` : `${ad} ${fmt(f)} puan önde` + (kasa(b, d) > Math.max(b, 200) ? '. Kasa sana destek veriyor' : ''); };
  const rauntKonu = n => { for (let i = n; i > 0; i--) { const x = oku('adim/' + i); if (x?.t !== 'soru') return null; if (x.k) return x.k; } return null; };
  /** Kalp atışı: süre azaldıkça tizleşir ve çiftleşir */
  function nabiz(g) { audio.tone({ freq: 60 + g * 18, to: 42, dur: .17, vol: .13 + .12 * g, release: .08, reverb: 0 }); if (g > .45 && audio.ctx) audio.tone({ freq: 70 + g * 18, to: 46, dur: .13, vol: .09 + .1 * g, release: .06, reverb: 0, when: audio.ctx.currentTime + .19 }); }
  let acilS = -1;
  function faz(f) {
    E.faz = f; const a = E.a;
    if (f === 'metin') { kart.goster(); audio.sfx('pop', { vol: .5 }); if (E.q?.ciz) audio.sfx('swoosh', { vol: .4 }); }
    if (f === 'cevap') { at.set({ cevapsiz: true });
      at.kapat(); kart.ac(acBilgi(E.n)); kart.altCubuk(altMod(a), altNot(a)); jokerDurum(); audio.sfx('go', { vol: .35, pitch: 1.3 }); sahne.kristal('hizli'); sahne.hal('A', 'dusun'); sahne.hal('B', 'dusun');
      const c = oku(`${ben}.c/${E.n}`); if (oku(`${ben}.j/${E.n}`)?.j === 'yari') yariUygula(false); if (c) { kart.kilitle(c.i, false); sahne.kilit(ben, true); jokerDurum(); } if (oku(`${o_}.c/${E.n}`)) { sahne.kilit(o_, true); }
      if (!c && gecen() < 1.5) { const g = E.q?.f; const ds = a.des === ben && jokerler(ben, E.n, oku).destek; if (ds) { kart.ipucu(`Gerideki destek alır: ${JOK[ds].ad} geri geldi`, 4); audio.sfx('unlock', { vol: .6 }); } else if (a.t === 'kat') ipucu('kat', 'Aynı konuyu seçerseniz doğrudan gelir', 4); else if (g === 'sira') ipucu('sira', 'Sırayla dokun, geri almak için yine dokun', 5); else if (g === 'tahmin') ipucu('tahmin', 'Çubuğu kaydır, ince ayar artı eksiyle', 5); else if (a.t === 'soru' && !gor.bas) ipucu('bas', 'Hızlı doğru cevap daha çok puan getirir', 4.5); else if (a.t === 'soru' && ay.joker && a.no >= 2) ipucu('joker', 'Jokere basılı tut, ne yaptığını gör', 5); else if (a.t === 'bahis') ipucu('bahis', 'Bilirsen kazanırsın, bilemezsen gider', 5); }
    }
  }
  function sureDoldu() { if (kart.kilitli || oku(`${ben}.c/${E.n}`)) return; const t = E.z.sure, v = E.a.t === 'bahis' ? 25 : E.q?.f === 'tahmin' ? (kart.oynadi ? kart.tahmin : null) : E.q?.f === 'sira' ? kart.sira : null; ctx.shared.set(`${ben}.c/${E.n}`, { i: v, t }); kart.kilitle(v, false); sahne.kilit(ben, v != null); audio.sfx('bad', { vol: .5 }); haptic(40); if (v == null && E.a.t !== 'kat') kart.durum('Süre doldu'); jokerDurum(); }

  /* ---------- sonuç gösterisi ---------- */
  function sonuc(n) {
    const a = E.a, q = E.q, r = oku('r/' + n), c = { A: oku(`A.c/${n}`)?.i ?? null, B: oku(`B.c/${n}`)?.i ?? null }, gec_ = ctx.time() - r.at, hizli = gec_ > 1.6; if (a.t === 'kat' || a.t === 'bahis') { c.A = r.A; c.B = r.B; }
    if (E.faz === 'giris') kart.goster(); if (E.faz !== 'cevap' && E.faz !== 'sonuc') { E.faz = 'cevap'; kart.ac(acBilgi(n)); } E.faz = 'sonuc'; const N = n, ayni = () => E.n === N && !olu, iste = (sn, f) => hizli ? f() : ctx.after(sn * 1000, () => ayni() && f());
    kart.ipucuKapat(); kart.acil(false); kart.sure(0); sahne.sayac(null); sahne.kristal('patla'); sahne.kilit('A', false); sahne.kilit('B', false); kart.altCubuk(a.t === 'kat' || a.t === 'bahis' ? 'bos' : 'yer'); kart.durum(''); at.set({ cevapsiz: false }); at.kapat(); const el = kart.cevaplar(c);
    if (!hizli) { audio.sfx('whoosh', { vol: .7 }); audio.tone({ freq: 110, type: 'sawtooth', dur: .5, vol: .06, attack: .3 }); audio.tone({ freq: 165, type: 'sawtooth', dur: .5, vol: .05, attack: .3 }); haptic(16); }
    for (const p of 'AB') if (el[p] && !hizli) { const [x, y] = orta(el[p].querySelector('.qz-im.' + p) || el[p]); sahne.huzme(p, x, y, { gec: .1, kal: .5, sonra: () => { fx.burst(x, y, { count: 10, color: RENK[p], speed: [40, 180] }); audio.sfx('collect', { vol: .5, pitch: p === 'A' ? 1 : 1.12 }); } }); }
    if (a.t === 'final' && !hizli) { for (let i = 0; i < 9; i++) ctx.after(700 + i * (150 - i * 5), () => { if (ayni()) { audio.sfx('thud', { vol: .25 + i * .06, pitch: .8 + i * .05 }); haptic(8); } }); kart.durum('Cevaplar açılıyor'); }
    iste(a.t === 'final' ? 2.1 : .95, () => { kart.dogru(r, c); a.t === 'kat' ? katSonuc(r, hizli) : a.t === 'bahis' ? bahisSonuc(r, hizli) : a.t === 'hizli' ? hizliSonuc(r, el, hizli) : soruSonuc(n, r, c, el, hizli); });
  }
  const kutla = (el, i) => { const b = kart.kap(i); if (!b) return; const [x, y] = orta(b); fx.success(x, y, .9); };
  function katSonuc(r, hizli) { if (r.kat) { if (!hizli) { audio.sfx('unlock'); kutla(null, r.kat); at.duyur('AYNI KONU!', { alt: 'Aklınız bir', ton: 'altin', sure: 1000, y: 22 }); sahne.hal('A', 'zipla', 1.6); sahne.hal('B', 'zipla', 1.6); } kart.durum(KAT[r.kat].ad); } else { if (!hizli) { audio.sfx('count'); } kart.durum('Hızlı soru karar verecek'); } }
  function bahisSonuc(r, hizli) { if (hizli) return; audio.sfx('coin'); const h_ = ['A', 'B'].filter(k => r[k] === 100), p_ = ['A', 'B'].filter(k => r[k] === 0); if (h_.length) { at.duyur(h_.length > 1 ? 'İKİSİ DE HEPSİNİ!' : 'HEPSİNİ KOYDU!', { alt: h_.length > 1 ? 'Bu ne cesaret' : P[h_[0]].name, ton: 'kirmizi', sure: 1200, y: 22 }); ctx.after(700, () => at.an('hepsi', { kim: h_.length > 1 ? ben : h_[0], onem: true })); for (const k of h_) sahne.hal(k, 'zipla', 1.8); } else if (p_.length) at.an('pas', { kim: p_[0] }); }
  function hizliSonuc(r, el, hizli) { const w = r.once; kart.durum(KAT[r.kat].ad + ' geliyor'); kart.altCubuk('bilgi', E.q.bilgi || (w ? `${P[w].name} önce bildi, konu onun: ${KAT[r.kat].ad}.` : `Kimse bilemedi, konuyu kura seçti: ${KAT[r.kat].ad}.`)); if (hizli) return; dogruIsik(r, el); if (w) { at.duyur(trUpper(KAT[r.kat].kisa || KAT[r.kat].ad), { alt: '{kim} konuyu aldı', kim: w, sure: 1200, y: 22 }); at.an('konu', { kim: w }); } }
  function dogruIsik(r, el) { const benOk = r[ben].ok; kutla(null, E.q.f === 'dort' || E.q.f === 'gorsel' || E.q.f === 'once' || E.q.f === 'dy' ? E.q.dogru : null); audio.sfx(benOk ? 'ok' : 'bad', { vol: benOk ? 1 : .7 }); haptic(benOk ? [20, 40, 30] : 60); for (const p of 'AB') { sahne.hal(p, r[p].ok ? (Math.random() < .5 ? 'sevin' : 'alkis') : (Math.random() < .5 ? 'uzul' : 'sasir'), 2.6); if (!r[p].ok && el[p]) { const [x, y] = orta(el[p]); fx.burst(x, y, { count: 12, shape: 'spark', colors: ['#ff7d86', '#ffb3b8'], speed: [60, 260], size: [6, 14], gravity: 300 }); } } }
  function soruSonuc(n, r, c, el, hizli) {
    const a = E.a, q = E.q, on = puan(n - 1, oku), kim = r.once, ikisi = r.A.ok && r.B.ok, hic = !r.A.ok && !r.B.ok, fin = a.t !== 'soru', h0 = q.f === 'gorsel' || q.f === 'dort' ? q.o[0] : ''; if (r.A.cal || r.B.cal) kart.kart.querySelector('.qz-cal')?.remove();
    const bilgi = q.bilgi || (hic ? q.f === 'sira' ? 'Doğru sıra böyle. Tam tutturan çıkmadı.' : q.f === 'tahmin' ? 'Bu sefer ikiniz de uzak düştünüz.' : 'Doğrusu: ' + (h0 || (q.f === 'dy' ? q.o[q.d] : q.o[0])) + '. Bu soru ikinizi de yendi.' : ikisi ? (kim ? `İkiniz de bildiniz, ${P[kim].name} bir adım öndeydi.` : 'İkiniz de aynı anda bildiniz!') : q.f === 'tahmin' ? `${P[r.A.ok ? 'A' : 'B'].name} daha yakındı.` : `Bu soruyu yalnız ${P[r.A.ok ? 'A' : 'B'].name} bildi.`); kart.altCubuk('bilgi', bilgi); for (const p of 'AB') if (oku(p + '.g') === n) kart.gectiCiz(p);
    if (hizli) { skorYaz(n, true); return; } dogruIsik(r, el); if (r[ben].ok) audio.sfx('star', { vol: .8, pitch: 1 + Math.min(4, r[ben].seri) * .06 });
    // puanlar kürsüye uçar
    for (const p of 'AB') { const k = sahne.kursuUst(p), v = r[p].p, bx = el[p] ? orta(el[p]) : orta(kart.sec); if (v > 0) { for (let i = 0; i < 6; i++) fx.fly(bx[0], bx[1], k.x, k.y, { shape: 'glow', color: '#ffd27a', size: 20, dur: .55, delay: .1 + i * .06 }); }
      ctx.after(650, () => { if (E.n !== n) return; if (v) { fx.text(k.x, k.y - 6, (v > 0 ? '+' : '−') + fmt(Math.abs(v)), { color: v > 0 ? '#ffd27a' : '#ff8a93', size: 27, life: 1.5 }); if (v > 0) sahne.isilda(p); } }); }
    ctx.after(700, () => { if (E.n === n) { skorYaz(n, false, true); audio.sfx('coin', { vol: .7 }); } });
    const hirsiz = r.A.cal > 0 ? 'A' : r.B.cal > 0 ? 'B' : null; if (hirsiz) ctx.after(1150, () => { if (E.n !== n) return; const x = sahne.kursuUst(karsi(hirsiz)), y = sahne.kursuUst(hirsiz); for (let i = 0; i < 9; i++) fx.fly(x.x, x.y, y.x, y.y, { shape: 'glow', color: JOK.cal.r, size: 22, dur: .7, delay: i * .05, bend: 40 }); audio.sfx('swoosh'); fx.text(x.x, x.y + 16, '−' + fmt(r[hirsiz].cal), { color: '#ff8a93', size: 22 }); ctx.after(700, () => fx.text(y.x, y.y + 16, '+' + fmt(r[hirsiz].cal), { color: JOK.cal.r, size: 24 })); sahne.hal(hirsiz, 'gul', 2); sahne.hal(karsi(hirsiz), 'sasir', 2); });
    if (r.taht) ctx.after(2700, () => E.n === n && tahtAni(n, r));
    // duyurular + atışma: en çok bir büyük an
    const seri = ['A', 'B'].filter(p => r[p].ok && r[p].seri >= 3 && r[p].seri > on[p].seri).sort((x, y) => r[y].seri - r[x].seri)[0], lider = p => p.A.top === p.B.top ? null : p.A.top > p.B.top ? 'A' : 'B', once_ = lider(on), sonraki_ = lider(r), t = p => oku(`${p}.c/${n}`)?.t ?? 99, tam = r.tam && ['A', 'B'].find(p => r.tam[p]);
    const D = (m, o, an, k, g = 500) => { at.duyur(m, { sure: 1200, y: 22, ...o }); if (an) ctx.after(g, () => { if (E.n === n) at.an(an, { kim: k }); }); };
    if (a.t === 'final') { const kz = ['A', 'B'].filter(p => r[p].ok); D(kz.length === 2 ? 'İKİSİ DE BİLDİ!' : kz.length ? 'BİLDİ!' : 'BİLEMEDİLER!', kz.length === 1 ? { alt: '{kim} bahsi kazandı', kim: kz[0], sure: 1700 } : { alt: kz.length ? 'Bahisler katlandı' : 'Bahisler uçtu gitti', ton: kz.length ? 'altin' : 'kirmizi', sure: 1700 }); if (kz.length) fx.confetti(); }
    else if (a.t === 'altin') { if (kim) D('ALTIN CEVAP!', { alt: P[kim].name, kim, sure: 1700 }); else D(hic ? 'BİLEN YOK!' : 'AYNI ANDA!', { alt: 'Bir altın soru daha', ton: 'kirmizi' }); }
    else if (hirsiz) ctx.after(500, () => D('PUAN HIRSIZI!', { alt: '{kim} yarısını kaptı', kim: hirsiz }, 'cal', hirsiz, 900));
    else if (r.boz) D('SERİ BOZULDU!', { alt: `{kim} seriyi kesti, +${BOZ}`, kim: r.boz }, r.taht ? null : 'boz', r.boz);
    else if (tam) D('TAM İSABET!', { alt: '{kim} on ikiden vurdu', kim: tam }, 'tamisabet', tam);
    else if (seri) D(r[seri].seri >= 5 ? 'DURDURULAMIYOR!' : r[seri].seri === 4 ? 'ALEV ALDI!' : 'ÜÇTE ÜÇ!', { alt: r[seri].seri % 3 === 0 && ay.joker && jokerler(seri, n, oku).dolan ? '{kim} bir jokerini geri aldı' : '{kim}: puanlar ×' + String(r[seri].k).replace('.', ','), kim: seri }, 'seri', seri);
    else if (once_ && sonraki_ && once_ !== sonraki_) D('ÖNE GEÇTİ!', { alt: P[sonraki_].name, kim: sonraki_ }, 'gecti', sonraki_);
    else if (kim && t(kim) < 1.6 && q.f !== 'dy') D('ŞİMŞEK GİBİ!', { alt: `{kim}: ${t(kim).toFixed(1).replace('.', ',')} saniye`, kim }, 'simsek', kim);
    else ctx.after(900, () => { if (E.n !== n) return; if (hic) at.an('ikisi', { kim: ben }); else if (ikisi && kim && Math.abs(t('A') - t('B')) < 1) at.an('onceki', { kim }); else if (!ikisi) at.an('yanlis', { kim: r.A.ok ? 'B' : 'A' }); });
  }
  /** Raunt sonu: konunun tacı kazananın başına uçar */
  function tahtAni(n, r) {
    const { k, w, eski } = r.taht, y = sahne.kursuUst(w), x = eski && eski !== w ? sahne.kursuUst(eski) : (() => { const [a, b] = orta(kart.kart); return { x: a, y: b }; })(), e = h('div.qz-tacu', ikon('tac', RENK[w]), ikon(KAT[k].ic, KAT[k].r)); root.append(e); const u = sahne.K[w].u, hy = y.y - u * 1.15;
    e.animate([{ transform: `translate(${x.x}px,${x.y - 30}px) translate(-50%,-50%) scale(.3)`, opacity: 0 }, { transform: `translate(${lerp(x.x, y.x, .35)}px,${Math.min(x.y, hy) - 30}px) translate(-50%,-50%) scale(1.5) rotate(-12deg)`, opacity: 1, offset: .45 }, { transform: `translate(${y.x}px,${hy}px) translate(-50%,-50%) scale(1)`, opacity: 1, offset: .72 }, { transform: `translate(${y.x}px,${hy}px) translate(-50%,-50%) scale(1)`, opacity: 1, offset: .92 }, { transform: `translate(${y.x}px,${hy - 14}px) translate(-50%,-50%) scale(.8)`, opacity: 0 }], { duration: 2300, easing: 'cubic-bezier(.35,0,.3,1)' }).onfinish = () => e.remove();
    audio.sfx('whoosh', { vol: .6 }); ctx.after(1500, () => { if (E.n !== n) return; fx.burst(y.x, hy, { count: 22, color: '#ffd27a', speed: [60, 300], size: [8, 20] }); audio.sfx('unlock'); haptic([20, 40, 40]); sahne.isilda(w); sahne.hal(w, 'zipla', 1.8); if (r[w].odul) { fx.text(y.x, y.y - 6, '+' + r[w].odul, { color: '#ffd27a', size: 27, life: 1.4 }); } skorYaz(n); });
    const dev = eski && eski !== w; at.duyur(dev ? 'TAHT DEVRİLDİ!' : eski ? 'TAHTINI KORUDU!' : 'TAHTA ÇIKTI!', { alt: `{kim}: ${tahtAd(k)} tahtı` + (dev ? `, +${TAHT}` : ''), kim: w, sure: 1500, y: 22 }); ctx.after(900, () => { if (E.n === n) at.an(dev ? 'devirdi' : 'taht', { kim: w }); });
  }
  let sonGor = false; function sonSahne() { if (sonGor) return; sonGor = true; const w = oku('son').w; bahisEl?.remove(); kart.el.classList.add('kapan'); tur.classList.remove('on'); sahne.sayac(null); sahne.son(w); for (const r of 'AB') sahne.isilda(r, r === w || !w ? 'kaz' : 'on'); at.duyur(w ? '{kim}' : 'BERABERE!', { alt: w ? 'Bu gecenin bilgesi' : 'Kimse kimseye yenilmedi', kim: w || undefined, ton: 'altin', sure: 2200, y: 56 }); fx.confetti(); ctx.after(700, () => fx.confetti()); audio.sfx(w === ben || !w ? 'win' : 'lose'); haptic(w === ben || !w ? [30, 60, 30, 60, 60] : 50); }

  /* ---------- kare döngüsü ---------- */
  let kac = 0;
  function kare(dt) {
    sahne.cerceve(dt); if (olu || !ctx.running) return; if ((kac += dt) > .2) { kac = 0; yerlestir(); }
    if (oku('son')) { if (E.faz !== 'sonuc' && E.n < 0) skorYaz(oku('n') || 0, true); sonSahne(); return; }
    const n = oku('n') || 0; if (!n || !oku('adim/' + n)) return; if (n !== E.n) kurAdim(n); if (E.n !== n) return; const s = ctx.time() - E.a.at, z = E.z, r = oku('r/' + n);
    if (r) { if (E.faz !== 'sonuc') sonuc(n); return; }
    if (E.faz === 'giris' && s >= (z.giris ?? .55)) faz('metin'); if (E.faz === 'metin' && s >= z.ac) faz('cevap');
    if (E.faz === 'cevap') { const a_ = E.a, t = s - z.ac, k = clamp(1 - t / z.sure), kal = Math.max(0, z.sure - t); sahne.sayac(k, kal, { buz: kart.donuk }); kart.sure(k); const ts = Math.ceil(kal); if (ts !== acilS && ts > 0) { acilS = ts; if (a_.t !== 'kat') nabiz(1 - kal / z.sure); if (ts <= 4) { audio.sfx('tick', { vol: .8, pitch: 1.35 - ts * .08 }); if (!kart.kilitli) { haptic(10); kart.acil(true); } } }
      if (t >= z.sure) sureDoldu(); saldiriBak(); const pc = oku(`${o_}.c/${n}`), bc = kart.kilitli; if (pc && E.pk !== n) { E.pk = n; if (pc.i != null) { sahne.kilit(o_, true); sahne.isilda(o_); sahne.hal(o_, 'goster', 1.2); audio.sfx('key', { vol: .55, pitch: .8 }); } jokerDurum(); }
      kart.durum(bc && !pc ? ilkAd(P[o_].name) + ' düşünüyor' : !bc && pc && pc.i != null ? ilkAd(P[o_].name) + ' kilitledi' : bc && pc ? 'Cevaplar geliyor' : E.a.t === 'soru' ? `${E.a.no}/${toplamSoru(ay)}` : ''); }
  }
  ctx.onState('goz', m => { if (m && m.n === E.n && E.faz === 'cevap') kart.goz(m.v); });
  ctx.shared.on((k, v) => { if (k === o_ + '.g' && v === E.n && E.faz === 'sonuc') kart.gectiCiz(o_); if (typeof k === 'string' && k.includes('.j/')) jokerDurum(); });

  return {
    async preload() { await sahne.preload(); yerlestir(); await document.fonts?.ready; },
    start({ resumed } = {}) { yerlestir(); if (hakem) ctx.every(90, hakemlik); if (!resumed && !oku('n')) { sahne.hal('A', 'salla', 1.6); sahne.hal('B', 'salla', 1.6); ctx.after(500, () => at.an('basla', { kim: ben })); } ctx.loop(kare); },
    skor() { const p = puan(oku('n') || 0, oku); return { A: p.A.top, B: p.B.top }; },
    pause() {}, resume() {}, destroy() { olu = true; beyin?.destroy(); kart.destroy(); sahne.destroy(); audio.stopMusic?.(.6); },
    test: { autoplay(on, zor = 'orta') { beyin?.destroy(); beyin = on ? createBeyin(ctx, { zor, eyle: { goz: v => { if (E.q?.f === 'tahmin' && v != null) kart.tahminKoy(v); gozYolla(v); }, sec: v => { if (E.q?.f === 'tahmin' && v != null) kart.tahminKoy(v); sec(v); }, joker: j => jokerAt(j), gec } }) : null; }, get E() { return E; }, kart, sahne, at },
  };
}
export default { create, createBot };
