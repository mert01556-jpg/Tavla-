// Dedektif — iki dedektif, elli dosya. Oyunun girişi ve akış yöneticisi. Bkz. docs/oyunlar/detective.md, docs/DEDEKTIF.md
import { h } from '../../core/util.js';
import { app } from '../../core/app.js';
import { local } from '../../core/store.js';
import { totalStars } from '../../core/progress.js';
import { createAtisma } from '../../shared/atisma.js';
import { makeCore, hakem } from './core.js';
import { makeUI, img, birak, SURE, doldur } from './ui.js';
import { sahneView } from './scene.js';
import { labView } from './lab/gorsel.js';
import { sorguView } from './sorgu.js';
import { acilisView, araView, sonView } from './hikaye.js';
import { masaView } from './masa.js';
import { panoView } from './pano.js';
import { sucView } from './suc.js';
import { makeAgent } from './agent.js';
import { SOZLER, CUMLE } from './sozler.js';
import { rutbe, KAYIT, soloKayit } from './rutbe.js';

const css = () => { if (document.querySelector('link[data-dedektif]')) return null; const l = h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href }); l.dataset.dedektif = 1; const p = new Promise(r => { l.onload = l.onerror = r; }); document.head.append(l); return p; };
const pad = n => String(n).padStart(2, '0');

export default {
  create(ctx) {
    const cssP = css(), root = ctx.root, S = ctx.shared; let X = null, U = null, V = null, vy = null, alive = true, agent = null, bitti = false, kirli = false, son = 0, at = null, rq = 0, backOff = null; root.classList.add('dedektif'); root.addEventListener('error', e => { if (e.target?.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true);
    // ---------- kayıt: dosya yarın kaldığı yerden sürer ----------
    const oku = () => ctx.solo ? local.get(soloKayit(ctx.level)) : ctx.progress.get(KAYIT(ctx.level)), sil = () => { if (ctx.solo) local.set(soloKayit(ctx.level), null); else ctx.progress.set(KAYIT(ctx.level), null); };
    const yazK = zor => { if (!X?.boss || bitti || !S.get('hz') || (!kirli && !zor)) return; const y = X.yer; if (y === 'acilis' || y === 'son') return; kirli = false; son = performance.now(); const d = S.all(); for (const k in d) if (k.startsWith('ok.') || k === 'hz' || k === 'uyari' || d[k] == null || d[k] === 0) delete d[k]; const o = { v: 1, seed: S.get('hz').seed, t: Math.round(X.now()), d, p: X.K.adimlar.filter(s => X.bitti(s.id)).length, n: X.K.adimlar.length }; if (ctx.solo) local.set(soloKayit(ctx.level), o); else ctx.progress.set(KAYIT(ctx.level), o); };
    const tohumla = () => { if (!X.boss || S.get('hz')) return; const k = ctx.params?.yeni ? null : oku(); if (k?.v === 1 && k.d) { for (const a in k.d) S.set(a, k.d[a]); S.set('hz', { seed: k.seed, tb: k.t, dev: 1 }); } else S.set('hz', { seed: ctx.seed, tb: 0 }); };
    // ---------- yer değiştirme ----------
    const KUR = { sahne: sahneView, lab: labView, sorgu: sorguView, ara: araView, pano: panoView }, AD = y => { const s = X.step(y); return y === 'masa' ? 'Dedektif masası' : y === 'suc' ? 'Suçlama' : y === 'son' ? 'İtiraf' : !s ? X.K.title : s.t === 'sahne' ? s.ad || X.M.scenes[s.sahne]?.title : s.t === 'sorgu' ? 'Sorgu: ' + X.sup(s.kisi).ad : s.t === 'lab' ? 'Laboratuvar' : s.t === 'pano' ? 'Kanıt panosu' : s.ad; };
    async function yerles() {
      const y = X.yer; if (!alive || y === vy) return; vy = y; X.rol = ctx.role; const eski = V, st = X.step(y), el = h('div.yer'); at?.kapat(); U.kapat(); U.slips.replaceChildren(); U.yerK.append(el); el.style.visibility = 'hidden'; const v = V = y === 'acilis' ? acilisView(X, U, el) : y === 'masa' ? masaView(X, U, el) : y === 'suc' ? sucView(X, U, el) : y === 'son' ? sonView(X, U, el) : KUR[st.t](X, U, el, st); X.view = v; U.wrap.dataset.yer = st?.t || y; U.baslik(AD(y)); U.ipB.hidden = ['acilis', 'son'].includes(y) || st?.t === 'ara';
      await Promise.race([v.hazir, new Promise(r => setTimeout(r, 3500))]); if (!alive || V !== v) { if (V !== v) { v.destroy(); el.remove(); } return; } el.style.visibility = ''; el.classList.add('gir'); if (eski) { eski.el.classList.add('cik'); setTimeout(() => { eski.destroy(); eski.el.remove(); }, 460); ctx.audio.sfx('swoosh', { vol: .5 }); } v.refresh?.(); yazK(true);
      ctx.audio.music(st?.t === 'sorgu' ? 'night' : 'mystery', { vol: st?.t === 'sorgu' ? .4 : .55, loop: true });
    }
    const tazele = () => { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; if (!alive || !X) return; if (S.get('hz')) yerles(); V?.refresh?.(); U.guven(); if (S.get('kayip')) kayip(); if ((X.yer === 'son' && X.ikisi('son')) || (S.get('kayip') && X.ikisi('kayip'))) U.wrap.classList.add('bitti'); }); };
    let kay = false; const kayip = () => { if (kay) return; kay = true; ctx.audio.sfx('lose'); U.kapat(); U.kartSira({ cls: 'mini', ust: 'Müdür Kenan', baslik: 'Dosya sizden alındı', metin: ['“Üst üste hata. Gidin bir çay için, sakinleşin. Döndüğünüzde dosya kaldığı yerden yine sizin.”'], kapat: false, dugme: [['Anlaşıldı', () => { X.setHazir('kayip'); U.slip(`${X.N[X.other]} bekleniyor…`, { ic: 'clock' }); }]] }, 1700); if (X.boss) ctx.after(20000, () => bitir(false)); };
    function bitir(win) {
      if (bitti || !X.boss) return; const O = X.ozet(); if (win) { bitti = true; sil(); } else { const d = S.all(); for (const k in d) if (k.startsWith('ok.') || ['hz', 'uyari', 'kayip', 'guv', 'yer', 'y', 's.A', 's.B'].includes(k) || !d[k]) delete d[k]; d.guv = 3; d.ult = 1; d.yer = 'masa'; const o = { v: 1, seed: S.get('hz').seed, t: Math.round(X.now()), d, p: X.K.adimlar.filter(s => X.bitti(s.id)).length, n: X.K.adimlar.length }; if (ctx.solo) local.set(soloKayit(ctx.level), o); else ctx.progress.set(KAYIT(ctx.level), o); bitti = true; }
      const es = totalStars('detective'), ye = es + Math.max(0, O.stars - ctx.progress.stars(ctx.level)), r0 = rutbe(es), r1 = rutbe(win ? ye : es), sa = { A: 0, B: 0 }; for (const s of X.K.adimlar) if (s.t === 'sahne') { const p = X.puan(s).say; sa.A += p.A; sa.B += p.B; } const terfi = win && r1.ad !== r0.ad; if (win && X.K.n % 10 === 0) ctx.memory({ title: `“${X.K.title}” dosyası kapandı`, text: `${r1.ad} ${X.N.A} ile ${r1.ad} ${X.N.B} bir bölümü daha bitirdi.`, key: 'bolum-' + X.K.n });
      ctx.finish({ win, stars: win ? O.stars : 0, score: win ? O.score : Math.round(O.score / 4), sync: Math.max(45, 100 - O.gk * 8 - O.ip * 3), title: win ? (terfi ? `Terfi: ${r1.ad}!` : 'Dosya kapandı') : 'Dosya askıda', text: win ? (terfi ? 'Müdür Kenan ikinizi de tebrik etti. Yeni rozetleriniz arşivde.' : doldur(X, X.K.ozet || '')) : 'İlerlemeniz kayıtlı. Kaldığınız yerden dönebilirsiniz.', stats: [{ label: 'Süre', value: SURE(O.t) }, { label: 'Güven', value: `${Math.max(0, 5 - O.gk)}/5` }, { label: 'İpucu', value: O.ip }] });
    }
    const geriBagla = () => { const c = app.cur; if (backOff || c?.name !== 'game') return; const old = c.onBack, f = () => { if (alive && ctx.running) { if (U.acik) { ctx.audio.sfx('back'); U.kapat(); return; } if (V?.geri?.()) { ctx.audio.sfx('back'); return; } } return old?.(); }; c.onBack = f; backOff = () => { if (c.onBack === f) c.onBack = old; }; };
    const view = {
      async preload() {
        const [K, M] = await Promise.all([import(`./cases/c${pad(ctx.level)}.js`).then(m => m.default), import('../../../assets/games/detective/manifest.js'), cssP]); if (!alive) return; view.K = K; view.M = M; X = view.X = makeCore(ctx, K, M); U = view.U = makeUI(X, root); at = createAtisma(ctx, { sozler: SOZLER }); X.at = { ...at, an(k, o) { ctx.after(90, () => { if (!alive || U.acik) return; at.set({ alt: seritAlt() }); at.an(k, o); }); } }; ctx.phrases?.(CUMLE); U.onipucu = () => V?.ipucu?.(); U.baslik(K.title); U.guven();
        await Promise.all([...['700 30px DedSerif', '600 24px DedHand'].map(f => document.fonts.load(f, 'Ağşİı58').catch(() => { })), img(M.scenes[K.acilis.sahne]?.img), img(M.people[K.kurban.kisi]?.img.normal)]); if (alive && S.get('hz')) await yerles();
      },
      start() {
        geriBagla(); tohumla(); S.on('*', () => { kirli = true; tazele(); }); S.on('uyari', u => { if (!u || u._g) return; if (u.son) { ctx.audio.sfx('lose', { vol: .6 }); U.kartSira({ cls: 'mini', ust: 'Müdür Kenan', baslik: 'Son şansınız', metin: ['“İkinizi de severim, ama bir hata daha olursa bu dosya sizden gider. Acele etmeyin, konuşun, sonra karar verin.”'] }, 1700, () => !S.get('kayip')); } else if (u.why) { U.slip(`${u.why}. Güven ${u.n > 1 ? u.n + ' puan ' : ''}düştü.`, { ic: 'triangle-alert', cls: 'kotu', ms: 4600 }); } });
        let ipO = S.get('ip.' + X.other, 0); S.on('ip.' + X.other, v => { if (v > ipO) { ipO = v; X.at.an('ipucu', { kim: X.other }); } }); // ortak arşive sordu: takılma fırsatı
        ctx.on('laf', t => U.slip(`${X.N[X.other]}: ${t}`, { kim: X.other, ms: 7000 })); tazele(); if (X.yer === 'acilis') at.an('basla', { kim: ctx.role }); else if (S.get('hz')?.dev) U.slip(`Kaldığınız yerden sürüyor. En baştan almak için arşivde “Baştan başla” var.`, { ic: 'folder', ms: 6000 });
      },
      pause() { yazK(true); }, resume() { geriBagla(); }, destroy() { yazK(); alive = false; cancelAnimationFrame(rq); backOff?.(); agent?.yok(); V?.destroy(); birak(); },
      get V() { return V; },
      test: { autoplay(on) { agent ||= makeAgent(X, { view }); if (on) U.kapat(); agent.set(on); }, durum: () => ({ yer: X.yer, guven: X.guven, kalan: X.kalan.map(s => s.id), t: Math.round(X.now()), deliller: [...X.deliller().keys()] }), bitir: undefined },
    };
    let sk = 0; const seritAlt = () => { const e = V?.el; if (!e) return 0; const yz = e.querySelector('.yz-a'), y = [...(yz ? [yz] : []), ...e.querySelectorAll(yz ? '.yok' : '.sc-t,.lb-f,.dg,.sg-p,.pn-d,.pn-a,.su-a,.dy')].filter(q => q.offsetHeight > 20).reduce((m, q) => Math.min(m, q.getBoundingClientRect().top), 1e4), b = e.getBoundingClientRect(); return y > 9e3 ? 0 : Math.max(0, Math.min(b.height * .6, b.bottom - y - (parseFloat(getComputedStyle(root).getPropertyValue('--sb')) || 0))); };
    let hk = 0; ctx.loop(dt => { if (!X) return; V?.frame?.(dt); U.sure(); if (ctx.running && X.boss) { hk += dt; if (hk > .12) { hk = 0; hakem(X); if (X.yer === 'son' && (X.ikisi('son') || X.now() - (S.get('s.son')?.t || 0) > 240)) bitir(true); if (S.get('kayip') && X.ikisi('kayip')) bitir(false); } if (kirli && performance.now() - son > 9000) yazK(); } if ((sk += dt) > .5) { sk = 0; at?.set({ alt: seritAlt() }); } }, { always: true });
    return view;
  },
  createBot(ctx, view) { let A = null; return { start() { A = makeAgent(makeCore(ctx, view.K, view.M), { bot: true }); A.set(true); }, pause() { }, resume() { }, destroy() { A?.yok(); } }; },
};
