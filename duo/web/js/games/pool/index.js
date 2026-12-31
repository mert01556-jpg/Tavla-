// Bilardo: 8 top, 9 top ve Hüner. Vuran telefon vuruşu yazar, iki telefon aynı fiziği oynatır. Kurallar kural.js, günlük mac.js, sahne sahne.js.
import { clamp, damp, rng } from '../../core/util.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { createFx } from '../../shared/fx.js';
import { R, CEPLER, BAS_Y } from './masa.js';
import { N, HZ, vurus, isin, bosYer, enYakinBos, q4 } from './fizik.js';
import { sekizde, hedefler, gecerliIlk, GRUP_AD, NUMARA_SAYISI, HEDEF, kalan } from './kural.js';
import { Mac, girdi, vurusOncesi, SURE } from './mac.js';
import { NUMARALAR } from './numara.js';
import { kurSahne, topRenk, CUHA } from './sahne.js';
import { kurHud, MUZIP } from './hud.js';
import { cal, sesYukle, muzik } from './sesler.js';
import { SOZLER, SOZ_YELPAZE } from './sozler.js';
import { Oyuncu } from './oyuncu.js';
import { konumDegeri } from './zeka.js';

const FAUL_AD = { beyaz: 'Beyaz top cebe girdi', bos: 'Hiçbir topa değmedi', yanlis: 'Önce yanlış topa değdi', bant: 'Banda değen top olmadı', zayif: 'Açılış zayıf: dört top banda değmeli', sure: 'Süre doldu' };
const LAMBA_SURE = 2600;

function olustur(ctx) {
  const ben = ctx.role === 'A' ? 0 : 1, benRol = ctx.role, oRol = benRol === 'A' ? 'B' : 'A', P = ctx.params, ad = r => ctx.players[r].name, cuha = local.get('pool/cuha', 'yesil') in CUHA ? local.get('pool/cuha', 'yesil') : 'yesil';
  let S, D, olu = false, basladi = false, dolu = 0, sira = Promise.resolve(), oynar = null, olay0 = '', oto = null, sonAt = -9, bitti = false, kiyas = 0;
  /** Nişan: benimki ve partnerin yayınladığı aynı biçimde. c,s yön; g güç; a,b falso; x,y beyaz; */
  const niy = { c: 0, s: 1, g: 0, a: 0, b: 0, x: 0, y: BAS_Y, cep: null, sec: null, gor: 0, hed: 0 }, ox = { i: -1 }; let tut = null, tutG = null, tutT = null, tutF = null, ince = 0, tekX = 0, geriG = 0, lamba = 0, ip = null, sonYayin = '';
  const hud = kurHud(ctx, { muzip: k => muzipYap(k), iddia: v => iddiaKoy(v) }), fx = createFx(ctx, { zIndex: 6 }), at = createAtisma(ctx, { sozler: SOZLER, y: 40, capa: () => hud.plaka[oRol].av, capaYon: 'alt' }); ctx.phrases(SOZ_YELPAZE);
  const mac = new Mac(ctx, (e, once, d, an) => { sirala(() => olayOyna(e, once, d, an)); }); D = mac.D;
  const sirala = f => { dolu++; sira = sira.then(async () => { if (!olu) try { await f(); } catch (e) { console.error(e); } }).finally(() => { dolu--; if (!dolu && !olu) hazirla(); }); return sira; };
  const bekle = ms => new Promise(r => ctx.after(ms, r)), bosta = () => basladi && !dolu && !oynar && !olu, benim = () => bosta() && D.evre === 'oyun' && D.sira === ben && mac.D.i === D.i;
  const elde = () => benim() && !!D.eld, ogr = k => local.get('pool/ogr/' + k, 0), ogrArt = k => local.set('pool/ogr/' + k, ogr(k) + 1);

  // ---------- yerleşim ----------
  let alan; const yerles = () => { if (!ctx.root.clientWidth) return; alan = hud.yerles(); S?.yerles(alan); at.set({ alt: ctx.root.classList.contains('pl-kisa') ? 58 : 70 }); };
  const ro = new ResizeObserver(yerles); ro.observe(ctx.root);

  // ---------- tur hazırlığı ----------
  function goster(d) { D = d; S.diz(d.toplar); hud.toplar(d, sekizde); hud.skor(d); }
  function hazirla() {
    if (olu || !basladi || bitti) return; const key = D.i + ':' + D.el; hud.toplar(D, sekizde); hud.skor(D); hud.sira(D.sira, D.evre === 'oyun'); if (D.evre !== 'oyun') { hud.kontrol(false, false); return; } if (olay0 === key) return durumYaz(); olay0 = key;
    const b = D.toplar[0] || { x: 0, y: BAS_Y }, h = hedefler(D), t = h.map(n => D.toplar[n]).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0]; let dx = 0, dy = 1; if (t && !D.kir) { dx = t.x - b.x; dy = t.y - b.y; } const d = Math.hypot(dx, dy) || 1;
    Object.assign(niy, { c: dx / d, s: dy / d, g: 0, a: 0, b: 0, x: b.x, y: b.y, cep: null, sec: null, hed: 1 }); geriG = 0; ox.i = -1; hud.falsoYaz(0, 0); hud.gucYaz(0); S.istakaTak(ist(D.sira ? 'B' : 'A')); S.geriBak(3);
    const bn = D.sira === ben; if (bn) { cal('tebesir', { vol: .35 }); ctx.haptic(18); } hud.kontrol(bn, bn); muzipYaz(); durumYaz(); isaretle(); hud.numara(D.tip === 'h' && !D.deneme ? NUMARALAR[D.num] : null, D.el, NUMARA_SAYISI(D.tur)); sonYayin = '';
  }
  const ist = r => ctx.shared.get('i/' + r) || (r === benRol ? local.get('pool/istaka', 'akca') : 'akca');
  function isaretle() { // hedef topları göster
    const bn = D.sira === ben, h = D.kir ? [] : D.tip === 'h' ? NUMARALAR[D.num].h.map(x => x[0]) : D.tip === '8' && !D.grup[D.sira] ? [] : hedefler(D); S.halka(h, D.tip === 'h' || (D.tip === '8' && sekizde(D)) ? '#ffd27a' : D.sira ? '#ff8fc4' : '#6fdcf5', bn ? 1 : .55); if (D.tip === 'h') S.cepler([...new Set(NUMARALAR[D.num].h.map(x => x[1]))]);
  }
  function durumYaz() {
    if (D.evre !== 'oyun') return; const bn = D.sira === ben, p = ctx.partner.name; let t, c = bn ? 'ben' : '';
    if (!bn && !mac.tahmin(D.i) && ogr('iddia') < 2) t = D.tip === 'h' ? 'Sence bu numara olur mu? Seç' : D.kir ? 'Sence açılışta top girer mi? Seç' : 'Sence bu vuruş girer mi? Seç'; // ilk kez: bekleyenin işi
    else if (D.tip === 'h') { const m = NUMARALAR[D.num]; t = bn ? m.ip : `${p} deniyor: ${m.ad}`; }
    else if (D.eld) t = bn ? D.kir ? 'Açılış senin: beyazı yerleştir, patlat' : 'Top elde: beyazı istediğin yere koy' : D.kir ? `Açılış vuruşu: ${p}` : `Top elde: ${p} yerleştiriyor`;
    else if (D.tip === '9') { const n = hedefler(D)[0]; t = bn ? `Önce ${n} numaraya vur` : `${ctx.ek('in')} hedefi: ${n}`; }
    else if (sekizde(D)) t = bn ? 'Siyah 8: önce cebine dokun, sonra vur' : `${p} siyaha oynuyor`; else if (!D.grup[D.sira]) t = bn ? 'Açık masa: istediğin topa vur' : `${p} nişan alıyor`; else { const g = D.grup[D.sira], k = kalan(D.toplar, g).length; t = bn ? `${g === 'd' ? 'Düzler' : 'Çizgililer'} senin: ${k} top kaldı` : `${p}: ${GRUP_AD[g]}, ${k} top kaldı`; }
    hud.durum(t, c);
  }
  
  // ---------- nişan hesabı ----------
  function nisanBak(v) { // → S.nisan girdisi + bilgi
    const t = D.toplar.slice(); t[0] = { x: v.x, y: v.y }; const o = isin(t, v.x, v.y, v.c, v.s), tur = P.nisan || 'normal', r = { x: v.x + v.c * R * 1.25, y: v.y + v.s * R * 1.25, gx: o.x, gy: o.y, a: 1, n: o.n };
    if (o.n != null) {
      const b = t[o.n]; r.tx = b.x + o.nx * R * 1.02; r.ty = b.y + o.ny * R * 1.02; r.hx = o.nx; r.hy = o.ny; const kes = v.c * o.nx + v.s * o.ny; r.hu = (tur === 'uzun' ? .95 : tur === 'normal' ? .26 : 0) * (.35 + .65 * kes); r.kotu = !gecerliIlk(D, o.n); if (tur === 'usta') r.hx = null;
      let bx = v.c - o.nx * kes, by = v.s - o.ny * kes; const d = Math.hypot(bx, by); if (d > .02 && tur !== 'usta') { r.bx = bx / d; r.by = by / d; r.bu = (tur === 'uzun' ? .5 : .16) * d; }
      const e = isin(t, b.x, b.y, o.nx, o.ny, { haric: o.n }); r.hu = tur === 'uzun' ? Math.min(e.t, 1.6) * (kes > .1 ? 1 : .4) : Math.min(r.hu, Math.max(.05, e.t)); r.bu = Math.min(r.bu || 0, isin(t, o.x, o.y, r.bx || 0, r.by || 0, { haric: o.n }).t);
      // söylenen cebi tahmin et: topun yoluna en yakın cep
      let en = -2; for (const c of CEPLER) { const ex = c.x - b.x, ey = c.y - b.y, q = Math.hypot(ex, ey), k = (ex * o.nx + ey * o.ny) / q; if (k > en) { en = k; r.cep = c.n; } }
    } else if (tur === 'uzun' && o.cep == null) { const k = 2 * (v.c * o.nx + v.s * o.ny), sx = v.c - k * o.nx, sy = v.s - k * o.ny, e = isin(t, o.x + o.nx * .001, o.y + o.ny * .001, sx, sy); r.sx = o.x + sx * Math.min(e.t, .7); r.sy = o.y + sy * Math.min(e.t, .7); }
    if (tur === 'usta' && Math.hypot(o.x - v.x, o.y - v.y) > .55) { r.gx = v.x + v.c * .55; r.gy = v.y + v.s * .55; r.kisa = 1; } return r;
  }

  // ---------- dokunma ----------
  const yer = e => { const r = ctx.root.getBoundingClientRect(); return [e.clientX, e.clientY, e.clientX - r.left, e.clientY - r.top]; }, _p = {};
  const ustunde = (x, y) => alan && y > alan.ust - 8 && y < alan.alt + 34 && x < ctx.root.clientWidth - 58;
  ctx.listen(ctx.root, 'pointerdown', e => {
    if (e.target.closest?.('button,.pl-guc,.pl-tk,.pl-fpk,.at-l') || !benim() || tut) return; const [cx, cy, x, y] = yer(e); if (!ustunde(x, y)) return; const m = S.masaya(cx, cy, _p), b = S.ekrana(niy.x, niy.y), d = Math.hypot(b.x - x, b.y - y);
    if (mac.cepSoyle || (D.tip === '8' && sekizde(D))) { const c = CEPLER.find(c => { const p = S.ekrana(c.x, c.y, .03); return Math.hypot(p.x - x, p.y - y) < 34; }); if (c) { niy.sec = c.n; niy.cep = c.n; ctx.audio.sfx('tick'); ctx.haptic.tap(); return; } }
    tut = { id: e.pointerId, x, y, x0: x, y0: y, t: e.timeStamp, tasi: elde() && d < 46, dx: niy.x - m.x, dy: niy.y - m.y, yol: 0 }; try { ctx.root.setPointerCapture(e.pointerId); } catch {}
  });
  ctx.listen(ctx.root, 'pointermove', e => {
    if (!tut || e.pointerId !== tut.id || !benim()) return; const [cx, cy, x, y] = yer(e), m = S.masaya(cx, cy, _p);
    if (tut.tasi) { const p = enYakinBos(D.toplar, m.x + tut.dx, m.y + tut.dy, D.eld === 'mutfak'); niy.x = p.x; niy.y = p.y; tut.yol += 1; if (ip?.k === 'el') ipKapat(true); return; }
    const b = S.ekrana(niy.x, niy.y); let ux = tut.x - b.x, uy = tut.y - b.y, vx = x - b.x, vy = y - b.y; tut.yol += Math.hypot(x - tut.x, y - tut.y); tut.x = x; tut.y = y; if (tut.yol < 7) return;
    // parmak beyazdan uzaklaştıkça aynı hareket daha ince döndürür; çok yakında ise en az 80 px yarıçap say
    const d = Math.hypot(vx, vy), k = Math.min(1, d / 80); let da = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * k; if (Math.abs(da) < .6) dondur(-da); ince = Math.max(ince, d > 130 || Math.abs(da) < .02 ? 1 : ince); if (ip?.k === 'nisan' && tut.yol > 30) ipKapat(true);
  });
  const birak = e => { if (!tut || (e && e.pointerId !== tut.id)) return; const t = tut; tut = null; if (!benim() || t.tasi || t.yol >= 7 || e.timeStamp - t.t > 450 || e?.type === 'pointercancel') { if (t.tasi) ctx.haptic.tap(); return; } const r = ctx.root.getBoundingClientRect(), m = S.masaya(t.x0 + r.left, t.y0 + r.top, _p), dx = m.x - niy.x, dy = m.y - niy.y, d = Math.hypot(dx, dy); if (d < R * 1.6) return; ctx.audio.sfx('tick', { vol: .5 }); hedefeDon(Math.atan2(dy, dx)); if (ip?.k === 'nisan') ipKapat(true); };
  ctx.listen(ctx.root, 'pointerup', birak); ctx.listen(ctx.root, 'pointercancel', birak);
  let donus = null; const hedefeDon = a => { donus = { a }; }; const dondur = da => { donus = null; const c = Math.cos(da), s = Math.sin(da), x = niy.c * c - niy.s * s, y = niy.s * c + niy.c * s, d = Math.hypot(x, y); niy.c = x / d; niy.s = y / d; };
  // güç kolu
  ctx.listen(hud.guc, 'pointerdown', e => { e.stopPropagation(); if (!benim() || tutG) return; const gr = hud.guc.getBoundingClientRect(); tutG = { id: e.pointerId, y: e.clientY, g: 0, boy: clamp(gr.bottom - 34 - e.clientY, 150, hud.kolBoy * .92) }; // aşağıdan tutulursa yol kısalır: başparmak tam güce hep yetişir
    try { hud.guc.setPointerCapture(e.pointerId); } catch {} hud.gucYaz(0, true); ctx.haptic.tap(); });
  ctx.listen(hud.guc, 'pointermove', e => { if (!tutG || e.pointerId !== tutG.id) return; if (!benim()) return gucBirak(null); const g = clamp((e.clientY - tutG.y) / tutG.boy); if ((g * 20 | 0) !== (tutG.g * 20 | 0)) ctx.haptic(6 + g * 10 | 0); tutG.g = niy.g = g; hud.gucYaz(g, true); });
  const gucBirak = e => { if (!tutG || (e && e.pointerId !== tutG.id)) return; const g = tutG.g; tutG = null; if (e && e.type !== 'pointercancel' && benim() && g > .035) { if (ip?.k === 'guc') ipKapat(true); vur(); } else { niy.g = 0; hud.gucYaz(0); } };
  ctx.listen(hud.guc, 'pointerup', gucBirak); ctx.listen(hud.guc, 'pointercancel', gucBirak);
  // ince ayar tekeri: 1 px ≈ 0,03°
  ctx.listen(hud.tk, 'pointerdown', e => { e.stopPropagation(); if (!benim()) return; tutT = { id: e.pointerId, x: e.clientX, q: 0 }; try { hud.tk.setPointerCapture(e.pointerId); } catch {} });
  ctx.listen(hud.tk, 'pointermove', e => { if (!tutT || e.pointerId !== tutT.id || !benim()) return; const d = e.clientX - tutT.x; tutT.x = e.clientX; tekX += d; hud.tekerYaz(tekX); dondur(-d * .00055); ince = 1; if ((tekX / 13 | 0) !== tutT.q) { tutT.q = tekX / 13 | 0; ctx.haptic(4); } }); for (const t of ['pointerup', 'pointercancel']) ctx.listen(hud.tk, t, () => { tutT = null; });
  // falso: dokununca büyür; ister sürükle bırak, ister açık topta dokun
  const falsoSec = e => { const r = hud.falB.querySelector('.fbb').getBoundingClientRect(); let a = (e.clientX - r.left - r.width / 2) / (r.width * .84), b = -(e.clientY - r.top - r.height / 2) / (r.height * .84); const d = Math.hypot(a, b); if (d > .5) { a *= .5 / d; b *= .5 / d; } if (d < .045) a = b = 0; niy.a = Math.round(a * 100) / 100; niy.b = Math.round(b * 100) / 100; hud.falsoYaz(niy.a, niy.b); };
  ctx.listen(hud.fal, 'click', e => { e.stopPropagation(); if (!benim()) return; ctx.audio.sfx('pop'); ctx.haptic.tap(); hud.falsoAc(true); if (ip?.k === 'falso') ipKapat(true); else ogrArt('falso'); });
  ctx.listen(hud.falB, 'pointerdown', e => { e.stopPropagation(); if (e.target.closest('.fbb')) { tutF = e.pointerId; falsoSec(e); try { hud.falB.setPointerCapture(e.pointerId); } catch {} } else hud.falsoAc(false); }); ctx.listen(hud.falB, 'pointermove', e => { if (tutF === e.pointerId) falsoSec(e); }); for (const t of ['pointerup', 'pointercancel']) ctx.listen(hud.falB, t, e => { if (tutF !== e.pointerId) return; tutF = null; ctx.haptic.tap(); setTimeout(() => !olu && tutF == null && hud.falsoAc(false), 260); });

  function vur(v = niy) {
    if (!benim() || !basladi) return false; hud.falsoAc(false); donus = null; const p = { c: v.c, s: v.s, g: clamp(v.g, .02, 1), a: v.a, b: v.b, x: q4(v.x), y: q4(v.y), cep: D.tip === '8' && sekizde(D) ? v.sec ?? v.cep ?? nisanBak(v).cep ?? 0 : null };
    if (!bosYer(D.toplar, p.x, p.y, D.eld === 'mutfak') && D.eld) { const q = enYakinBos(D.toplar, p.x, p.y, D.eld === 'mutfak'); p.x = q.x; p.y = q.y; } niy.cep = p.cep; const e = mac.vur(p); if (e) { for (const k of ['vurus', 'nisan', 'guc']) ogrArt(k); if (D.eld && !D.kir) ogrArt('el'); yayinla(); } return !!e;
  }
  // ---------- canlı yayın ----------
  function yayinla() { if (D.sira !== ben) return; const v = [D.i, Math.round(niy.c * 1e4), Math.round(niy.s * 1e4), Math.round(niy.g * 100), Math.round(niy.a * 100), Math.round(niy.b * 100), Math.round(niy.x * 1e4), Math.round(niy.y * 1e4), niy.cep ?? -1], k = v.join(); if (k !== sonYayin) { sonYayin = k; ctx.state('n', v); } }
  const yayinOku = v => { if (Array.isArray(v) && v.length > 8) Object.assign(ox, { i: v[0], c: v[1] / 1e4, s: v[2] / 1e4, g: v[3] / 100, a: v[4] / 100, b: v[5] / 100, x: v[6] / 1e4, y: v[7] / 1e4, cep: v[8] < 0 ? null : v[8] }); }; ctx.onState('n', yayinOku);

  // ---------- muziplik ----------
  const muzAcik = P.muz !== 'kapali'; const mk = k => `z/${benRol}/${mac.D.el}/${k}`;
  let tahI = -1; // tahminimin işlendiği olay
  /** Bekleyenin iddiası: vuruş girer mi, kaçar mı? Üç doğru tahmin muziplikleri tazeler */
  function iddiaYaz() {
    const oyun = basladi && D.evre === 'oyun', bek = oyun && D.sira !== ben, t = oyun ? mac.tahmin(D.i) : null, kapali = !!oynar || mac.D.i !== D.i; ctx.root.classList.toggle('pl-bek', bek); hud.iddiaYaz(bek ? t : null, bek && !t && !kapali, D.tip === 'h', mac.falci(ben) % 3);
    hud.rozet(D.sira === ben ? oRol : benRol, oyun && t ? (t === 'e' ? D.tip === 'h' ? 'Olur diyor' : 'Girer diyor' : D.tip === 'h' ? 'Olmaz diyor' : 'Kaçar diyor') : null, t === 'e');
  }
  function iddiaKoy(v) { if (!bosta() || mac.D.i !== D.i || !mac.tahminEt(v)) return false; ctx.audio.sfx('pop', { pitch: v ? 1.15 : .85 }); ctx.haptic(14); ogrArt('iddia'); iddiaYaz(); durumYaz(); return true; }
  ctx.onCleanup(ctx.shared.on('*', k => { if (basladi && k === 't/' + D.i && D.sira === ben && !oynar) { iddiaYaz(); ctx.audio.sfx('pop'); ctx.haptic(16); } }));
  function iddiaSonuc(i, once) { // vuruş bitti: kim bildi?
    const b = mac.bildi(i); if (b == null || i === tahI) return; tahI = i; const kim = 1 - once.sira, r = 'AB'[kim]; hud.rozet(r, b ? 'Bildi!' : 'Tutmadı', b, true); if (kim !== ben) return;
    const n = mac.falci(ben), k = ctx.root.clientWidth / 2; hud.etiket(b ? `Bildin! ${n % 3 || 3}/3` : 'Tutmadı', k * .52, alan.alt + 18, b ? '' : 'k'); if (!b) return; ctx.audio.chime(2 + n % 3 * 2); ctx.haptic([12, 30, 12]);
    if (n % 3 === 0) { if (muzAcik) for (const m of MUZIP) if (ctx.shared.get(mk(m.k))) ctx.shared.set(mk(m.k), 0); ctx.audio.sfx('star'); fx.confetti(); hud.durum(muzAcik ? 'Üç doğru tahmin: muziplikler tazelendi!' : 'Üç doğru tahmin: tam falcısın!', 'ben'); }
  }
  function muzipYaz() { iddiaYaz(); const l = muzAcik && basladi && D.evre === 'oyun' && D.sira !== ben ? MUZIP.map(m => m.k).filter(k => !ctx.shared.get(mk(k))) : []; hud.muzipYaz(l); }
  function muzipYap(k) { if (!bosta() || D.evre !== 'oyun' || D.sira === ben || ctx.shared.get(mk(k))) return false; ctx.shared.set(mk(k), 1); ctx.send('muz', { k }); muzipOyna(k, benRol); muzipYaz(); return true; }
  function muzipOyna(k, kim) { const b = S.ekrana(ox.i === D.i ? ox.x : niy.x, ox.i === D.i ? ox.y : niy.y); if (k === 'opucuk') { const x = clamp(b.x + (Math.random() - .5) * 90, 70, alan.sol + 240), y = clamp(b.y - 60 - Math.random() * 60, alan.ust + 60, alan.alt - 60); hud.opucuk(x, y); ctx.audio.sfx('react', { pitch: .8 }); fx.hearts(x, y); ctx.haptic([12, 30, 12]); } else if (k === 'lamba') { lamba = performance.now() + LAMBA_SURE; cal('salter', { vol: .9 }); ctx.haptic(15); } else { hud.kedi(clamp(b.y, alan.ust + 50, alan.alt - 60), Math.random() < .5); cal('mirr', { vol: .8 }); ctx.haptic([20, 60, 20]); } at.an('muzip', { kim }); }
  ctx.on('muz', m => { if (basladi && MUZIP.some(x => x.k === m?.k)) { muzipOyna(m.k, oRol); if (bosta()) { hud.durum(m.k === 'opucuk' ? `${ctx.partner.name} öpücük attı, odaklan!` : m.k === 'lamba' ? `${ctx.partner.name} ışığı kıstı!` : `${ctx.partner.name} kediyi saldı!`, D.sira === ben ? 'ben' : ''); ctx.after(2600, () => { if (bosta()) durumYaz(); }); } } });

  // ---------- ipuçları ----------
  const ipKapat = tamam => { if (!ip) return; if (tamam) ogrArt(ip.k); ip = null; hud.ipucu(null, ''); };
  function ipBak() { if (!benim() || tutG) { if (ip) { ip = null; hud.ipucu(null, ''); } return; } if (ip) { if (ip.k === 'el' || ip.k === 'cep') { const o = ip.k === 'el' ? S.ekrana(niy.x, niy.y) : S.ekrana(0, 0); hud.ipucu(ip.t, ip.y, { x: clamp(o.x, 130, 300), y: o.y }); } return; } const ac = (k, tx, y) => { ip = { k, t: tx, y }; hud.ipucu(tx, y, y.startsWith('nokta') ? S.ekrana(niy.x, niy.y) : null); };
    if (D.eld && !D.kir && ogr('el') < 2 && !tut) return ac('el', 'Beyazı sürükle, istediğin yere koy', 'nokta ust'); if (ogr('nisan') < 1) return ac('nisan', 'Masada parmağını gezdir: nişan al', 'masa'); if (ogr('guc') < 1) return ac('guc', D.kir ? 'Kolu sonuna kadar çek, bırak: patlat!' : 'Kolu aşağı çek, bırak: vur!', 'guc'); if (ogr('vurus') >= 3 && ogr('falso') < 1) return ac('falso', 'Falso için buraya dokun', 'falso'); if (D.tip === '8' && sekizde(D) && ogr('cep') < 1 && niy.sec == null) return ac('cep', 'Siyahı yollayacağın cebe dokun', 'nokta'); }

  // ---------- olay oynatma ----------
  async function olayOyna(e, once, d, an) {
    const gec = mac.D.i - d.i, yd = an.some(a => a.k === 'yenidiz'); // gec: geride kaldıysak hızlı geç
    if (e.k === 'v') await vurusOyna(e, once, d, gec > 0 ? 4 : 1); else if (e.k === 's') { cal('salter'); } if (olu) return; iddiaSonuc(once.i, once); hud.muzipYaz([]);
    if (e.k === 'y') { hud.kartKapat(); D = d; olay0 = ''; S.cepler([]); S.halka([]); S.diz(d.toplar, rng(ctx.seed + ':q' + d.el)); hud.toplar(d, sekizde); hud.skor(d); dizilisSes(); hud.durum(D.tip === 'h' ? 'Yeni numara' : `${ad('AB'[d.sira])} açıyor`); if (D.tip !== 'h') at.duyur(`${d.el}. EL`, { alt: d.sira === ben ? 'Açılış senin' : 'Açılış {ad}', ton: 'altin' }); await bekle(1100); return; }
    const ap = d.toplar; if (d.evre === 'oyun' && d.tip === 'h' && d.deneme === 1) { await anlat(an, once, d, e, gec); await bekle(500); S.diz(ap, rng(ctx.seed + ':q' + d.el)); D = d; S.toplar[0].var || S.tek(0, ap[0].x, ap[0].y); dizilisSes(); return; }
    if (yd) { await anlat(an, once, d, e, gec); if (olu) return; S.toparla(ap, .6); D = d; dizilisSes(); hud.durum('Toplar yeniden diziliyor'); await bekle(gec ? 250 : 800); S.diz(ap); hud.toplar(d, sekizde); return; }
    // fiziğin son hâline yumuşakça otur; geri dönen top (8/9/beyaz) yerine konur
    for (let n = 0; n < N; n++) { const p = ap[n], b = S.toplar[n]; if (p && !b.var && (n || d.evre === 'oyun')) { S.tek(n, p.x, p.y); const k = S.ekrana(p.x, p.y); fx.ring(k.x, k.y, { r: 34, color: '#ffffff' }); } else if (p && b.var) { b.x = p.x; b.y = p.y; } else if (!p) b.var = false; } S.diz(ap.map((p, n) => n || d.evre === 'oyun' ? p : null)); D = d; hud.toplar(d, sekizde); await anlat(an, once, d, e, gec);
  }
  const dizilisSes = () => { for (let i = 0; i < 4; i++) setTimeout(() => !olu && cal('tik', { vol: .25 + i * .06, pitch: .8 }), i * 60); };
  function vurusOyna(e, once, d, hizK) {
    return new Promise(res => {
      const v = girdi(e, once.kir), t0 = vurusOncesi(once, e), r = mac.son?.i === once.i ? mac.son.r : vurus(t0, v, { kayit: true }); mac.son = null; for (let n = 0; n < N; n++) { const a = r.son[n], b = d.toplar[n]; if (once.tip !== 'h' && !d.kir && a && b && n && Math.hypot(a.x - b.x, a.y - b.y) > .002 && !(n === 8 || n === 9)) kiyas++; }
      S.tek(0, e.x, e.y); niy.x = e.x; niy.y = e.y; niy.c = v.c; niy.s = v.s; niy.a = v.a; niy.b = v.b; S.halka([]); hud.kontrol(false, false); hud.ipucu(null, ''); ip = null; const tb = S.yonler(), o = r.olay.slice(), son = r.kareN - 1; hud.durum(once.kir ? 'Açılış!' : '');
      // sinema anı: siyah (ya da 9, hüner hedefi) cebe giderken yavaşla ve yaklaş
      const ana = once.tip === '8' && sekizde(once) ? 8 : once.tip === '9' ? 9 : null; let sin = null; if (ana && hizK === 1) { const p = r.pot.find(x => x.n === ana), y = !p && r.olay.find(x => x.k === 'b' && x.i === ana && !x.burun); if (p) sin = { t: p.t, x: CEPLER[p.cep].x, y: CEPLER[p.cep].y }; else if (y) sin = { t: y.t, x: y.x, y: y.y }; } if (once.tip === 'h' && hizK === 1) { const p = r.pot.filter(x => NUMARALAR[once.num].h.some(h => h[0] === x.n)).pop(); if (p) sin = { t: p.t, x: CEPLER[p.cep].x, y: CEPLER[p.cep].y }; }
      if (hizK === 1) { S.bak(0, 0, 1, 0, 2); } let kalpT = 0, yav = 1;
      hud.muzipYaz([]); oynar = { t: -.11, geri: .03 + v.g * .20, adim(dt) {
        if (this.t < 0) { this.t += dt * hizK; const k = clamp(1 + this.t / .11); S.istaka(e.x, e.y, v.c, v.s, this.geri * (1 - k * k), 1, v.a, v.b); S.nisan(null); if (this.t >= 0) { cal('istaka', { vol: .35 + v.g * .65, pitch: 1.1 - v.g * .15, pan: e.x }); ctx.haptic(10 + v.g * 26 | 0); if (once.kir) { S.stage.shake(.35 * v.g, .3); } this.t = 0; } return; }
        let hz = hizK; if (sin) { const q = this.t - sin.t; if (q > -.75 && q < .12) { yav = damp(yav, .34, 9, dt); S.bak(sin.x * .5, sin.y * .66, 1.7, .16, 4.5); if (this.t - kalpT > .2) { kalpT = this.t; ctx.audio.sfx('heart', { vol: .8 }); ctx.haptic(14); } } else { yav = damp(yav, 1, 6, dt); if (q > .5) S.geriBak(2.4); } } if (this.t > 6) hz *= 1.35; this.t += dt * hz * yav;
        const ist_ = clamp(1 - this.t / .32); S.istaka(e.x + v.c * .02 * Math.min(1, this.t * 12), e.y + v.s * .02 * Math.min(1, this.t * 12), v.c, v.s, this.t * .32, ist_, v.a, v.b);
        while (o.length && o[0].t <= this.t) { const q = o.shift(); olayFx(q, r, once); } const f = this.t * HZ; S.kare(r.kare, Math.min(f, son), son, tb); if (f >= son + 4 && !S.dusuyor()) { oynar = null; S.istaka(0, 0, 0, 1, 0, 0); if (sin) S.geriBak(2.4); res(); } } };
    });
  }
  function olayFx(q, r, once) {
    if (q.k === 't') { if (once.kir && q.i + q.j > 0 && q.v > 2 && !oynar.kr) { oynar.kr = 1; cal('kiris', { vol: clamp(q.v / 7, .4, 1), vary: .02 }); ctx.haptic.big(); S.toz(q.x, q.y, 18); const k = S.ekrana(q.x, q.y); fx.ring(k.x, k.y, { r: 90, color: '#ffe9b8' }); S.stage.shake(.5, .35); return; } const v = clamp(q.v / 3.2) ** .75; if (v > .03) cal('tik', { vol: v, pitch: .94 + v * .1, pan: q.x * 1.4 }); if (q.v > 1.4) S.toz(q.x, q.y, 3); if ((q.i === 0 || q.j === 0) && q.v > .5) ctx.haptic(6 + v * 12 | 0); }
    else if (q.k === 'b') { const v = clamp(q.v / 3) ** .8; if (v > .05) cal('bant', { vol: v * .8, pitch: 1 + (1 - v) * .15, pan: q.x * 1.4 }); if (q.v > 1.6) S.toz(q.x, q.y, 3); }
    else { const p = r.pot.find(x => x.n === q.i); S.dusur(p); cal('cep', { vol: .55 + clamp(q.v / 3) * .45, pan: q.x * 1.4 }); const k = S.ekrana(q.x, q.y); if (q.i === 0) { ctx.haptic.bad(); hud.etiket('Eyvah!', clamp(k.x, 60, 290), k.y, 'k'); } else { ctx.haptic([16, 30, 22]); S.patla(q.x, q.y, topRenk(q.i), 24, 1 + clamp(q.v / 3)); fx.ring(k.x, k.y, { r: 46, color: '#ffd27a' }); const g = once.grup[once.sira], pl = hud.plaka['AB'[once.sira]].tp.getBoundingClientRect(), rr = ctx.root.getBoundingClientRect(); fx.fly(k.x, k.y, pl.left - rr.left + pl.width / 2, pl.top - rr.top + 8, { shape: 'dot', color: topRenk(q.i) }); ctx.audio.chime(Math.min(8, once.seri + 1 + r.pot.indexOf(p))); } }
  }

  // ---------- anlatım ----------
  async function anlat(an, once, d, e, gec) {
    const kisa = gec > 0; hud.skor(d); for (const a of an) {
      const kim = 'AB'[a.kim ?? 0], bn = a.kim === ben, K = { kim };
      switch (a.k) {
        case 'kiris': at.duyur('ÇAT!', { alt: a.n + ' top içeride', kim }); at.an('kiris', K); break; case 'kirissuper': at.duyur('BOMBA AÇILIŞ!', { alt: a.n + ' top birden', ton: 'altin' }); at.an('kirissuper', { ...K, onem: true }); fx.confetti(); break; case 'kirisbos': at.an('kirisbos', K); break;
        case 'grup': { const g = a.g; at.duyur(bn ? (g === 'd' ? 'DÜZLER SENİN' : 'ÇİZGİLİLER SENİN') : g === 'd' ? 'SENDE ÇİZGİLİLER' : 'SENDE DÜZLER', { alt: bn ? (g === 'd' ? '1 – 7 arası' : '9 – 15 arası') : g === 'd' ? '9 – 15 arası' : '1 – 7 arası', kim: benRol }); break; }
        case 'yenidiz': at.an('yenidiz', { kim: 'AB'[once.sira], onem: true }); break; case 'geri': hud.durum(`${a.n} numara masaya geri kondu`); break; case 'soktu': at.an('soktu', K); break; case 'cift': at.duyur(a.n > 2 ? 'ÜÇÜ BİRDEN!' : 'İKİSİ BİRDEN!', { ton: 'altin' }); at.an('cift', K); break;
        case 'banko': at.duyur('BANKO!', { alt: 'Banttan döndü, girdi', kim }); at.an('banko', { ...K, onem: true }); break; case 'kombo': at.duyur('KOMBO!', { alt: 'Top topu cebe yolladı', kim }); at.an('kombo', K); break;
        case 'seri': if (a.n === 3 || a.n === 5 || a.n === 7) at.duyur(`${a.n} TOPLUK SERİ`, { kim, alt: a.n > 4 ? 'Kim durduracak?' : undefined }); at.an('seri', K); break; case 'kacti': at.an(once.tip === '8' && sekizde(once) ? 'sekizkacti' : 'kacti', K); break; case 'kilpayi': if (!kisa) { hud.durum('Kıl payı!', 'kotu'); at.duyur('KIL PAYI!', { ton: 'pembe', sure: 1000 }); } at.an(once.tip === '8' && sekizde(once) ? 'sekizkacti' : 'kilpayi', K); break;
        case 'hediye': hud.durum(bn ? 'Bu top partnerinindi, hediye oldu!' : `${ctx.partner.name} senin topunu cebe yolladı`); at.an('hediye', K); break; case 'sekizde': at.duyur('SIRA SİYAHTA', { alt: bn ? '8’i cebe yolla, eli kapat' : '{ad} siyaha kaldı', kim }); at.an('sekizde', { ...K, onem: true }); break;
        case 'faul': ctx.haptic.bad(); hud.durum(FAUL_AD[a.ad] || 'Faul', 'kotu'); if (!kisa) { at.duyur('FAUL!', { alt: FAUL_AD[a.ad], ton: 'kirmizi', sure: 1700 }); } if (!an.some(x => x.k === 'yenidiz')) at.an(a.ad === 'beyaz' ? 'faulbeyaz' : a.ad === 'sure' ? 'sure' : 'faul', { ...K, onem: a.ad === 'beyaz' }); await bekle(kisa ? 200 : 1500); break;
        case 'numara': at.duyur(['NEFİS!', 'USTA İŞİ!', 'ŞAHANE!', 'BAYILDIM!'][d.i % 4], { alt: `+${a.n} puan`, kim }); { const k = S.ekrana(0, .2); fx.success(k.x, k.y); } at.an('numara', K); await bekle(kisa ? 200 : 1300); break; case 'numarayok': hud.durum(bn ? 'Olmadı, sıra partnerinde' : 'Olmadı!'); at.an('numarayok', K); await bekle(kisa ? 200 : 900); break;
        case 'numarabitti': await bekle(kisa ? 200 : 1200); if (a.uzat) { at.duyur('ALTIN NUMARA', { alt: 'Eşitlik! Bir numara daha', ton: 'altin' }); await bekle(1300); } if (a.bit) await macSonu(d); else { S.halka([]); S.cepler([]); hud.numara(null); await bekle(300); sonrakiEl(500); } break;
        case 'elbitti': await elSonu(a, once, d, e, kisa); break;
      } if (olu) return;
    } if (mac.bildi(once.i)) at.an('tahmin', { kim: 'AB'[1 - once.sira] }); if (an.length && !kisa && d.evre === 'oyun') await bekle(an.some(a => ['grup', 'seri', 'banko', 'kombo', 'cift', 'sekizde', 'kiris', 'kirissuper', 'kilpayi'].includes(a.k)) ? 700 : 260);
  }
  const NEDEN = { sekiz: 'Siyah doğru cepte', dokuz: 'Dokuzu kapan eli kapar', altin: 'Açılışta 9: altın vuruş!', erken: 'Siyah vaktinden önce girdi', beyazla: 'Siyahla beyaz birlikte girdi', faulle: 'Siyah faulle girdi', cep: 'Siyah söylenen cebe girmedi' };
  async function elSonu(a, once, d, e, kisa) {
    const w = a.kim, wr = 'AB'[w], kz = w === ben; S.cepler([]); S.halka([]); ctx.audio.sfx(kz ? 'win' : 'lose', { vol: .8 }); kz ? ctx.haptic.big() : ctx.haptic.bad(); if (kz) { fx.confetti(); S.patla(0, 0, topRenk(once.tip === '9' ? 9 : 8), 40, 2); } S.halka([]);
    const kayip = d.son.p !== w; at.duyur(a.sildi ? 'MASAYI SİLDİ!' : kayip ? (a.neden === 'erken' ? 'ERKEN SİYAH!' : 'SİYAH YAKTI!') : once.tip === '9' ? '9 İÇERİDE!' : 'SİYAH İÇERİDE!', { alt: a.sildi ? '{kim} hiç sıra vermedi' : NEDEN[a.neden], ...(kayip ? { ton: 'kirmizi' } : { kim: wr }), sure: 1900 }); await bekle(kisa ? 400 : 2000); at.an(kayip ? 'erken' : a.sildi ? 'sildi' : 'kazandi', { kim: kayip ? 'AB'[d.son.p] : wr, onem: true });
    if (a.sildi && ctx.isHost) ctx.memory({ key: 'sildi', title: `${ad(wr)} masayı sildi`, text: 'Bir kez bile sıra vermeden, baştan sona.', image: resim() }); if (d.evre === 'bitti') return macSonu(d);
    const f = d.puan[0] - d.puan[1], h = HEDEF(d.tur), mp = Math.max(...d.puan) === h - 1; hud.kartAc(kz ? 'El senin!' : `El ${ctx.ek('in')}`, f === 0 ? 'Eşitlik. Son el her şeyi belirler!' : mp ? `${ad(f > 0 ? 'A' : 'B')} bir el uzakta` : NEDEN[a.neden], d, w); await bekle(kisa ? 500 : 3300); hud.kartKapat(); sonrakiEl(600);
  }
  const resim = () => { try { return S.stage.snapshot(720); } catch { return undefined; } };
  const sonrakiEl = ms => { if (ctx.isHost || ctx.solo) ctx.after(ms, () => { if (!olu && mac.D.evre === 'arasi') (ctx.isHost ? mac : botMac)?.sonraki(); }); }; let botMac = null;
  async function macSonu(d) {
    if (bitti) return; bitti = true; hud.kontrol(false, false); S.cepler([]); hud.durum('Maç bitti'); await bekle(900); if (!ctx.isHost && !ctx.solo) return; const A = d.ist[0], B = d.ist[1], w = d.puan[0] === d.puan[1] ? null : d.puan[0] > d.puan[1] ? 'A' : 'B', yz = x => '%' + (x.vur ? Math.round((x.vur - x.bos) / x.vur * 100) : 0), y2 = (k, f = x => x[k]) => `${f(A)} – ${f(B)}`, f0 = mac.falci(0), f1 = mac.falci(1), tah = f0 + f1 ? [{ label: 'Doğru tahmin', value: `${f0} – ${f1}` }] : [];
    ctx.finish({ winner: w, points: { A: d.puan[0], B: d.puan[1] }, rounds: d.eller, stats: d.tip === 'h' ? [{ label: 'Başarılan numara', value: y2('sok') }, { label: 'En uzun seri', value: y2('seri') }, ...tah] : [{ label: 'Cebe giren top', value: y2('sok') }, { label: 'En uzun seri', value: y2('seri') }, { label: 'İsabet', value: `${yz(A)} – ${yz(B)}` }, ...tah, { label: 'Faul', value: y2('faul') }, { label: 'Banttan', value: y2('banko') }, { label: 'Kombo', value: y2('kombo') }], text: d.tip === 'h' ? undefined : d.son?.sildi ? 'Son eli masayı silerek kapattı.' : NEDEN[d.son?.neden] });
  }

  // ---------- kare ----------
  let sonSn = 99; const gn = { c: 0, s: 1, g: 0, a: 0, b: 0, x: 0, y: 0 };
  let sonKare = 0, ipT = 0;
  function kare(dt) {
    if (olu || !S) return; const t = performance.now(), run = ctx.running, gdt = Math.min(.7, (t - sonKare) / 1000); sonKare = t; if (gdt > dt) dt = Math.min(gdt, .25); // düşük kare hızında da vuruş gerçek süresinde oynar
    S.kap.isik.value = damp(S.kap.isik.value, lamba > t ? .13 + (Math.sin(t * .05) > .7 ? .12 : 0) : 1, lamba > t ? 12 : 5, dt); if (lamba && lamba < t) { lamba = 0; cal('salter', { vol: .7, pitch: 1.1 }); }
    if (oynar && run) oynar.adim(gdt); else if (!oynar && basladi && D.evre === 'oyun' && !dolu) {
      const bn = D.sira === ben; if (donus && bn) { const a0 = Math.atan2(niy.s, niy.c), d = Math.atan2(Math.sin(donus.a - a0), Math.cos(donus.a - a0)), a = a0 + d * (1 - Math.exp(-dt * 16)); niy.c = Math.cos(a); niy.s = Math.sin(a); if (Math.abs(d) < .0006) donus = null; }
      const v = bn ? niy : ox.i === D.i ? ox : niy; if (bn) Object.assign(gn, { c: v.c, s: v.s, x: v.x, y: v.y, a: v.a, b: v.b, g: damp(gn.g, v.g, 26, dt) }); else { const k = 1 - Math.exp(-dt * 11); if (niy.hed === 1) { niy.hed = 0; Object.assign(gn, { c: niy.c, s: niy.s, x: niy.x, y: niy.y, g: 0 }); } gn.c += (v.c - gn.c) * k; gn.s += (v.s - gn.s) * k; const h = Math.hypot(gn.c, gn.s) || 1; gn.c /= h; gn.s /= h; gn.x += (v.x - gn.x) * k; gn.y += (v.y - gn.y) * k; gn.g = damp(gn.g, v.g, 9, dt); hud.falsoYaz(v.a, v.b); hud.gucYaz(gn.g); gn.a = v.a; gn.b = v.b; }
      S.tek(0, gn.x, gn.y, R + (D.eld && tut?.tasi ? .012 : 0)); const o = nisanBak(gn); o.a = bn ? 1 : .62; S.nisan(o); S.istaka(gn.x, gn.y, gn.c, gn.s, .012 + gn.g * .22 + Math.sin(t * .002) * .003, 1, gn.a, gn.b); S.el(gn.x, gn.y, true, D.eld ? (bn ? .9 : .4) : 0);
      if (D.tip === '8' && sekizde(D)) { const c = bn ? (niy.sec ?? (niy.cep = o.n === 8 ? o.cep : niy.cep)) : v.cep; if (bn && niy.sec == null && c != null) niy.cep = c; S.cepler(bn ? [0, 1, 2, 3, 4, 5] : c != null ? [c] : [], '#ffd27a', c); } else if (D.tip !== 'h') S.cepler([]);
      ince = Math.max(0, ince - dt * .55); if (tut && !tut.tasi && ince > .5 || tutT) ince = Math.max(ince, .8); hud.mercek(bn && ince > .02 && o.n != null && !tutG && P.nisan !== 'usta' ? { n: o.n, ox: D.toplar[o.n].x, oy: D.toplar[o.n].y, gx: o.gx, gy: o.gy, c: gn.c, s: gn.s, hx: o.hx, hy: o.hy, kotu: o.kotu, cuha: CUHA[cuha] } : null, o.gx < 0 ? 'sag' : '');
      if (run) { if (bn) yayinla(); const sr = mac.sure, k = mac.kalanSure, az = k < 8; hud.sure(D.sira, k / sr, az); const sn = Math.ceil(k); if (sn !== sonSn) { sonSn = sn; if (az && sn > 0 && bn) { ctx.audio.sfx('tick', { pitch: 1 + (8 - sn) * .05 }); if (sn <= 3) ctx.haptic(20); } if (!bn && sn === 12) at.an('bekle', { kim: 'AB'[D.sira] }); }
        if (k <= 0 && bn && benim() && ctx.time() - sonAt > 1) { sonAt = ctx.time(); if (tutG && niy.g > .06) { tutG = null; vur(); } else { tutG = null; niy.g = 0; hud.gucYaz(0); hud.falsoAc(false); mac.sureDoldu(); } } }
    } else if (!oynar) { S.nisan(null); S.el(0, 0, true, 0); S.istaka(0, 0, 0, 1, 0, 0); hud.mercek(null); }
    if (oynar) { S.nisan(null); S.el(0, 0, true, 0); hud.mercek(null); hud.sure(-1, 0); } if (run && t - ipT > 220) { ipT = t; ipBak(); } S.guncelle(dt);
  }

  const elim = { hazir: () => benim() && !tut && !tutG && !tutT, nerede: () => niy, goster(v) { if (!benim()) return; donus = null; Object.assign(niy, { c: v.c, s: v.s, g: v.g, a: v.a, b: v.b, x: v.x, y: v.y }); if (v.cep != null) { niy.sec = niy.cep = v.cep; } hud.gucYaz(v.g, v.g > 0); hud.falsoYaz(v.a, v.b); }, vur(v) { niy.g = 0; hud.gucYaz(0); return vur({ ...v, sec: v.cep }); } };
  return {
    async preload() { alan = hud.yerles(); [S] = await Promise.all([kurSahne(ctx, { cuha }), sesYukle(), document.fonts?.load('800 40px "Baloo 2"', '0123456789')]); if (olu) { S.destroy(); return; } yerles(); S.diz(D.toplar, rng(ctx.seed + ':q' + D.el)); hud.toplar(D, sekizde); hud.skor(D); S.bak(0, .1, 1.12, .30); S.kamAni(); ctx.loop(kare, { always: true }); await S.stage.warm(); },
    start({ resumed } = {}) {
      ctx.shared.set('i/' + benRol, local.get('pool/istaka', 'akca')); mac.basla(); basladi = true; goster(mac.D); muzik(); S.geriBak(1.6); if (resumed) S.diz(D.toplar, rng(ctx.seed + ':q' + D.el));
      sirala(async () => { if (!resumed && !D.i) { hud.durum(D.sira === ben ? 'Kura sende: açılış senin' : `Kura ${ctx.ek('de')}`); at.duyur(D.tip === 'h' ? 'HÜNER ZAMANI' : D.tip === '9' ? '9 TOP' : '8 TOP', { alt: D.sira === ben ? 'Sen başlıyorsun' : '{ad} başlıyor', ton: 'altin' }); dizilisSes(); at.an('basla', { kim: benRol }); await bekle(1300); } else if (D.evre === 'arasi') { await bekle(700); sonrakiEl(300); } else if (D.evre === 'bitti') await macSonu(D); });
    },
    pause() { tut = tutG = tutT = null; niy.g = 0; hud.gucYaz(0); hud.falsoAc(false); }, resume() { if (!dolu) hazirla(); },
    destroy() { olu = true; ro.disconnect(); oto?.destroy(); fx.destroy?.(); S?.destroy(); },
    bosta, botBagla: m => { botMac = m; }, muzikAcik: muzAcik,
    test: { autoplay(on = true, o = {}) { oto?.destroy(); oto = on ? new Oyuncu(ctx, mac, elim, { zor: 'zor', hiz: 1, ...o }) : null; }, mac, niy, vur, muzipYap, get D() { return D; }, get S() { return S; }, get kiyas() { return kiyas; }, hud, benim, at, get alan() { return alan; }, get oynar() { return oynar; } },
  };
}

export default {
  create: olustur,
  createBot(ctx, view) {
    let o, m, iptal, iddia; return {
      start() {
        const zor = ctx.params.bot || 'orta'; ctx.shared.set('i/' + ctx.role, { kolay: 'gul', orta: 'gece', zor: 'ejder' }[zor] || 'gece'); m = new Mac(ctx); m.basla(); view.botBagla(m); let son = { c: 0, s: 1 };
        o = new Oyuncu(ctx, m, { hazir: () => view.bosta() && view.test.D.i === m.D.i, nerede: () => son, goster(v) { son = v; ctx.state('n', [m.D.i, Math.round(v.c * 1e4), Math.round(v.s * 1e4), Math.round(v.g * 100), Math.round(v.a * 100), Math.round(v.b * 100), Math.round(v.x * 1e4), Math.round(v.y * 1e4), v.cep ?? -1]); }, vur: v => m.vur(v) }, { zor });
        // sıra insandayken masaya bakıp iddiaya girer
        let bakI = -1; iddia = ctx.every(900, () => { const D = m.D; if (D.evre !== 'oyun' || D.sira === m.ben || !view.bosta() || view.test.D.i !== D.i || bakI === D.i || ctx.time() - D.at < 2.2) return; bakI = D.i; if (Math.random() < .55) m.tahminEt(D.kir || D.tip === 'h' ? Math.random() < .5 : konumDegeri(D, D.toplar, D.toplar[0].x, D.toplar[0].y, .7, D.sira) > .35 + Math.random() * .3); });
        // arada bir muziplik
        if (view.muzikAcik) iptal = ctx.every(4000, () => { const D = m.D; if (D.evre !== 'oyun' || D.sira === m.ben || !view.bosta() || Math.random() > .10 || ctx.time() - D.at < 4) return; const l = ['opucuk', 'lamba', 'kedi'].filter(k => !ctx.shared.get(`z/${ctx.role}/${D.el}/${k}`)); if (!l.length) return; const k = l[Math.random() * l.length | 0]; ctx.shared.set(`z/${ctx.role}/${D.el}/${k}`, 1); ctx.send('muz', { k }); });
      }, pause() {}, resume() {}, destroy() { o?.destroy(); iptal?.(); iddia?.(); },
    };
  },
};
