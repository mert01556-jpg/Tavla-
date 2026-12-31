// Kiler, para, seviye, günlük hedefler ve siparişler. Sayılan her şey sayaçtır: iki telefon ayrı oynasa da toplanır.
import * as V from './veri.js';
const G = 'ciftlik/g/', C = 'ciftlik/c/', BAS_PARA = 60, BAS = { yem: 2 };
export function createKiler(ada, { bildir, ucur, ses }) {
  const { kayit: K, ctx } = ada, on = new Map(), D = new Set(), say = k => { let v = on.get(k); if (v === undefined) on.set(k, v = K.say(k)); return v; }; let sv = 0;
  const degis = (v, k) => { if (k == null) on.clear(); else on.delete(k); for (const f of D) f(); }; const kes = [K.dinle('ciftlik/*', degis), K.dinle('para/*', degis)];
  const S = {
    /** Kilerde kaç tane var */ var: i => Math.max(0, (BAS[i] || 0) + say(G + i) - say(C + i)),
    ekle(i, n = 1) { K.artir(G + i, n); }, al(i, n = 1) { if (S.var(i) < n) return false; K.artir(C + i, n); return true; }, varMi: m => { for (const k in m) if (S.var(k) < m[k]) return false; return true; }, hepsi: m => { if (!S.varMi(m)) return false; for (const k in m) K.artir(C + k, m[k]); return true; },
    para: () => Math.max(0, BAS_PARA + say('para/kazanc') - say('para/harcama')),
    kazan(n, x, z) { n = Math.round(n); if (n <= 0) return; K.artir('para/kazanc', n); ucur?.('para', n, x, z); ses.para(); }, harca(n) { n = Math.round(n); if (n <= 0) return true; if (BAS_PARA + say('para/kazanc') - say('para/harcama') < n) { bildir('Paran yetmiyor', 'para'); ses.yok(); return false; } K.artir('para/harcama', n); return true; },
    get xp() { return say('ciftlik/xp'); }, get lv() { return V.seviye(S.xp); }, lvOran() { const x = S.xp, n = V.seviye(x), a = V.seviyeXp(n), b = V.seviyeXp(n + 1); return (x - a) / (b - a); },
    xpEkle(n) { K.artir('ciftlik/xp', n); const l = S.lv; if (sv && l > sv) { sv = l; const y = V.EKINLER.filter(e => V.EKIN[e].lv === l), f = Object.keys(V.YEMEK).filter(e => V.YEMEK[e].lv === l), h = Object.keys(V.HAYVAN).filter(e => V.HAYVAN[e].lv === l); S.seviyeAtladi?.(l, [...y, ...f], h); } sv = l; },
    satis: V.satis, sat(i, n, x, z) { n = Math.min(n, S.var(i)); if (n < 1) return 0; S.al(i, n); const p = V.satis(i) * n; S.kazan(p, x, z); return p; },
    // ── günlük hedefler ──
    gun: () => V.gunNo(ctx.now()), hedefler() { const g = S.gun(), q = K.al('ciftlik/gl', null); let l = q?.[0] === g ? q[1] : 0; if (!l) { l = S.lv; K.yaz('ciftlik/gl', [g, l]); } return V.gunluk(g, l).map(h => ({ ...h, s: Math.min(h.n, S.hedefSay(g, h.k)), tamam: K.enCok('ciftlik/odul/g-' + h.k, 0) >= g })); },
    hedefSay: (g, k) => { let n = 0; for (const r of ['A', 'B']) { const v = K.al(`ciftlik/gh/${k}/${r}`, null); if (v?.[0] === g) n += v[1]; } return n; },
    /** Sayılan iş: hedefe yazar, bitince ödülünü bir kez verir */ is(k, n = 1) { const g = S.gun(), L = S.hedefler(), h = L.find(q => q.k === k); if (!h || h.tamam) return; const a = `ciftlik/gh/${k}/${ctx.role}`, v = K.al(a, null); K.yaz(a, [g, (v?.[0] === g ? v[1] : 0) + n]); if (S.hedefSay(g, k) < h.n) return; K.enCokYaz('ciftlik/odul/g-' + k, g); S.kazan(h.para); S.xpEkle(5); if (L.filter(q => q.tamam).length === 2 && K.enCok('ciftlik/odul/g', 0) < g) { K.enCokYaz('ciftlik/odul/g', g); const p = V.GUN_HEDIYE(S.lv); ctx.after(1600, () => { S.kazan(p); S.xpEkle(10); bildir(`Günün üç işi de tamam! +${p}`, 'hediye', 3.2); ses.zafer(); }); } bildir(`Tamam: ${h.yazi}`, h.s); ses.iyi(); },
    // ── siparişler ──
    sahip: () => { const L = ada.modul('ciftlik')?.hayvanlar?.() || []; let sut = false, yun = false; for (const h of L) { if (h.tur === 'inek' || h.tur === 'keci') sut = true; if (h.tur === 'koyun') yun = true; } return { sut, yun }; },
    siparisler() { const now = ctx.now(), L = []; for (let y = 0; y < V.SIP_YUVA; y++) { const k = K.al('ciftlik/sip/' + y, null) || { n: 0, lv: 1, t: 0 }; if (now < k.t) { L.push({ y, bekle: k.t - now }); continue; } const o = V.siparis(y, k.n, k.lv, k.s || {}); L.push({ y, n: k.n, ...o, hazir: S.varMi(o.ist) }); } return L; },
    hazir() { let n = 0; for (const o of S.siparisler()) if (o.hazir) n++; return n; },
    gonder(o, x, z) { if (!S.hepsi(o.ist)) return false; const an = 'ciftlik/odul/s' + o.y; K.yaz('ciftlik/sip/' + o.y, { n: o.n + 1, lv: S.lv, t: ctx.now() + V.SIP_ARA, s: S.sahip() }); if (K.enCok(an, 0) <= o.n) { K.enCokYaz(an, o.n + 1); S.kazan(o.para, x, z); S.xpEkle(o.xp); } S.is('sip'); return true; }, /** Beğenmediğin siparişi değiştir: yenisi 5 dakikada gelir */ gec(o) { K.yaz('ciftlik/sip/' + o.y, { n: o.n + 1, lv: S.lv, t: ctx.now() + 5 * V.DK, s: S.sahip() }); },
    dinle: f => { D.add(f); return () => D.delete(f); }, kapat() { kes.forEach(f => f()); D.clear(); }, basla() { sv = S.lv; },
  };
  return S;
}
