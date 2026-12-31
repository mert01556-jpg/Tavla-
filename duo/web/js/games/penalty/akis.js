// Maç akışı ve ağ: görüntüden bağımsız durum makinesi. İnsan ekranı da bot da aynı makineyi kullanır. Belge: docs/oyunlar/penalty.md
import { clamp, smooth, invLerp } from '../../core/util.js';
import { KOSU, KILIT, CALIM, SURE, YURU, BEDEL, atis, sutYap, dalisYap, bekle, sonuc, sonrasi, mac, gerilim } from './kural.js';
import { sutPlan, cevir, kalePlan, kaleKarar } from './beyin.js';
const { max, min } = Math;
export const SUR = { ilk: 2.4, giris: .7, sonuc: { gol: 2.3, kurtar: 2.2, direk: 1.7, disari: 1.7, baraj: 1.7 }, tekrar: 4 }; // tekrar: üst sınır; görüntü bitince kendisi geçer, partner öndeyse biraz erken

/** Ağır çekime değer mi? Sıradan goller akışı kesmesin: özel vuruş, doksan, halka, kıl payı, kurtarış, direk, çalım, maç topu ve ilk atış gösterilir */
export const gorulur = ({ r, s, n, ger, A, calVar, yon }) => r.r === 'kurtar' || r.r === 'direk' || r.r === 'gol' && !!(n < 2 || ger || A.altin || s.sp || r.doksan || r.hedef != null || r.fark < .3 || r.direkten || r.ters || calVar || yon || Math.abs(s.c) > .4);
/** ol(ad, veri): görüntüye haber. kafa: ekransız (bot) → tekrarları izlemez */
export function kurAkis(ctx, P, ol, { kafa = false } = {}) {
  const me = ctx.role, peer = me === 'A' ? 'B' : 'A', sh = ctx.shared, al = k => sh.get(k); let E = null, S = mac(ctx.seed, P, al), son = 0, olu = false, basladi = false, pX = 0, pI = null, pS = 0, benS = 0;
  const f_ = (f, v) => { E.f = f; E.ft = 0; ol(f, v); }, wK = n => 'w/' + n;
  function yeni(n, ilk) {
    const A = atis(ctx.seed, P, n), sut = A.sut === me; E = { n, A, sut, S, f: '', ft: 0, tau: -KOSU, sure: 0, s: al('s/' + n) || null, k: al('k/' + n) || null, r: null, y: null, kt: null, uc: 0, tt: 0, sp: '', pw: al(wK(n)) || '', aim: null, sira: null, yon: false, cal: 0, calVar: false, x: 0, px: 0, isaret: null, ger: gerilim(S, P, ctx.seed), ilk, enerjiKapali: P.guc !== 'acik' }; pI = null; pX = 0;
    if (!E.s && E.k) { if (!sut) sh.set('k/' + n, null); E.k = null; } // yeniden açılış: şutu olmayan eski erken dalış geçersiz
    f_('giris', E); if (sut && !E.s) ctx.send('hz', { n });
  }
  const hazirMi = () => (al('h/' + peer) ?? -1) >= E.n, ondeMi = () => (al('h/' + peer) ?? -1) > E.n; // ondeMi: partner sonraki atışa geçti bile
  function kosBasla(uzak) { if (E.f !== 'hazir' && E.f !== 'giris') return; E.tau = -KOSU; f_('kosu', E); if (E.sut && !uzak) ctx.send('kos', { n: E.n }); }
  function kilitle() { const st = { yon: E.yon, islik: al(wK(E.n)) === 'islik' }; E.s = sutYap(E.A, E.aim, E.sp, st); sh.set('s/' + E.n, E.s); ol('kilit', E); }
  function dal(d) { if (E.k || E.sut) return; E.k = d; sh.set('k/' + E.n, d); if (d.t != null) ol('dalis', E); }
  function bitirUcus() { E.r = sonuc(E.A, E.s, E.k || bekle(0)); E.y = sonrasi(E.A, E.s, E.k || bekle(0), E.r); E.tau = E.s.T * (E.r.r === 'baraj' ? E.r.u : 1); E.uc = E.r.r === 'baraj' ? E.r.u : 1; f_('sonuc', E); }
  function sonraki() { S = mac(ctx.seed, P, al); if (S.n <= E.n) return; if (S.bitti) { E.S = S; f_('bitti', S); return; } yeni(S.n); }

  const api = {
    get E() { return E; }, get S() { return S; }, me, peer, hazirMi, ondeMi, get partnerX() { return pX; }, get partnerIsaret() { return pI; },
    basla(devam) { basladi = true; son = performance.now(); S = mac(ctx.seed, P, al); if (S.bitti) { E = { n: S.n, f: 'bitti', ft: 9, S, A: S.atis }; ol('bitti', S); return; } yeni(S.n, !devam && S.n === 0); }, dur() { basladi = false; }, surdur() { basladi = true; son = performance.now(); },
    /** Dokunuşun kesin anı: kareler arasını da sayar */
    tau() { return E.f === 'ucus' || E.f === 'kosu' && !E.cal ? E.tau + min(.25, (performance.now() - son) / 1000) : E.tau; },
    enerji: r => { const e = mac(ctx.seed, P, al).enerji[r]; return e; },
    // ── şutör ──
    isaretle(p) { if (E.sut && (E.f === 'hazir' || E.f === 'giris')) { E.isaret = p ? { x: clamp(p.x, -2.6, 2.6), y: clamp(p.y, .1, 2.3) } : null; ol('isaret', E); } },
    ozel(sp) { if (P.guc !== 'acik' || !E.sut || E.s || (E.f !== 'hazir' && E.f !== 'giris') || S.enerji[me] < BEDEL) return false; E.sp = E.sp === sp ? '' : sp; ol('ozel', E); return true; },
    /** Şut: hazırken koşuyu başlatır; erken kaydırıldıysa sırada bekler, kaleci hazır olunca kendiliğinden çıkar; koşarken yön değiştirir */
    vur(aim, sp) { if (!E.sut || E.s) return false; if (sp != null && S.enerji[me] >= BEDEL) E.sp = sp; if (E.f === 'giris' || E.f === 'hazir' && !hazirMi()) { E.sira = aim; ol('sira', E); return true; } if (E.f === 'hazir') { E.aim = aim; E.yon = false; kosBasla(); return true; } if (E.f === 'kosu' && E.tau < -KILIT) { E.aim = aim; E.yon = true; ol('yon', E); return true; } return false; },
    calim() { if (!E.sut || E.f !== 'kosu' || E.calVar || E.tau >= -KILIT - .02 || E.tau < -KOSU + .15) return false; E.calVar = true; E.cal = CALIM; ctx.send('fe', { n: E.n }); ol('calim', E); return true; },
    // ── kaleci ──
    yuru(x) { if (E.sut || E.k || (E.f !== 'hazir' && E.f !== 'giris')) return; E.x = clamp(x, -YURU, YURU); },
    saka(v) { if (E.sut || E.k || !['giris', 'hazir', 'kosu'].includes(E.f)) return; benS = (benS + 4) & ~3; benS |= v & 3; ol('saka', v); },
    guc(pw) { if (P.guc !== 'acik' || E.sut || E.pw || E.s || E.k || !['giris', 'hazir', 'kosu'].includes(E.f) || S.enerji[me] < BEDEL) return false; E.pw = pw; sh.set(wK(E.n), pw); ol('guc', E); return true; },
    /** Dalış: dx,dy ekranda (sağ +, yukarı +) */
    dal(dx, dy, tau = api.tau()) { if (E.sut || E.k || !(E.f === 'kosu' || E.f === 'ucus')) return false; dal(dalisYap(E.A, E.x, dx, dy, tau, E.s, E.pw)); return true; },
    atla() { if (E.f === 'tekrar' || E.f === 'giris' && E.ilk && E.ft > .5) E.ft = 99; else if (E.f === 'sonuc' && E.ft > .55) E.ft = max(E.ft, 98); },
    /** an: ekran karesinin zamanı (rAF damgası); verilmezse şimdiki an. Kare zamanı kullanılınca hareket, işlemcinin ne zaman uyandığından etkilenmez */
    adim(an = performance.now()) {
      if (!basladi || olu || !E) return; an = max(an, son); const dt = clamp((an - son) / 1000, 0, .6); son = an; E.dt = dt; E.ft += dt; const n = E.n; if (!E.pw) { const w = al(wK(n)); if (w) { E.pw = w; ol('guc', E); } }
      if (E.sut && !E.r) { const k = al('k/' + n) || null; if (k !== E.k && (E.s || E.f === 'kosu' || !k)) { E.k = k; E.kt = null; if (k && k.t != null) ol('dalis', E); } } // kaleci kaydını sildiyse (yeniden açılış) şutör de unutur
      if (E.f === 'giris') { if (E.ft >= (E.ilk ? SUR.ilk : SUR.giris)) { if ((al('h/' + me) ?? -1) < n) sh.set('h/' + me, n); f_('hazir', E); if (E.sut && E.s) kosBasla(true); } }
      else if (E.f === 'hazir') { if (E.sut) { if (hazirMi()) { E.sure += dt; if (E.sira) { E.aim = E.sira; E.sira = null; E.yon = false; kosBasla(); } else if (E.sure > SURE) { E.aim = { x: (Math.random() - .5) * 2.4, y: .5, p: .3, c: 0 }; E.gec = true; kosBasla(); } } } else if (al('s/' + n)) kosBasla(true); }
      if (E.f === 'kosu') {
        let d = dt; if (E.cal > 0) { const q = min(E.cal, d); E.cal -= q; d -= q; } E.tau += d;
        if (E.sut && !E.s && E.tau >= -KILIT) kilitle(); if (!E.sut && !E.s) { E.s = al('s/' + n) || null; if (E.s) ol('kilit', E); else if (E.tau > -.03) E.tau = -.03; } // karar henüz yolda: ayak havada bekler
        if (E.k?.t != null && E.kt == null && E.tau >= E.k.t) E.kt = E.k.t; if (E.kt != null) E.kt = max(E.kt, E.tau); if (E.tau >= 0 && E.s) { f_('ucus', E); if (!E.sut) E.tau = min(E.tau, .05); d = 0; }
      } else if (E.f === 'ucus') {
        const T = E.s.T, br = E.br ??= (r => r.r === 'baraj' ? r.u : 0)(sonuc(E.A, E.s, bekle(0))), bit = br ? br * T : T;
        if (!E.sut || br) { E.tau += dt; if (E.kt != null || E.k?.t != null && E.tau >= E.k.t) E.kt = E.tau; if (E.tau >= bit) { if (!E.k && !E.sut) dal(bekle(E.x, E.pw)); if (E.sut || E.k) bitirUcus(); } }
        else if (!E.k) { const u = E.tau / T, hz = .06 + .94 * (1 - smooth(invLerp(.5, .88, u))); E.tau = min(E.tau + dt * hz, T * .94); } // kalecinin cevabı yolda: top son metrelerde ağırlaşır
        else { const kal = T - E.tau, kd = E.k.t == null ? 0 : max(0, T - (E.kt ?? E.k.t)), R = max(kal, E.k.t != null && E.tau >= E.k.t ? kd / 2.1 : 0, 1e-3), q = min(1, dt / R); E.tau += kal * q; if (E.k.t != null && (E.kt != null || E.tau >= E.k.t)) E.kt = (E.kt ?? E.k.t) + (T - (E.kt ?? E.k.t)) * q; if (q >= 1 || T - E.tau < .004) { E.tau = T; bitirUcus(); } }
        E.uc = E.f === 'ucus' ? clamp(E.tau / T) : E.uc;
      } else if (E.f === 'sonuc') { if (E.ft >= SUR.sonuc[E.r.r]) { const var_ = !kafa && P.tekrar !== false && E.ft < 90 && gorulur(E); if (var_) f_('tekrar', E); else if (E.k || al('k/' + n)) sonraki(); } }
      else if (E.f === 'tekrar') { if (E.ft >= SUR.tekrar || E.ft > 2.8 && ondeMi()) sonraki(); }
      if (E.f !== 'bitti') { const m = E.sut ? { n, i: E.isaret && [+E.isaret.x.toFixed(2), +E.isaret.y.toFixed(2)] } : { n, x: +E.x.toFixed(3), s: benS }; ctx.state('p', m); }
    },
    yik() { olu = true; },
  };
  ctx.on('kos', m => { if (E && !E.sut && m?.n === E.n) { if (E.f === 'giris') { sh.set('h/' + me, E.n); f_('hazir', E); } kosBasla(true); } });
  ctx.on('fe', m => { if (E && !E.sut && m?.n === E.n && E.f === 'kosu' && !E.calVar) { E.calVar = true; E.cal = CALIM; ol('calim', E); } });
  ctx.on('hz', m => { if (E && !E.sut && m?.n === E.n && !al('s/' + E.n) && E.f === 'kosu') { if (E.k) { sh.set('k/' + E.n, null); E.k = null; } E.kt = null; E.cal = 0; E.calVar = false; f_('hazir', E); } });
  ctx.onState('p', m => { if (!E || m?.n !== E.n) return; if (E.sut) { pX = clamp(+m.x || 0, -YURU, YURU); if (m.s && m.s !== pS) { pS = m.s; ol('psaka', m.s & 3); } } else { const i = Array.isArray(m.i) ? { x: clamp(+m.i[0] || 0, -2.6, 2.6), y: clamp(+m.i[1] || 0, 0, 2.4) } : null; if (!!i !== !!pI || i && (i.x !== pI.x || i.y !== pI.y)) { pI = i; ol('pisaret', i); } } });
  return api;
}

/** Kendi kendine oynayan oyuncu: bot ve otomatik test. Yalnız akis'in insana açtığı hareketleri kullanır. */
export function kurOyna(akis, zor, R = Math.random) {
  let n = -1, p = null, T = 0, is = false, cv = false, sk = 0, h0 = 0; const { me } = akis, huyS = R() * 2 - 1, huyK = R() * 2 - 1, oku = () => { const l = akis.S.L.filter(x => x.A.sut !== me).slice(-6); return l.length < 2 ? huyK * .6 : -l.reduce((a, x) => a + max(-1, min(1, x.s.x)), 0) / l.length; }; // usta kaleci rakibin son şutlarına bakar (ekranında sağ = dünya −x)
  return { adim() { const E = akis.E; if (!E || E.f === 'bitti') return; if (E.n !== n) { n = E.n; const e = akis.S.enerji[me], ac = E.enerjiKapali ? 0 : e; p = E.sut ? sutPlan(E.A, zor, R, ac, huyS) : kalePlan(E.A, zor, R, ac, zor === 'zor' ? oku() : huyK); T = 0; is = cv = false; sk = R() < .5 ? .5 + R() * 1.4 : 9; h0 = 0; } if (E.f === 'tekrar' || E.f === 'sonuc') return; const dt = E.dt || 0;
      if (E.sut) { if (E.f === 'hazir' && akis.hazirMi()) { T += dt; if (p.isaret && !is && T > p.sure * .3) { is = true; akis.isaretle(p.isaret); } if (T > p.sure) akis.vur(p.aim, p.sp); } else if (E.f === 'kosu' && !E.s) { if (p.calim != null && !E.calVar && E.tau > -KOSU + p.calim) akis.calim(); if (!cv) { const y = cevir(p, akis.E.k, R); if (y && (h0 += dt) > .16) { cv = true; akis.vur(y); } } } }
      else { if (E.f === 'hazir' || E.f === 'giris') { T += dt; const g = p.dalga ? Math.sin(T * 2.1) * .5 * (1 - smooth(invLerp(1.2, 2.4, T))) : 0, h = clamp(p.x + g, -YURU, YURU); akis.yuru(E.x + clamp(h - E.x, -dt * 1.6, dt * 1.6)); if (p.pw && T > .9 && !E.pw) akis.guc(p.pw); if (p.saka && T > sk) { sk = 99; akis.saka(1 + (R() * 2 | 0)); } }
        else if ((E.f === 'kosu' || E.f === 'ucus') && !E.k) { for (let t = max(E.tau - (E.cal > 0 ? 0 : dt), -KOSU); ; t = min(E.tau, t + .02)) { const d = kaleKarar(p, E.A, E.f === 'ucus' && t > 0 ? E.s : null, t, E.x); if (d) { akis.dal(d.dx, d.dy, t); break; } if (t >= E.tau) break; } } } } };
}
