// Dedektif — kural çekirdeği. Arayüzden bağımsızdır; insan, bot ve otomatik oyuncu aynısını kullanır.
// Kalıcı doğru yalnız ctx.shared içindedir (anahtarlar: docs/oyunlar/detective.md). Hakem ("patron"): kurucu, soloda insan.
import { rng, ek, clamp } from '../../core/util.js';
import { LABS } from './lab/index.js';

export const GUVEN = 5, YONTEM = { nazik: { ad: 'Nazik', ic: 'heart' }, sert: { ad: 'Sert', ic: 'flame' }, blof: { ad: 'Blöf', ic: 'dices' }, tek: { ad: 'Sor', ic: 'message-circle' } };
export const other = r => r === 'A' ? 'B' : 'A';
/** Fotoğraf altı ve pano için tek kelimelik ad: unvan atlanır */
export const adKisa = ad => { const w = String(ad).replace(/\u00a0/g, ' ').split(' ').filter(Boolean); return w.find(x => !/\.$/.test(x) && !/^(Kaptan|Usta|Doktor|Profesör|Avukat|Komiser)$/.test(x)) || w[0] || ''; };
export const kisa = n => n.length > 9 && n.trim().includes(' ') ? n.trim().split(/\s+/)[0] : n;
const arr = v => v == null ? [] : Array.isArray(v) ? v : [v];

/** Olay yeri yerleşimi: iki telefonda aynı tohum → aynı sahne. Dolgu eşyaları her oynayışta yer değiştirir. */
export function yerlestir(K, st, M, seed) {
  const r = rng(seed + ':yer:' + st.id), sc = M.scenes[st.sahne], used = new Set(), out = [], an = sc.anchors.map((a, i) => ({ ...a, i })), pool = r.shuffle(an);
  const near = (a, b) => Math.hypot((a.x - b.x) * 1.78, a.y - b.y);
  const pick = (it, want) => {
    const tags = M.items[it]?.tags || [], ok = a => !used.has(a.i) && (tags[0] === 'dik' ? a.tag !== 'duvar' : true); let best = null, bs = -1;
    for (const a of pool) { if (!ok(a) || (want && a.tag !== want)) continue; const d = out.length ? Math.min(...out.map(o => near(o, a))) : 1, s = Math.min(d, .5) + (a.tag === 'duvar' && !tags.includes('belge') ? -1 : 0) + r() * .12; if (s > bs) { bs = s; best = a; } }
    return best || pool.find(a => !used.has(a.i)) || null;
  };
  const put = (o, want) => { let a = o.a != null ? an[o.a] : o.x != null ? { x: o.x, y: o.y, s: o.s ?? .5, rot: o.rot ?? 0, z: 0, i: -1 } : pick(o.i, want); if (!a) return null; used.add(a.i); const m = M.items[o.i] || {}; out.push({ ...o, x: a.x, y: a.y, s: o.s ?? (o.iz ? Math.max(.62, a.s) : a.s), rot: o.rot ?? a.rot, z: a.z || 0, c: a.c, dik: m.tags?.[0] === 'dik', w: m.w || 200, h: m.h || 200, ad: o.ad || m.name || o.i }); return out[out.length - 1]; };
  const listed = (st.esyalar || []).map(o => put({ ...o, list: true }, o.yer)), izler = (st.izler || []).map(o => put({ ...o, i: null, list: true, gor: 'B', w: 200, h: 150 }, o.yer || 'zemin'));
  const adlar = new Set(listed.filter(Boolean).map(o => o.ad)), idler = new Set((st.esyalar || []).map(o => o.i)), yasak = new Set([...(st.olmasin || []), 'mavi_fincan', 'makara', 'kan_lekesi', 'parmak_izi', 'ayak_izi', 'lastik_izi']), bos = r.shuffle(Object.keys(M.items).filter(i => !idler.has(i) && !yasak.has(i) && !adlar.has(M.items[i].name)));
  const dolgu = Array.isArray(st.dolgu) ? st.dolgu.slice() : bos.splice(0, st.dolgu ?? 6), gn = st.ozel ?? 2; // ozel: dolgu eşyalarından kaçı yalnız A'nın fenerinde görünür
  const dl = dolgu.map((i, j) => put({ i, list: true, gor: j < gn ? 'A' : undefined })).filter(Boolean), kal = Array.isArray(st.kalabalik) ? st.kalabalik : bos.splice(0, st.kalabalik ?? 6), kl = kal.map(i => put({ i })).filter(Boolean);
  const list = [...listed, ...izler].filter(Boolean); // delil ve dolgu karışık sırada aransın
  const L = r.shuffle([...list, ...dl]); ['A', 'B'].forEach((q, n) => { const i = L.findIndex(o => o.gor === q), h = 1 + n * 2; if (i > 5) [L[h], L[i]] = [L[i], L[h]]; }); L.forEach((o, k) => { o.k = k; }); /* ilk altıda her ışıktan bir eşya: konuşma hemen başlasın */ return { L, kal: kl, sc };
}

export function makeCore(ctx, K, M) {
  const S = ctx.shared, N = { A: kisa(ctx.players.A.name), B: kisa(ctx.players.B.name) }, memo = new Map(), solo = ctx.solo;
  const step = id => K.adimlar.find(s => s.id === id), sup = id => K.supheliler.find(s => s.id === id), sorgular = K.adimlar.filter(s => s.t === 'sorgu');
  const once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
  const IF = {}; for (const s of sorgular) for (const i in s.ifadeler || {}) IF[i] = { ...s.ifadeler[i], id: i, st: s.id, kisi: s.kisi };
  let deltaCache = null, deltaKey = '';
  const X = {
    ctx, K, M, S, N, IF, step, sup, sorgular, role: ctx.role, other: other(ctx.role), boss: solo ? !ctx.isBot : ctx.isHost, solo, rol: ctx.role,
    ad: r => N[r], ek: (r, t) => ek(N[r], t), get hz() { return S.get('hz'); }, now: () => (S.get('hz')?.tb || 0) + ctx.time(), rng: s => rng((S.get('hz')?.seed ?? ctx.seed) + ':' + s),
    get yer() { return S.get('yer') || 'acilis'; }, git(y) { S.set('yer', y); },
    // ---------- hazır olma ----------
    hazir: (k, r) => S.get(`ok.${k}.${r}`), setHazir(k, v = 1) { S.set(`ok.${k}.${ctx.role}`, v); }, ikisi: k => !!X.hazir(k, 'A') && !!X.hazir(k, 'B'),
    // ---------- güven, ipucu ----------
    get guven() { return S.get('guv', GUVEN); }, kir(n = 1, why) { if (!X.boss) return; const g = X.guven - n; S.set('gk', (S.get('gk', 0)) + n); if (g <= 0) { const u = S.get('ult', 0) + 1; S.set('ult', u); if (u > 1) { S.set('kayip', 1); S.set('guv', 0); return; } S.set('guv', 2); S.set('uyari', { t: X.now(), son: 1 }); } else { S.set('guv', g); S.set('uyari', { t: X.now(), why, n }); } },
    ipucuSay: () => S.get('ip.A', 0) + S.get('ip.B', 0), ipucuDuz: k => S.get('h.' + k, 0), ipucuAc(k) { S.set('h.' + k, X.ipucuDuz(k) + 1); S.set('ip.' + ctx.role, S.get('ip.' + ctx.role, 0) + 1); },
    // ---------- adımlar ----------
    bitti: id => S.get('bit.' + id) != null, bitir(id) { if (!X.bitti(id)) S.set('bit.' + id, Math.round(X.now() * 10) / 10); }, acik: s => arr(s.gerek).every(X.bitti), get kalan() { return K.adimlar.filter(s => !X.bitti(s.id)); }, get tamam() { return K.adimlar.every(s => X.bitti(s.id)); },
    // ---------- olay yeri ----------
    sahne: st => once('yer.' + st.id, () => yerlestir(K, st, M, S.get('hz')?.seed ?? ctx.seed)), bul: (st, k) => S.get(`f.${st.id}.${k}`), bulundu(st, k) { if (!X.bul(st, k)) S.set(`f.${st.id}.${k}`, [ctx.role, Math.round(X.now() * 100) / 100]); },
    aktif(st) { return X.sahne(st).L.filter(o => !X.bul(st, o.k)).slice(0, 6); },
    puan(st) { const { L } = X.sahne(st), F = L.map(o => X.bul(st, o.k)).filter(Boolean).sort((a, b) => a[1] - b[1]); let c = 0, best = 0, p = 0; const say = { A: 0, B: 0 }; F.forEach((f, i) => { c = i && f[1] - F[i - 1][1] < 7 ? c + 1 : 0; best = Math.max(best, c); p += 100 + Math.min(c, 8) * 25; say[f[0]]++; }); return { p, best, say, n: F.length, son: F[F.length - 1], c }; },
    incelendi: d => !K.deliller[d]?.incele || !!S.get('x.' + d), incele(d) { if (!S.get('x.' + d)) S.set('x.' + d, [ctx.role, Math.round(X.now())]); },
    sahneBitti: st => { const { L } = X.sahne(st); return L.every(o => X.bul(st, o.k)) && L.every(o => !o.delil || X.incelendi(o.delil)); },
    // ---------- laboratuvar ----------
    lab: st => once('lab.' + st.id, () => { const T = LABS[st.tip], d = T.gen(X, st); d.T = T; return d; }), lget: (st, k, d) => S.get(`l.${st.id}.${k}`, d), lset: (st, k, v) => S.set(`l.${st.id}.${k}`, v),
    tur: st => X.lget(st, 'n', 0), sec(st, v) { X.lset(st, 'p.' + ctx.role, [X.tur(st), v]); }, secim(st, r) { const p = X.lget(st, 'p.' + r); return p && p[0] === X.tur(st) ? p[1] : null; },
    // ---------- sorgu ----------
    log: st => S.get(`q.${st.id}.l`) || [], sor(st, konu, yol) { const L = X.log(st); if (L.some(e => e.k === konu && e.y === yol)) return; S.set(`q.${st.id}.l`, [...L, { k: konu, y: yol, t: Math.round(X.now() * 10) / 10 }]); },
    sorgucu(st) { const i = sorgular.indexOf(st), d = st.sorgucu || (i % 2 ? 'B' : 'A'); return S.get(`q.${st.id}.sw`) ? other(d) : d; }, yerDegis(st) { S.set(`q.${st.id}.sw`, S.get(`q.${st.id}.sw`) ? 0 : 1); },
    yakalandi: i => S.get('c.' + i) != null,
    kosul(st, c) { if (!c) return true; const Q = X.sorguHam(st); return arr(c.delil).every(d => X.deliller().has(d)) && arr(c.konu).every(k => Q.biten.has(k)) && arr(c.yalan).every(X.yakalandi) && arr(c.ifade).every(i => X.ifadeler().has(i)); },
    sorguHam(st) { const biten = new Set(), den = {}; let cost = 0, nab = 0, son = null; for (const e of X.log(st)) { const k = st.konular.find(q => q.id === e.k), y = k?.yol[e.y]; if (!y) continue; (den[e.k] ||= []).push(e.y); if (y.olur !== false) biten.add(e.k); cost += -(y.sabir || 0); nab += y.nabiz || 0; son = { konu: k, yol: y, e }; } return { biten, den, cost, nab, son }; },
    sorgu(st) {
      const Q = X.sorguHam(st), av = S.get(`q.${st.id}.av`, 0), w = S.get(`q.${st.id}.w`, 0), max = st.sabir || 6, sabir = max - Q.cost - w + av * Math.ceil(max * .6) + Math.min(X.yakalanan(st), Q.cost + w);
      const konular = st.konular.map(k => { const den = Q.den[k.id] || [], bitti = Q.biten.has(k.id), ac = X.kosul(st, k.kosul); return { k, bitti, acik: ac && !bitti, gizli: !ac && !bitti, den, yollar: Object.keys(k.yol).filter(y => !den.includes(y)) }; });
      const ifs = X.ifadeListe(st), yl = Object.entries(st.ifadeler || {}).filter(([, i]) => i.yalan && i.yalan.sart !== false).map(([id]) => id), eksikKonu = st.konular.filter(k => k.sart !== false && !Q.biten.has(k.id)), eksikYalan = yl.filter(i => !X.yakalandi(i));
      return { ...Q, konular, ifadeler: ifs, sabir: clamp(sabir, 0, max), ham: sabir, max, av, w, eksikKonu, eksikYalan, tamam: !eksikKonu.length && !eksikYalan.length, nabiz: (st.taban || 74) + clamp(Q.nab, -14, 46) + (Q.son?.yol.ifade && IF[Q.son.yol.ifade]?.yalan && !X.yakalandi(Q.son.yol.ifade) ? 14 : 0) };
    },
    ifadeListe(st) { const seen = new Set(), o = []; for (const e of X.log(st)) { const y = st.konular.find(q => q.id === e.k)?.yol[e.y]; for (const i of arr(y?.ifade)) if (!seen.has(i)) { seen.add(i); o.push(IF[i]); } } return o; },
    ifadeler() { const s = new Set(); for (const q of sorgular) for (const i of X.ifadeListe(q)) s.add(i.id); return s; },
    /** Yakalanan her işaret şüpheliyi biraz çözer: harcanan sabırdan bir puan geri gelir */
    yakalanan: st => Object.keys(st.ifadeler || {}).filter(i => S.get(`iz.${i}.A`) || S.get(`iz.${i}.B`)).length, isaret: (i, r) => S.get(`iz.${i}.${r || ctx.role}`), isaretle(i) { S.set(`iz.${i}.${ctx.role}`, 1); },
    // ---------- yüzleştirme: "Yalan!" ----------
    get yuz() { const y = S.get('y'); return y && !y.bitti ? y : null; }, bagir(i) { if (X.yuz || X.yakalandi(i)) return false; S.set('y', { i, by: ctx.role, n: Math.round(X.now() * 100) }); return true; }, vazgec() { const y = X.yuz; if (y) S.set('y', { ...y, bitti: 'iptal' }); },
    goster(d) { const y = X.yuz; if (y) S.set('y.' + ctx.role, [y.n, d]); }, gosterilen(r) { const y = X.yuz, p = S.get('y.' + r); return y && p && p[0] === y.n ? p[1] : null; },
    // ---------- deliller ----------
    /** Eldeki deliller (Set). Türetilir, ayrıca saklanmaz. */
    deliller() {
      const o = new Map(), add = (d, src) => { for (const x of arr(d)) if (K.deliller[x] && !o.has(x)) o.set(x, src); };
      for (const s of K.adimlar) {
        if (s.t === 'sahne') { if (S.get('hz')) for (const it of X.sahne(s).L) if (it.delil && X.bul(s, it.k)) add(it.delil, s); } else if (s.t === 'lab') { if (X.bitti(s.id)) add(s.sonuc?.delil, s); } else if (s.t === 'ara') { if (X.bitti(s.id)) add(s.delil, s); }
        else if (s.t === 'sorgu') { for (const e of X.log(s)) add(s.konular.find(q => q.id === e.k)?.yol[e.y]?.delil, s); for (const i in s.ifadeler || {}) if (X.yakalandi(i)) add(s.ifadeler[i].yalan?.kir?.delil, s); }
      } return o;
    },
    // ---------- ilk his: gizli tahmin, kapanışta açılır ----------
    his: r => S.get('his.' + r), setHis(id) { S.set('his.' + ctx.role, id); }, get hisAcik() { return X.sorgular.some(s => X.bitti(s.id)) && !S.get('p.ok') && !X.tamam; }, hisDogru: r => X.katiller.includes(X.his(r)),
    // ---------- pano ----------
    hucre: (k, s) => S.get(`p.${k}.${s}`, 0), setHucre(k, s, v) { S.set(`p.${k}.${s}`, v); }, ip: k => S.get('p.ip.' + k), setIp(k, d) { S.set('p.ip.' + k, d); }, get masum() { return K.supheliler.filter(s => !arr(K.cozum.katil).includes(s.id)); }, get katiller() { return arr(K.cozum.katil); },
    panoYanlis() { let c = 0; for (const s of K.supheliler) for (const k of ['sebep', 'arac', 'firsat']) if (X.hucre(s.id, k) !== (s.pano[k] ? 1 : 2)) c++; let i = 0; for (const s of X.masum) if (!arr(s.temize).includes(X.ip(s.id))) i++; return { c, i }; }, /** Son denetimde bütünüyle doğru çıkan satırlar kilitlenir */
    satirTamam: s => ['sebep', 'arac', 'firsat'].every(k => X.hucre(s.id, k) === (s.pano[k] ? 1 : 2)) && (arr(K.cozum.katil).includes(s.id) || arr(s.temize).includes(X.ip(s.id))), oturdu: id => (S.get('p.k') || []).includes(id),
    panoDolu: () => K.supheliler.every(s => ['sebep', 'arac', 'firsat'].every(k => X.hucre(s.id, k))) && X.masum.every(s => X.ip(s.id)),
    // ---------- suçlama ----------
    secenekler: () => K.supheliler, suc: r => { const v = S.get('s.' + r); return v && v.n === S.get('s.n', 0) ? v : null; }, setSuc(v) { S.set('s.' + ctx.role, { ...v, n: S.get('s.n', 0) }); },
    sucAyni() { const a = X.suc('A'), b = X.suc('B'); if (!a?.ok || !b?.ok) return null; const f = v => [...v.kisi].sort().join() + '|' + v.sebep + '|' + v.delil; return f(a) === f(b); }, sucDogru(v) { const k = X.katiller; return v.kisi.length === k.length && k.every(x => v.kisi.includes(x)) ? (v.sebep === K.cozum.motif.dogru ? (K.cozum.kilit.includes(v.delil) ? 'ok' : 'delil') : 'sebep') : 'kisi'; },
    // ---------- sonuç ----------
    ozet() { const t = X.now(), par = (K.sure || 14) * 60, ip = X.ipucuSay(), gk = S.get('gk', 0), ys = S.get('s.yan', 0), ult = S.get('ult', 0), pts = (gk <= 1 ? 2 : gk <= 3 ? 1 : 0) + (ip <= 2 ? 2 : ip <= 5 ? 1 : 0) + (t <= par ? 2 : t <= par * 1.6 ? 1 : 0); let sp = 0; for (const s of K.adimlar) if (s.t === 'sahne') sp += X.puan(s).p; return { t, par, ip, gk, ys, stars: ult ? 1 : pts >= 5 && !ys ? 3 : pts >= 3 && ys < 2 ? 2 : 1, score: Math.max(300, Math.round(sp + 3000 - gk * 220 - ip * 120 - ys * 400 + (X.hisDogru('A') ? 150 : 0) + (X.hisDogru('B') ? 150 : 0) + Math.max(0, par - t) * 2)) }; },
    note(m, o) { X.onnote?.(m, o); },
  };
  return X;
}

/** Hakem adımı: yalnız patron çağırır (döngüde). Hangi eylemlerin sonucu olduğunu paylaşılan duruma yazar. */
export function hakem(X) {
  const { S, K, ctx } = X, y = X.yer, t = X.now(); if (!S.get('hz') || S.get('kayip')) return;
  const bekle = (k, ms) => { const b = X._b ||= {}; if (b[k] == null) { b[k] = performance.now(); return false; } if (performance.now() - b[k] < ms) return false; delete b[k]; return true; }, sil = k => { if (X._b) delete X._b[k]; };
  if (y === 'acilis') { if (X.ikisi('acilis')) X.git('masa'); return; }
  if (y === 'masa') { if (X.tamam) { if (X.ikisi('suc')) X.git('suc'); return; } const a = X.hazir('masa', 'A'), b = X.hazir('masa', 'B'), s = a && a === b && X.step(a); if (s && X.acik(s) && !X.bitti(a)) { if (bekle('masa', 700)) { S.set('ok.masa.A', 0); S.set('ok.masa.B', 0); X.git(a); } } else sil('masa'); return; }
  if (y === 'suc') {
    const e = X.sucAyni(); if (e === null || S.get('s.son')) return; if (!e) { sil('suc'); return; } if (!bekle('suc', 2600)) return; const v = X.suc('A'), r = X.sucDogru(v);
    if (r === 'ok') { S.set('s.son', { v, t }); X.git('son'); } else { S.set('s.yan', S.get('s.yan', 0) + 1); S.set('s.r', { r, v, t, n: S.get('s.n', 0) }); S.set('s.n', S.get('s.n', 0) + 1); X.kir(r === 'kisi' ? 2 : 1, r === 'kisi' ? 'Yanlış kişiyi suçladınız' : 'Dosya savcıdan döndü'); } return;
  }
  const st = X.step(y); if (!st) return; const kapa = () => { X.bitir(st.id); X.git('masa'); };
  if (st.t === 'sahne') { if (X.sahneBitti(st) && X.ikisi('bit.' + st.id)) kapa(); }
  else if (st.t === 'ara') { if (X.ikisi('bit.' + st.id)) kapa(); }
  else if (st.t === 'lab') {
    if (X.lget(st, 'ok')) { if (X.ikisi('bit.' + st.id)) kapa(); return; } const d = X.lab(st), a = X.secim(st, 'A'), b = X.secim(st, 'B');
    if (d.T.hakem?.(X, st, d) === true) { X.lset(st, 'ok', Math.round(t)); return; }
    if (a != null && a === b) { if (!bekle('lab', 600)) return; if (d.T.dogru(X, st, d, a)) X.lset(st, 'ok', Math.round(t)); else { const w = X.lget(st, 'y', 0) + 1; X.lset(st, 'y', w); X.lset(st, 'yl', [w, a]); X.lset(st, 'n', X.tur(st) + 1); if (w % 2 === 0) X.kir(1, 'Laboratuvar iki kez yanlış sonuç yazdı'); } } else sil('lab');
  } else if (st.t === 'sorgu') {
    const Q = X.sorgu(st); if (Q.ham <= 0) { S.set(`q.${st.id}.av`, Q.av + 1); S.set(`q.${st.id}.avt`, t); X.kir(1, 'Şüpheli avukatını çağırdı'); return; }
    const yz = X.yuz; if (yz) { const a = X.gosterilen('A'), b = X.gosterilen('B'); if (a && a === b) { if (!bekle('yuz', 800)) return; const I = X.IF[yz.i], ok = !!I.yalan && arr(I.yalan.kanit).includes(a); S.set('y', { ...yz, bitti: ok ? 'ok' : 'yok', d: a }); if (ok) S.set('c.' + yz.i, Math.round(t)); else { S.set(`q.${st.id}.w`, S.get(`q.${st.id}.w`, 0) + 1); X.kir(1, I.yalan ? 'Yanlış delille yüklendiniz' : 'Doğru söyleyeni yalancı çıkardınız'); } } else sil('yuz'); }
    if (Q.tamam && !X.yuz && X.ikisi('bit.' + st.id)) kapa();
  } else if (st.t === 'pano') {
    if (X.ikisi('pano')) { const p = X.panoYanlis(), e = S.get('p.r'), n = S.get('p.n', 0) + 1, iyi = e && p.c + p.i < e.c + e.i; /* yanlış azaldıysa güven düşmez */ S.set('ok.pano.A', 0); S.set('ok.pano.B', 0); S.set('p.n', n); S.set('p.k', K.supheliler.filter(X.satirTamam).map(s => s.id)); S.set('p.r', { ...p, n, t }); if (!p.c && !p.i) S.set('p.ok', t); else if (n % 2 === 0 && !iyi) X.kir(1, 'Pano iki kez tutmadı'); }
    if (S.get('p.ok') && X.ikisi('bit.' + st.id)) kapa();
  }
}
export { arr };
