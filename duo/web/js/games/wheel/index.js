// Çarkıfelek: ekran ve akış. Kurallar motor.js, durum + hakem oyun.js, sözler sozler.js. Belge: docs/oyunlar/wheel.md
import { ilkAd } from '../../shared/ad.js';
import { h, clamp, fmt } from '../../core/util.js';
import { icon, avatar } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { createFx } from '../../shared/fx.js';
import { createAtisma } from '../../shared/atisma.js';
import { sozluk } from '../../shared/sozluk.js';
import { createOyun, createHakem } from './oyun.js';
import { createTahta } from './tahta.js';
import { createCark } from './cark.js';
import { createKlavye } from './klavye.js';
import { createSunucu } from './sunucu.js';
import { SOZLER, TEPKI, createReplik, replikler } from './sozler.js';
import { karsi, gizli, harfSayisi, sessizVar, cevirir, sesliVar, sesliAlir, sonTurCift, carpan, uygun, donus, hizAcik, hizDeger, bonus, fiyat, hakki, seriKat, KEHANET, HARFTAH, OZEL } from './motor.js';
import { createBeyin } from './beyin.js';
import { createBot } from './bot.js';

const U = n => new URL('../../../assets/games/wheel/' + n, import.meta.url).href;
if (!document.querySelector('link[data-wheel]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { wheel: 1 } }));
const RENK = { A: '#6fdcf5', B: '#ff8fc4' }, ALTIN = '#ffd27a', DR = { puan: '#ffe9a8', buyuk: '#ffcf5a', cal: '#b58cff', kat: '#62e6b0', iflas: '#ff4a78', hediye: '#ff8ad0', pas: '#d8c8ff', joker: '#7fe6ea' };
const SESLER = ['tik', 'zil', 'dit', 'harf', 'alkis', 'ooo', 'off', 'sok', 'gulus', 'trampet'];

function create(ctx) {
  const root = ctx.root, ben = ctx.role, o_ = karsi(ben), P = ctx.players, hakemim = ctx.isHost || ctx.solo; let olu = false, bitti = false, beyin = null, basladi = false, mod = '', yazi = '', yerelHn = -1, yerelSon = 0, bekle = null, sesliMod = false, hizK = -1, sonSn = -1, gosterilen = { A: 0, B: 0, kA: 0, kB: 0 };
  const oy = createOyun(ctx, { olay }), { S, ay } = oy, hakem = hakemim ? createHakem(ctx, oy) : null, replik = createReplik(ctx.seed, P);
  const ses = (n, { vol = 1, pitch = 1 } = {}) => { audio.loadBuffer(U(n + '.ogg')).then(b => { const c = audio.ctx; if (!c || olu || c.state !== 'running') return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = pitch; g.gain.value = vol; s.connect(g).connect(audio.sfxBus); s.start(); }).catch(() => {}); };

  /* ---------- sahne ---------- */
  const isik = h('div.ck-isik', h('i.A'), h('i.B')), sahne = h('div.ck-sahne', h('img.ck-bg', { src: U('sahne.webp'), alt: '', draggable: false }), isik, h('div.ck-toz')); root.append(sahne);
  const cark = createCark(ctx, root, { savur, surukle: a => oy.eyle.surukle(a), basla: () => { ipucuBitti('savur'); cark.ipucu(false); }, zayif: () => ipucu('zayif', 'Biraz daha hızlı savur, çark ağırdır', 2.4, true), tik: v => { ses('tik', { vol: clamp(.28 + v * .03, .28, .6), pitch: clamp(.86 + v * .014, .86, 1.12) + Math.random() * .04 }); if (S.sira === ben || S.donus?.r === ben) haptic(v > 6 ? 4 : 9); } });
  const tahta = createTahta(root), sunucu = createSunucu(ctx, root), POD = {}; for (const r of 'AB') POD[r] = pod(r);
  const klavye = createKlavye(ctx, root, { sec: tusla, sil, gez: k => { if (klavye.mod !== 'yaz') oy.eyle.tus(k); }, geri: () => { sesliMod = false; mod = ''; guncelle(); }, pes: () => { if (ctx.running) { audio.sfx('back'); gonder(); } } });
  const sureB = h('i'), dugSes = dugme('ses', 'Sesli al', '−250 puan', () => { sesliMod = true; ipucuBitti('sesli'); mod = ''; guncelle(); }), dugCoz = dugme('coz', 'Sözü çöz', '', () => { ipucuBitti('coz'); if (oy.eyle.coz()) kilitle(); }), dugGec = dugme('gec', 'Devret', 'Kasan sende kalır', () => { if (oy.eyle.gec()) kilitle(); });
  const hakE = h('div.ck-hak'), pSira = h('div.ck-p.sira', h('div.ck-ps', sureB), hakE, h('div.ck-dz', dugSes, dugGec, dugCoz));
  const zil = h('button.ck-zil', { class: ben, 'aria-label': 'Ben biliyorum', onpointerdown: e => { e.preventDefault(); zileBas(); }, onclick: e => { if (e.detail === 0) zileBas(); } }, h('img', { src: U(`zil-${ben.toLowerCase()}.webp`), alt: '', draggable: false }), h('span', 'Ben biliyorum!')), KD = {}, durum = h('div.ck-du');
  const pBek = h('div.ck-p.bek', zil, h('div.ck-kh', durum, h('div.ck-kg', Object.entries({ ...KEHANET, ...HARFTAH }).map(([k, v]) => KD[k] = h('button', { class: k, onclick: () => kehanet(k) }, h('b', v.t), h('small', v.d), h('em', '+' + v.p))))));
  const izYazi = h('b'), izS = h('i'), pIzle = h('div.ck-p.izle', h('div.ck-ps', izS), h('div.ck-iz', avatar(P[o_], 46), h('div', izYazi, h('span.ck-nk', h('i'), h('i'), h('i')))));
  const jS = h('i'), jYazi = h('p'), pJoker = h('div.ck-p.joker', h('div.ck-ps', jS), h('div.ck-jk', h('div.ck-jr', jokerSvg()), h('div', h('b', 'Joker kullanılsın mı?'), jYazi)), h('div.ck-dz', dugme('gec', 'Sakla', 'Kaderine razı ol', () => { if (oy.eyle.joker(false)) kilitle(); }), dugme('coz', 'Kullan', 'Sahnede kal', () => { if (oy.eyle.joker(true)) kilitle(); })));
  const hizD = h('b'), hizN = h('small'), hizZ = h('button.ck-zil.dev', { class: ben, 'aria-label': 'Zile bas', onpointerdown: e => { e.preventDefault(); hizBas(); }, onclick: e => { if (e.detail === 0) hizBas(); } }, h('img', { src: U(`zil-${ben.toLowerCase()}.webp`), alt: '', draggable: false }), h('span', 'Bildiğin an bas!')), pHiz = h('div.ck-hiz', h('div.ck-hd', hizD, hizN), hizZ);
  const sonIc = h('div.ck-si'), sonBtn = h('button.btn.gold.block', { onclick: () => { audio.sfx('tap'); haptic.tap(); oy.eyle.hazir(); sonBtn.disabled = true; sonCiz(); } }, h('span', 'Devam')), pSon = h('div.ck-son', sonIc, sonBtn);
  const ipE = h('div.ck-ipucu', { role: 'status' }); root.append(pSira, pBek, pIzle, pJoker, pHiz, pSon, ipE);
  const fx = createFx(ctx, { zIndex: 40 }), at = createAtisma(ctx, { sozler: SOZLER, capa: () => POD[o_].av, capaYon: 'alt', y: innerHeight < 720 ? 62 : 57 }); ctx.phrases(TEPKI);

  function dugme(c, t, a, f) { const s = h('small', a), b = h('button.ck-d', { class: c, onclick: () => { if (!ctx.running) return; audio.sfx('tap'); haptic.tap(); f(); } }, h('b', t), s); b.alt = s; return b; }
  function jokerSvg() { return h('div', { html: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 14c7 0 10 5 11 11 1-9 3-14 7-18 4 4 6 9 7 18 1-6 4-11 11-11-3 5-4 12-5 20H11C10 26 9 19 6 14z" fill="#7fe6ea" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 7c4 4 6 9 7 18l-1 9H18l-1-9c1-9 3-14 7-18z" fill="#ff8fc4"/><rect x="10" y="33" width="28" height="7" rx="3.500" fill="#ffd27a"/><circle cx="6" cy="13" r="3.600" fill="#ffd27a"/><circle cx="24" cy="6" r="3.600" fill="#ffd27a"/><circle cx="42" cy="13" r="3.600" fill="#ffd27a"/></svg>' }).firstChild; }
  /** Dar yerlerde: uzun adın ilk sözcüğü */
  function kisaAd(r) { const n = P[r].name; return n.length > 9 && n.includes(' ') ? n.split(' ')[0] : n; }
  function pod(r) { const top = h('b.ck-tp', '0'), kasa = h('b', '0'), jk = h('span.ck-ji'), zl = h('span.ck-zi', icon('bell', 15)), av = h('div.ck-av', h('i.ck-hk'), avatar(P[r], 40)), kk = h('div.ck-ks2', h('small', 'Kasa'), kasa, jk, zl), el = h('div.ck-pod', { class: r }, av, h('div.ck-ad', h('span', { style: { fontSize: clamp(118 / kisaAd(r).length, 10.5, 13.5) + 'px' } }, kisaAd(r)), top), kk); root.append(el); return { el, top, kasa, kk, jk, zl, av }; }

  /* ---------- yerleşim ---------- */
  const olc = h('div', { style: { position: 'absolute', visibility: 'hidden', paddingTop: 'var(--st)', paddingBottom: 'var(--sb)' } }); root.append(olc); let W = 390, H = 844, L = {}, yerS = '';
  function yerlesim() {
    W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight; const cs = getComputedStyle(olc), st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0, im = [W, H, st, sb].join(); if (im === yerS) return; yerS = im;
    const kisa = H < 720, pw = (W - 64 - 8 - 6) / 2, bh = clamp(H * .218, 122, 190), by = st + (kisa ? 170 : 178), pa = 122 + sb, kh = kisa ? 44 : 51, D = Math.min(W * .885, H * .47), wy = by + bh + (kisa ? 10 : 24), R = D * .568, cy = wy + D * .06 + R; root.classList.toggle('kisa', kisa);
    for (const [k, v] of Object.entries({ '--st2': st + 8 + 'px', '--pw': pw + 'px', '--px': pw + 14 + 'px', '--sy': st + (kisa ? 82 : 90) + 'px', '--pa': pa + 'px', '--kh': kh + 'px', '--cy': cy + 'px', '--by': by + bh + 'px' })) root.style.setProperty(k, v);
    tahta.boyut(8, by, W - 16, bh); cark.boyut(W / 2, cy, D); L = { by, bh, cy, D, sb, pa, kh };
  }

  /* ---------- benim hamlelerim ---------- */
  const kilitle = () => { bekle = S.hn; guncelle(true); }, sinir = () => { audio.sfx('back', { vol: .5 }); };
  function savur(v, a) { if (S.faz !== 'karar' || S.sira !== ben || !cevirir(S)) return; const x = oy.eyle.cevir(v, a); if (!x) return; yerelHn = S.hn + 1; const d = donus(x.v, x.a, ctx.seed, S.hn + 1); d.at = x.at; yerelSon = d.a1; donusBasla(d, x.v); kilitle(); }
  function donusBasla(d, v) { cark.don(d, ctx.time()); cark.ampul('don'); audio.sfx('whoosh', { vol: .9, pitch: clamp(.8 + Math.abs(v) * .025, .8, 1.25) }); haptic([18, 30, 12]); fx.ring(W / 2, L.cy, { color: ALTIN, r: L.D * .62 }); }
  function tusla(k, b) {
    if (!ctx.running) return; if (klavye.mod === 'yaz') return yazEkle(k); if (bekle === S.hn) return; const x = klavye.mod === 'sesli' ? oy.eyle.sesli(k) : oy.eyle.harf(k); if (!x) return sinir();
    audio.sfx('key'); haptic(14); b?.classList.add('sec'); sesliMod = false; kilitle();
  }
  function yazEkle(k) { if (S.faz !== 'yaz' || S.yaz.kim !== ben || yazi.length >= S.yaz.l.length || bekle === S.hn) return; yazi += k; audio.sfx('key', { vol: .7, pitch: 1 + yazi.length * .012 }); haptic(8); yaziYolla(); if (yazi.length === S.yaz.l.length) ctx.after(520, () => S.faz === 'yaz' && yazi.length === S.yaz?.l.length && gonder()); }
  function sil() { if (S.faz !== 'yaz' || !yazi || bekle === S.hn) return; yazi = yazi.slice(0, -1); audio.sfx('back', { vol: .5 }); haptic(6); yaziYolla(); }
  const taslakOku = () => { const x = local.get('wheelYazi', null); return x && x.s === ctx.seed && x.h === S.hn && typeof x.m === 'string' ? x.m.slice(0, S.yaz.l.length) : ''; }; // yeniden açılınca yazılanlar kalsın
  const yaziYolla = () => { local.set('wheelYazi', { s: ctx.seed, h: S.hn, m: yazi }); tahta.yaz(S.yaz.l, yazi, ben); oy.eyle.yaz(yazi); hakem?.yaz(ben, yazi); };
  function gonder() { if (S.faz !== 'yaz' || S.yaz.kim !== ben || bekle === S.hn) return; if (oy.eyle.cevap(yazi)) { kilitle(); ses('trampet', { vol: .5, pitch: 1.4 }); } }
  /** Bekleme paneli yeni açıldıysa zil ve tahminler kısa süre ölü durur: süre dolarken eski düğmeye (Sakla, Devret, harf) uzanan parmak zile çarpmasın */
  let bekT = -1e9; const taze = () => performance.now() - bekT < 1000, zilAcik = t => t >= S.zilAt && !taze();
  function zileBas() { if (!ctx.running || taze()) return; ipucuBitti('zil'); if (bekle === S.hn) return; const t = ctx.time(); if (!uygun(S, ay, ben, { t: 'zil', tur: S.tur }, t)) { sinir(); if (S.zil[ben] && S.sira !== ben && S.faz !== 'yaz' && t < S.zilAt) ipucu('zilbekle', 'Çark durunca basabilirsin', 1.6, true); return; } if (oy.eyle.zil()) { zil.classList.add('bas'); ses('zil'); haptic([30, 20, 40]); kilitle(); ctx.after(900, () => { if (S.faz !== 'yaz' && bekle != null) { bekle = null; guncelle(true); } }); } }
  function hizBas() { if (!ctx.running || bekle === S.hn) return; if (!oy.eyle.hizzil()) return sinir(); hizZ.classList.add('bas'); ses('zil'); haptic([30, 20, 40]); kilitle(); ctx.after(1100, () => { if (S.faz === 'hiz' && bekle != null) { bekle = null; guncelle(true); } }); }
  function kehanet(k) { if (!ctx.running || bekle === S.hn || taze()) return; ipucuBitti('kehanet'); if (!oy.eyle.kehanet(k)) return sinir(); audio.sfx('ok', { vol: .6 }); haptic(12); secili = k; kehCiz(); }
  let secili = null, yildiz = null;

  /* ---------- ipuçları: her biri telefonda bir kez ---------- */
  const gor = local.get('wheelIpucu', {}); let ipT = null, ipMod = ''; function ipucu(k, m, sn = 4, hep) { if (!hep && gor[k]) return; if (!hep) { gor[k] = 1; local.set('wheelIpucu', gor); } ipE.textContent = m; ipE.classList.add('on'); ipE.dataset.k = k; ipMod = mod; ipT?.(); ipT = ctx.after(sn * 1000, () => ipE.classList.remove('on')); } const ipucuBitti = k => { if (ipE.dataset.k === k) ipE.classList.remove('on'); if (!gor[k]) { gor[k] = 1; local.set('wheelIpucu', gor); } };

  /* ---------- ekranı duruma getir ---------- */
  function modu(t) {
    const b = t >= S.bas, bn = S.sira === ben;
    switch (S.faz) { case 'karar': return bn ? b ? sesliMod && S.kasa[ben] >= fiyat(S) ? 'sesli' : 'karar' : 'bos' : b || S.donus || S.tur > 1 ? 'bek' : 'bos'; case 'harf': return bn ? b ? 'harf' : 'bos' : 'bek'; case 'joker': return bn ? b ? 'joker' : 'bos' : 'bek'; case 'yaz': return S.yaz.kim === ben ? 'yaz' : 'izle'; case 'hiz': return 'hiz'; case 'turson': return t > S.bas + .9 ? 'son' : 'bos'; } return 'bos';
  }
  const cagri = () => { const o = {}; for (const c of S.cagrilan) o[c] = S.t.includes(c) ? 'var' : 'yok2'; return o; };
  function guncelle(zorla) {
    const t = ctx.time(), m = modu(t); if (bekle != null && bekle !== S.hn) bekle = null; const kl = bekle === S.hn; if (m === mod && !zorla) return; const ilk = m !== mod; mod = m; root.dataset.mod = m; if (ilk && ipMod !== m) ipE.classList.remove('on');
    pSira.classList.toggle('on', m === 'karar'); pSira.classList.toggle('kilit', kl); if (m === 'bek' && !pBek.classList.contains('on')) bekT = performance.now(); pBek.classList.toggle('on', m === 'bek'); pIzle.classList.toggle('on', m === 'izle'); pJoker.classList.toggle('on', m === 'joker'); pJoker.classList.toggle('kilit', kl); pHiz.classList.toggle('on', m === 'hiz' || (!!S.hiz && (m === 'yaz' || m === 'izle'))); pSon.classList.toggle('on', m === 'son');
    cark.ac(m === 'karar' && !kl && cevirir(S)); root.classList.toggle('hizmod', !!S.hiz); root.classList.toggle('yazmod', S.faz === 'yaz');
    if (m === 'karar') { const sv = sesliAlir(S), ss = cevirir(S), pr = S.kasa[ben], fy = fiyat(S); dugSes.hidden = !ss && (pr < fy || !sv); dugGec.hidden = ss; pSira.classList.toggle('uclu', !ss && !dugSes.hidden); hakE.replaceChildren(h('span', !sessizVar(S) ? 'Sessiz harf bitti' : ss ? 'Çark hakkın' : 'Çark hakkın doldu'), ...(sessizVar(S) ? Array.from({ length: hakki(S) }, (_, i) => h('i', { class: i < S.hak ? 'v' : '' })) : [])); dugSes.disabled = !sv || pr < fy; dugSes.alt.textContent = !sv ? sesliVar(S) ? 'Bu sırada aldın' : 'Sesli harf kalmadı' : pr < fy ? `Kasada ${fy} gerek` : `−${fy} puan`; dugCoz.alt.textContent = '+' + fmt(bonus(S, ay)) + ' bonus'; if (ilk) { sira(); const o = 1 - gizli(S).length / harfSayisi(S); if (!gor.savur && ss) { cark.ipucu(true); ipucu('savur', 'Çarkı parmağınla savur!', 6, true); } else if (!ss) ipucu('hakyok', 'Sözü çöz ya da sırayı devret', 3.5, true); else if (o > .6) ipucu('coz', 'Sözü bildiysen “Sözü çöz” de, kasa senin olsun', 4.5); else if (pr >= fy * 2 && sv) ipucu('sesli', `${fy} puana sesli harf alabilirsin`, 4); } } else cark.ipucu(false);
    if (m === 'harf') { const y = S.dilim, M = carpan(S, ay); klavye.ac('harf', { cagrilan: cagri(), kilit: kl, baslik: [dilimRozet(y, M), h('span', y.t === 'puan' ? 'Sessiz harf seç' : y.t === 'cal' ? S.oz === 'soygun' ? 'Harf tutarsa kasanın hepsi senin' : 'Harf tutarsa kasanın yarısı senin' : y.t === 'kat' ? 'Harf tutarsa kasa katlanır' : 'Doğru harf, ' + fmt(3000 * M) + ' puan!')] }); if (ilk && y.t === 'puan') ipucu('harf', 'Panodaki her harf için bu kadar puan alırsın', 4); }
    else if (m === 'sesli') klavye.ac('sesli', { cagrilan: cagri(), kilit: kl, baslik: h('span', `Hangi sesli harf? −${fiyat(S)} puan`) }); else if (m === 'yaz') { if (ilk) { yazi = yazi && S.yaz ? yazi.slice(0, S.yaz.l.length) : ''; } klavye.ac('yaz', { cagrilan: S.hiz ? {} : cagri(), kilit: kl, baslik: h('span', 'Eksik harfleri sırayla yaz') }); tahta.yaz(S.yaz.l, yazi, ben); } else klavye.ac(null);
    if (m === 'joker') jYazi.textContent = S.jneden === 'iflas' ? `Kullanırsan kasandaki ${fmt(S.kasa[ben])} puan kurtulur.` : 'Kullanırsan sıra sende kalır.';
    if (m === 'izle') { izYazi.textContent = ctx.partner.name + (S.yaz.neden === 'coz' ? ' sözü çözüyor' : ' zile bastı, yazıyor'); }
    if (m === 'bek') { zilCiz(); kehCiz(); } if (m === 'son') { sonCiz(); root.style.setProperty('--sonh', pSon.offsetHeight + 'px'); } if (m === 'hiz') zilHiz(); aktif();
  }
  function dilimRozet(y, M) { return h('em.ck-rz', { class: y.t }, y.t === 'puan' ? fmt(y.v * M) : y.t === 'buyuk' ? fmt(3000 * M) : y.t === 'cal' ? 'Çal' : 'Çift'); }
  function zilCiz() { const v = S.zil[ben] > 0, iki = S.zil[ben] > 1, t = ctx.time(), a = v && zilAcik(t) && (S.faz === 'karar' || S.faz === 'harf'); zil.classList.toggle('yok', !v); zil.classList.toggle('hazir', a); zil.classList.toggle('bas', bekle === S.hn); zil.querySelector('span').textContent = v ? 'Ben biliyorum!' + (iki ? ' ×2' : '') : 'Zilini kullandın'; durumCiz(); if (a && 1 - gizli(S).length / harfSayisi(S) > .5 && S.faz === 'karar' && t > S.bas) ipucu('zil', 'Bildiysen zile bas: kasanın yarısı da senin. Yanlışsa −500!', 6); }
  let uzakTus = null; function durumCiz() { const n = ilkAd(ctx.partner.name); durum.textContent = S.donus && ctx.time() < S.donus.at + S.donus.D ? 'Çark dönüyor…' : S.faz === 'joker' ? n + ' jokerine bakıyor' : S.faz === 'harf' ? uzakTus ? `${n}: “${uzakTus}” mi desem?` : n + ' harf seçiyor' : cevirir(S) ? S.seri[ben] ? `Seri ×${seriKat(S, ben)}! Nerede duracak?` : 'Çark nerede duracak?' : n + ' düşünüyor'; }
  function kehCiz() {
    const t = ctx.time(), don = S.donus?.hn === S.hn && t < S.donus.at + S.donus.D, hf = S.faz === 'harf' && !don, a = !secili && !taze() && uygun(S, ay, ben, { t: 'kehanet', v: hf ? 'var' : 'dusuk', hn: S.hn }, t), x = seriKat(S, ben); pBek.classList.toggle('kacik', !a); pBek.classList.toggle('hft', hf); pBek.dataset.x = x;
    for (const k in KD) { KD[k].disabled = !a; KD[k].classList.toggle('on', secili === k); KD[k].querySelector('em').textContent = '+' + fmt((KEHANET[k] || HARFTAH[k]).p * carpan(S, ay) * x); } if (a && !don) ipucu(hf ? 'harftah' : 'kehanet', hf ? 'Bu harf panoda çıkar mı? Tahmin et' : 'Tahminin tutarsa puan doğrudan hanene yazılır', 4.5); if (a && x > 1) ipucu('seri', 'Üst üste tutan tahmin katlanır, serini bozma!', 4);
  }
  function zilHiz() { const t = ctx.time(), k = hizAcik(S, t), kl = S.hiz.kilit[ben] - k; hizZ.classList.toggle('yok', kl > 0); hizZ.classList.toggle('hazir', kl <= 0 && t >= S.hiz.t0); hizZ.classList.toggle('bas', bekle === S.hn); hizZ.querySelector('span').textContent = kl > 0 ? `${kl} harf bekle` : t < S.hiz.t0 ? 'Hazır ol…' : 'Bildiğin an bas!'; }
  function aktif() { const r = S.faz === 'yaz' ? S.yaz.kim : S.hiz || S.faz === 'turson' ? null : S.sira; for (const p of 'AB') { POD[p].el.classList.toggle('on', p === r); POD[p].zl.classList.toggle('yok', !S.zil[p]); POD[p].jk.replaceChildren(...Array.from({ length: S.joker[p] }, jokerSvg)); } isik.dataset.k = r || ''; }
  function sira() { audio.sfx('go', { vol: .45, pitch: 1.15 }); haptic([12, 40, 12]); }
  function para(anlik) { const g = { A: S.top.A, B: S.top.B, kA: S.kasa.A, kB: S.kasa.B }; for (const r of 'AB') { say(POD[r].top, gosterilen[r], g[r], anlik); say(POD[r].kasa, gosterilen['k' + r], g['k' + r], anlik); POD[r].kk.classList.toggle('dolu', g['k' + r] >= 1000); if (!anlik && g['k' + r] > gosterilen['k' + r]) zipla(POD[r].kk); if (!anlik && g[r] > gosterilen[r]) zipla(POD[r].el); } gosterilen = g; }
  const zipla = e => { e.classList.remove('zip'); void e.offsetWidth; e.classList.add('zip'); };
  const sayT = new Map(); function say(e, a, b, anlik) { sayT.get(e)?.(); if (anlik || a === b) { e.textContent = fmt(b); return; } let i = 0; const n = 14; sayT.set(e, ctx.every(34, () => { i++; e.textContent = fmt(a + (b - a) * (1 - (1 - i / n) ** 2)); if (i >= n) { sayT.get(e)?.(); sayT.delete(e); } })); }

  function sonCiz() {
    const s = S.turson; if (!s) return; const r = s.kim, sat = [], hz = i => ctx.shared.get(i + '.g') === S.hn; if (r && s.neden !== 'hiz') { sat.push(['Kasa', s.kasa], ['Çözme bonusu', s.bonus]); if (s.calinan) sat.push([ek_(karsi(r)) + ' kasasından', s.calinan]); }
    const son = S.hiz ? (S.hiz.no >= ay.hiz.length && S.top.A !== S.top.B) : false, soz = S.y || S.t.toLocaleLowerCase('tr-TR').replace(/(^|[\s])(\S)/, (_, a, b) => a + b.toLocaleUpperCase('tr-TR')); sonIc.replaceChildren(...[h('p.ck-sz', { 'data-atisma-kacin': '' }, '“' + soz + '”'), h('div.ck-kz', { class: r || 'y', 'data-atisma-kacin': '' }, r ? [avatar(P[r], 52), h('div', h('span', P[r].name + (s.neden === 'zil' ? ' zille kaptı' : s.neden === 'tamam' ? ' son harfi açtı' : ' bildi')), h('b', '+' + fmt(s.toplam)))] : h('span', s.neden === 'kimse' ? 'Bu sözü kimse çözemedi. Kasaların yarısı sizde kaldı.' : 'Kimse zile basmadı.')), sat.length ? h('div.ck-dk', { 'data-atisma-kacin': '' }, sat.map(([a, b]) => h('span', a, h('b', fmt(b))))) : null, h('div.ck-sk', { 'data-atisma-kacin': '' }, ['A', 'B'].map(p => h('div', { class: p + (S.top[p] > S.top[karsi(p)] ? ' ust' : '') }, h('span', kisaAd(p)), h('i', { style: { '--w': clamp(S.top[p] / Math.max(S.top.A, S.top.B, 1), .06, 1) } }), h('b', fmt(S.top[p])))))].filter(Boolean));
    sonBtn.disabled = hz(ben); sonBtn.querySelector('span').textContent = hz(ben) ? hz(o_) || ctx.solo ? 'Geliyor…' : ctx.partner.name + ' bekleniyor' : son ? 'Kazananı göster' : S.hiz || S.tur >= ay.tur ? S.hiz ? 'Sıradaki söz' : 'Hız finaline geç' : S.tur + 1 === ay.tur ? 'Son tura geç' : 'Sonraki tur';
  }
  const ek_ = r => r === ben ? 'Senin' : ctx.ek('in');

  /* ---------- olaylar ---------- */
  const zamanlar = new Set(); // bekleyen gösteriler: geri alınan hamleninkiler iptal edilir
  const zaman = (t, f, hn = S.hn) => { const w = (t - ctx.time()) * 1000; if (w < -2500) return; const x = ctx.after(Math.max(0, w), () => { zamanlar.delete(x); if (!olu) f(S.hn === hn); }); zamanlar.add(x); };
  const kasaYeri = r => { const b = POD[r].kk.getBoundingClientRect(), o = root.getBoundingClientRect(); return [b.left + b.width / 2 - o.left, b.top + b.height / 2 - o.top]; }, yer = ([x, y]) => { const o = root.getBoundingClientRect(); return [x - o.left, y - o.top]; };
  const ozelCiz = () => tahta.surpriz(S.hiz ? '' : OZEL[S.oz]?.t || '');
  const mikro = (l, x) => { if (l?.[0]) sunucu.de(replik(...l), x); };
  function olay(d, sessiz) {
    d.M = carpan(S, ay); d.v = d.v0; d.altin = S.hiz && S.hiz.no > ay.hiz.length; d.sonmu = S.hiz?.no === ay.hiz.length; d.umut = d.sonmu && S.hiz.v > ay.hiz.at(-1); const R = replikler(d, S, sonTurCift(ay) && S.tur === ay.tur); if (d.t !== 'kehanet') { yazi = ''; secili = d.t === 'cevir' && d.keh?.r === ben ? d.keh.v : null; } if (sessiz) { R.forEach(l => l && mikro(l, { sessiz: true })); return; }
    const o = olaylar[d.t]; if (d.t !== 'kehanet') { sesliMod = false; bekle = null; uzakTus = null; } if (d.geri) geriAl(); if (yerelHn > 0 && d.t !== 'cevir' && d.t !== 'kehanet' && yerelHn >= S.hn) { cark.koy(S.aci); cark.ampul('bos'); yerelHn = -1; } try { o?.(d, R); } catch (e) { console.error(e); } mod = ''; guncelle(true);
  }
  /** Zil, partnerin son hamlesinden önce basılmış: çark durur, açılmaya başlayan kareler kapanır */
  function geriAl() { zamanlar.forEach(f => f()); zamanlar.clear(); yerelHn = -1; cark.dur(S.aci); cark.ampul('bos'); tahta.kur(S.t, S.k, S.acik); altinCiz(); para(true); }
  const altinCiz = () => tahta.yildizla(S.altin);
  function harflerAc(d, t0) { // kareleri yak, puanı kasaya uçur
    const t = ctx.time(), gec = Math.max(0, t0 + .5 - t), [kx, ky] = kasaYeri(d.r || 'A'), n = d.l.length; tahta.ac(d.l, { gec, olay: (i, j) => { const [x, y] = yer(tahta.orta(i)); ses('harf', { vol: .8, pitch: 1 + j * .09 }); haptic(10); fx.sparks(x, y, { color: ALTIN, count: 9 }); fx.ring(x, y, { color: '#fff3d0', r: 34 }); if (d.para && d.r) fx.fly(x, y, kx, ky, { shape: 'glow', color: ALTIN, size: 20, dur: .55, delay: .12 }); } }); return t0 + .5 + n * .32 + .35;
  }
  function kazandi(d, t0) { // tur kapanışı
    const r = d.turson.kim; zaman(t0, () => { cark.ampul('kazan'); tahta.ac([...S.t].map((c, i) => i), { ara: .045 }); tahta.parla(); para(); if (r) { ses('alkis', { vol: .9 }); audio.sfx('win', { vol: .55 }); fx.confetti(); haptic([30, 40, 30, 40, 60]); const [x, y] = kasaYeri(r); for (let i = 0; i < 12; i++) fx.fly(W / 2 + (Math.random() - .5) * 220, L.by + L.bh / 2, x, y - 24, { shape: 'star', color: i % 2 ? ALTIN : RENK[r], size: 22, dur: .7, delay: .3 + i * .05 }); } else ses('off'); });
  }
  const olaylar = {
    tur(d, R) {
      tahta.kur(S.t, S.k, S.acik, { anim: true }); tahta.deger(''); cark.koy(S.aci); cark.ampul('bos'); cark.dilimKapat(); para(true); altinCiz(); ozelCiz(); const son = sonTurCift(ay) && S.tur === ay.tur, oz = OZEL[S.oz]; at.duyur(son ? 'SON TUR' : S.tur + '. TUR', { alt: son ? 'Bütün puanlar iki kat' : S.k, ton: son ? 'altin' : 'mavi', sure: 1200 }); for (let i = 0; i < 6; i++) zaman(d.at + .25 + i * .12, () => audio.sfx('page', { vol: .4, pitch: 1 + i * .08 }));
      if (oz) { zaman(d.at + 1.5, () => { at.duyur(oz.t.toLocaleUpperCase('tr-TR'), { alt: oz.d, ton: 'altin', sure: 1500 }); audio.sfx('magic', { vol: .8 }); mikro(['oz_' + S.oz, { r: S.sira }], { hal: 'sas' }); }); } zaman(d.at + (oz ? 3.4 : 1.5), () => mikro(R[0], { hal: 'gul' })); zaman(S.bas - .3, ok => { if (!ok) return; if (son) at.an('sontur', { kim: S.top.A === S.top.B ? S.sira : S.top.A > S.top.B ? 'A' : 'B', onem: true }); else if (S.tur === 1) at.an('basla', { kim: S.sira }); }); muzik(false);
    },
    cevir(d, R) {
      const x = d.donus, r = d.r, y = d.dilim, iniş = x.at + x.D; if (yerelHn !== S.hn || Math.abs(yerelSon - x.a1) > .01) donusBasla(x, d.v || 8); /* süre dolup hakem çevirdiyse kendi fiskem değil onunki geçerli */ yerelHn = -1; mikro(R[0]); at.kapat();
      zaman(iniş - 1.1, () => { if (x.D > 4) ses('trampet', { vol: .32, pitch: 1.25 }); });
      zaman(iniş + .05, () => { cark.ampul(y.t === 'iflas' ? 'kara' : 'kazan'); cark.dilimGoster(DR[y.t]); const [bx, by] = yer(cark.ibreYeri()); fx.burst(bx, by + 14, { count: 16, shape: 'spark', colors: [DR[y.t], '#fff'], speed: [80, 300], size: [8, 20] }); haptic([20, 30, 20]); audio.sfx('thud', { vol: .5, pitch: 1.3 }); ctx.after(1500, () => !cark.donuyor && cark.ampul('bos')); kehGoster(d.keh); });
      zaman(iniş + .4, () => {
        const uz = { buyuk: 'sas', iflas: 'uzul', pas: 'sas', cal: 'sas', joker: 'gul', hediye: 'gul', kat: 'gul' }[y.t] || ''; mikro(R[1], { hal: uz }); para();
        if (y.t === 'buyuk') { at.duyur('BÜYÜK ÖDÜL!', { alt: `${fmt(3000 * d.M)} puanlık harf`, ton: 'altin', sure: 1300 }); ses('ooo'); fx.success(W / 2, L.cy - L.D * .3, 1.2); at.an('buyuk', { kim: r, onem: true }); }
        else if (y.t === 'iflas') iflas(d, r); else if (y.t === 'pas') { at.duyur('PAS!', { alt: d.jokerSor ? '{kim}, jokerin var' : 'Sıra {kim} tarafında', kim: d.jokerSor ? r : karsi(r), sure: 1000 }); ses('dit', { vol: .4 }); if (!d.jokerSor) at.an('pas', { kim: r }); }
        else if (y.t === 'joker') { at.duyur(d.dolu ? '+500' : 'JOKER!', { alt: d.dolu ? 'Cebinde yer kalmadı' : 'Bir kez kurtarır', ton: 'yesil', sure: 1100 }); audio.sfx('unlock'); at.an('joker', { kim: r }); zipla(POD[r].kk); } else if (y.t === 'cal') { at.duyur('ÇAL!', { alt: S.oz === 'soygun' ? 'Harf tutarsa kasanın hepsi' : 'Harf tutarsa kasanın yarısı', ton: 'pembe', sure: 1000 }); audio.sfx('door', { vol: .7 }); } else if (y.t === 'kat') { at.duyur('ÇİFT PUAN!', { alt: 'Harf tutarsa kasa katlanır', ton: 'yesil', sure: 1000 }); audio.sfx('star'); }
        else if (y.t === 'hediye') { at.duyur('HARF HEDİYE!', { alt: `Kutudan ${d.h} çıktı`, ton: 'pembe', sure: 1000 }); audio.sfx('magic'); } else audio.sfx('collect', { vol: .7 }); guncelle(true); });
      if (d.l) { altinAc(d, iniş + .9); harflerAc(d, iniş + .9); if (d.turson) kazandi(d, S.bas); }
    },
    kehanet(d) { if (d.r === ben) { secili = d.v; } if (d.keh) { zaman(S.donus.at + S.donus.D + .05, () => kehGoster(d.keh)); } else if (d.r !== ben) { audio.sfx('pop', { vol: .4 }); } },
    harf(d, R) {
      const n = d.l.length, r = d.r; cark.dilimKapat(); if (d.keh) zaman(d.at + .55 + n * .32, () => kehGoster(d.keh)); if (!n) return yok(d, R); altinAc(d, d.at); const son = harflerAc(d, d.at); zaman(d.at + .5 + n * .32, () => { mikro(R[0], { hal: 'gul' }); para(); });
      zaman(son - .15, () => { const y = d.dilim.t, [x, k] = kasaYeri(r); fx.text(x, k + 36, '+' + fmt(d.para), { rise: 14, color: ALTIN, size: 27, life: 1.4 }); audio.sfx('coin', { vol: .8 });
        if (y === 'cal' && d.calinan) { const a = kasaYeri(karsi(r)); for (let i = 0; i < 10; i++) fx.fly(a[0], a[1], x, k, { shape: 'glow', color: '#b58cff', size: 22, dur: .7, delay: i * .05, bend: 50 }); fx.text(a[0], a[1] + 36, '−' + fmt(d.calinan), { rise: 14, color: '#ff8a93', size: 24 }); at.duyur('SOYGUN!', { alt: S.oz === 'soygun' ? '{kim} kasayı boşalttı' : '{kim} kasanın yarısını kaptı', kim: r, sure: 1200 }); ses('gulus', { vol: .8 }); haptic([20, 30, 20, 30, 60]); at.an('cal', { kim: r, onem: true }); }
        else if (y === 'buyuk') { at.duyur('+' + fmt(d.para), { alt: '{kim} hazineyi kaptı', kim: r, sure: 1300 }); fx.confetti(); ses('alkis', { vol: .8 }); at.an('buyuk', { kim: r, onem: true }); } else if (y === 'kat') { at.duyur('KASA KATLANDI!', { alt: '+' + fmt(d.para), kim: r, sure: 1100 }); at.an('kat', { kim: r }); }
        else if (n >= 3) { at.duyur(`${n} TANE ${d.h}!`, { alt: '+' + fmt(d.para) + ' puan', kim: r, sure: 1100 }); ses('alkis', { vol: .45, pitch: 1.05 }); at.an('cok', { kim: r }); } });
      if (d.turson) kazandi(d, S.bas);
    },
    sesli(d, R) { para(); if (!d.l.length) return yok(d, R); altinAc(d, d.at); harflerAc(d, d.at); zaman(d.at + .5 + d.l.length * .32, () => mikro(R[0])); if (d.turson) kazandi(d, S.bas); },
    joker(d, R) { mikro(R[0], { hal: d.k ? 'gul' : 'sas' }); if (d.k) { at.duyur('KURTULDU!', { alt: '{kim} jokerini kullandı', kim: d.r, sure: 1100 }); audio.sfx('magic'); fx.success(W / 2, L.cy - 40, 1); at.an('kurtul', { kim: d.r }); } else if (d.giden != null) { iflas(d, d.r); } para(); },
    gec(d, R) { mikro(R[0]); audio.sfx('back'); },
    ikram(d, R) { mikro(R[0], { hal: 'gul' }); if (d.h) harflerAc(d, d.at + .4); else { para(); kazandi(d, S.bas - .4); } },
    coz(d, R) { mikro(R[0], { hal: 'sas' }); cark.dilimKapat(); audio.sfx('whoosh', { vol: .6 }); audio.tone({ freq: 98, type: 'sawtooth', dur: .9, vol: .05, attack: .5 }); fx.flash(RENK[d.r], .35); tahta.yaz(S.yaz.l, '', d.r); muzik(true); },
    zil(d, R) { mikro(R[0], { hal: 'sas' }); zilCaldi(d.r, '{kim} biliyor mu?'); at.an('zil', { kim: d.r, onem: true }); at.kapat(); },
    hizzil(d, R) { const l = S.hiz.sira.slice(S.hiz.k0, hizK); if (l.length) tahta.kapat(l); hizAc(S.hiz.k0); mikro(R[0], { hal: 'sas' }); zilCaldi(d.r, fmt(d.deger) + ' puan için'); },
    cevap(d, R) {
      const r = d.r; tahta.yaz(d.lh, d.y || '', r); muzik(false); if (d.ok) { audio.sfx('ok'); zaman(d.at + .35, () => { at.duyur(d.neden === 'zil' ? 'ZİLLE BİLDİ!' : 'BİLDİ!', { alt: '{kim}: +' + fmt(d.turson.toplam), kim: r, sure: 1500 }); mikro(R[0], { hal: 'gul' }); }); kazandi(d, d.at + .4); zaman(Math.max(d.at + 1.6, S.bas + 1.35), () => at.an(d.neden === 'zil' ? 'zilbildi' : d.neden === 'hiz' ? 'hizli' : 'cozdu', { kim: r, onem: true })); return; }
      tahta.yazBitti(d.lh, true); ses('dit', { vol: .8 }); haptic([60, 40, 90]); root.classList.remove('sars'); void root.offsetWidth; root.classList.add('sars'); fx.flash('#ff4a5e', .6); mikro(R[0], { hal: 'uzul' }); at.duyur('YANLIŞ!', { alt: d.neden === 'zil' ? (d.ceza ? `${fmt(d.ceza)} puan karşıya gitti` : 'Zilin bitti') : d.neden === 'hiz' ? 'Dört harf bekleyecek' : 'Sıra karşı tarafta', ton: 'kirmizi', sure: 1300 }); zaman(d.at + .8, () => { ses('off', { vol: .7 }); para(); if (d.ceza) { const a = kasaYeri(r), b = kasaYeri(karsi(r)); for (let i = 0; i < 8; i++) fx.fly(a[0], a[1], b[0], b[1], { shape: 'glow', color: ALTIN, size: 20, dur: .6, delay: i * .05, bend: 50 }); } }); zaman(d.at + 1.3, () => at.an(d.neden === 'zil' ? 'zilyanlis' : 'yanlis', { kim: r, onem: d.neden === 'zil' }));
    },
    hiz(d, R) { hizK = 0; tahta.kur(S.t, S.k, S.acik, { anim: true }); altinCiz(); ozelCiz(); tahta.deger(''); cark.ampul('bos'); para(true); if (S.hiz.no === 1) { at.duyur('HIZ FİNALİ', { alt: 'Harfler kendi açılır, bilen zile basar', ton: 'altin', sure: 2300 }); ses('alkis', { vol: .5 }); audio.music('adventure', { vol: .34, fade: 1 }); } else at.duyur(d.altin ? 'ALTIN SÖZ' : d.sonmu ? 'SON SÖZ' : S.hiz.no + '. SÖZ', { alt: d.umut ? fmt(S.hiz.v) + ' puan: fark kapanabilir!' : fmt(S.hiz.v) + ' puan masada', ton: 'altin', sure: d.sonmu ? 1800 : 1100 }); mikro(R[0], { hal: 'gul' }); for (let i = 0; i < 3; i++) zaman(S.hiz.t0 - 1.5 + i * .5, () => audio.sfx('count', { vol: .6 })); zaman(S.hiz.t0, () => audio.sfx('go', { vol: .6 })); },
    hizbos(d, R) { mikro(R[0], { hal: 'uzul' }); kazandi(d, d.at + .3); },
    bitti(d, R) { mikro(R[0], { hal: 'gul' }); const w = S.kazanan; at.duyur(w ? '{kim}' : 'BERABERE!', { alt: w ? 'Gecenin yıldızı' : 'Çark bile karar veremedi', kim: w || undefined, ton: 'altin', sure: 2600, y: 50 }); ses('alkis'); audio.sfx('win'); for (let i = 0; i < 3; i++) zaman(d.at + i * .8, () => fx.confetti()); cark.ampul('kazan'); audio.stopMusic(1.5); if (!yildiz) root.append(yildiz = h('div.ck-yildiz', w ? [h('div', { class: w }, h('i'), avatar(P[w], 128), icon('crown', 54))] : ['A', 'B'].map(r => h('div', { class: r }, h('i'), avatar(P[r], 104))), h('b', fmt(S.top.A) + ' – ' + fmt(S.top.B)))); },
  };
  function altinAc(d, t0) { if (!d.altinHarf) return; zaman(t0 + .9 + d.l.length * .32, () => { const [x, y] = kasaYeri(d.r); at.duyur('ALTIN HARF!', { alt: '{kim}: +' + fmt(d.altinHarf), kim: d.r, ton: 'altin', sure: 1300 }); fx.success(W / 2, L.by + L.bh / 2, 1.2); fx.text(x, y + 36, '+' + fmt(d.altinHarf), { rise: 14, color: ALTIN, size: 28, life: 1.5 }); audio.sfx('unlock'); haptic([20, 30, 50]); para(); at.an('altin', { kim: d.r, onem: true }); altinCiz(); }); }
  function zilCaldi(r, alt) { if (r !== ben) ses('zil'); haptic([40, 30, 60]); fx.flash(RENK[r], .7); at.duyur('ZİL!', { alt, kim: r, sure: 1000 }); cark.dilimKapat(); cark.uzak(S.aci); tahta.yaz(S.yaz.l, '', r); zipla(POD[r].el); muzik(true); }
  function yok(d, R) { zaman(d.at + .45, () => { ses('dit', { vol: .6 }); haptic([50, 30, 50]); mikro(R[0], { hal: 'uzul' }); at.duyur(d.h + ' YOK!', { alt: d.jokerSor ? 'Joker imdada yetişir mi?' : 'Sıra {kim} tarafında', kim: d.jokerSor ? d.r : karsi(d.r), sure: 950 }); }); zaman(d.at + 1.3, () => { if (!d.jokerSor) at.an('iska', { kim: d.r }); }); para(); }
  function iflas(d, r) { const g = d.giden || 0; at.duyur('İFLAS!', { alt: d.jokerSor ? 'Joker kurtarabilir!' : g ? `${fmt(g)} puan uçtu` : 'Kasa zaten boştu', ton: 'kirmizi', sure: 1400 }); audio.sfx('lose', { vol: .7 }); ses('off'); haptic([80, 40, 120]); root.classList.remove('sars'); void root.offsetWidth; root.classList.add('sars'); fx.flash('#ff2a55', .8); if (d.jokerSor) return; const [x, y] = kasaYeri(r); if (g) fx.burst(x, y, { count: 26, shape: 'dot', colors: [ALTIN, '#ffb84a', '#fff0c0'], speed: [80, 340], size: [6, 13], gravity: 900, life: [.8, 1.5], drag: .6 }); para(); at.an('iflas', { kim: r, onem: g >= 500 }); ctx.after(900, () => ses('gulus', { vol: .5 })); }
  function kehGoster(k) { if (!k) return; const [x, y] = kasaYeri(k.r); if (k.ok) { fx.text(x, y + 36, '+' + fmt(k.p), { rise: 14, color: RENK[k.r], size: 25, life: 1.5 }); if (k.r === ben) { audio.sfx('star', { vol: .7 }); haptic([10, 30, 10]); } para(); ctx.after(900, () => at.an(k.seri === 3 ? 'seri' : 'kehanet', { kim: k.r, onem: k.seri === 3 })); if (k.seri === 3) at.duyur('FALCI SERİSİ!', { alt: '{kim}: +' + fmt(k.p), kim: k.r, sure: 1100 }); } if (k.r === ben) { const e = KD[k.v]; e.classList.add(k.ok ? 'tut' : 'kac'); ctx.after(1300, () => { e.classList.remove('tut', 'kac'); if (secili === k.v) secili = null; if (mod === 'bek') kehCiz(); }); } }
  function hizAc(k) { const l = S.hiz.sira.slice(Math.max(0, hizK), k); hizK = k; if (l.length) tahta.ac(l, { olay: i => { const [x, y] = yer(tahta.orta(i)); ses('harf', { vol: .6, pitch: 1 + (k % 8) * .05 }); fx.sparks(x, y, { color: ALTIN, count: 7 }); } }); }
  let gergin = null; function muzik(g) { if (g === gergin) return; gergin = g; if (S.hiz) return; audio.music(U('muzik.ogg'), { vol: g ? .12 : .34, fade: .8 }); }

  /* ---------- her kare ---------- */
  let sonK = -1, sonZ = false, sonDon = false; function kare(dt, t) {
    cark.kare(dt, t); if (!S.t) return; if (modu(t) !== mod) guncelle(); const b = S.sure ? clamp((S.bas + S.sure - t) / S.sure) : 1, k = Math.round(b * 200) / 200;
    if (k !== sonK) { sonK = k; for (const e of [sureB, izS, jS]) e.style.transform = `scaleX(${k})`; klavye.sure(k); for (const r of 'AB') POD[r].av.firstChild.style.setProperty('--sk', k); pSira.classList.toggle('acil', k < .28); }
    const sn = Math.ceil(S.bas + S.sure - t); if (['karar', 'harf', 'joker', 'sesli', 'yaz'].includes(mod) && bekle == null && sn !== sonSn) { sonSn = sn; if (sn <= 5 && sn > 0) { audio.sfx('tick', { vol: .7, pitch: sn <= 2 ? 1.3 : 1 }); if (sn <= 3) haptic(10); } if (sn <= 0 && mod === 'yaz') gonder(); }
    if (mod === 'bek') { const z = zilAcik(t), dn = !!(S.donus && t < S.donus.at + 1.3) && !taze(); if (z !== sonZ || dn !== sonDon) { sonZ = z; sonDon = dn; zilCiz(); kehCiz(); } }
    if (S.hiz && (S.faz === 'hiz' || S.faz === 'yaz')) { const n = hizAcik(S, t); if (S.faz === 'hiz' && n > hizK) { hizAc(n); zilHiz(); } const dg = hizDeger(S, n); if (hizD.textContent !== fmt(dg)) { hizD.textContent = fmt(dg); hizN.textContent = 'puan'; zipla(hizD); } if (S.faz === 'hiz' && t >= S.hiz.t0 !== sonZ) { sonZ = t >= S.hiz.t0; zilHiz(); } }
    if (S.faz === 'bitti' && hakemim && !bitti && t > S.bas + 3.2) bitir();
  }
  function bitir() { bitti = true; const s = S.say, w = S.kazanan, iki = f => `${f('A')} – ${f('B')}`; ctx.finish({ winner: w, points: { A: S.top.A, B: S.top.B }, rounds: S.turlar, stats: [{ label: 'Çözülen söz', value: iki(r => s[r].coz) }, { label: 'Açılan harf', value: iki(r => s[r].harf) }, { label: 'En büyük vurgun', value: iki(r => fmt(s[r].enBuyuk)) }, { label: 'Tutan tahmin', value: iki(r => s[r].keh) }, { label: 'İflas', value: iki(r => s[r].iflas) }], text: w ? `Çark ${P[w].name} için döndü. Bakalım rövanşta kime küser?` : 'Puanlar eşit, gönüller bir. Çark ikinizi de seviyor.' }); }

  /* ---------- yeniden kurulum ---------- */
  function kur() {
    oy.isle(true); const t = ctx.time(); if (!S.t) return; if (S.hiz) { hizK = hizAcik(S, t); } tahta.kur(S.t, S.k, S.hiz && S.faz !== 'turson' && S.faz !== 'bitti' ? S.hiz.sira.slice(0, hizK) : S.acik); para(true); altinCiz(); ozelCiz(); if (S.donus && t < S.donus.at + S.donus.D) { cark.koy(S.donus.a0); cark.don(S.donus, t); cark.ampul('don'); } else cark.koy(S.aci); if (S.faz === 'yaz') { yazi = S.yaz.kim === ben ? taslakOku() : ''; tahta.yaz(S.yaz.l, yazi, S.yaz.kim); if (yazi) { oy.eyle.yaz(yazi); hakem?.yaz(ben, yazi); } } mod = ''; guncelle(true); if (S.hiz) audio.music('adventure', { vol: .34 });
  }

  ctx.onState('el', m => { if (!m || m.h !== S.hn || !S.t) return; if (typeof m.a === 'number' && S.faz === 'karar' && S.sira === o_ && !cark.donuyor) cark.uzak(m.a); if (typeof m.y === 'string' && S.faz === 'yaz' && S.yaz.kim === o_) { tahta.yaz(S.yaz.l, m.y, o_); audio.sfx('key', { vol: .3, pitch: .9 }); } if ('k' in m && mod === 'bek') { uzakTus = m.k; durumCiz(); } });
  ctx.shared.on('*', (k, v, uzak) => { if (!basladi || olu) return; if (uzak && k.startsWith('e/')) oy.isle(); else if (k.endsWith('.g') && mod === 'son') sonCiz(); });
  if (hakem) ctx.every(60, () => basladi && hakem.adim());
  ctx.loop((dt, t) => { yerlesim(); if (basladi) kare(dt, t); }); ctx.loop(dt => { if (!basladi || !ctx.running) { yerlesim(); cark.kare(dt, basladi ? ctx.time() : 0); } }, { always: true }); yerlesim();

  return {
    async preload() { const [b] = await Promise.all([sozluk.cark(), ...['sahne', 'cark', 'cark-b', 'cember', 'kabuk', 'gobek', 'ok', 'zil-a', 'zil-b', 'mikro'].map(n => { const i = new Image(); i.src = U(n + '.webp'); return i.decode().catch(() => {}); })]); oy.bankaKur(b); SESLER.forEach(n => audio.loadBuffer(U(n + '.ogg')).catch(() => {})); audio.loadBuffer(U('muzik.ogg')).catch(() => {}); },
    start() { basladi = true; if (S.n || ctx.shared.get('e/1')) kur(); if (!S.hiz) { gergin = null; muzik(false); } if (!S.t) sunucu.de('Işıklar, kamera, aşk! Başlıyoruz.', { hal: 'gul' }); },
    pause() { at.kapat(); }, resume() { mod = ''; guncelle(true); },
    destroy() { olu = true; beyin?.destroy(); tahta.destroy(); sunucu.destroy(); fx.destroy?.(); at.destroy(); },
    test: {
      S, ay, cark, oy,
      autoplay(on = true, zor = 'zor') { beyin?.destroy(); beyin = null; if (on) beyin = createBeyin(ctx, { zor, durum: () => S, ay, banka: () => oy.liste, eyle: { surukle: a => { if (mod === 'karar' && !cark.donuyor) { cark.uzak(a); oy.eyle.surukle(a); } }, cevir: v => savur(v, cark.aci), harf: k => { klavye.mod === 'harf' && tusla(k, klavye.tus[k]); }, sesli: k => { sesliMod = true; mod = ''; guncelle(); tusla(k, klavye.tus[k]); }, coz: () => { if (oy.eyle.coz()) kilitle(); }, gec: () => { if (oy.eyle.gec()) kilitle(); }, joker: k => { if (oy.eyle.joker(k)) kilitle(); }, kehanet, zil: zileBas, hizzil: hizBas, yaz: m => { if (S.faz === 'yaz' && S.yaz.kim === ben && m.length > yazi.length) yazEkle(m[m.length - 1]); }, cevap: () => gonder(), hazir: () => { oy.eyle.hazir(); sonCiz(); } } }); },
    },
  };
}
export default { create, createBot };
