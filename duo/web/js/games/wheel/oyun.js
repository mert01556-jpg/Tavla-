// Durum, hamle yazma ve hakemlik. Ekran bilmez; hem telefon hem bot kullanır.
// Ortak kayıtlar: `e/<n>` (yalnız kurucu yazar, artan sıra), `<rol>.h` (o rolün son hamlesi), `<rol>.k` (son tahmini; ayrı durur ki hemen ardından gelen zil onu ezmesin), `<rol>.g` (tur sonu “devam” işareti, hn).
import { ayarla, yeni, uygula, uygun, kendiliginden, karsi, KATLAR, OZEL, harfSayisi } from './motor.js';
import { clamp, rng } from '../../core/util.js';

export function createOyun(ctx, { olay } = {}) {
  const ay = ayarla(ctx.params), S = yeni(), ben = ctx.role, oku = k => ctx.shared.get(k); let banka = null, no = 0, yazSon = { A: '', B: '' };
  const o = { ay, seed: ctx.seed, bulmaca: id => banka.get(id) };
  const api = {
    S, ay, bankaKur(l) { banka = new Map(l.map(b => [b.id, b])); api.liste = l; },
    /** Bekleyen olayları uygula. sessiz: ekrana bildirme (yeniden kurulum) */
    isle(sessiz) { if (!banka) return; let e; while ((e = oku('e/' + (S.n + 1)))) { const d = uygula(S, e, o); d.v0 = e.v; olay?.(d, sessiz); } },
    /** Kendi hamlem. Döner: geçerli miydi */
    hamle(a) { const t = ctx.time(); a = { hn: S.hn, ...a, at: +t.toFixed(3) }; if (a.t === 'zil') { a.tur = S.tur; delete a.hn; } if (a.t === 'hizzil') { a.tur = S.hiz?.no; delete a.hn; } if (!uygun(S, ay, ben, a, t)) return null; const y = ben + (a.t === 'kehanet' ? '.k' : '.h'); no = Math.max(no, oku(ben + '.h')?.i || 0, oku(ben + '.k')?.i || 0) + 1; a.i = no; ctx.shared.set(y, a); return a; },
    eyle: {
      surukle: a => ctx.state('el', { h: S.hn, a: +a.toFixed(3) }), yaz: m => { ctx.state('el', { h: S.hn, y: m }); yazSon[ben] = m; }, tus: k => ctx.state('el', { h: S.hn, k }),
      cevir: (v, a = S.aci) => api.hamle({ t: 'cevir', v: +v.toFixed(3), a: +a.toFixed(4) }), harf: h => api.hamle({ t: 'harf', h }), sesli: h => api.hamle({ t: 'sesli', h }), coz: () => api.hamle({ t: 'coz' }), gec: () => api.hamle({ t: 'gec' }), joker: k => api.hamle({ t: 'joker', k: !!k }),
      kehanet: v => api.hamle({ t: 'kehanet', v }), zil: () => api.hamle({ t: 'zil' }), hizzil: () => api.hamle({ t: 'hizzil' }), cevap: y => api.hamle({ t: 'cevap', y }), hazir: () => S.faz === 'turson' && ctx.shared.set(ben + '.g', S.hn),
    },
  };
  return api;
}

/** Kurucu: hamleleri sırayla onaylar, zaman aşımlarını ve geçişleri yazar. */
export function createHakem(ctx, oy) {
  const { S, ay } = oy, oku = k => ctx.shared.get(k), islenen = { 'A.h': 0, 'B.h': 0, 'A.k': 0, 'B.k': 0 }, yz = { A: '', B: '' }; ctx.onState('el', m => { if (m && typeof m.y === 'string' && m.h === S.hn) yz[karsi(ctx.role)] = m.y; });
  const gor = () => { let l; try { l = JSON.parse(ctx.progress.get('gor') || '[]'); } catch { l = []; } return Array.isArray(l) ? l : []; };
  /** Görülmemiş söz seç: turda orta uzunluk, hız finalinde kısa */
  function sec(ne) { const k = KATLAR[ay.kat], g = gor(), gs = new Set(g), u = b => { const n = harfSayisi({ t: b.t }); return ne === 'hiz' ? n >= 7 && n <= 16 : n >= 11 && n <= 27; }; let l = oy.liste.filter(b => (!k || k.includes(b.k)) && u(b)), y = l.filter(b => !gs.has(b.id)); if (y.length < 4) { const eski = new Set(g.slice(-Math.floor(l.length / 2))); y = l.filter(b => !eski.has(b.id)); } const turler = [...new Set(y.map(b => b.k))].filter(x => x !== S.k || KATLAR[ay.kat]?.length < 3), tk = turler.length ? turler[Math.floor(Math.random() * turler.length)] : null, z = tk ? y.filter(b => b.k === tk) : y, b = z[Math.floor(Math.random() * z.length)]; ctx.progress.set('gor', JSON.stringify([...g.filter(i => i !== b.id), b.id].slice(-420))); return b.id; }
  /** Tur sürprizi: ilk maçta birinci tur sade geçer (öğrenme), son tur zaten çift puan. Bir maçta aynı sürpriz iki kez gelmez. */
  function ozel(no) { if (ay.tur > 2 && no === ay.tur) return undefined; if (no === 1 && gor().length < 7) return undefined; return rng(ctx.seed + ':ozel').shuffle(Object.keys(OZEL))[(no - 1) % 6]; }
  let olculen = 0, gecikme = .27; // öbür telefondan gelen hamlelerin ölçülen gecikmesi: zilin kimde önce çaldığına karar vermeden bu kadar beklenir
  function yazE(e, t) { e.at = +(e.at ?? t).toFixed(3); ctx.shared.set('e/' + (S.n + 1), e); oy.isle(); }
  return {
    yaz: (r, m) => { yz[r] = m; },
    adim() {
      if (!ctx.running || !oy.liste) return; oy.isle(); const t = ctx.time(), B = [];
      for (const y in islenen) { const a = oku(y); if (a && a.i > islenen[y]) { if (t - a.at > 6) islenen[y] = a.i; else { if (y[0] !== ctx.role && a.i !== olculen) { olculen = a.i; gecikme = Math.max(gecikme * .85, Math.min(1, t - a.at)); } B.push([y[0], a, y]); } } }
      B.sort((x, y) => x[1].at - y[1].at);
      for (const [r, a, y] of B) {
        const z = a.t === 'zil' || a.t === 'hizzil'; if (a.t === 'zil' && S.once && a.at < S.once.sonAt && t - S.once.sonAt < 1.2 && S.once.sira !== r && uygun(S.once, ay, r, a, a.at)) { islenen[y] = a.i; yz[r] = ''; yazE({ t: 'zil', r, at: S.at + .02, geri: 1 }, t); return; } // zil gerçekte önce çalmıştı, paketi geç geldi
        if (z && t < a.at + (ctx.solo ? .12 : clamp(gecikme + .08, .25, .7))) return; // öbür telefonun daha önceki hamlesi yoldaysa önce o işlensin; sonraki hamleler de zilin kararını bekler
        // aynı anda karar verildiyse önce basan kazanır: çözme, zilden sonra başladıysa zil araya girer
        islenen[y] = a.i; const at = z || a.t === 'cevir' ? a.at : Math.max(a.at, S.at + .02); let g = uygun(S, ay, r, a, Math.max(a.at, S.at)); if (g && a.t === 'cevap' && a.at > S.bas + S.sure + 2) g = false; if (!g) continue;
        const e = { t: a.t, r, at: Math.max(at, S.at) }; for (const k of ['v', 'a', 'h', 'k', 'y']) if (k in a) e[k] = a[k]; if (e.t === 'coz' || e.t === 'cevap') yz[r] = ''; yazE(e, t); return;
      }
      const e = kendiliginden(S, ay, ctx.seed, t, { sec, ozel, yazilan: S.yaz && yz[S.yaz.kim], hazir: oku('A.g') === S.hn && oku('B.g') === S.hn }); if (e) { if (!e.oz) delete e.oz; yazE(e, t); }
    },
  };
}
