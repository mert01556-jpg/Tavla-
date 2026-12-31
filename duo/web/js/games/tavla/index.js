// Tavla: görünüm ve akış. Kurallar motor.js, maç günlüğü mac.js, 3B tahta tahta.js, zar adaleti adalet.js, bot oyuncu.js + zeka.js.
import { h, clamp, trUpper, ek } from '../../core/util.js';
import { icon, avatar, sheet, btn, toast } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { createFx } from '../../shared/fx.js';
import { Mac } from './mac.js';
import { oyna, adimlar, hedefler, eksilt, zarlar, zarAdi, TEK, mesafe, kirar, evde, yaris, enUzak, OFF, BAR } from './motor.js';
import { createTahta, BOYU, FS } from './tahta.js';
import { zekaYukle, sans, denge, tamamla } from './zeka.js';
import { Oyuncu } from './oyuncu.js';
import { sozler, NESINE, PHRASES } from './sozler.js';
import { sesYukle, cal, muzik } from './sesler.js';

const css = () => { if (!document.querySelector('link[data-tavla]')) document.head.append(h('link', { rel: 'stylesheet', href: 'js/games/tavla/style.css', dataset: { tavla: 1 } })); };
const RL = ['A', 'B'], MESAFE = '<svg viewBox="0 0 24 24" class="ic"><path d="M5 19V9a4 4 0 0 1 8 0v6a3 3 0 0 0 6 0V5"/><path d="M15.5 8 19 4.5 22.5 8"/></svg>', BARDAK = '<svg viewBox="0 0 48 60"><path d="M9 4h30l-4.5 20q-2 7 2.5 14 3 9-3 15H14q-6-6-3-15 4.5-7 2.5-14Z" fill="#ffffff2e" stroke="#ffffffb0" stroke-width="2"/><path d="M12 14h24l-2.5 10.500q-2 7 2.5 14 2.500 7-2 12.500H14.500q-5-5.500-2.500-12.500 4-7 2.500-14Z" fill="#c4401c"/><path d="M12 14h24l-.8 3.500H12.800Z" fill="#f08a4a"/></svg>';

export default {
  create(ctx) { css(); return gorunum(ctx); },
  createBot(ctx, view) {
    let oy; const mac = new Mac(ctx), gonder = o => ctx.state('h', { i: mac.D.i, m, s: -1, g: 0, z: 0, ...o }); let m = [], sonI = -1;
    const el = { hazir: () => { if (mac.D.i !== sonI) { sonI = mac.D.i; m = []; } return view.bosta(); }, at: v => mac.at(v), acilis: v => mac.acilisAt(v), pas: () => mac.onayla([]), salla: z => gonder({ z: z && [z[0] / 3.4, z[1]] }), adim: async x => { gonder({ s: x[0] }); await new Promise(r => ctx.after(260 + Math.random() * 260, r)); m = [...m, x]; gonder({}); }, onayla: () => { const y = m; m = []; mac.onayla(y); } };
    ctx.on('cay', () => ctx.after(2200 + Math.random() * 2500, () => Math.random() < .6 && ctx.send('cay', 1)));
    return { start() { mac.basla(); oy = new Oyuncu(ctx, mac, el, { zor: ctx.params.bot || 'orta', hiz: view.botHizi?.() || 1 }); }, pause() {}, resume() {}, destroy() { oy?.destroy(); } };
  },
};

function gorunum(ctx) {
  const root = ctx.root, ben = ctx.role === 'A' ? 0 : 1, oteki = 1 - ben, benR = RL[ben], oR = RL[oteki], hedef = +ctx.params.tur || 3, sure = +ctx.params.sure || 60, nesine = NESINE[ctx.params.nesine] ? ctx.params.nesine : 'seref'; let ag, oto, olu = false, basladi = false;
  const mac = new Mac(ctx, { on: olay }), V = mac.V, th = createTahta(ctx, { ben, V }), fx = createFx(ctx);
  // ---------- arayüz ----------
  const plaka = (p, r) => { const ri = h('i.tv-hal'), sn = h('b.tv-sn'), ad = h('b.tv-ad', { class: p.name.length > 11 ? 'uz' : '' }, p.name), du = h('span.tv-du'), pip = h('span.tv-pip'), pu = h('b', '0'), el = h('div.tv-pl', { class: r }, h('div.tv-av', ri, avatar({ ...p, hue: r === 'A' ? 'cyan' : 'pink' }, 44), sn), h('div.tv-or', ad, h('div.tv-al', h('span.tv-pi', { html: MESAFE }), pip, du)), h('div.tv-sk', { 'aria-label': 'Maç sayısı' }, pu, hedef > 1 && h('small', '/' + hedef))); return { el, ad, ri, sn, du, pip, pu }; };
  const ust = plaka(ctx.partner, oR), alt = plaka(ctx.me, benR), PL = []; PL[ben] = alt; PL[oteki] = ust;
  const bilgi = h('button.tv-bi', { 'aria-label': 'Zar adaleti ve bilgi', onclick: () => { audio.sfx('tap'); bilgiAc(); } }, icon('badge-check', 21)), cay = h('button.tv-cay', { 'aria-label': 'Çay ısmarla', onclick: () => cayYolla() });
  const onay = h('button.tv-on', { 'aria-label': 'Hamleyi onayla', onclick: () => onayla() }, icon('check', 32)), geri = h('button.tv-ge', { 'aria-label': 'Geri al', onclick: () => geriAl() }, icon('undo-2', 23)), hizli = h('button.tv-hi', { 'aria-label': 'Hızlı topla', onclick: () => hizliTopla() }, icon('zap', 20), h('small', 'Topla'));
  const ipu = h('div.tv-ip', { role: 'status' }), soz = h('div.tv-so', { role: 'status' }), sayac = h('div.tv-lay'), cek = h('div.tv-ce', { 'aria-hidden': 'true' }, h('i.' + oR), h('i.' + benR), h('b')); root.append(sayac, h('div.tv-hud', cek, h('div.tv-ust', ust.el, bilgi), h('div.tv-alt', alt.el), cay, geri, hizli, onay, ipu, soz)); const hud = root.querySelector('.tv-hud');
  const at = createAtisma(ctx, { sozler: sozler(nesine), capa: () => L.yatay ? null : ust.el.querySelector('.avatar'), capaYon: 'alt', y: 41 }); ctx.phrases(PHRASES);

  // ---------- yerleşim ----------
  // Dik: plakalar üstte ve altta, sağda dar düğme sütunu. Yan: solda iki plaka, aralarında çaylar; ortada bütün boyu kaplayan tahta; sağda ray, altında düğmeler.
  let L = {}, sonHw = 0, sonYatay = null, olcu = null, boyImza = '';
  const px = (k, v) => root.style.setProperty(k, v.toFixed(1) + 'px');
  /** Dar plakada adın en uzun sözcüğü ortadan bölünmesin: yazı sığana dek küçülür (en az 10,5 px) */
  const adSigdir = en => PL.forEach(p => { const s = p.ad.textContent, g = (adSigdir.g ||= document.createElement('canvas').getContext('2d')); g.font = '700 100px ' + (getComputedStyle(p.ad).fontFamily || 'sans-serif'); const b = en / Math.max(...s.split(/\s+/).map(x => g.measureText(x).width)) * 100; p.ad.style.fontSize = b < 15 ? Math.max(10.5, b).toFixed(1) + 'px' : ''; });
  /** Ölçüye göre yerleştir. true: tahta yeniden kurulmalı (yarı genişlik ya da yön değişti) */
  function yerles(S = olcu || ctx.size) {
    olcu = S; const { w: W, h: H, yatay: Y, st, sb } = S; let cekU; PL.forEach((p, i) => { const tam = ctx.players[RL[i]].name, k = Y && tam.length > 9 && /\s/.test(tam) ? tam.split(/\s+/)[0] : tam; p.ad.textContent = k; p.ad.classList.toggle('uz', k.length > (Y ? 8 : 11)); p.ad.classList.toggle('cok', Y && k.length > 9); }); if (Y) adSigdir(clamp((W - S.sl - S.sr) * .118, 74, 104) - 9); else PL.forEach(p => { p.ad.style.fontSize = ''; }); at.set({ y: Y ? 46 : 41 });
    if (Y) {
      const pay = S.sl, sol = clamp((W - S.sl - S.sr) * .118, 74, 104), x0 = pay + 6 + sol + 5, x1 = W - S.sr - 62, // çentik öbür yana geçince (telefon ters çevrilince) masa aynı boyda yanına kayar
        bh = H - st - sb - 6, u = Math.min((x1 - x0) / (BOYU + .06), bh / (2 * 4.1 + 2 * FS)), hw = clamp((bh / u - 2 * FS) / 2, 4.1, 5.8), cx = (x0 + x1) / 2, cy = st + (H - st - sb) / 2, bw = BOYU * u, sx = pay + 6 + sol / 2, sagX = (cx + bw / 2 + W - S.sr) / 2 + 1; L = { W, H, u, hw, cx, cy, bw, yatay: true };
      const pl = clamp(H * .32, 112, 124), ara = cy * 2 - st * 2 - 12 - pl * 2 - 14, b = Math.min(ara / 2 - 1, sol * .82, 72); px('--tv-sol', sol); px('--tv-x', pay + 6); px('--tv-pl', pl); px('--tv-sag', W - sagX);
      Object.assign(cay.style, { left: sx - b / 2 - 4 + 'px', top: cy - b - 2 + 'px', width: b + 8 + 'px', height: b * 2 + 4 + 'px', right: 'auto' }); cay.hidden = false;
      const ly0 = st + 200, ly1 = H - sb - 122, lb = Math.min(64, ly1 - ly0 + 10, (W - S.sr - cx - bw / 2) * .9);
      th.yerles({ yatay: true, W, H, u, hw, cx, cy, cay: [{ x: sx, y: cy + b / 2 + 1, b: b * .97 }, { x: sx, y: cy - b / 2 - 1, b: b * .97 }], lamba: lb > 34 ? { x: sagX, y: (ly0 + ly1) / 2, b: lb } : null });
      { const p = th.ekran(0, .4, th.Z.ust + (th.Z.alt - th.Z.ust) * .72); L.ipX = p.x; L.ipY = cy; } px('--x', L.ipX); px('--by', cy); soz.style.left = L.ipX + 'px'; cekU = [[th.hw * .8, th.Z.ust + FS * .48], [-th.hw * .8, th.Z.ust + FS * .48]];
    } else {
      const h1 = clamp(H * .078, 54, 68), h2 = clamp(H * .078, 52, 68), yanW = 62, aw = W - yanW - 6, ah = H - st - sb - h1 - h2, u = Math.min(ah / BOYU, aw / (2 * 2.9 + 2 * FS)), hw = clamp((aw / u - 2 * FS) / 2, 2.9, 3.9), bw = (2 * hw + 2 * FS) * u, cx = 4 + aw / 2, cy = st + h1 + ah / 2;
      const ray = st + 170, onY = H - sb - h2 - 62, geY = onY - 58, tH = 4.3 * u, bosluk = geY - 8 - ray - tH, tz = ray + tH / 2 + Math.max(0, bosluk) * .62, sag = W - (cx + bw / 2), cayVar = bosluk * .62 >= 70; L = { W, H, u, hw, cx, cy, bw, yatay: false }; px('--tv-h1', h1); px('--tv-h2', h2); px('--tv-yan', sag);
      Object.assign(cay.style, { left: 'auto', right: '', width: '', height: '', top: ray + 6 + 'px' }); cay.hidden = !cayVar; const Zm = (th.Z.ust + th.Z.alt) / 2;
      th.yerles({ yatay: false, W, H, u, hw, cx, cy, yanW: sag / u, tepsiZ: (tz - cy) / u + Zm, cay: [cayVar ? { x: W - sag / 2, y: ray + 36, b: Math.min(54, sag - 6) } : null, null], lamba: null }); px('--x', cx); px('--by', cy - Zm * u); L.ipX = cx; soz.style.left = cx + 'px'; cekU = [[hw + FS * .52, th.Z.ust + 1.2], [hw + FS * .52, th.Z.alt - 1.2]];
    }
    const [a, b] = cekU.map(([x, z]) => th.ekran(x, .5, z)); cek.style.cssText = `left:${((a.x + b.x) / 2).toFixed(1)}px;top:${Math.min(a.y, b.y).toFixed(1)}px;height:${Math.abs(b.y - a.y).toFixed(1)}px`; dengeCiz();
    const yeni = sonYatay !== null && (sonYatay !== Y || Math.abs(sonHw - th.hw) > .01); sonYatay = Y; sonHw = th.hw; return yeni;
  }
  const goster = s => th.diz(s, { ani: true });
  // ---------- çekişme çubuğu: el kimin tarafına yatıyor? (iki telefon da aynı ağla, yalnız onaylanan hamlelerden hesaplar) ----------
  let pay = .5, dip = [1, 1], dipler = [], donus = -99, sonDip = [1, 1]; const dipSil = () => { dip = [1, 1]; sonDip = [1, 1]; donus = -99; };
  function dengeCiz() { const p = ben ? 1 - pay : pay; cek.style.setProperty('--p', clamp(p, .04, .96).toFixed(3)); cek.classList.toggle('kor', pay < .12 || pay > .88); }
  /** Yeni durumun payını işle; masa döndüyse dönen tarafı verir (0|1|null) */
  function dengeIsle(d, sessiz) {
    if (!ag || d.sira == null || !['zar', 'hamle'].includes(d.evre)) { if (d.evre === 'acilis') { pay = .5; dipSil(); dengeCiz(); } return null; }
    pay = denge(ag, d.s, d.sira); dengeCiz(); let w = null; for (const p of [0, 1]) { const q = p ? 1 - pay : pay; dip[p] = Math.min(dip[p], q); sonDip[p] = Math.min(sonDip[p], q); if (sonDip[p] < .28 && q > .56) { w = p; sonDip[p] = 1; } }
    if (sessiz || w == null || d.i - donus < 14) return null; donus = d.i; return w;
  }

  // ---------- durum ----------
  let D = mac.D, taslak = null, secili = null, hed = new Map(), kuyruk = Promise.resolve(), dolu = 0, uz = null, sonUz = '', gelenZ = false, gelenG = null, hizliMod = false, sonVurus = 0;
  const bekle = ms => new Promise(r => ctx.after(ms, r)), sirala = f => { dolu++; kuyruk = kuyruk.then(async () => { if (!olu) await f(); }).catch(e => console.error(e)).then(() => { dolu--; if (!dolu && !olu) bosaldi(); }); };
  const bosta = () => basladi && !dolu && ctx.running, sirabende = () => bosta() && D.sira === ben && D.i === mac.D.i;

  // ---------- olaylar ----------
  function olay(k, e, once, yeni, an) { if (k === 'hazir') return; if (k === 'atla') return void sirala(() => { temizle(); th.zarGizle(); D = yeni; goster(D.s); skorYaz(D); dengeIsle(D, true); pipYaz(); }); sirala(() => anlat(e, once, yeni, an)); }
  async function anlat(e, once, yeni, an) {
    temizle(); D = yeni; const b = k => an.find(a => a.k === k);
    if (e.k === 'a') {
      for (const r of [0, 1]) if (!acildi[r]) await acilisZar(r, e.d[r], null); await bekle(350); if (b('esitzar')) { cagir('Eşit geldi', `${e.d[0]} – ${e.d[1]}, bir daha`, 'altin'); await bekle(1400); acildi = [0, 0]; th.zarGizle(); }
      else { const w = yeni.sira; cagir(`${TEK[e.d[w]]} büyük!`, `${e.d[0]} – ${e.d[1]}`, RL[w]); await bekle(900); at.duyur(w === ben ? 'SEN BAŞLA' : trUpper(ctx.players[RL[w]].name) + ' BAŞLAR', { alt: w === ben ? 'Zarlar sende' : 'Zarlar onda', kim: RL[w], sure: 1200 }); await bekle(1300); acildi = [0, 0]; th.zarGizle(); at.an('basla', { kim: RL[w] }); }
    } else if (e.k === 'z') {
      const p = once.sira, v = atisVer(e.v, p); durumYaz(); await th.at(e.d, v || [0, 4, 2, -14], 'z' + e.t + ':' + once.n + ctx.seed, { ses: zarSes }); zarSoyle(p, e.d); await bekle(yeni.gele ? 700 : 480); th.topla(e.d);
      if (yeni.gele) { await bekle(300); at.duyur('GELE!', { alt: p === ben ? 'Oynayacak yer yok' : 'Geçemedi, sıra sende', ton: 'kirmizi', sure: 1200 }); audio.sfx('bad', { vol: .5 }); at.an('gele', { kim: RL[p] }); await bekle(1300); if (p === ben) mac.onayla([]); }
      if (ctx.isHost || ctx.solo) sansEkle(once.s, p, e.d);
    } else if (e.k === 'h') {
      const p = once.sira; th.diz(yeni.s, { son: indi }); th.kullan([]); if (e.m.length) await bekle(p === ben ? 220 : 420); const don = dengeIsle(yeni);
      if (b('altikapi')) at.duyur('ALTI KAPI!', { alt: 'Geçit yok', kim: RL[p] }); else if (b('evkapali')) at.duyur('EV KAPALI!', { alt: 'Bütün kapılar dolu', kim: RL[p] }); else if (b('sonpul')) at.duyur('SON PUL!', { alt: 'Nefesler tutuldu', kim: RL[p] }); else if (b('ciftkir')) at.duyur('ÇİFT KIRIŞ!', { alt: p === ben ? 'Bir hamlede iki pul' : 'İki pulun birden dışarıda', ton: 'kirmizi' }); else if (b('kapi')) cagir('Beş kapı!', 'Bir delik kaldı', RL[p]); else if (b('topladi')) cagir('Toplamaya başladı', '', RL[p]); else if (don != null) { at.duyur('MASA DÖNDÜ!', { alt: don === ben ? 'Rüzgâr artık senden yana' : 'Rüzgâr {kim} için esiyor', kim: RL[don], sure: 1300 }); audio.sfx('whoosh', { vol: .7 }); haptic(don === ben ? [14, 40, 22] : [30, 24, 40]); }
      const a = ['mars', 'berabere', 'elbitti', 'altikapi', 'evkapali', 'ciftkir', 'sonpul', 'kirdi', 'hapis', 'topladi', 'kapi', 'kacti', 'girdi', 'acik'].map(b).find(Boolean); const bit = b('mars') || b('elbitti') || b('berabere'); if (bit) await elBitti(yeni, bit); else { if (don != null && !['altikapi', 'evkapali', 'sonpul', 'ciftkir'].some(b)) at.an('dondu', { kim: RL[don], onem: true }); else if (a) at.an(a.k, { kim: RL[p] }); th.zar.forEach((z, i) => { if (!z.a) z.m.visible = false; }); th.kirlet(); }
    } else if (e.k === 'y') { hizliMod = false; acildi = [0, 0]; cal('diz', { vol: .8 }); dipSil(); dengeIsle(yeni, true); pipYaz(yeni.s); th.pullar.forEach((c, i) => c.gec = i * .012); th.diz(yeni.s, {}); th.pullar.forEach(c => { if (c.a) c.a.t = -c.gec; }); await bekle(900); at.duyur(`${yeni.el}. EL`, { alt: yeni.sira == null ? 'Başlayan için zar atın' : yeni.sira === ben ? 'Kazanan başlar: sıra sende' : 'Kazanan başlar: {kim}', ton: 'altin', ...(yeni.sira == null ? {} : { kim: RL[yeni.sira] }), sure: 1300 }); await bekle(1100);
      const ms = [0, 1].filter(p => hedef - yeni.puan[p] === 1); if (hedef > 1 && ms.length) { const iki = ms.length > 1; at.duyur(iki ? 'SON EL!' : 'MAÇ SAYISI!', { alt: iki ? NESINE[nesine].son : ms[0] === ben ? 'Bu eli al, maç senin' : '{kim} bu eli alırsa maç biter', ...(iki ? { ton: 'altin' } : { kim: RL[ms[0]] }), sure: 1500 }); at.an('macsayi', { kim: RL[iki ? yeni.sira ?? 0 : ms[0]], onem: true }); await bekle(900); } }
    pipYaz();
  }
  async function elBitti(d, b) {
    const w = b.kim; if (w != null) { pay = w ? 0 : 1; dengeCiz(); if (dip[w] < .2) dipler.push([w, dip[w]]); } const ad = w == null ? '' : ctx.players[RL[w]].name; th.zarGizle(); durumYaz(); audio.duck?.(.5);
    if (b.k === 'berabere') at.duyur('BERABERE', { alt: 'İki ana pul da hapiste: sayı yok', ton: 'altin', sure: 1900 });
    else if (b.k === 'mars') { at.duyur(b.ana ? 'ANA PUL HAPİS!' : 'MARS!', { alt: `${ad} iki sayı aldı`, ton: 'altin', sure: 2100 }); th.stage.shake(.5, .6); haptic.big(); audio.sfx(w === ben ? 'win' : 'lose', { vol: .8 }); }
    else { at.duyur(w === ben ? 'EL SENİN!' : trUpper(ad) + ' ALDI', { alt: `${d.puan[0]} – ${d.puan[1]}`, kim: RL[w], sure: 1700 }); audio.sfx(w === ben ? 'win' : 'ok', { vol: .7 }); haptic.ok(); }
    skorYaz(d); if (w != null) { const x = (w === ben ? th.A : -th.A) * th.hw / 2; for (let i = 0; i < (b.k === 'mars' ? 5 : 3); i++) { th.parcacik({ pos: [x + (Math.random() - .5) * 2, .4, th.Z.tepsi], count: 46, colors: ['#ffd27a', '#fff2cc', w ? '#ff8fc4' : '#6fdcf5'], speed: [4, 10], dir: [(Math.random() - .5) * .5, .5, -1], spread: .55, size: [.12, .34], life: [.9, 1.7], drag: 1.2, gravity: 0 }); await bekle(230); } }
    if (!b.bit || b.k === 'mars') at.an(b.k, { kim: w == null ? benR : RL[w], onem: true }); /* maç bittiyse sözü sonuç ekranı açar */ if (b.k === 'mars' && ctx.isHost) { const g = ctx.players[RL[w]].name, y = ctx.players[RL[1 - w]].name; ctx.memory({ key: 'mars' + ctx.seed, title: 'Mars!', text: `${g} tavlada mars yaptı. ${y} rövanşı bekliyor.`, image: anlik() }); }
    if (b.bit) { ctx.after(b.k === 'mars' ? 1500 : 1100, () => { hud.classList.add('gizli'); sayac.style.opacity = 0; th.zarGizle(); th.girisYap(1700, 0); }); await bekle(900); } await bekle(b.k === 'mars' ? 2600 : 2100); if (!b.bit) { if (mac.rol === 'A' && mac.D.i === d.i) mac.yaz({ k: 'y' }); return; } bitir(d);
  }
  const anlik = () => { try { return th.stage.snapshot(640); } catch { return undefined; } };
  function bitir(d) {
    if (!ctx.isHost && !ctx.solo) return; const w = d.puan[0] > d.puan[1] ? 'A' : 'B', I = d.ist, st = [], n = r => { const x = ctx.players[r].name; return x.length > 10 && /\s/.test(x) ? x.split(/\s+/)[0] : x; }, ort = p => I.zarN[p] ? (I.zarT[p] / I.zarN[p]).toFixed(1).replace('.', ',') : '–', iki = (label, a, b) => st.push({ label, value: `${a} – ${b}` });
    const sa = ctx.shared.get('sans', [0, 0]), fark = clamp(Math.round(50 + (sa[0] - sa[1]) * 9), 8, 92); if (I.zarN[0] + I.zarN[1] > 6) st.push({ label: 'Zar kimi sevdi?', value: fark === 50 ? 'İkinizi de' : fark > 50 ? `${n('A')} %${fark}` : `${n('B')} %${100 - fark}` });
    { const q = dipler.filter(x => RL[x[0]] === w).sort((a, b) => a[1] - b[1])[0]; if (q) st.push({ label: 'En dipten dönüş', value: `%${Math.max(1, Math.round(q[1] * 100))} şanstan` }); } iki(V ? 'Hapsedilen pul' : 'Kırılan pul', I.kir[0], I.kir[1]); iki('Zar ortalaması', ort(0), ort(1)); iki('Çift zar', I.cift[0], I.cift[1]); iki('Gele', I.gele[0], I.gele[1]); const mars = d.eller.filter(e => e.A === 2 || e.B === 2).length; if (mars) st.push({ label: 'Mars', value: String(mars) });
    ctx.finish({ winner: w, points: { A: d.puan[0], B: d.puan[1] }, rounds: d.eller, stats: st.slice(0, 6), title: d.son?.mars ? 'Mars!' : undefined, extra: NESINE[nesine].borc && { bahis: NESINE[nesine].borc(n(w), n(w === 'A' ? 'B' : 'A')) }, text: NESINE[nesine].bit(n(w), n(w === 'A' ? 'B' : 'A'), !!d.son?.mars, d.puan[w === 'A' ? 1 : 0] === 0 && hedef > 1) });
  }
  function sansEkle(s, p, d) { ctx.after(900, async () => { if (!ag || olu) return; try { const x = await sans(ag, s, p, d, () => olu); if (olu) return; const o = ctx.shared.get('sans', [0, 0]).slice(); o[p] = Math.round((o[p] + x) * 1000) / 1000; ctx.shared.set('sans', o); } catch (e) { console.error(e); } }); }

  // ---------- zar ----------
  /** Kayıttaki atış [x, z, hızx, hızz]: x atanın kendi yanından ölçülür (+). Bu telefonun tahta uzayına çevir */
  const atisVer = (v, p) => { const k = p === ben ? th.A : -th.A; return v && [v[0] * k, v[1], v[2] * k, v[3]]; };
  const zarSes = (t, g, y) => { cal('zar', { vol: (y === 'pul' ? .5 : .85) * (.25 + g * .75), pitch: y === 'duvar' ? .82 : y === 'zar' ? 1.25 : y === 'pul' ? 1.12 : 1 }); if (g > .55) haptic(6); };
  function cagir(b, k, renk = 'altin', { dur = 1500, y = L.yatay ? 50 : 33 } = {}) { let i = 0; duyT = Math.max(duyT, performance.now() + dur); soz.style.top = y + '%'; const el = h('div.tv-sz', { class: renk }, h('b', { 'aria-label': b }, b.split(' ').map((w, j) => [j ? ' ' : null, h('span', { 'aria-hidden': 'true' }, [...w].map(c => h('i', { style: { '--i': i++ } }, c)))])), k && h('small', k)); soz.replaceChildren(el); ctx.after(dur, () => { el.classList.add('bye'); setTimeout(() => el.remove(), 260); }); }
  /** Her zar bir ezgi: hicaz dizisinde iki nota (çiftte üçüncüsü tizden) */
  const HICAZ = [0, 293.7, 311.1, 370, 392, 440, 466.2], tel = (f, w) => audio.ctx && audio.tone({ freq: f, type: 'triangle', dur: .4, vol: .11, attack: .004, release: .3, when: audio.ctx.currentTime + w });
  function zarSoyle(p, d) {
    const z = th.zarEkran(), ust_ = z && z.y < L.H * (L.yatay ? .5 : .46), yy = L.yatay ? (z && z.x < L.cx ? 50 : ust_ ? 76 : 23) : ust_ ? 63 : 30, dy = L.yatay ? (ust_ ? 66 : 33) : yy; tel(HICAZ[d[0]], .02); tel(HICAZ[d[1]] * (d[0] === d[1] ? 1.5 : 1), .14); if (d[0] === d[1]) tel(HICAZ[d[0]] * 2, .26);
    const ad = zarAdi(d[0], d[1]), [a, b] = [Math.max(...d), Math.min(...d)], kim = RL[p], an = a === b ? { 6: 'dusses', 5: 'dubes', 1: 'hepyek' }[a] || 'cift' : a === 6 && b === 5 ? 'sesbes' : a + b <= 4 ? 'kucuk' : null, iyi = a === b && a > 2;
    if (a === b) { duyT = performance.now() + 1350; at.duyur(ad.toLocaleUpperCase('tr-TR') + '!', { alt: `${a} – ${b} · dört hamle`, ton: a === 1 ? 'yesil' : a >= 5 ? 'altin' : p ? 'pembe' : 'mavi', sure: 1150, y: dy }); if (iyi) { const z = th.zar[0].m.position; th.parcacik({ pos: [z.x, .6, z.z], count: 40, colors: ['#ffd27a', '#ffffff', p ? '#ff8fc4' : '#6fdcf5'], speed: [3, 7], dir: [0, 1, 0], spread: 1, size: [.1, .28], life: [.6, 1.2] }); haptic.ok(); } } else cagir(ad, `${a} – ${b}`, kim, { dur: 1350, y: yy });
    if (an) at.an(an, { kim });
  }
  let acildi = [0, 0]; // açılış zarı yuvarlandı mı
  async function acilisZar(r, d, v) { acildi[r] = 1; const s = r === ben ? th.A : -th.A; await th.at([d, d], atisVer(v, r) || [s * 1.6, 4, s, -12], 'o' + D.n + r + ctx.seed, { ses: zarSes, tek: r, dar: s }); }
  /** Açılışta her iki zar da halkalar açılınca belli: benimki bıraktığım an, partnerinki onun attığı an yuvarlanır */
  function acilisBak() { const M = mac.D; if (M.evre !== 'acilis' || dolu || D.i !== M.i || !basladi) return; const z = mac.zarNe(M.n); if (!z) return; for (const r of [0, 1]) { const o = ctx.shared.get('o/' + RL[r]); if (o?.n === M.n && !acildi[r]) sirala(() => D.n === M.n && !acildi[r] ? acilisZar(r, z[r], o.v) : 0); } if (acildi[0] && acildi[1] && !dolu) mac.acilisBak(); }

  // ---------- hamle ----------
  function temizle() { taslak = null; secili = null; hed = new Map(); if (th.elde) th.birak(); if (th.avucta) th.salla(null); th.isaretle({}); th.iz(); gelenG = null; gelenZ = false; sonUz = ''; }
  /** Kuyruk boşaldı: sıradaki işi göster */
  /** Partnerin son hamlesi: sıra bana geçince nereden nereye gittiği görünür kalır */
  function izGoster() { const sh = D.sonHamle, l = []; if (sh && sh.p === oteki && D.sira === ben && ['zar', 'hamle'].includes(D.evre) && !taslak?.m.length) for (const [r, t] of sh.m) { const o = l.find(x => x.r1 === r); if (o) o.r1 = t; else l.push({ side: oteki, r0: r, r1: t }); } th.iz(l); }
  function bosaldi() {
    D = mac.D; pipYaz(); durumYaz(); if (!basladi) return; izGoster();
    if (D.evre === 'zar') { if (D.sira === ben) { th.bekle(); ipucu('at', 'Zarları tut, salla, fırlat', 'zar'); audio.sfx('tick', { vol: .7 }); haptic(8); if (hizliMod && !oto) ctx.after(500, () => sirabende() && D.evre === 'zar' && !th.avucta && zarAt()); } else th.zarGizle(); }
    else if (D.evre === 'acilis') { if (!mac.acilisAtti(benR)) { th.bekle(ben); if (erken && !erken.id) { erken = null; ctx.after(60, () => zarEvresi() && !bas && zarAt()); } else ipucu('acilis', 'Büyük atan başlar: zarını fırlat', 'zar', true); } acilisBak(); }
    else if (D.evre === 'hamle' && !D.gele) { if (!th.zar[0].m.visible) th.topla(D.zar, { ani: true }); if (D.sira === ben) { if (!taslak) taslak = { s: D.s, left: zarlar(D.zar), m: [] }; hamleYaz(); if (hizliMod && !oto) otoTopla(); } else uzakIsle(ctx.lastState('h')); }
    if (erken && zarEvresi()) { const e = erken; erken = null; if (e.id) zarTut(e.id, e.x, e.y); } else if (D.evre !== 'acilis') erken = null; butonlar();
  }
  const benimYer = r => r === BAR ? 'b' : 'h' + r;
  function hamleYaz() {
    const l = adimlar(taslak.s, ben, taslak.left, V), kay = [...new Set(l.map(a => a.r))]; th.kullan(taslak.left); if (secili != null && !kay.includes(secili)) secili = null; if (secili == null && kay.length === 1 && kay[0] === BAR) secili = BAR; hed = secili == null ? new Map() : hedefler(taslak.s, ben, taslak.left, secili, V);
    th.isaretle({ pul: kay.map(r => th.ustPul(ben, benimYer(r))).filter(Boolean), secili: secili == null ? null : th.ustPul(ben, benimYer(secili)), hedef: [...hed].map(([t, y]) => ({ side: ben, r: t, uzak: y.length > 1, kir: t >= 0 && kirarMi(y), p: konacak(t) })) });
    if (!l.length) ipucu('onay', 'Onayla ya da geri al', 'orta'); else if (secili === BAR) ipucu('kirik', V ? '' : 'Önce kırık pulunu oyuna sok', 'kirik'); else if (evde(taslak.s, ben)) ipucu('topla', 'Pullar evde: dokun, topla', 'orta'); else ipucu(secili == null ? 'sec' : 'hedef', secili == null ? 'Halkalı pullardan birine dokun' : 'Parlayan haneye taşı', 'orta'); izGoster(); butonlar(); durumYaz();
  }
  /** Pulun ineceği tam yer */
  const konacak = t => { if (t < 0) return null; const n = taslak.s[ben * 25 + t], alt = V && (taslak.s[oteki * 25 + 23 - t] || taslak.s[50 + oteki * 24 + 23 - t]) ? 1 : 0; return th.yuva(ben, 'h' + t, n, n + 1, alt); };
  const kirarMi = y => { let s = taslak.s; for (const a of y) { if (kirar(s, ben, a.r, a.d)) return true; s = oyna(s, ben, a.r, a.d, V); } return false; };
  /** Bir adım oyna (taslakta) */
  function adimAt(r, d) { const n = oyna(taslak.s, ben, r, d, V); if (!n) return false; vurus(taslak.s, ben, r, d); taslak = { s: n, left: eksilt(taslak.left, d), m: [...taslak.m, [r, Math.max(OFF, r - d), d]], once: taslak }; th.diz(n, { son: indi }); pipYaz(); return true; }
  async function yolGit(y) { const T0 = D.i; secili = null; ipuTut(); for (let i = 0; i < y.length; i++) { if (!taslak || D.i !== T0 || !adimAt(y[i].r, y[i].d)) break; yayin(true); if (i < y.length - 1) { mesgul = true; await bekle(260); mesgul = false; } } if (taslak && D.i === T0) { hamleYaz(); if (!adimlar(taslak.s, ben, taslak.left, V).length) { onay.classList.remove('zip'); void onay.offsetWidth; onay.classList.add('zip'); } } } let mesgul = false;
  function onayla() { if (!taslak || !sirabende() || mesgul || adimlar(taslak.s, ben, taslak.left, V).length) return; const m = taslak.m; audio.sfx('ok', { vol: .55 }); haptic.tap(); ipuTut(); taslak = null; th.isaretle({}); butonlar(); mac.onayla(m); }
  function geriAl() { if (!taslak?.once || mesgul || !sirabende()) return; audio.sfx('back', { vol: .7 }); haptic(8); taslak = taslak.once; secili = null; th.diz(taslak.s, {}); yayin(true); pipYaz(); hamleYaz(); }
  const indi = (c, y) => { const x = th.ekran(c.p.x, 0, c.p.z).x / L.W * 2 - 1; if (y === 'o') { cal('topla', { vol: .75, pan: x * .5 }); th.parcacik({ pos: [c.p.x, .5, c.p.z], count: 7, color: '#ffd27a', speed: [1, 2.6], size: [.06, .16], life: [.4, .8] }); haptic(8); } else { cal('koy', { vol: y === 'b' ? .55 : .8, pan: x * .5, pitch: c.side === ben ? 1 : .95 }); haptic(c.side === ben ? 9 : 5); } };
  /** Kırma / hapsetme etkisi */
  function vurus(s, p, r, d) { if (!kirar(s, p, r, d)) return; const t = r - d, q = th.hane(th.gozum(p, t)), k = th.yuva(p, 'h' + t, 0, 1); sonVurus = performance.now(); setTimeout(() => { if (olu) return; cal('kir', { vol: 1 }); th.stage.shake(.28, .3); haptic(p === ben ? [18, 30, 26] : [30, 24, 40]); th.parcacik({ pos: [k.x, .4, q.z], count: 34, colors: V ? ['#ffd27a', '#c9b8ff'] : [p ? '#6fdcf5' : '#ff8fc4', '#ffffff', '#ffb27a'], speed: [2.5, 7], dir: [0, 1, 0], spread: 1.4, size: [.08, .24], life: [.4, .95] }); cagir(V ? 'Hapsettim!' : p === ben ? 'Kırdın!' : 'Kırıldın!', '', V ? RL[p] : 'kirmizi', { dur: 900 }); if (V) soz.querySelector('b') && 0; }, 210); }

  // ---------- partneri canlı izleme ----------
  let sonY = 0, yayT = 0; function yayin(zorla) { const t = performance.now(), k = 33 - (t - sonY); if (!zorla && k > 0) { yayT ||= setTimeout(() => { yayT = 0; if (!olu) yayin(true); }, k); return; } clearTimeout(yayT); yayT = 0; sonY = t; // parmak durunca son konum da gider
    const e = th.elde, a = th.avucta; ctx.state('h', { i: mac.D.i, m: taslak?.m || [], s: secili ?? -1, g: e ? [oran(e.hx), yuv(e.hz), secili ?? -1] : 0, z: a ? [oran(a.X), yuv(a.Z)] : 0 }); }
  /** x ağda yarı genişliğin oranıdır (+ = benim yanım): iki telefonun boyu da yönü de farklı olabilir. Karşıda ayna görüntüsüne çevrilir */
  const oran = x => Math.round(x * th.A / th.hw * 500) / 500, orandan = x => -x * th.A * th.hw;
  const yuv = x => Math.round(x * 50) / 50; ctx.onState('h', v => uzakIsle(v));
  function uzakIsle(v) {
    if (!v || !bosta() || v.i !== mac.D.i || D.i !== v.i) return; const ac = D.evre === 'acilis'; if (!ac && D.sira !== oteki) return;
    if (v.z && (D.evre === 'zar' || (ac && !acildi[oteki] && !bas?.zar && !mac.acilisAtti(oR)))) { th.salla({ x: orandan(v.z[0]), z: v.z[1] }, { tek: ac ? oteki : -1 }); if (!gelenZ) { gelenZ = true; durumYaz('sallıyor'); } sallaSes(); } else if (!v.z && gelenZ) { gelenZ = false; if (!th.avucta || th.avucta.tek !== ben || !ac) th.salla(null); if (!ac) th.zarGizle(); else if (!acildi[oteki] && !mac.acilisAtti(oR)) th.zar[oteki].m.visible = false; durumYaz(); }
    if (D.evre !== 'hamle' || D.gele) return; const k = JSON.stringify(v.m); if (k !== sonUz) { let s = D.s, left = zarlar(D.zar), ok = true; const eski = sonUz ? JSON.parse(sonUz) : []; let si = 0; for (const [r, , d] of v.m) { const n = oyna(s, oteki, r, d, V); if (!n || !left.includes(d)) { ok = false; break; } if (si >= eski.length) vurus(s, oteki, r, d); s = n; left = eksilt(left, d); si++; } if (!ok) return; sonUz = k; if (th.elde) th.birak(); th.diz(s, { son: indi }); th.kullan(left); uz = s; if (v.m.length) durumYaz(left.length ? 'oynuyor' : 'onaylıyor'); pipYaz(s); }
    if (v.g) { const c = th.elde || th.ustPul(oteki, benimYer(v.g[2])); if (c) { if (!th.elde) th.al(c, orandan(v.g[0]), v.g[1], true); else th.surukle(orandan(v.g[0]), v.g[1]); } } else if (th.elde) { th.birak(); th.diz(uz && sonUz !== '[]' && sonUz ? uz : D.s, {}); }
    const c = v.s >= 0 && !v.g ? th.ustPul(oteki, benimYer(v.s)) : null; th.isaretle({ secili: c });
  }

  // ---------- dokunuş ----------
  let bas = null, iz = [], sonSalla = 0; const tuval = th.stage.canvas; const sallaSes = () => { const t = performance.now(), v = th.avucta?.hiz || 0; if (v > 2.5 && t - sonSalla > 120 - Math.min(70, v * 4)) { sonSalla = t; cal('salla', { vol: .35 + Math.min(.5, v * .03) }); haptic(5); } };
  const zarEvresi = () => bosta() && ((D.evre === 'zar' && D.sira === ben) || (D.evre === 'acilis' && !mac.acilisAtti(benR)));
  /** Partnerin zarı ya da pulu daha dururken dokunuldu: parmak hâlâ basılıysa zarlar eline gelir, açılışta kalkmışsa zar kendi atılır */
  let erken = null; function zarTut(id, x, y) { const p = th.nokta(x, y, 2.2); if (!p) return; bas = { id, zar: true }; iz = [[performance.now(), p.x, p.z]]; try { tuval.setPointerCapture?.(id); } catch {} th.salla({ x: p.x, z: p.z }, { tek: D.evre === 'acilis' ? ben : -1 }); cal('salla', { vol: .6 }); haptic(10); yayin(true); ipuTut(); }
  ctx.listen(tuval, 'pointerdown', e => {
    if (bas || oto || !basladi || !ctx.running) return; if (zarEvresi()) return zarTut(e.pointerId, e.clientX, e.clientY); if (dolu && (mac.D.evre === 'acilis' ? !mac.acilisAtti(benR) : mac.D.evre === 'zar' && mac.D.sira === ben)) { erken = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; } const p = th.nokta(e.clientX, e.clientY, .15); if (!p) return;
    if (!sirabende() || D.evre !== 'hamle' || !taslak || mesgul) { if (bosta() && D.sira === oteki) { durumYaz(); ust.el.classList.remove('titre'); void ust.el.offsetWidth; ust.el.classList.add('titre'); } return; }
    let y = th.bul(p); if (!y) return; const r = y.t === 'h' ? y.r : y.t === 'b' ? BAR : OFF, tas = r === OFF ? false : adimlar(taslak.s, ben, taslak.left, V).some(a => a.r === r);
    if (secili != null && hed.has(r) && r !== secili && (r !== OFF || y.sag)) { yolGit(hed.get(r)); return; }
    if (!tas) { if (secili != null && secili !== BAR) { secili = null; hamleYaz(); yayin(true); } else if (r >= 0 && r < 24 && (taslak.s[ben * 25 + r] || taslak.s[oteki * 25 + 23 - r])) { audio.sfx('pop', { vol: .35, pitch: .7 }); neden(r); } return; }
    bas = { id: e.pointerId, r, x: e.clientX, y: e.clientY, once: secili === r }; tuval.setPointerCapture?.(e.pointerId); if (secili !== r) { secili = r; audio.sfx('tap', { vol: .5 }); haptic(6); hamleYaz(); yayin(true); }
  });
  ctx.listen(tuval, 'pointermove', e => {
    if (erken?.id === e.pointerId) { erken.x = e.clientX; erken.y = e.clientY; } if (!bas || e.pointerId !== bas.id) return; const p = th.nokta(e.clientX, e.clientY, bas.zar ? 2.2 : .9); if (!p) return;
    if (bas.zar) { if (!th.avucta) return; iz.push([performance.now(), p.x, p.z]); if (iz.length > 12) iz.shift(); th.salla({ x: clamp(p.x, -th.hw, th.hw + 1), z: clamp(p.z, th.Z.ust, th.Z.alt) }, { tek: D.evre === 'acilis' ? ben : -1 }); sallaSes(); yayin(); return; }
    if (!bas.tut && Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 9 && taslak) { const c = th.ustPul(ben, benimYer(bas.r)); if (!c) return; bas.tut = c; th.al(c, p.x, p.z); audio.sfx('pop', { vol: .35, pitch: 1.3 }); ipuTut(); hamleYaz(); }
    if (bas.tut && th.elde) { th.surukle(p.x, p.z); ustunde(p); yayin(); }
  });
  const yakin = p => { const y = th.bul({ x: p.x, z: p.z }); if (!y) return null; const r = y.t === 'h' ? y.r : y.t === 'b' ? BAR : y.sag ? OFF : null; if (hed.has(r)) return r; if (r === OFF || r == null) return null; let en = null, m = 1.05; for (const t of hed.keys()) { if (t === OFF) continue; const q = th.hane(t); if (Math.sign(p.x) === q.s || Math.abs(p.x) < .6) { const d = Math.abs(q.z - p.z); if (d < m) { m = d; en = t; } } } return en; };
  let sonUst; function ustunde(p) { const r = yakin(p); if (r === sonUst) return; sonUst = r; if (r != null) haptic(4); th.isaretle({ pul: [], hedef: [...hed].map(([t, y]) => ({ side: ben, r: t, uzak: y.length > 1, kir: t >= 0 && kirarMi(y), ustunde: t === r, p: konacak(t) })) }); }
  const birak = (e, iptal) => {
    if (erken?.id === e.pointerId) erken = iptal || mac.D.evre !== 'acilis' || !acildi[oteki] ? null : { id: 0 };
    if (!bas || e.pointerId !== bas.id) return; const b = bas; bas = null;
    if (b.zar) { if (iptal || !th.avucta || !zarEvresi()) { th.salla(null); yayin(true); if (zarEvresi()) th.bekle(D.evre === 'acilis' ? ben : -1); return; } const s = iz.at(-1), t = performance.now(), i0 = iz.find(q => t - q[0] < 110) || s, dt = Math.max(.03, (s[0] - i0[0]) / 1000); let vx = (s[1] - i0[1]) / dt, vz = (s[2] - i0[2]) / dt; const v = Math.hypot(vx, vz); if (v < 5) { vx = (Math.random() - .5) * 7; vz = -13 - Math.random() * 4; } else { const k = clamp(v, 11, 21) / v; vx *= k; vz *= k; } zarAt([s[1] * th.A, s[2], vx * th.A, vz].map(yuv)); return; }
    if (b.tut) { const c = th.birak(), p = c && { x: c.hx, z: c.hz }, r = !iptal && p ? yakin(p) : null; sonUst = undefined; if (r != null && taslak && hed.has(r)) { yolGit(hed.get(r)); } else if (taslak) { th.diz(taslak.s, { son: indi }); th.hedefKoy(c, th.yuva(ben, c.yer, c.k, c.n), {}); secili = null; hamleYaz(); } yayin(true); return; }
    if (!iptal && taslak && hed.size === 1 && !mesgul) return void yolGit([...hed.values()][0]); if (b.once && !iptal) { secili = null; hamleYaz(); yayin(true); }
  };
  ctx.listen(tuval, 'pointerup', e => birak(e)); ctx.listen(tuval, 'pointercancel', e => birak(e, true));
  /** Neden oynayamıyorum? Kısa, bağlama uygun yanıt */
  function neden(r) { const l = adimlar(taslak.s, ben, taslak.left, V); let m = ''; if (!l.length) m = 'Hamlen bitti: onayla ya da geri al'; else if (taslak.s[ben * 25 + BAR] && r !== BAR) m = 'Önce kırık pulun girecek'; else if (!taslak.s[ben * 25 + r]) m = 'Bu pullar partnerinin'; else if (taslak.left.every(d => { const t = r - d; return t < 0 ? !evde(taslak.s, ben) : !oyna(taslak.s, ben, r, d, V); })) m = taslak.left.some(d => r - d < 0) && !evde(taslak.s, ben) ? 'Bütün pullar evine girmeden toplanmaz' : 'Bu zarla gidecek yeri yok'; else m = 'İki zar da oynanabiliyorsa ikisi de oynanır'; ipucu('neden' + m, m, 'orta', true, 1900); }
  let atiyor = false; function zarAt(v) { if (!zarEvresi() || atiyor) return; atiyor = true; hizli.classList.remove('on'); v ||= [(Math.random() - .5) * 2, 3.4, (Math.random() - .5) * 8, -15].map(yuv); if (!th.avucta) th.salla({ x: v[0] * th.A, z: v[1] }, { tek: D.evre === 'acilis' ? ben : -1 }); ipuTut(); const i0 = D.i, dene = () => { if (olu || mac.D.i !== i0) { atiyor = false; return; } if (D.evre === 'acilis') { atiyor = false; mac.acilisAt(v); th.salla(null); acilisBak(); return; } if (mac.at(v)) { atiyor = false; th.salla(null); return; } sallaSes(); setTimeout(dene, 90); }; dene(); }

  // ---------- yardım ----------
  const gor = local.get('tavla/ogren', {}); let ipK = null, ipT, ipG, duyT = 0; /* duyT: büyük zar duyurusu bitene dek ipucu beklesin, üst üste binmesinler */ const ipuTut = () => { if (!ipK) return; ipK = null; clearTimeout(ipT); clearTimeout(ipG); ipu.classList.remove('on'); };
  function ipucu(k, m, yer = 'orta', hep, ms) { if (!m) return ipuTut(); if (oto || ipK === k) return; if (!hep && (gor[k] || 0) >= 2) return ipuTut(); ipK = k; if (!hep) { gor[k] = (gor[k] || 0) + 1; local.set('tavla/ogren', gor); } clearTimeout(ipT); ipu.className = 'tv-ip ' + yer; if (L.yatay) px('--by', L.ipY + (yer === 'zar' ? (k === 'acilis' ? -1 : 1) * Math.min(66, L.H * .17) : soz.childElementCount ? 58 : 0)); ipu.replaceChildren(icon(yer === 'zar' ? 'dices' : k === 'onay' ? 'check' : 'hand', 19), h('span', m)); const gec = k.startsWith('neden') ? 0 : Math.max(0, duyT - performance.now()); clearTimeout(ipG); void ipu.offsetWidth; if (gec) ipG = setTimeout(() => ipu.classList.add('on'), gec); else ipu.classList.add('on'); ipT = setTimeout(ipuTut, (ms || 6500) + gec); }
  /** İlk oyunda yol: pulların eve giden yolu ışıkla çizilir */
  async function yolGoster() { if (oto) return; if (V && !gor.hapis) { gor.hapis = 1; local.set('tavla/ogren', gor); ipucu('hapism', 'Hapis: tek duran pulun üstüne otur, onu kilitle', 'orta', true, 4200); if (gor.yol) await bekle(2600); else await bekle(3200); ipuTut(); } if ((gor.yol || 0) >= 1) return; gor.yol = 1; local.set('tavla/ogren', gor); ipucu('yolm', 'Pullarını bu yoldan evine getir, sonra topla', 'orta', true, 4200); for (let r = 23; r >= -1 && !olu; r--) { const q = r < 0 ? { x: th.A * th.hw * .55, z: th.Z.tepsi } : { x: th.hane(r).s * th.hw * .62, z: th.hane(r).z }; th.parcacik({ pos: [q.x, .5, q.z], count: 9, colors: ['#ffd27a', '#fff2cc'], speed: [.2, .9], size: [.16, .38], life: [.7, 1.3], drag: 2 }); if (r % 4 === 3) audio.chime?.(6 - (r >> 2)); await bekle(95); } await bekle(500); }
  function hizliTopla() { if (!sirabende() || !yaris(D.s) || !evde(D.s, ben)) return; hizliMod = true; audio.sfx('magic', { vol: .5 }); haptic.ok(); butonlar(); if (D.evre === 'zar') zarAt(); else if (taslak) otoTopla(); }
  async function otoTopla() { if (!ag || !taslak || mesgul) return; const m = tamamla(ag, D.s, ben, D.zar, taslak.m, V); if (!m) return; const k = m.slice(); for (const [r, , d] of taslak.m) { const i = k.findIndex(x => x[0] === r && x[2] === d); if (i >= 0) k.splice(i, 1); } const i0 = D.i; for (const [r, , d] of k) { if (!taslak || D.i !== i0) return; mesgul = true; adimAt(r, d); yayin(true); await bekle(230); mesgul = false; } if (taslak && D.i === i0) { hamleYaz(); await bekle(260); onayla(); } }
  function butonlar() { const b = !!taslak && sirabende(), bit = b && !adimlar(taslak.s, ben, taslak.left, V).length, y = !hizliMod && !oto && sirabende() && (D.evre === 'zar' ? !atiyor : b && !taslak.m.length && !bit) && evde(D.s, ben) && yaris(D.s); onay.classList.toggle('on', bit); geri.classList.toggle('on', b && !!taslak.m.length); hizli.classList.toggle('on', y); }
  function pipYaz(s) { s = s || taslak?.s || D.s; PL.forEach((p, i) => { const n = mesafe(s, i); if (p.pip.textContent !== String(n)) p.pip.textContent = n; }); rozet(s); }
  // beşten fazla pul: sayı rozeti
  const roz = new Map(); function rozet(s) { const gor = new Set(); for (const p of [0, 1]) for (const [y, n] of [...Array(24).keys()].map(r => ['h' + r, s[p * 25 + r]]).concat([['b', s[p * 25 + 24]], ['o', s[98 + p]]])) { if (n < (y === 'o' ? 1 : y === 'b' ? 3 : 6)) continue; const k = p + y; gor.add(k); let e = roz.get(k); if (!e) { e = h('i.tv-ro', { class: RL[p] + (y === 'o' ? ' top' : '') }); sayac.append(e); roz.set(k, e); } const q = y === 'o' ? { x: (p === ben ? th.A : -th.A) * (th.yatay ? .34 : .42), y: .4, z: th.Z.tepsi } : th.yuva(p, y, n - 1, n, V && y[0] === 'h' && s[50 + (1 - p) * 24 + 23 - +y.slice(1)] ? 1 : 0), c = th.ekran(q.x, q.y + (y === 'o' ? 0 : .2), q.z); e.textContent = n; e.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) translate(-50%,-50%)`; } for (const [k, e] of roz) if (!gor.has(k)) { e.remove(); roz.delete(k); } }
  function skorYaz(d) { PL.forEach((p, i) => { const v = String(d.puan[i]); if (p.pu.textContent !== v) { p.pu.textContent = v; p.el.classList.remove('puan'); void p.el.offsetWidth; p.el.classList.add('puan'); } }); }
  function durumYaz(oz) { const s = ['zar', 'hamle'].includes(D.evre) ? D.sira : null; PL.forEach((p, i) => p.el.classList.toggle('sira', s === i || (D.evre === 'acilis' && !mac.acilisAtti(RL[i])))); const b = D.evre === 'acilis' ? (mac.acilisAtti(benR) ? 'Zarını attın' : 'Zarını at') : D.sira === ben ? (D.evre === 'zar' ? 'Zar at' : D.evre === 'hamle' ? (taslak && !adimlar(taslak.s, ben, taslak.left, V).length ? 'Onayla' : 'Sıra sende') : '') : ''; alt.du.textContent = b; ust.du.textContent = oz && (s === oteki || D.evre === 'acilis') ? oz : D.evre === 'acilis' ? (mac.acilisAtti(oR) ? 'attı' : 'zar atacak') : D.sira === oteki ? (D.evre === 'zar' ? 'zar atacak' : D.evre === 'hamle' ? 'düşünüyor' : '') : ''; }
  // süre: nazik halka, son 10 saniyede sayı
  let sonSn = -1, uyardi = -1; function sureBak() {
    const e = D.evre, a = bosta() && ['zar', 'hamle', 'acilis'].includes(e) && !D.gele, p = e === 'acilis' ? (mac.acilisAtti(benR) ? oteki : ben) : D.sira, top = (e === 'hamle' ? sure : Math.min(sure, 30)) + 4, kal = clamp(top - (ctx.time() - D.at), 0, top), sn = Math.ceil(kal); if (a) PL[p].ri.style.setProperty('--k', (kal / top).toFixed(3)); PL.forEach((q, i) => { const g = a && i === p && sn <= 10; q.el.classList.toggle('az', g); q.sn.textContent = g ? sn : ''; if (g && i === ben && sn === 10 && sonSn !== 10) at.kapat(); });
    if (a && sn !== sonSn) { sonSn = sn; if (p === ben && sn <= 5 && sn > 0 && !(e === 'acilis' && mac.acilisAtti(benR))) { audio.sfx('tick', { vol: .5 }); } if (sn === Math.round(top * .4) && uyardi !== D.i && top > 24 && e === 'hamle') { uyardi = D.i; at.an('sure', { kim: RL[p] }); } }
    if (!a || kal > 0 || oto) return; if (e === 'acilis') { if (!mac.acilisAtti(benR) && !atiyor) zarAt(); } else if (p === ben) { if (e === 'zar') { if (!atiyor) { if (bas?.zar) bas = null; zarAt(); } } else if (taslak && !mesgul) sureDoldu(); }
  }
  function sureDoldu() { if (bas) { bas = null; if (th.elde) { th.birak(); th.diz(taslak.s, {}); } } const m = ag && tamamla(ag, D.s, ben, D.zar, taslak.m, V); if (!m) return; toast('Süre doldu, hamleyi senin yerine oynadım', { ic: 'timer' }); taslak = null; th.isaretle({}); butonlar(); mac.onayla(m); }
  /** Taze çayın buğusu: birkaç kez tüter, söner (sürekli canlandırma yok) */
  function buhar(i) { const l = i === 0 || i === 1 ? [i] : [0, 1]; if (cay.hidden || i === undefined && cay.querySelector('.tv-bu')) return; for (const k of L.yatay ? l : [0]) { const e = h('span.tv-bu', { class: L.yatay && k ? 'o' : '' }, h('i'), h('i')); cay.append(e); ctx.after(13500, () => e.remove()); } }
  function cayYolla() { const t = performance.now(); if (t - (cay.son || -1e9) < 6000) { cay.classList.remove('titre'); void cay.offsetWidth; cay.classList.add('titre'); return; } cay.son = t; ctx.send('cay', 1); cayGeldi(true); setTimeout(() => !olu && buhar(1), 900); at.an('cay', { kim: benR }); }
  function cayGeldi(benden) { const e = h('div.tv-cg', { class: benden ? 'gider' : 'gelir' }, h('span', { html: BARDAK }), h('i'), h('i'), h('i')); root.append(e); setTimeout(() => e.remove(), 2300); audio.sfx('crystal', { vol: .5, pitch: 1.3 }); haptic(10); if (!benden) { setTimeout(() => !olu && buhar(0), 500); cagir('Çay geldi!', `${ctx.partner.name} ısmarladı`, oR, { dur: 1900 }); at.an('cay', { kim: oR }); } } ctx.on('cay', () => cayGeldi(false));
  function bilgiAc() {
    const I = D.ist, k = mac.kontrol, ort = p => I.zarN[p] ? (I.zarT[p] / I.zarN[p]).toFixed(1).replace('.', ',') : '–', tek = Array(7).fill(0); for (const z in I.say) { tek[+z[0]] += I.say[z]; tek[+z[1]] += I.say[z]; } const mx = Math.max(1, ...tek), top = tek.reduce((a, b) => a + b, 0);
    sheet((el, close) => [h('h3', 'Zar adil mi?'), h('div.tv-ada', h('div', h('b', '1'), h('span', 'Maç başlarken iki telefon da gizli sayılarını mühürler.')), h('div', h('b', '2'), h('span', 'Her zarda ikisi de mührünü açar; zar, iki sayının karışımından çıkar.')), h('div', h('b', '3'), h('span', 'Telefonlar mühürleri karşılaştırır. Kimse zarı seçemez, değiştiremez.'))), h('p.tv-dog', { class: k.kotu ? 'kotu' : '' }, icon(k.kotu ? 'triangle-alert' : 'badge-check', 20), k.kotu ? `${k.kotu} zar doğrulanamadı` : k.ok ? `Bu maçta ${k.ok} zar doğrulandı` : 'İlk zardan sonra doğrulama burada görünür'),
      h('div.tv-dag', { 'aria-label': 'Gelen zarların dağılımı' }, [1, 2, 3, 4, 5, 6].map(v => h('div', h('small', top ? '%' + Math.round(tek[v] / top * 100) : ''), h('i', { style: { height: 6 + tek[v] / mx * 54 + 'px' } }), h('b', String(v))))), h('p.dim', `Zar ortalaması: ${ctx.players.A.name} ${ort(0)}, ${ctx.players.B.name} ${ort(1)} (beklenen 7)`), h('p.tv-cea', h('i', h('b')), h('span', 'Tahtanın kenarındaki çubuk, elin o an kimden yana olduğunu gösterir. Hamleler onaylandıkça kayar.')), btn('Tamam', () => close(), { cls: 'cyan block' })], { cls: 'tv-sheet' });
  }

  // ---------- döngü ----------
  ctx.onCleanup(ctx.shared.on('*', k => { if (basladi && /^[or]\//.test(k)) setTimeout(() => !olu && acilisBak(), 0); })); ctx.every(200, () => { sureBak(); acilisBak(); });
  let gt = 0; ctx.loop(dt => { gt += dt; th.adimla(dt, gt); }, { always: true });
  /** Yön ya da ölçü değişti (oyun ortasında da): süren sürükleme ve zar atışı biter, masa eldeki durumla yeniden dizilir */
  async function boyut(S) {
    const im = JSON.stringify(S); if (olu || !th.tema || im === boyImza) return; boyImza = im; birakEl(); const oyna_ = basladi && D.evre === 'hamle' && D.zar && th.zar[0].m.visible; th.zarKes();
    if (yerles(S)) { await th.kur(local.get('tavla/takim', 'sedef')); if (olu) return; } else th.tepsiKur();
    goster(taslak?.s || uzakS() || D.s); if (oyna_) { th.topla(D.zar, { ani: true }); if (taslak) th.kullan(taslak.left); } else if (zarEvresi() && !atiyor) th.bekle(D.evre === 'acilis' ? ben : -1); else if (!dolu) th.zarGizle();
    if (soz.firstChild) soz.replaceChildren(); ipuTut(); pipYaz(); izGoster(); if (taslak && !dolu) hamleYaz(); th.kirlet(6);
  }
  /** Parmaktaki işi bırak (duraklatma, dönüş) */
  function birakEl() { if (bas) { const b = bas; bas = null; if (b.zar) th.salla(null); } if (th.elde) { const uzak = th.elde.uzak; th.birak(); th.diz(uzak ? uzakS() || D.s : taslak?.s || D.s, {}); } }
  const uzakS = () => D.sira === oteki && sonUz && sonUz !== '[]' ? uz : null; ctx.onCleanup(ctx.onResize(boyut));
  /** test/otomatik oyuncu için insan elini taklit eden uçlar */
  const elim = { hazir: () => bosta() && D.i === mac.D.i && !mesgul && !atiyor && (D.evre !== 'hamle' || D.sira !== ben || (taslak && !taslak.m.length)), at: v => { if (D.evre !== 'zar' || !mac.zarNe(D.n)) return false; zarAt(v.map(yuv)); return true; }, acilis: v => zarAt(v.map(yuv)), salla: z => { if (zarEvresi()) { th.salla({ x: z[0] * th.A, z: z[1] }, { tek: D.evre === 'acilis' ? ben : -1 }); sallaSes(); yayin(); } }, adim: async ([r, , d]) => { if (!taslak) return; secili = r; hamleYaz(); yayin(true); await bekle(200 / (oto?.hiz || 1)); if (taslak) await yolGit([{ r, d }]); }, onayla };
  return {
    async preload() { yerles(); await Promise.all([th.masaKur(local.get('tavla/masa', 'cardak')), th.kur(local.get('tavla/takim', 'sedef')), sesYukle(), zekaYukle(V).then(a => { ag = a; })]); if (olu) return; if (yerles(ctx.size)) await th.kur(local.get('tavla/takim', 'sedef')); boyImza = JSON.stringify(olcu); th.tepsiKur(); goster(D.s); skorYaz(D); pipYaz(); durumYaz(); await th.stage.warm(); if (!ctx.resumed) { hud.classList.add('gizli'); sayac.style.opacity = 0; th.vistaYap(); } },
    start({ resumed } = {}) { basladi = true; mac.basla(); D = mac.D; muzik(); goster(D.s); skorYaz(D); dengeIsle(D, true); hud.classList.remove('gizli'); ctx.after(resumed ? 30 : 1750, () => { sayac.style.opacity = ''; }); /* sayaçlar oyun kadrajına göre durur: kamera inince görünür */ th.girisYap(resumed ? 1 : 1900); if (!resumed) { cal('diz', { vol: .7 }); ctx.after(500, () => buhar()); ctx.after(620, () => at.duyur(NESINE[nesine].ad, { alt: hedef > 1 ? `${hedef} sayıya kadar` : 'Tek el, telafisi yok', ton: 'altin', sure: 1250 })); /* kabuğun “Başla!” yazısı kalkınca */ } sirala(async () => { ctx.after(resumed ? 50 : 1900, () => cek.classList.add('on')); if (!resumed) { await bekle(1900); await yolGoster(); } else if (['elsonu', 'bitti'].includes(D.evre)) { await bekle(900); if (D.evre === 'bitti') bitir(D); else if (mac.rol === 'A') mac.yaz({ k: 'y' }); } else if (D.evre === 'hamle' && D.gele) { th.topla(D.zar, { ani: true }); await bekle(900); if (D.sira === ben) mac.onayla([]); } }); },
    pause() { erken = null; if (bas) birakEl(); },
    resume() { if (!dolu) bosaldi(); },
    destroy() { olu = true; clearTimeout(ipT); clearTimeout(ipG); clearTimeout(yayT); oto?.destroy(); fx.destroy?.(); th.destroy(); },
    skor: () => ({ A: mac.D.puan[0], B: mac.D.puan[1] }), // pes edilirse kabuk o anki sayıyı yazar
    bosta: () => bosta() && D.i === mac.D.i, botHizi: () => oto?.hiz || 1,
    test: { autoplay(on = true, o = {}) { oto?.destroy(); oto = on ? Object.assign(new Oyuncu(ctx, mac, elim, { zor: 'orta', hiz: 1, ...o }), {}) : null; }, get D() { return D; }, mac, th, get taslak() { return taslak; }, zarAt, yolGit, ipucu, cagir, at, bilgiAc, kontrol: mac.kontrol },
  };
}
