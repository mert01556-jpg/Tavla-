// İsim Şehir: giriş. Kurucu adımları yazar (akis.js), üç sahne aynı ortak kayıttan ve saatten kendini kurar.
import { h } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { local } from '../../core/store.js';
import { sozluk } from '../../shared/sozluk.js';
import { createFx } from '../../shared/fx.js';
import { createAtisma } from '../../shared/atisma.js';
import { ayarla, plan, karsi } from './kural.js';
import { createAkis } from './akis.js';
import { createMakine } from './makine.js';
import { createDefter } from './defter.js';
import { createAcilis } from './acilis.js';
import { createBeyin } from './beyin.js';
import { createBot } from './bot.js';
import { SOZLER, TEPKI } from './sozler.js';
import { sesYukle, ses } from './ses.js';

if (!document.querySelector('link[data-names]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { names: 1 } }));
const G = new URL('../../../assets/games/names/', import.meta.url).href;

function create(ctx) {
  const root = ctx.root, me = ctx.role, o = karsi(me), a = ayarla(ctx.params), P = ctx.players; let S, mk, df, ac, at, fx, f = null, sahne = '', beyin = null, bitti = false, ani = false, basladi = false;
  const sinif = h('div.nm-bg.sinif'), masa = h('div.nm-bg.masa'), kat = h('div.fill.nm-kat'), ip = h('div.nm-ip'); root.append(masa, sinif, kat, ip);

  // ---------- bağlamsal ipucu: her biri en çok iki maçta görünür ----------
  let ipT; function ipucu(k, metin, hedef, hep) {
    const n = local.get('names/ip/' + k, 0); if (!hep && n >= 2) return; if (!hep) local.set('names/ip/' + k, n + 1); clearTimeout(ipT); ip.replaceChildren(icon('lightbulb', 19), h('span', metin)); ip.style.top = '0'; ip.className = 'nm-ip' + (hedef?.classList?.contains('nm-es') ? ' dar' : '');
    const b = root.getBoundingClientRect(), q = hedef?.getBoundingClientRect?.(), H = ip.offsetHeight, W = ip.offsetWidth; const ust = q ? q.top - b.top - H - 10 : 0, y = !q ? b.height * .5 : hedef.classList.contains('nm-es') ? q.top - b.top + (q.height - H) / 2 : hedef.classList.contains('nm-m') ? q.bottom - b.top - q.height * .2 : ust > 60 ? ust : q.bottom - b.top + 10, x = q ? Math.max(8, Math.min(b.width - W - (hedef.classList.contains('nm-es') ? 68 : 8), q.left - b.left + q.width / 2 - W / 2)) : (b.width - W) / 2; ip.style.top = y + 'px'; ip.style.left = x + 'px'; void ip.offsetWidth; ip.classList.add('on'); ipT = setTimeout(() => ip.classList.remove('on'), 4200);
  }
  ipucu.kapat = () => ip.classList.remove('on'); ctx.onCleanup(() => clearTimeout(ipT));

  // ---------- çiftin kendi sözlüğü ----------
  const kendi = k => ctx.progress.get('soz/' + k, {}) || {};
  function onKabul(k, x, sahip) { if (ctx.solo) return; ctx.progress.set('soz/' + k, { ...kendi(k), [x.a]: x.n }); if (ani) return; ani = true; ctx.memory({ title: `Sözlüğümüze girdi: “${x.n}”`, text: `${P[sahip].name} İsim Şehir’de yazdı, ${P[karsi(sahip)].name} “Var öyle bir şey” dedi. O gün bugündür var.`, key: 'soz' + x.a }); }

  function kur() {
    if (S) return; S = createAkis(ctx, a, plan(ctx.seed, a)); fx = createFx(ctx, { zIndex: 40 }); at = createAtisma(ctx, { sozler: SOZLER, y: 40 }); ctx.phrases(TEPKI); const d = { at, fx, ipucu }; mk = createMakine(ctx, S, d); df = createDefter(ctx, S, d); ac = createAcilis(ctx, S, d); kat.append(mk.el, df.el, ac.el); view.S = S; goster('mak'); tahtaBos();
  }
  const tahtaBos = () => { sinif.classList.add('on'); };
  function goster(s) {
    if (sahne === s) return; if (sahne === 'yaz') at.kapat(); sahne = s; for (const [k, m] of [['mak', mk], ['yaz', df], ['ac', ac]]) m.el.classList.toggle('on', k === s); sinif.classList.toggle('on', s !== 'yaz'); sinif.classList.toggle('koyu', s === 'ac'); masa.classList.toggle('on', s === 'yaz'); root.dataset.sahne = s;
    at.set(s === 'yaz' ? { yer: 'ust', alt: 0, capa: () => df.oAv, capaYon: 'alt', cevapsiz: true } : s === 'ac' ? { yer: 'alt', alt: 0, capa: () => ac.skor[o], capaYon: 'alt', cevapsiz: false } : { yer: 'alt', alt: 0, capa: undefined, capaYon: undefined, cevapsiz: false }); if (s !== 'yaz') df.kapat();
  }
  function bitir() {
    if (bitti) return; bitti = true; const T = S.toplam(a.tur - 1), rounds = [], say = { tek: { A: 0, B: 0 }, kalp: { A: 0, B: 0 }, ayni: 0, dur: { A: 0, B: 0 } }; for (let i = 0; i < a.tur; i++) { const p = S.elPuan(i); rounds.push({ A: p.A, B: p.B }); for (const x of p.l) if (x) { if (x.tur === 'tek') say.tek[x.A ? 'A' : 'B']++; if (x.tur === 'ayni') say.ayni++; for (const r of x.kl || '') say.kalp[r]++; } const d = S.ilkDur(i); if (d) say.dur[d]++; }
    ctx.finish({ winner: T.A === T.B ? null : T.A > T.B ? 'A' : 'B', points: T, rounds, stats: [{ label: 'Tek başına bulunan', value: `${say.tek.A} – ${say.tek.B}` }, { label: '“Dur!” diyen', value: `${say.dur.A} – ${say.dur.B}` }, { label: 'Aynı kafa', value: say.ayni ? `${say.ayni} kez` : 'Hiç' }, { label: 'Kalp kalbe', value: `${say.kalp.A} – ${say.kalp.B}` }] });
  }
  function kare(dt) {
    if (!S || !basladi || bitti) return; if (S.hakem) S.hakemlik({ kendi, onKabul, bitir }); const y = S.oku('f'), t = ctx.time(); if (!y) return;
    if (!f || y.n !== f.n) { f = y; ipucu.kapat(); goster(f.ad === 'mak' ? 'mak' : f.ad === 'yaz' ? 'yaz' : 'ac'); (sahne === 'mak' ? mk : sahne === 'yaz' ? df : ac).ac(f, t); }
    (sahne === 'mak' ? mk : sahne === 'yaz' ? df : ac).tik(t, dt);
  }
  ctx.loop(dt => kare(dt));

  const view = {
    async preload() { const im = ['makine', 'topuz', 'dur0', 'dur1', 'sinif', 'masa', 'kagit'].map(n => { const i = new Image(); i.src = G + n + '.webp'; return i.decode().catch(() => {}); }); await Promise.all([sozluk.load(), sesYukle(), document.fonts.load('700 24px Caveat', 'ışğ'), document.fonts.load('700 24px Caveat', 'abc'), ...im]); kur(); },
    start() { kur(); basladi = true; f = null; ses.sifirla(); if (!S.oku('f')) ses.muzik('makine'); }, pause() { fx?.clear(); }, resume() { ses.sifirla(); f = null; },
    destroy() { beyin?.destroy(); ses.sifirla(); }, skor: () => S ? S.toplam(a.tur - 1, false) : { A: 0, B: 0 },
    test: { /** Bu tarafı insan gibi oynatır; yalnız kendi rolünün yapabildiklerini kullanır */
      autoplay(on, zor = 'zor') { beyin?.destroy(); beyin = null; df?.oto.ac(!!on); if (on && S) beyin = createBeyin(ctx, S, { zor, eyle: { ...S.yap, ...df.oto, dur: () => df.oto.dur() } }); }, get S() { return S; }, get f() { return f; }, get df() { return df; }, get ac() { return ac; } },
  };
  return view;
}
export default { create, createBot };
