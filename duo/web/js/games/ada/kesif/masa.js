// Çardak ve teras masaları: karşılıklı oturulur, uygulamanın gerçek bir oyunu seçilir, maç bitince aynı masaya dönülür. Partner yoksa bot ile ısınma.
import { runtime } from '../../../core/runtime.js';
import { session } from '../../../core/session.js';
import { gameById } from '../../registry.js';
import { series } from '../../../core/progress.js';
import { THREE } from '../../../shared/gfx3d.js';
import { MASA } from './veri.js';
const { sin, cos, hypot } = Math, SIRA = ['tavla', 'okey', 'pisti', 'yedili', 'xox', 'four', 'words', 'battle', 'tassur', 'names', 'quiz', 'draw'];
export function masaci(X) {
  const { ada, ctx } = X, { ben, es, veri, hud, kamera } = ada, kad = { poz: new THREE.Vector3(), bak: new THREE.Vector3(), fov: 42 }; let m = null, bek = null, cag = null, basliyor = false;
  const S = i => veri.otur[i], masaOf = o => { for (const k in MASA) if (MASA[k].otur.some(i => S(i) === o)) return k; return null; }, sira = (k, o) => MASA[k].otur.findIndex(i => S(i) === o), dolu = i => ctx.partnerHere && !es.gizli && es.durum === 'otur' && hypot(es.x - S(i)[0], es.z - S(i)[2]) < .45;
  const karsi = () => m && dolu(MASA[m.k].otur[1 - m.s]);
  // masaların üstündekiler
  { const K = [['masaokey', 'masa1', .72], ['masakart', 'masa2', .72]]; for (const [t, k, h] of K) { const [a, b] = MASA[k].otur.map(S); ada.yerlesim.ekle({ id: 'ks-' + t, tur: t, x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, y: a[1] + h, r: a[3] + Math.PI, engel: false }); } }
  ada.olay.on('otur', o => { const k = masaOf(o); if (!k) return; m = { k, s: sira(k, o) }; ada.anaOzel = ['zar', 'Oyna', secim]; const y = o[3]; const mx = o[0] + sin(y) * .98, mz = o[2] + cos(y) * .98; kad.poz.set(mx - cos(y) * 2.7 - sin(y) * .5, o[1] + 1.86, mz + sin(y) * 2.7 - cos(y) * .5); kad.bak.set(mx - sin(y) * .32, o[1] + .58, mz - cos(y) * .32); kad.fov = 45; kamera.ozel(kad, 1.0); if (bek && bek.k === k && karsi()) basla(bek.id, 700); else if (cag && cag.k === k) { ctx.send('ks', { t: 'geldi', k }); cag = null; X.cagri?.(null); } });
  const kalkti = () => { if (!m) return; m = null; bek = null; ada.anaOzel = null; if (!basliyor) kamera.ozel(null, .8); }; ada.olay.on('kalk', kalkti);
  /** Oyun seçimi */
  function secim() { if (!m) return; const L = SIRA.map(gameById).filter(g => g?.vs), img = g => X.h('img', { src: `assets/art/worlds/${g.id}-s.webp`, alt: '', draggable: false }), ilk = MASA[m.k].oyun; L.sort((a, b) => (b.id === ilk) - (a.id === ilk)); const p = hud.panel({ baslik: karsi() ? `${X.ek('le')} ne oynayalım?` : ctx.partnerHere ? `${X.ek('i')} masaya çağır` : 'Ne oynayalım?', ikon: 'zar', genis: true, icerik: [X.h('div.ks-oy', L.map(g => { const s = series(g.id), a = s[ctx.role], b = s[ctx.partnerRole], e = X.h('button', img(g), X.h('div', X.h('b', g.title), X.h('span', a + b ? `Sen ${a}, ${X.adi()} ${b}` : g.sub))); hud.bas(e, () => { p.kapat(); sec(g.id); }); return e; })), X.h('p.ada-not', ctx.partnerHere ? 'Maç bitince yine bu masada olursunuz.' : `${X.adi()} adada değil. Bot ile ısınabilir ya da onu çağırabilirsin.`)] }); }
  function sec(id) {
    if (!m) return; /* seçerken masadan kalkmış */
    if (karsi()) return basla(id, 0); if (ctx.partnerHere) { bek = { id, k: m.k }; ctx.send('ks', { t: 'cag', k: m.k, id }); hud.bildir(`${X.adi()} masaya çağrıldı`, 'zar', 2.6); return; }
    if (session.online) { const p = hud.panel({ baslik: gameById(id).title, ikon: 'zar', icerik: [X.h('p.ada-not', `${X.adi()} uygulamada ama adada değil.`), dugme([['kalp', `${X.ek('i')} çağır`, () => { p.kapat(); git_(id, {}, 0); }, 1], ['zar', 'Bot ile ısın', () => { p.kapat(); git_(id, { solo: 1 }, 0); }]])] }); return; }
    git_(id, { solo: 1 }, 0);
  }
  const dugme = L => X.h('div.ks-bd', L.map(([ik, yz, fn, an]) => { const b = X.h('button' + (an ? '.an' : ''), X.h('i', { html: X.simge(ik, 22) }), yz); hud.bas(b, fn); return b; })); X.dugmeler = dugme;
  function basla(id, ge) { if (basliyor) return; bek = null; ctx.send('ks', { t: 'mac', k: m.k, id }); setTimeout(() => !X.olu && m && git_(id, { hazir: 1 }, 0), 60 + ge); }
  /** Masaya eğil, sonra gerçek oyuna geç. ada: {m, A, B, hazir}: dönüşte iki telefon aynı oturağa oturur */
  async function git_(id, { solo, hazir }) {
    if (basliyor || !m) return; basliyor = true; const { k, s } = m, o = S(MASA[k].otur[s]), y = o[3]; kad.poz.set(o[0] + sin(y) * .25, o[1] + 2.35, o[2] + cos(y) * .25); kad.bak.set(o[0] + sin(y) * 1.02, o[1] + .7, o[2] + cos(y) * 1.02); kad.fov = 36; kamera.ozel(kad, .55); ctx.audio.sfx('swoosh', { vol: .5 });
    const { loadLevels, setupParams } = await import('../../../screens/sh-lib.js'), L = await loadLevels(id).catch(() => null), par = { ...setupParams(id, L), ada: { m: k, [ctx.role]: s, [ctx.partnerRole]: 1 - s, hazir: hazir || solo ? 1 : 0 } }; setTimeout(() => { if (X.olu) return; if (solo) runtime.play(id, 0, { ...par, bot: 'orta' }, { solo: true, role: ctx.role }); else runtime.play(id, 0, par); }, 620);
  }
  X.al.mac = v => { if (!m) return; basliyor = true; const o = S(MASA[m.k].otur[m.s]), y = o[3]; kad.poz.set(o[0] + sin(y) * .25, o[1] + 2.35, o[2] + cos(y) * .25); kad.bak.set(o[0] + sin(y) * 1.02, o[1] + .7, o[2] + cos(y) * 1.02); kad.fov = 36; kamera.ozel(kad, .55); hud.bildir(`${gameById(v.id)?.title || 'Oyun'} başlıyor`, 'zar'); setTimeout(() => { basliyor = false; if (!X.olu && m) kamera.ozel(null, .8); }, 6000); };
  X.al.cag = v => { const M = MASA[v.k]; if (!M) return; cag = v; ctx.audio.sfx('magic', { vol: .6 }); ctx.haptic([20, 50, 20]); const g = gameById(v.id); X.cagri?.({ ik: 'zar', ad: `${X.adi()} seni ${gel(g.title)} çağırıyor`, alt: `Dokun, ${M.ad.toLocaleLowerCase('tr')} masasına git`, fn: () => gitMasa(v.k) }); };
  const gel = t => { const s = [...t.toLocaleLowerCase('tr')].filter(c => 'aeıioöuü'.includes(c)).pop(), un = 'aeıioöuü'.includes(t.at(-1).toLocaleLowerCase('tr')); return t + '’' + (un ? 'y' : '') + ('aıou'.includes(s) ? 'a' : 'e'); };
  function gitMasa(k) { const M = MASA[k], i = M.otur.find(j => !dolu(j)) ?? M.otur[0], o = S(i), e = ada.etkilesim.al('otur' + i); ada.git(...e.git, iyi => { if (iyi || hypot(ben.x - o[0], ben.z - o[2]) < 2.4) ada.otur(o); }); }
  X.al.geldi = v => { if (bek && m && bek.k === v.k) setTimeout(() => bek && karsi() && basla(bek.id, 300), 700); };
  const don = ctx.params?.masa; let ilk = !!don;
  return {
    get masada() { return !!m; }, sec, _: { get m() { return m; }, get bek() { return bek; } },
    yavas() { if (m && ben.durum !== 'otur') kalkti(); if (ilk) { ilk = false; const M = MASA[don.m]; if (M && ben.durum === 'gez') { const s = don[ctx.role] ?? 0, o = S(M.otur[s]); ada.otur(o, { fade: 0 }); kamera.atla(); hud.bildir('Masanıza döndünüz', 'zar'); } } if (bek && m && karsi() && !basliyor) basla(bek.id, 500); if (cag && ben.durum === 'gez' && !ctx.partnerHere) { cag = null; X.cagri?.(null); } },
    partner(v) { if (!v) { bek = null; if (cag) { cag = null; X.cagri?.(null); } } },
  };
}
