// Kat oyunlarının ortak çekirdeği: hakemli kayıt, mühürlü eşzamanlı seçim, hakemin sırları, durabilen saat. Hem insan hem bot tarafı kullanır; çizim içermez.
import { local } from '../../core/store.js';
import { digeri } from './gece.js';

/* ---------- SHA-256 (eşzamanlı, kısa) ---------- */
const KS = [], H0 = []; { const asal = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }, f = x => ((x - Math.floor(x)) * 4294967296) | 0; for (let n = 2; KS.length < 64; n++) if (asal(n)) { if (H0.length < 8) H0.push(f(Math.sqrt(n))); KS.push(f(Math.cbrt(n))); } }
export function sha256(s) {
  const b = new TextEncoder().encode(s), n = b.length, w = new Uint32Array(64), m = new Uint8Array(((n + 72) >> 6) << 6), H = Int32Array.from(H0), r = (x, k) => (x >>> k) | (x << (32 - k)); m.set(b); m[n] = 128; new DataView(m.buffer).setUint32(m.length - 4, n * 8);
  for (let o = 0; o < m.length; o += 64) { for (let i = 0; i < 16; i++) w[i] = (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3]; for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(c, 17) ^ r(c, 19) ^ (c >>> 10))) | 0; }
    let [a, c, d, e, f, g, h, k] = H; for (let i = 0; i < 64; i++) { const t = (k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + ((f & g) ^ (~f & h)) + KS[i] + w[i]) | 0, u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t) | 0; e = d; d = c; c = a; a = (t + u) | 0; }
    [a, c, d, e, f, g, h, k].forEach((v, i) => { H[i] = (H[i] + v) | 0; }); }
  return [...H].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
export const tuz = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
/** Gizli işler için gerçek rastgele sayı: ctx.rng iki telefonda da bilinir, saklanacak şeyde KULLANMA */
export const gizliRng = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const ozet = (yol, rol, d, t) => sha256(`${yol}|${rol}|${JSON.stringify(d)}|${t}`).slice(0, 40);

/* ---------- bu telefonun kasası: mühür tuzları ve hakemin sırları (uygulama kapanıp açılsa da durur) ---------- */
const kasaOku = (seed, rol) => { const x = local.get('sonkatKasa'); return x?.[seed + rol] || {}; };
function kasaYaz(seed, rol, d) { const x = local.get('sonkatKasa') || {}, a = seed + rol, y = { ...x, [a]: d }, l = Object.keys(y); for (const k of l.slice(0, Math.max(0, l.length - 6))) if (k !== a) delete y[k]; local.set('sonkatKasa', y); }

/** Bir katın çekirdeği. ctx: insanın ya da botun ctx'i; no: kat sırası; t0(): katın başladığı ortak saat; carpan: süre çarpanı */
export function cekirdek(ctx, no, { t0, carpan = 1 }) {
  const on = `k${no}/`, sh = ctx.shared, ben = ctx.role, o = digeri(ben), hakem = !ctx.isBot && (ctx.isHost || ctx.solo), off = [], zaman = new Set(), kasa = kasaOku(ctx.seed, ben); let olu = false, basladi = false;
  const sakla = () => kasaYaz(ctx.seed, ben, kasa), t = () => ctx.time() - t0(), shared = { get: (k, d) => sh.get(on + k, d), set: (k, v) => sh.set(on + k, v), on: (k, f) => { const x = k === '*' ? sh.on('*', (a, v, u) => a.startsWith(on) && f(a.slice(on.length), v, u)) : sh.on(on + k, f); off.push(x); return x; } };

  /* ---------- hakemli kayıt: oyuncular ister, hakem onaylayıp numaralı satır yazar, herkes satırları sırayla oynatır ---------- */
  let okunan = 0, dinle = null, karar = null, sonIs = shared.get('is', { A: 0, B: 0 }), benSeq = shared.get(ben + '.i')?.s || 0;
  const uzunluk = () => { let n = okunan; while (shared.get('l/' + n)) n++; return n; };
  const akit = eski => { for (let e; dinle && (e = shared.get('l/' + okunan));) { const n = okunan++; dinle(e, n, !!eski); if (olu) return; } };
  const bak = r => { const i = shared.get(r + '.i'); if (!hakem || !basladi || !karar || !i || i.s <= sonIs[r]) return; sonIs = { ...sonIs, [r]: i.s }; shared.set('is', sonIs); karar(i, r); };
  off.push(sh.on('*', k => { if (olu || !k.startsWith(on)) return; const a = k.slice(on.length); if (a[0] === 'l' && a[1] === '/') akit(); else if (a === 'A.i' || a === 'B.i') bak(a[0]); else if (a.startsWith('m/')) muhurBak(a.split('/')[1]); }));

  /* ---------- mühürlü seçim: önce iki taraf da özetini bırakır, sonra ikisi birden açılır ---------- */
  const muhurler = new Map(); // ad → {fn, bitti}
  const M = (ad, r, x) => `m/${ad}/${r}.${x}`;
  function muhurBak(ad) {
    const hA = shared.get(M(ad, 'A', 'h')), hB = shared.get(M(ad, 'B', 'h')); if (!hA || !hB) { muhurler.get(ad)?.konan?.({ A: !!hA, B: !!hB }); return; }
    const b = kasa[on + 'm' + ad]; if (b && !shared.get(M(ad, ben, 'v'))) shared.set(M(ad, ben, 'v'), b); const oku = r => { const h = shared.get(M(ad, r, 'h')); if (h.b) return { d: h.d }; const v = shared.get(M(ad, r, 'v')); if (!v) return null; return ozet(on + ad, r, v.d, v.t) === h.h ? { d: v.d } : { d: h.y, hile: true }; };
    const a = oku('A'), c = oku('B'), x = muhurler.get(ad); if (a && c && x && !x.bitti) { x.bitti = true; x.fn({ A: a.d, B: c.d }); }
  }
  const muhur = {
    /** Seçimini mühürle. İlk seçim geçerlidir. deger: düz JSON */
    sec(ad, deger) { if (shared.get(M(ad, ben, 'h'))) return false; const x = kasa[on + 'm' + ad] ||= { d: deger, t: tuz() }; sakla(); shared.set(M(ad, ben, 'h'), { h: ozet(on + ad, ben, x.d, x.t) }); return true; },
    /** İkisi de mühürleyip açılınca fn({A, B}) bir kez çağrılır (yeniden açılışta da). konan({A,B}): kim koydu */
    bekle(ad, fn, konan) { muhurler.set(ad, { fn, konan, bitti: false }); muhurBak(ad); },
    durum: ad => ({ A: !!shared.get(M(ad, 'A', 'h')), B: !!shared.get(M(ad, 'B', 'h')) }), benimki: ad => kasa[on + 'm' + ad]?.d,
    /** Hakem: süre doldu; koymayanın yerine açıkça varsayılanı yazar */
    kapat(ad, vars) { if (!hakem) return; for (const r of ['A', 'B']) if (!shared.get(M(ad, r, 'h'))) shared.set(M(ad, r, 'h'), { b: 1, d: vars }); },
  };

  /* ---------- hakemin sırları ---------- */
  const sirKey = ad => on + 's' + ad, bekleyen = new Map(), benimSir = ad => kasa[on + 'g' + ad];
  const teslim = (ad, d) => { if (benimSir(ad) === undefined) { kasa[on + 'g' + ad] = d; sakla(); } const f = bekleyen.get(ad); if (f) { bekleyen.delete(ad); f(benimSir(ad)); } };
  off.push(ctx.on('sk:g', x => x?.y === on + ben && teslim(x.ad, x.d)), ctx.on('sk:iste', x => { if (hakem && x?.y === on + o) { const d = kasa[on + 'v' + o + x.ad]; if (d !== undefined) ctx.send('sk:g', { y: on + o, ad: x.ad, d }); } }));
  const sir = {
    /** Hakem: gizli bir değer sakla; ortak kayda yalnız özeti düşer (gece sonunda açılabilir) */
    yaz(ad, d) { if (!hakem) return; const x = { d, t: tuz() }; kasa[sirKey(ad)] = x; sakla(); shared.set('z/' + ad, ozet(on + ad, 'h', d, x.t)); },
    /** Hakem: sakladığını oku */ oku: ad => hakem ? kasa[sirKey(ad)]?.d : undefined,
    /** Hakem: rol'e yalnız onun göreceği bilgiyi ver */
    ver(ad, r, d) { if (!hakem) return; if (r === ben) teslim(ad, d); else { kasa[on + 'v' + r + ad] = d; sakla(); ctx.send('sk:g', { y: on + r, ad, d }); } },
    /** Bana verilen bilgi (gelmediyse gelince fn) */
    benim(ad, fn) { const d = benimSir(ad); if (d !== undefined) { fn?.(d); return d; } if (fn) { bekleyen.set(ad, fn); if (!hakem) ctx.send('sk:iste', { y: on + ben, ad }); } return undefined; },
  };

  /* ---------- saat ---------- */
  let sonT = 0; const iv = ctx.every(100, () => { if (olu || !basladi) return; const n = t(); for (const z of [...zaman]) if (n >= z.at) { zaman.delete(z); z.fn(); if (olu) return; } sonT = n; });
  const api = {
    ctx, no, ben, o, digeri, hakem, solo: ctx.solo, shared, muhur, sir, t, gizliRng,
    /** Ev kuralına göre kısalan süre (sn) */ sure: sn => sn * carpan,
    /** Ortak saate bağlı iş: katın at. saniyesinde. İptal fonksiyonu döner */ zamanla(at, fn) { const z = { at, fn }; zaman.add(z); return () => zaman.delete(z); },
    sonra: (sn, fn) => api.zamanla(t() + sn, fn),
    /** Hakemden iste (oyuncu). o: düz JSON; n: isterken gördüğün satır sayısı */ iste(x) { const v = { ...x, s: ++benSeq, n: okunan }; shared.set(ben + '.i', v); if (hakem) bak(ben); return v; },
    /** Hakem: satır yaz */ yaz(x) { if (!hakem || olu) return; shared.set('l/' + uzunluk(), { ...x, z: Math.round(t() * 100) / 100 }); },
    /** Kaydı dinle: fn(satır, sıra, eski). hakemKarar(istek, rol): yalnız hakemde çağrılır; geçersizse yok say */
    dinle(fn, hakemKarar) { dinle = fn; karar = hakemKarar; }, get satir() { return okunan; },
    /** Eski satırları oynat (eski=true) ve akışı aç */ ac() { const eski = shared.get('l/0'); akit(!!eski); basladi = true; akit(); bak('A'); bak('B'); }, temizlik: f => off.push(f),
    kapat() { olu = true; iv(); zaman.clear(); muhurler.clear(); bekleyen.clear(); for (const f of off) try { f(); } catch {} },
  };
  return api;
}
