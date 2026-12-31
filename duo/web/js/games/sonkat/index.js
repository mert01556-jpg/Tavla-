// SON KAT: Pervane Oteli'nde bir gece. Bu dosya gecenin akışıdır; kat oyunları sigorta.js, papaz.js, cek.js, bavul.js, davul.js, cam.js içinde. Belge: docs/oyunlar/sonkat.md
import { h, hash, clamp, ek } from '../../core/util.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { OYUNLAR, KURALLAR } from './oyunlar.js';
import { planla, hesapla, secen, finalKur, kuralAday, digeri } from './gece.js';
import { cekirdek } from './cekirdek.js';
import { createOtel } from './otel.js';
import { createSes } from './ses.js';
import { createArayuz, createZarif } from './arayuz.js';
import { ATISMA, YELPAZE } from './sozler.js';
import { hatirla, hafizaYaz } from './konuk.js';
import { defterEkle } from './defter.js';
import kasaKati from './kasa.js';

const TUR = { karsi: 'Karşı karşıya', masa: 'Masa', omuz: 'Omuz omuza', kasa: 'Kasa kararı', son: 'Son kat' }, CARPAN = { yari: .62 };
const modul = async id => id === 'kasa' ? kasaKati : (await OYUNLAR[id].yukle()).default;
/** Bir katın oyunu (seçmeli katta seçilen) */
const oyunu = (sh, plan, i) => plan.katlar[i].oyun || sh.get('sec/' + i);
const sonuclar = (sh, plan) => { const l = []; for (let i = 0; i < plan.katlar.length; i++) { const s = sh.get('s/' + i); if (!s) break; l.push(s); } return l; };
/** İnsanın da botun da kat çekirdeğine eklenen, çizimsiz ortak bilgi */
function ortakK(C, ctx, plan, i) {
  const kt = plan.katlar[i], H = plan.hafiza || {}, isim = r => ctx.players[r].name, hz = hesapla(plan, sonuclar(ctx.shared, plan));
  return Object.assign(C, { kat: kt, tur: kt.tur, bas: kt.bas || 1, kural: plan.kural, tek: !!plan.tek, hesap: hz, rng: s => ctx.rng(`kat${i}:${s ?? ''}`), /** Masadaki konuklar: {id, ad, unvan, huy, soz, gor(), eski} */ konuklar: plan.konuk.filter(id => !hz.cikan.includes(id)).map(id => hatirla(id, H, isim)),
    final: kt.tur === 'son' ? finalKur(plan, hz, ctx.rng('final')) : { lamba: { A: 4, B: 4 }, /* üçte ikide önceki eli kaybeden başlar */ bas: (i && ctx.shared.get('s/' + (i - 1))?.k) ? digeri(ctx.shared.get('s/' + (i - 1)).k) : ctx.rng('ilkBas' + i)() < .5 ? 'A' : 'B', esya: { A: {}, B: {} } } });
}

function create(ctx) {
  if (!document.querySelector('link[data-sonkat]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { sonkat: 1 } }));
  const P = { gece: 'tam', oyun: 'sigorta', basamak: 'oto', ...ctx.params }, sh = ctx.shared, ben = ctx.role, o = ctx.partnerRole, hakem = ctx.isHost || ctx.solo, on = ctx.solo ? 'solo/' : '', kay = (k, d) => ctx.progress.get(on + k, d), yazKay = (k, v) => ctx.progress.set(on + k, v), isim = r => ctx.players[r].name;
  const ses = createSes(ctx), ui = createArayuz(ctx, ses), zarif = createZarif(ctx, ui, ses), at = createAtisma(ctx, { sozler: ATISMA, y: 40 }); ctx.phrases(YELPAZE);
  let otel, plan, olu = false, basladi = false, oto = false, p = null, mini = null, miniNo = -1, miniVaat = null, durdu = false, sira = Promise.resolve(), gecti = 0, secimEl = null; const off = [], sureler = { kat: {}, isinma: 0 };
  if (hakem && !sh.get('plan')) { const k = kay('kayit', {}); sh.set('plan', { ...planla(P, k, ctx.rng('plan')), n: k.n || 0, kral: k.kral || null, kuralKim: k.kuralKim || null, hafiza: kay('konuk', {}) }); }
  const planBekle = () => new Promise(f => { const b = () => { if (sh.get('plan') || olu) { plan = sh.get('plan'); f(); } else setTimeout(b, 60); }; b(); });
  const say = {}, dfYaz = (i, r, k, n) => { ((say[i] ||= {})[r] ||= {})[k] = (say[i][r][k] || 0) + n; }, /* defteri hakem tutar; yalnız oynayanın telefonunda belli olanlar ona yollanır */ dfSay = (r, k, n = 1) => { if (!hakem && (k === 'gec' || k === 'davYalan')) ctx.send('sk-df', { i: miniNo, r, k, n }); dfYaz(miniNo, r, k, n); };
  if (hakem) off.push(ctx.on('sk-df', d => d && (d.k === 'gec' || d.k === 'davYalan') && dfYaz(d.i | 0, d.r === 'A' ? 'A' : 'B', d.k, 1)));

  /* ---------- kat oyununu hazırla ---------- */
  function kKur(i) {
    const C = cekirdek(ctx, i, { t0: () => p?.kat === i && p.evre !== 'asansor' ? p.t0 : ctx.time(), carpan: CARPAN[plan.kural] || 1 }); ortakK(C, ctx, plan, i); const kok = new otel.THREE.Group(); kok.visible = false; kok.name = 'kat-' + i; otel.scene.add(kok); const el = h('div.sk-mini', { dataset: { oyun: oyunu(sh, plan, i) } });
    return Object.assign(C, { THREE: otel.THREE, otel, /** Kendi nesnelerin buraya; kat bitince kaldırılır */ kok, /** Kendi arayüzün buraya */ el, ui, ses, zarif, kamera: otel.kamera, haptic, kisi: otel.kisi, isim, defter: { say: dfSay }, muzik: s => ses.muzik(s),
      /** Atışma şeridi */ an: (ad, kim) => at.an(ad, { kim }), duyur: (t, x) => at.duyur(t, x), ipucu: (t, alt) => ui.ipucu(t, alt), /** Bu telefonda ilk n kez mi */ ogret(k, n = 1) { const x = local.get('sonkatOgren', {}) || {}; if ((x[k] || 0) >= n) return false; x[k] = (x[k] || 0) + 1; local.set('sonkatOgren', x); return true; },
      /** Süre çubuğu: bit = K.t() cinsinden */ sayac(bit, toplam) { if (bit == null) return ui.sure(null); ui.sure(p.t0 + bit, toplam, k => { ses.cal('saat', { vol: .35 + (5 - k) * .09, pitch: k % 2 ? 1 : .92 }); if (k <= 3) haptic(8); }); },
      state: (k, v) => ctx.state(`sk${i}${k}`, v), onState: (k, f) => C.temizlik(ctx.onState(`sk${i}${k}`, f)),
      /** Hakem: katı bitir. r: {k:'A'|'B'|null, p:{A,B}, cik:[konuk], kin:{konuk:rol}, g:bool, e:{A,B}, sec, soz, not} */ bitir(r) { if (!hakem || sh.get('s/' + i)) return; sh.set('s/' + i, { ...r, oyun: oyunu(sh, plan, i), df: say[i] && structuredClone(say[i]) || {} }); C.sonra(r.bekle ?? 1.2, () => ilerle('sonuc', i)); },
    });
  }
  async function hazirla(i) { if (miniNo === i && miniVaat) return miniVaat; miniSok(); miniNo = i; return miniVaat = (async () => { const t = performance.now(), M = await modul(oyunu(sh, plan, i)); if (olu || miniNo !== i) return; await Promise.all((M.odalar || []).map(a => otel.oda(a))); if (olu || miniNo !== i) return; const K = kKur(i); mini = M.kur(K); mini.K = K; mini.M = M; const m0 = mini; await m0.hazirla?.(); if (olu || mini?.K !== K) return; m0.hazir = true; if (basladi) { for (const a of M.odalar || []) await isitOda(a); sureler.isinma += await otel.isit(K.kok) || 0; } sureler.kat[i] = Math.round(performance.now() - t); })().catch(e => { console.error('kat', i, e); }); }
  const isinan = new Set(), isitOda = async a => { if (isinan.has(a)) return; isinan.add(a); const x = await otel.oda(a); if (x) sureler.isinma += await otel.isit(x.kok) || 0; };
  function miniSok() { const m = mini; mini = null; miniVaat = null; miniNo = -1; if (!m) return; try { m.sok?.(); } catch (e) { console.error(e); } m.K.kapat(); m.K.el.remove(); m.K.kok.removeFromParent(); m.K.kok.traverse(x => { if (x.geometry && !x.geometry.userData.ortak) x.geometry.dispose(); }); ui.sure(null); ui.ipucu(null); ui.sira(null); ui.son('A', ''); ui.son('B', ''); otel.kisiIsik(); for (const r in otel.kisi) { const k = otel.kisi[r]; k.group.visible = k.golge.visible = false; k.reach('L', null); k.reach('R', null); k.setLook(null); k.talk(false); } }
  /** Kalan katların odalarını oyun akarken sessizce getir */
  async function onYukle() { for (let i = (p?.kat ?? 0) + 1; i < plan.katlar.length && !olu; i++) { const id = plan.katlar[i].oyun; for (const x of id ? [id] : plan.katlar[i].secmeli || []) { try { const M = await modul(x); for (const a of M.odalar || []) { await isitOda(a); if (olu) return; } } catch (e) { console.warn(e); } } } if (!plan.tek) await isitOda('camasir'); }

  /* ---------- hakem: gecenin adımları ---------- */
  const ilerle = (evre, kat, ek = {}) => { if (!hakem || olu) return; const e = sh.get('p'); sh.set('p', { n: (e?.n || 0) + 1, kat, evre, t0: ctx.time() + (ek.gec || 0), ...ek }); }, hazirMi = n => ['A', 'B'].every(r => (sh.get(r + '.h') || 0) >= n);
  function hakemKare() {
    if (!hakem || !basladi || !p || p !== sh.get('p')) return; const t = ctx.time() - p.t0, son = plan.katlar.length - 1;
    if (p.evre === 'lobi') { if (t > 3.6 && (hazirMi(p.n) || t > 25)) ilerle('oyun', 0, { gec: 2.6 }); }
    else if (p.evre === 'asansor') { const kt = plan.katlar[p.kat]; if (kt.secmeli && !sh.get('sec/' + p.kat)) { const s = sh.get(secenKim(p.kat) + '.sec'); if (kt.secmeli.includes(s)) sh.set('sec/' + p.kat, s); else if (t > 13) sh.set('sec/' + p.kat, ctx.rng('sec' + p.kat).pick(kt.secmeli)); else return; gecti = t; } if (t > Math.max(3, gecti + 1.4) && (hazirMi(p.n) || t > 40)) { gecti = 0; ilerle('oyun', p.kat, { gec: 3 }); } }
    else if (p.evre === 'sonuc') { const biter = plan.tek ? ((s => Math.max(s.A, s.B) >= 2)(hesapla(plan, sonuclar(sh, plan)).kat) || p.kat >= son) : p.kat >= son; if (t > (biter ? 2.6 : 3.3)) { if (biter) plan.tek ? bitir() : ilerle('gece', p.kat); else ilerle(plan.tek ? 'ara' : 'asansor', p.kat + 1); } }
    else if (p.evre === 'ara') { if (t > .6 && (hazirMi(p.n) || t > 25)) ilerle('oyun', p.kat, { gec: 1.6 }); }
    else if (p.evre === 'gece') { const w = sh.get('s/' + son).k, l = digeri(w), a = sh.get(w + '.y'), b = sh.get(l + '.y'); if ((a && b && t > 9.5) || t > 24) bitir(); }
  }
  const secenKim = i => secen(plan, hesapla(plan, sonuclar(sh, plan)), ctx.rng('secen' + i));
  const adayKural = () => kuralAday(ctx.rng('kural'), plan.kural), adayOyun = () => ctx.rng('ilk').shuffle(['papaz', 'cek', 'cam', 'davul', 'bavul'].filter(x => x !== plan.katlar[0].oyun)).slice(0, 3);
  let bitti = false; function bitir() {
    if (!hakem || bitti) return; bitti = true; const S = sonuclar(sh, plan), H = hesapla(plan, S), son = S[S.length - 1]; let r;
    if (plan.tek) { const w = H.kat.A > H.kat.B ? 'A' : H.kat.B > H.kat.A ? 'B' : null; r = { winner: w, points: H.kat, rounds: S.map(s => ({ A: s.k === 'A' ? 1 : 0, B: s.k === 'B' ? 1 : 0 })), title: w ? undefined : 'Berabere', text: OYUNLAR[P.oyun].ad + ': üçte iki' }; }
    else {
      const w = son.k, y = digeri(w), ku = sh.get(w + '.y') || adayKural()[0], il = sh.get(y + '.y') || adayOyun()[0], k = kay('kayit', {}), g = { A: 5, B: 5 }; yazKay('kayit', { n: (k.n || 0) + 1, kural: ku, kuralKim: w, ilk: il, son: [plan.katlar[0].oyun, sh.get('sec/' + (plan.katlar.length - 2))].concat(k.son || []).filter(Boolean).slice(0, 6), kral: { r: w, ad: isim(w), at: Date.now(), seri: k.kral?.r === w ? (k.kral.seri || 1) + 1 : 1 } });
      const kin = {}; for (const s of S) Object.assign(kin, s.kin || {}); if (plan.konuk.length) yazKay('konuk', hafizaYaz(kay('konuk', {}), plan.konuk, kin));
      r = { winner: w, points: son.p, rounds: plan.katlar.slice(0, -1).map((_, i) => { g.A += H.fark[i]?.A || 0; g.B += H.fark[i]?.B || 0; return { ...g }; }), text: `${isim(y)} çamaşırhanede uyanacak. Yarının kuralı: ${KURALLAR[ku].ad}.` };
    }
    const df = {}; S.forEach((s, i) => { const x = say[i] || s.df || {}; /* kat bittikten sonra söylenenler de sayılsın */ for (const q in x) for (const a in x[q]) (df[q] ||= {})[a] = (df[q][a] || 0) + x[q][a]; }); if (!plan.tek) { const w = r.winner, h1 = hesapla(plan, S.slice(0, -1)).sig; if (w && h1[w] < h1[digeri(w)]) (df[w] ||= {}).geri = 1; S.forEach((x, i) => { if (plan.katlar[i].tur === 'omuz' && x.g && x.e && x.e.A !== x.e.B) (df[x.e.A > x.e.B ? 'A' : 'B'] ||= {}).emek = 1; }); }
    const st = defterEkle(ctx, on, df, r.winner, !!plan.tek, S); ctx.finish({ ...r, stats: st });
  }

  /* ---------- iki telefonda: evreye gir ---------- */
  function gir(v, devam) { if (!v || !basladi || (p && v.n <= p.n)) return; p = v; sira = sira.then(() => !olu && p === v && isle(v, devam)).catch(e => console.error('evre', v, e)); }
  const canYaz = (gor = true) => { if (plan.tek) { const k = hesapla(plan, sonuclar(sh, plan)).kat; ui.can('A', k.A, 2, 'el'); ui.can('B', k.B, 2, 'el'); } else { const s = hesapla(plan, sonuclar(sh, plan)).sig, kor = plan.kural === 'kor' && p?.evre !== 'gece' && plan.katlar[p?.kat]?.tur !== 'son'; for (const r of 'AB') ui.can(r, s[r], Math.max(6, s.A, s.B), 'sig', kor); } if (gor) ui.ustGoster(true); }, muzikKat = i => plan.katlar[i].tur === 'son' ? 'son' : plan.tek ? 2 : clamp(1 + i, 1, 4);
  async function isle(v, devam) {
    const i = v.kat, kt = plan.katlar[i]; secimEl = null;
    if (v.evre === 'lobi') { ses.muzik('lobi', .6); otel.goster('lobi'); otel.kamera.git({ p: [0, 1.62, 3.0], h: [0, 1.7, -2.2], yat: 40, dik: 62 }, 0); otel.kamera.git({ p: [0, 1.52, .85], h: [0, 1.55, -2.4], yat: 44, dik: 64 }, 3.4); setTimeout(() => !olu && ses.cal('zil2', { vol: .8 }), 350); const T = hash(ctx.seed + 'z'); if (plan.n && plan.kral && T % 3) zarif.soyle('tekrar', { n: plan.n + 1, k: plan.kral.r }, { tohum: T >>> 3 }); else zarif.soyle('gir', {}, { tohum: T >>> 3 }); /* tezgâhın arkasından çıkıp el sallar */ const el = (y, a, ani) => !olu && p === v && otel.eldiven.koy([.02, y, -1.62], [Math.PI / 2, a, Math.PI], 'acik', ani); otel.eldiven.olcek(1.9); el(.8, 0, true); [[260, 0], [900, .34], [1250, -.3], [1600, .34], [1950, -.26], [2350, .1]].forEach(([ms, a]) => ctx.after(ms, () => el(1.43, a))); hazirla(0).then(() => sh.set(ben + '.h', v.n)); }
    else if (v.evre === 'asansor' || v.evre === 'ara') {
      if (v.evre === 'ara') { ui.bosalt(); await ui.gecis(async () => { miniSok(); await hazirla(i); canYaz(); if (mini) sahnele(); }, {}); sh.set(ben + '.h', v.n); return; }
      await ui.gecis(() => { miniSok(); ui.bosalt(); otel.eldiven.gizle(); otel.isikAni(1); otel.asansor.bin(i); otel.stage.render(0); }); if (olu) return; canYaz(); ses.muzik(muzikKat(i), 3); const mt = ses.cal('motor', { vol: .5, loop: true }); off.push(() => mt?.dur()); at.an(yanAn(i - 1)?.ad || 'katAl', { kim: yanAn(i - 1)?.kim || ben });
      const kim = kt.secmeli ? secenKim(i) : null; const secili = () => sh.get('sec/' + i);
      if (kt.secmeli && !secili()) { zarif.soyle(plan.kural === 'ters' ? 'secimTers' : 'secim', { y: kim, k: digeri(kim) }); secimEl = ui.kartlar(kim === ben ? 'Bu katın oyununu seç' : `${isim(kim)} seçiyor…`, kt.secmeli.map(x => ({ v: x, ad: OYUNLAR[x].ad, d: OYUNLAR[x].kisa, ic: OYUNLAR[x].ic })), x => sh.set(ben + '.sec', x), { benim: kim === ben, alt: kim === ben ? 'Bildiğin yerden vur.' : 'Bakalım seni nerede sıkıştıracak.' }); ui.sure(v.t0 + 13, 13); if (oto && kim === ben) setTimeout(() => sh.set(ben + '.sec', kt.secmeli[Math.random() * 2 | 0]), 900);
        await new Promise(f => { const x = sh.on('sec/' + i, f); off.push(x); if (secili()) f(); }); ui.sure(null); ui.isaretle(secimEl, secili()); await bekle(.8); ui.bosalt(); }
      else if (!devam) { const hz = hesapla(plan, sonuclar(sh, plan)), f = hz.sig.A - hz.sig.B; const ad = kt.tur === 'son' ? 'son' : kt.tur === 'masa' ? 'masa' : kt.tur === 'omuz' ? 'omuz' : kt.tur === 'kasa' ? 'kasa' : f && Math.random() < .4 ? 'onde' : 'biner'; zarif.soyle(ad, { k: f > 0 ? 'A' : 'B' }, { tohum: hash(ctx.seed + 'b' + i) }); }
      if (olu || p !== v) return void mt?.dur(); const x = OYUNLAR[oyunu(sh, plan, i)]; ui.katKarti(`${i + 1}. kat · ${TUR[kt.tur]}`, x?.ad || 'Kasa Kararı', x?.cumle || 'İkiniz de paylaşırsanız birer sigorta. Biri kaparsa ikisi onun.', kt.bas, oyunu(sh, plan, i)); await hazirla(i); mt?.dur(.5); if (p === v) sh.set(ben + '.h', v.n);
    } else if (v.evre === 'oyun') {
      ui.bosalt(); if (!mini || miniNo !== i) await hazirla(i); if (olu || !mini) return; const sahne = () => { canYaz(); sahnele(); };
      if (otel.acik === 'asansor' && !devam) { otel.asansor.dur(); ses.cal('dur', { vol: .7 }); ses.cal('zil', { vol: .5, when: .25 }); await bekle(.3); otel.sonLevha.yaz(kt.tur === 'son' ? 'SON KAT' : 'KAT ' + (i + 1)); otel.asansor.kapi(true); ses.cal('kapi', { vol: .7 }); await bekle(.35); await otel.asansor.yuru(1.15); await ui.gecis(sahne); }
      else if (devam || (plan.tek && i === 0 && !otel.acik)) sahne(); else if (otel.acik === 'lobi') await ui.gecis(sahne); else sahne(); if (olu || p !== v) return; if (plan.tek || i === 0) { const x = OYUNLAR[oyunu(sh, plan, i)]; if (!devam) { ui.katKarti(plan.tek ? `${i + 1}. el` : '1. kat · ' + TUR[kt.tur], x.ad, x.cumle, kt.bas, oyunu(sh, plan, i)); setTimeout(() => !olu && ui.katGizle(), i ? 1450 : 2400) /* duyuru, kart kalkınca gelir */; } } else ui.katGizle(); ses.muzik(muzikKat(i), 2.5); K0(devam); if (plan.tek && i === 0 && !devam) zarif.soyle('tekBas', { o: OYUNLAR[P.oyun].ad }); if (!i && !devam) at.an('basla', { kim: 'A' }); setTimeout(() => !olu && onYukle(), 2500);
    } else if (v.evre === 'sonuc') {
      if (devam) { await hazirla(i); if (mini) { sahnele(); K0(true); } } ui.sure(null); ui.ipucu(null); canYaz(); const S = sonuclar(sh, plan), H = hesapla(plan, S), s = S[i], f = H.fark[i]; if (!s) return; const yan = yanAn(i);
      if (plan.tek) { ui.sonuc(s.k ? (s.k === ben ? 'Bu el senin' : `Bu el ${isim(s.k)}`) : 'Berabere', { A: s.k === 'A' ? 1 : 0, B: s.k === 'B' ? 1 : 0 }, `${H.kat[ben]} – ${H.kat[o]}`); ses.cal(s.k === ben ? 'katbit' : 'katver', { vol: .8 }); }
      else if (kt.tur !== 'son') { ui.bosalt(); ui.sonuc(kt.tur === 'omuz' ? (s.g ? 'Konukları devirdiniz' : 'Konuklar kazandı') : kt.tur === 'kasa' ? 'Kasa açıldı' : s.k ? (s.k === ben ? 'Kat senin' : `Kat ${isim(s.k)} için`) : 'Berabere kat', f, s.not || ''); ses.cal(f[ben] >= f[o] ? 'katbit' : 'katver', { vol: .8 }); if (kt.tur !== 'kasa') { const mum = ['A', 'B'].find(r => H.sig[r] === 0); mum ? zarif.soyle('mum', { y: mum }) : zarif.soyle(H.sig.A === H.sig.B ? 'esit' : Math.random() < .5 ? 'onde' : 'katbit', { k: H.sig.A > H.sig.B ? 'A' : 'B' }); } }
      if (yan) at.an(yan.ad, yan); haptic(f[ben] < 0 ? 30 : 12);
    } else if (v.evre === 'gece') await gece(v, devam);
  }
  const yanAn = i => { const s = sh.get('s/' + i); if (!s) return null; const t = plan.katlar[i].tur; if (t === 'omuz') return s.g ? { ad: 'omuz', kim: (s.e?.A || 0) >= (s.e?.B || 0) ? 'A' : 'B' } : null; if (t === 'kasa') { const a = s.sec.A, b = s.sec.B; return a === b ? (a === 'paylas' ? { ad: 'paylasti', kim: 'A' } : null) : { ad: 'kapti', kim: a === 'kap' ? 'A' : 'B' }; } return s.k ? { ad: i % 2 ? 'katVer' : 'katAl', kim: i % 2 ? digeri(s.k) : s.k } : null; };
  const bekle = sn => new Promise(f => ctx.after(sn * 1000, f)), sahnele = () => { if (!mini) return; const M = mini.M; otel.asansor.gizle(); otel.eldiven.gizle(); if (M.odalar?.[0]) otel.goster(M.odalar[0]); otel.isikAni(plan.kural === 'karanlik' ? .72 : 1); mini.K.kok.visible = true; if (!mini.K.el.isConnected) ui.alan.before(mini.K.el); mini.sahne?.(); otel.stage.render(0); }, K0 = devam => { if (!mini || mini.acik) return; mini.acik = true; mini.basla?.({ devam: !!devam }); mini.K.ac(); mini.oto?.(oto); };
  /* ---------- gecenin sonu: kaydırak, Kral Dairesi, yarının seçimleri ---------- */
  async function gece(v, devam) {
    const son = plan.katlar.length - 1, w = sh.get('s/' + son)?.k, y = digeri(w), W = otel.kisi[w], Y = otel.kisi[y]; ses.muzik('lobi', 2); await isitOda('camasir');
    if (!devam) {
      await ui.gecis(() => { miniSok(); ui.bosalt(); ui.ustGoster(false); otel.goster('camasir'); otel.kisiIsik({ hemi: 2, gun: 2, gunYer: [.4, 3.4, 1.4] }); if (Y) { otel.pijama(y, true); Y.group.visible = true; Y.group.rotation.set(0, 0, 0); Y.group.scale.setScalar(.92); Y.group.position.set(0, 2.2, -3.6); Y.play('sit', { fade: 0, seat: .1 }); Y.setEmotion('surprised'); } otel.kamera.git({ p: [0, 1.75, 2.45], h: [0, 1.6, -1.2], yat: 42, dik: 64 }, 0); }); if (olu) return;
      zarif.soyle('kayar', { y }, { onem: true, tohum: hash(ctx.seed + 'k') }); ses.cal('kayis', { vol: .9 }); if (Y) kayar = { k: Y, t: -.35 }; await bekle(3.6); if (olu || p !== v) return;
    }
    await ui.gecis(() => { miniSok(); kayar = null; if (Y) { Y.group.visible = false; Y.group.rotation.set(0, 0, 0); } otel.goster('asansor'); otel.asansor.gizle(); otel.sonLevha.yaz('KRAL DAİRESİ', isim(w)); otel.kisiIsik(); if (W) { W.group.visible = W.golge.visible = true; W.group.scale.setScalar(1); W.group.rotation.set(0, 0, 0); W.group.position.set(0, .015, -10.6); W.play('cheer'); W.setEmotion('love'); } otel.kamera.git({ p: [0, 1.35, -5.6], h: [0, .95, -12.4], yat: 36, dik: 58 }, 0); otel.kamera.git({ p: [0, 1.32, -6.7], h: [0, -.5, -12.4], yat: 38, dik: 58 }, 4); /* seçim kartları alt yarıyı kaplar: kazanan üstte kalsın */ }); if (olu) return;
    zarif.soyle('kazandi', { k: w }, { onem: true, tohum: hash(ctx.seed + 'w') }); ses.cal(w === ben ? 'kazan' : 'dus', { vol: .9 }); at.an('gece', { kim: w }); const K = w === ben, l = K ? adayKural().map(x => ({ v: x, ...KURALLAR[x] })) : adayOyun().map(x => ({ v: x, ad: OYUNLAR[x].ad, d: OYUNLAR[x].kisa, ic: OYUNLAR[x].ic })); await bekle(1.1); if (olu) return;
    ui.kartlar(K ? 'Yarının ev kuralını seç' : 'Yarının ilk oyununu seç', l, x => sh.set(ben + '.y', x), { alt: K ? `${ek(isim(y), 'da')} ilk oyunu seçiyor.` : `${ek(isim(w), 'da')} ev kuralını seçiyor.`, onceki: sh.get(ben + '.y') }); ui.sure(v.t0 + 24, 16); if (oto) setTimeout(() => !sh.get(ben + '.y') && sh.set(ben + '.y', l[Math.random() * l.length | 0].v), 700);
  }
  let kayar = null; const YOL = [[0, 2.2, -3.6], [0, 2.02, -1.7], [0, 1.72, -1.2], [0, 1.3, -.72], [0, .62, -.42]];
  function kayKare(dt) { if (!kayar) return; const q = kayar; q.t += dt; const g = q.k.group, t = q.t; if (t < 0) return; const u = Math.min(1, t / 1.15) ** 1.6 * (YOL.length - 1), j = Math.min(YOL.length - 2, u | 0), f = u - j, a = YOL[j], b = YOL[j + 1]; const zip = t > 1.15 ? Math.max(0, .22 * Math.sin((t - 1.15) * 9) * Math.exp(-(t - 1.15) * 3.2)) : 0; g.position.set(0, a[1] + (b[1] - a[1]) * f + zip, a[2] + (b[2] - a[2]) * f); g.rotation.x = t < 1.15 ? -.5 : -.5 * Math.exp(-(t - 1.15) * 5); if (t > 1.15 && !q.pat) { q.pat = 1; ses.cal('kapak', { vol: .9, pitch: .7 }); otel.parca.duman.emit({ pos: [0, 1.0, -.4], count: 16, color: '#f4efe2', speed: [.3, 1], size: [.12, .3], life: [.5, 1.1], gravity: -.2 }); q.k.setEmotion('sad'); haptic(25); } if (t > 1.9 && !q.gul) { q.gul = 1; q.k.setEmotion('laugh'); q.k.play('wave', { fade: .2 }); } }

  /* ---------- kabuk arayüzü ---------- */
  return {
    async preload() {
      const font = new FontFace('Limelight', 'url(assets/games/sonkat/limelight.woff2)'); document.fonts.add(font); await Promise.all([font.load().catch(() => {}), planBekle(), ses.yukle()]); if (olu) return; otel = await createOtel(ctx); if (olu) return; const v = ctx.resumed ? sh.get('p') : null; await Promise.all([otel.yukleElKisi(), plan.tek ? null : otel.oda('lobi')]); if (olu) return; otel.kareBagla((dt, t) => { kayKare(dt); if (mini?.hazir) mini.kare?.(dt, mini.K.t(), t); });
      const i = v ? v.kat : 0; if (v) p = { ...v, n: v.n - 1 }; if (!plan.katlar[i]?.secmeli || sh.get('sec/' + i)) await hazirla(Math.max(0, i)); if (olu) return; p = null; if (!v && !plan.tek) { otel.goster('lobi'); otel.kamera.git({ p: [0, 1.62, 3.0], h: [0, 1.7, -2.2], yat: 40, dik: 62 }, 0); } else sahnele(); await otel.programlar(); if (olu) return; await otel.stage.warm(); if (olu) return; for (const a of ['asansor', 'lobi', ...(mini?.M.odalar || [])]) isinan.add(a); sureler.p0 = otel.stage.renderer.info.programs?.length; ctx.loop(otel.kare, { always: true });
    },
    start({ resumed } = {}) { basladi = true; ses.uyan(); off.push(sh.on('p', v => gir(v))); ctx.every(100, hakemKare); const v = sh.get('p'); if (v) gir(v, true); else if (hakem) ilerle(plan.tek ? 'oyun' : 'lobi', 0, plan.tek ? { gec: 2.6 } : {}); void resumed; },
    pause() { durdu = true; ui.dur(); ses.dur(); mini?.dur?.(); }, resume() { durdu = false; ses.sur(); ui.sur(); mini?.sur?.(); },
    destroy() { olu = true; for (const f of off) try { f(); } catch {} miniSok(); ui.kapat(); ses.kapat(); at.destroy?.(); otel?.disla(); },
    /** Pes edilirse kabuk buradan okur */ skor() { if (!plan) return { A: 0, B: 0 }; const x = hesapla(plan, sonuclar(sh, plan)); return plan.tek ? x.kat : x.sig; },
    motor: { get plan() { return plan; }, ortakK, oyunu, modul, secenKim, adayKural, adayOyun },
    test: { autoplay(v) { oto = v !== false; mini?.oto?.(oto); if (oto && p?.evre === 'gece' && !sh.get(ben + '.y')) sh.set(ben + '.y', (sh.get('s/' + (plan.katlar.length - 1))?.k === ben ? adayKural() : adayOyun())[0]); if (oto && p?.evre === 'asansor' && plan.katlar[p.kat].secmeli && !sh.get('sec/' + p.kat) && secenKim(p.kat) === ben) sh.set(ben + '.sec', plan.katlar[p.kat].secmeli[0]); }, durum: () => ({ p, plan, sonuc: plan ? sonuclar(sh, plan) : [], hesap: plan ? hesapla(plan, sonuclar(sh, plan)) : null, mini: mini?.durum?.(), mt: mini?.K?.t?.(), acik: otel?.acik, programlar: otel?.stage.renderer.info.programs?.length, cizim: otel?.stage.renderer.info.render, sureler, durdu }), get otel() { return otel; }, get mini() { return mini; } },
  };
}

/** Bot partner: gecenin seçimlerini yapar, her katta oyunun kendi botunu çalıştırır. Gizli hiçbir şeye bakmaz: kendi çekirdeğinden okur. */
function createBot(ctx, view) {
  const sh = ctx.shared, ben = ctx.role, zeka = ctx.params?.bot || 'orta', m = () => view.motor; let c = null, no = -1, basladi = false, olu = false;
  const sok = () => { try { c?.b?.sok?.(); } catch (e) { console.error(e); } c?.K.kapat(); c = null; no = -1; };
  async function gor(v) {
    if (!v || !basladi || olu) return; const plan = m().plan; if (v.evre === 'lobi' || v.evre === 'ara') ctx.after(700, () => sh.set(ben + '.h', v.n));
    else if (v.evre === 'asansor') { sok(); const kt = plan.katlar[v.kat]; ctx.after(900, () => sh.set(ben + '.h', v.n)); if (kt.secmeli && m().secenKim(v.kat) === ben) ctx.after(2200 + Math.random() * 2500, () => sh.set(ben + '.sec', kt.secmeli[Math.random() * 2 | 0])); }
    else if (v.evre === 'oyun' && no !== v.kat) { sok(); no = v.kat; const M = await m().modul(m().oyunu(sh, plan, v.kat)); if (olu || no !== v.kat) return; const K = cekirdek(ctx, v.kat, { t0: () => v.t0, carpan: CARPAN[plan.kural] || 1 }); m().ortakK(K, ctx, plan, v.kat); K.zeka = zeka; K.state = (k, x) => ctx.state(`sk${v.kat}${k}`, x); K.sorgu = () => 0; const b = M.bot?.(K) || {}; c = { K, b }; b.basla?.({ devam: !!K.shared.get('l/0') }); K.ac(); }
    else if (v.evre === 'gece') { sok(); const w = sh.get('s/' + v.kat)?.k; ctx.after(5200 + Math.random() * 2500, () => sh.set(ben + '.y', (w === ben ? m().adayKural() : m().adayOyun())[Math.random() * 3 | 0])); }
  }
  ctx.onCleanup(sh.on('p', gor)); return { start() { basladi = true; gor(sh.get('p')); }, pause() {}, resume() {}, destroy() { olu = true; sok(); } };
}
export default { create, createBot };
