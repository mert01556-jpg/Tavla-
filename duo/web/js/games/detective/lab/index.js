// Laboratuvar türleri — saf mantık (DOM yok; doğrulayıcı da kullanır). Görünümler: lab/gorsel.js
// Tür: { ad, ic, gorev:{A,B}, gen(X,st)→d, dogru(X,st,d,v), hakem?(X,st,d)→true, ipucu(X,st,d)→[…], oyna(X,st,d,rol,n) , denet?(st,hata) }
export const ALFABE = [...'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'];
const dk = s => { const [a, b] = s.split(/[.:]/).map(Number); return a * 60 + b; }, st2 = m => { m = (m % 1440 + 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
export const saatler = { dk, st2 };
/** Aday listesi: şüpheli kimlikleri + dolgu kayıtlar; doğru adayın yeri tohumla karışır */
function adaylar(X, st, n, r) {
  const L = st.kisiler.map(k => { const s = X.K.supheliler.find(q => q.id === k); return { id: k, ad: s ? s.ad : k, sup: !!s }; }); while (L.length < n) { const no = r.int(1100, 9899); L.push({ id: 'k' + no, ad: `Sicil ${no}` }); } return r.shuffle(L.slice(0, Math.max(n, L.length)));
}
/** İki eksenli eşleme: A yalnız üst özelliği, B yalnız alt özelliği görür; tek başına kimse bulamaz */
function eksenli(X, st, r, nu, nl) {
  const C = adaylar(X, st, nu * nl, r), i0 = C.findIndex(c => c.id === st.dogru), us = r.shuffle([0, 1, 2, 3, 4]).slice(0, nu), ls = r.shuffle([0, 1, 2, 3, 4]).slice(0, nl), cells = []; for (const u of us) for (const l of ls) cells.push([u, l]); const sh = r.shuffle(cells); C.forEach((c, i) => { [c.u, c.l] = sh[i % sh.length]; }); return { C, i0, u: C[i0].u, l: C[i0].l };
}
const ayni = (X, st, d, v) => v === d.i0, bekler = (X, st) => X.lget(st, 'temiz');
const kadran = (X, st, d, keys) => keys.every(k => Math.abs(X.lget(st, 'v.' + k, d.bas[k]) - d.hedef[k]) <= d.tol);
const ayarla = (X, st, d, k) => { const c = X.lget(st, 'v.' + k, d.bas[k]), t = d.hedef[k], f = t - c; if (Math.abs(f) < d.tol * .6) return true; X.lset(st, 'v.' + k, Math.round((c + Math.sign(f) * Math.min(Math.abs(f), .12)) * 1000) / 1000); return false; };

export const LABS = {
  parmakizi: {
    ad: 'Parmak izi eşleştirme', ic: 'fingerprint', gorev: { A: 'İzin üst yarısı sende. Tepedeki kıvrımı {o.e} tarif et.', B: 'İzin alt yarısı sende. Alttaki yara ve üçgeni {o.e} tarif et.' }, secim: 'İz kime ait?',
    gen(X, st) { const r = X.rng('lab' + st.id), z = st.zor || 1; return { ...eksenli(X, st, r, 3, z > 1 ? 3 : 2), zor: z, eg: (r() - .5) * (z > 1 ? .9 : .3), s: r.int(1, 1e6) }; }, dogru: ayni,
    ipucu: (X, st, d) => [`Üst yarıda aranan desen: ${['sıkı sarmal', 'çift sarmal', 'sola yatan kıvrım', 'sağa yatan kıvrım', 'düz kemer'][d.u]}.`, `Alt yarıda aranan işaret: ${['çapraz yara', 'solda üçgen', 'sağda üçgen', 'nokta nokta adacıklar', 'yatay kesik'][d.l]}.`, `Bu iki işareti birlikte taşıyan tek kişi: ${d.C[d.i0].ad}.`],
    oyna(X, st, d, rol, n) { if (n > 3) X.sec(st, d.i0); },
  },
  dna: {
    ad: 'DNA bandı', ic: 'activity', gorev: { A: 'Jelin üst yarısı sende. Örneği cetvele oturt, bantları say.', B: 'Jelin alt yarısı sende. Örneği cetvele oturt, bantları say.' }, secim: 'Örnek kiminle uyuşuyor?',
    gen(X, st) { const r = X.rng('lab' + st.id), z = st.zor || 1, E = eksenli(X, st, r, 3, z > 1 ? 3 : 2), pat = () => { const P = [], seen = new Set(); while (P.length < 5) { const s = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, z > 2 ? 5 : 4).sort((a, b) => a - b), k = s.join(); const near = P.every(p => p.filter(x => !s.includes(x)).length >= (z > 1 ? 1 : 2)); if (!seen.has(k) && near) { seen.add(k); P.push(s); } } return P; }; return { ...E, zor: z, U: pat(), A: pat(), kay: { A: (r.chance(.5) ? 1 : -1) * r.range(.12, .3), B: (r.chance(.5) ? 1 : -1) * r.range(.12, .3) } }; }, dogru: ayni,
    ipucu: (X, st, d) => ['Önce kaydırıcıyla örneğin mavi çizgisini cetvelin mavi çizgisine getir. Hizalanmadan bantlar yanıltır.', `Üst yarıda bantlar şu sıralarda: ${d.U[d.u].map(x => x + 1).join(', ')}.`, `İki yarıya da uyan tek kişi: ${d.C[d.i0].ad}.`],
    oyna(X, st, d, rol, n) { if (n > 4) X.sec(st, d.i0); },
  },
  belge: {
    ad: 'Yırtık belge', ic: 'puzzle', gorev: { A: 'Parçaların yarısı sende. Kenar yazılarını {o.e} oku, yerini bulun.', B: 'Parçaların yarısı sende. Kenar yazılarını {o.e} oku, yerini bulun.' },
    gen(X, st) { const r = X.rng('lab' + st.id), z = st.zor || 1, cols = 3, rows = z > 2 ? 5 : z > 1 ? 4 : 3, n = cols * rows, own = r.shuffle(Array.from({ length: n }, (_, i) => i % 2 ? 'A' : 'B')), yer = r.shuffle(Array.from({ length: n }, (_, i) => i)); return { zor: z, cols, rows, n, s: r.int(1, 1e6), P: own.map((o, i) => ({ i, o, t: yer[i], x: (yer[i] % 5 + .5) / 5 + (r() - .5) * .06, y: Math.floor(yer[i] / 5) / Math.ceil(n / 5), r: z > 1 ? r.int(0, 3) : 0 })) }; }, dogru: () => false,
    hakem: (X, st, d) => d.P.every(p => X.lget(st, 'k.' + p.i)?.[3]), ipucu: () => ['Önce köşeleri ve üst satırı bulun: büyük harfle başlayan parça sol üsttedir.', 'Yarım kalan kelimeyi yüksek sesle okuyun; devamı ortağınızın parçalarından birinde.', 'Parçaların kenar kıvrımı komşusuna tam oturur. Yerine yaklaşan parça kendiliğinden kilitlenir.'],
    oyna(X, st, d, rol, n) { const p = d.P.find(q => (q.o === rol || (X.solo && !X.ctx.isBot)) && !X.lget(st, 'k.' + q.i)?.[3]); if (p && n > 1) X.lset(st, 'k.' + p.i, [0, 0, 0, 1]); },
  },
  ses: {
    ad: 'Ses kaydı', ic: 'audio-lines', gorev: { A: 'Uğultu ayarı sende. Ama göstergen {o.in} ayarını ölçüyor: onu yönlendir!', B: 'Cızırtı ayarı sende. Ama göstergen {o.in} ayarını ölçüyor: onu yönlendir!' }, temiz: { A: 'Kayıt tertemiz. Şimdi kulak verin: arkada başka bir ses var.', B: 'Kayıt tertemiz. Şimdi kulak verin: arkada başka bir ses var.' }, secim: 'Arkada ne duyuluyor?',
    gen(X, st) { const r = X.rng('lab' + st.id), z = st.zor || 1, f = () => { const v = r.range(.12, .88); return Math.abs(v - .5) < .14 ? v + (v < .5 ? -.2 : .2) : v; }; const kA = z > 1 ? ['a', 'c'] : ['a'], kB = z > 2 ? ['b', 'e'] : ['b'], hedef = {}, bas = {}; for (const k of [...kA, ...kB]) { hedef[k] = f(); bas[k] = .5; } const L = st.secenek.map((t, i) => ({ t, i })); return { zor: z, k: { A: kA, B: kB }, hedef, bas, tol: z > 2 ? .035 : .05, C: r.shuffle(L).map(o => ({ id: o.i, ad: o.t })) }; }, dogru: (X, st, d, v) => d.C[v]?.id === st.dogru,
    hakem(X, st, d) { if (!bekler(X, st) && kadran(X, st, d, Object.keys(d.hedef))) X.lset(st, 'temiz', 1); return false; },
    ipucu: (X, st, d) => [`Uğultu ayarı yaklaşık yüzde ${Math.round(d.hedef.a * 100)} olmalı.`, `Cızırtı ayarı yaklaşık yüzde ${Math.round(d.hedef.b * 100)} olmalı.`, `Kulağınız yanılmıyor: ${st.secenek[st.dogru].toLocaleLowerCase('tr-TR')}.`],
    oyna(X, st, d, rol, n) { if (!bekler(X, st)) { for (const k of d.k[rol]) if (!ayarla(X, st, d, k)) return; } else if (n > 6) X.sec(st, d.C.findIndex(c => c.id === st.dogru)); },
    denet(st, e) { if (!st.kayit) e('kayit yok'); if (!(st.secenek?.length >= 3)) e('secenek en az 3'); if (!st.secenek?.[st.dogru]) e('dogru geçersiz'); if (!SESLER.includes(st.arka)) e('arka sesi bilinmiyor: ' + st.arka); },
  },
  sifre: {
    ad: 'Şifre çözme', ic: 'key-round', gorev: { A: 'Şifreli not sende. İşaretleri sırayla {o.e} tarif et.', B: 'Şifre cetveli sende. {o.in} tarif ettiği işaretin harfine dokun.' },
    gen(X, st) { const r = X.rng('lab' + st.id), z = st.zor || 1, W = [...st.kelime.replace(/\s/g, '')], perm = r.shuffle(Array.from({ length: 30 }, (_, i) => i)).slice(0, 29), kay = z > 1 ? r.pick([1, 2, 3, -1, -2]) : 0; return { zor: z, W, perm, kay, isaret: W.map(c => perm[(ALFABE.indexOf(c) + kay + 29) % 29]), bosluk: [...st.kelime].reduce((a, c, i) => { if (c === ' ') a.push(i - a.length); return a; }, []) }; }, dogru: () => false,
    hakem(X, st, d) { const y = X.lget(st, 'h', []); if (y.length < d.W.length || y.some(c => !c)) return false; if (y.join('') === d.W.join('')) return true; const w = X.lget(st, 'y', 0) + 1, i = y.map((c, j) => c === d.W[j] ? c : ''); X.lset(st, 'y', w); X.lset(st, 'yl', [w, i.filter(c => !c).length]); X.lset(st, 'h', i); if (w % 2 === 0) X.kir(1, 'Şifre iki kez yanlış çözüldü'); return false; },
    ipucu: (X, st, d) => [d.kay ? `Kural: cetveldeki harfin alfabede ${Math.abs(d.kay)} ${d.kay > 0 ? 'öncesi' : 'sonrası'} yazılır.` : 'Şeklin içindeki işarete dikkat: nokta, çizgi ve çift çizgi başka harflerdir.', `İlk harf ${d.W[0]}, son harf ${d.W[d.W.length - 1]}.`, `Kelime: ${st.kelime}.`],
    oyna(X, st, d, rol, n) { if (rol !== 'B' && !(X.solo && !X.ctx.isBot)) return; if (X.solo && X.ctx.isBot) return; const y = X.lget(st, 'h', []).slice(), i = d.W.findIndex((_, j) => !y[j]); if (i >= 0 && n > 2) { while (y.length < i) y.push(''); y[i] = d.W[i]; X.lset(st, 'h', y); } },
    denet(st, e) { if (!st.kelime || [...st.kelime].some(c => c !== ' ' && !ALFABE.includes(c))) e('kelime yalnız büyük Türk alfabesi harfleri olmalı: ' + st.kelime); if ((st.kelime || '').replace(/\s/g, '').length > 9) e('kelime en çok 9 harf'); },
  },
  zaman: {
    ad: 'Zaman çizelgesi', ic: 'clock', gorev: { A: 'Tanıkların yarısı sende. Okuyup sırayı birlikte kurun.', B: 'Tanıkların yarısı sende. Okuyup sırayı birlikte kurun.' },
    gen(X, st) { const r = X.rng('lab' + st.id), ids = st.olaylar.map(o => o.id); let s = r.shuffle(ids); while (s.filter((x, i) => x === ids[i]).length > 1) s = r.shuffle(ids); return { ids, bas: s, ip: { A: st.ipucu.filter((p, i) => (p.kim || (i % 2 ? 'B' : 'A')) === 'A'), B: st.ipucu.filter((p, i) => (p.kim || (i % 2 ? 'B' : 'A')) === 'B') } }; }, dogru: (X, st, d, v) => v === d.ids.join(),
    ipucu: (X, st, d) => [`İlk olay: “${st.olaylar[0].m}”`, `Son olay: “${st.olaylar[st.olaylar.length - 1].m}”`, `Doğru sıra: ${st.olaylar.map(o => o.k || o.m).join(' → ')}`],
    oyna(X, st, d, rol, n) { const c = X.lget(st, 's', d.bas).slice(), i = d.ids.findIndex((x, j) => c[j] !== x); if (i < 0) { X.sec(st, c.join()); return; } if (n % 2 === (rol === 'A' ? 0 : 1) || (X.solo && !X.ctx.isBot)) { const j = c.indexOf(d.ids[i]); c.splice(i, 0, c.splice(j, 1)[0]); X.lset(st, 's', c); } },
    denet(st, e) { const ids = st.olaylar.map(o => o.id), K = st.ipucu.flatMap(p => p.k || []); let c = 0; const ok = p => K.every(([a, op, b]) => { const i = p.indexOf(a), j = p.indexOf(b); return op === '<' ? i < j : op === '|' ? j === i + 1 : op === '=' ? i + 1 === b : false; }); const per = (rest, p) => { if (c > 1) return; if (!rest.length) { if (ok(p)) { c++; if (p.join() !== ids.join()) c = 99; } return; } for (let i = 0; i < rest.length; i++) per([...rest.slice(0, i), ...rest.slice(i + 1)], [...p, rest[i]]); }; if (ids.length > 8) return e('en çok 8 olay'); per(ids, []); if (c !== 1) e('zaman ipuçları (k) sırayı tek türlü belirlemiyor: ' + st.id); for (const p of st.ipucu) if (!p.k) e('ipucunun k kuralı yok'); },
  },
  ayakizi: {
    ad: 'Ayak izi', ic: 'footprints', gorev: { A: 'İz sende. Cetveli topuktan buruna uzat, boyu ve deseni söyle.', B: 'Ayakkabılar sende. Boy cetvelini oku, desene ve aşınmaya bak.' }, secim: 'İz hangi ayakkabıdan?',
    // st.numara { kisi: no } ve st.desen (sıra no: ipucu listesi): rapor metninde geçen ölçüler çizimde de aynen çıksın diye; yazılmayanlar tohumdan gelir
    gen(X, st) {
      const r = X.rng('lab' + st.id), z = st.zor || 1, N = st.numara || {}, n0 = N[st.dogru], C = adaylar(X, st, z > 1 ? 8 : 6, r), i0 = C.findIndex(c => c.id === st.dogru), D = r.shuffle([0, 1, 2, 3, 4]), B = n0 ? [n0, ...r.shuffle([n0 - 2, n0 - 1, n0 + 1, n0 + 2]).slice(0, 2)] : r.shuffle([39, 40, 41, 42, 43, 44]).slice(0, 3), A = r.shuffle([0, 1, 2, 3]);
      if (st.desen != null) D.unshift(...D.splice(D.indexOf(st.desen), 1)); const t = { d: D[0], b: B[0], a: A[0] }, var2 = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1], [2, 0, 0], [0, 2, 0]]; let j = 0;
      C.forEach((c, i) => { const v = i === i0 ? [0, 0, 0] : var2[j++ % var2.length]; c.d = D[v[0]]; c.b = N[c.id] || B[v[1]]; c.a = A[v[2]]; if (i !== i0 && c.d === t.d && c.b === t.b && c.a === t.a) c.d = D[1]; });
      const cet = [...new Set(C.map(c => c.b))]; for (let k = 1; cet.length < 6; k++) for (const b of n0 ? [n0 + k, n0 - k] : [38 + k]) if (cet.length < 6 && !cet.includes(b)) cet.push(b);
      return { zor: z, C, i0, t, cet: cet.sort((a, b) => a - b), mm: t.b * 6.67 + 1 | 0, eg: (r() - .5) * .5 };
    }, dogru: ayni,
    ipucu: (X, st, d) => [`İzin boyu ${d.mm} mm: bu, ${d.t.b} numaradır.`, `Taban deseni ${['zikzak', 'kareli', 'enine çizgili', 'petek', 'yuvarlak'][d.t.d]}, aşınma ${['topuğun solunda', 'topuğun sağında', 'burnun solunda', 'burnun sağında'][d.t.a]}.`, `Üçüne birden uyan ayakkabı: ${d.C[d.i0].ad}.`],
    oyna(X, st, d, rol, n) { if (n > 4) X.sec(st, d.i0); },
    denet(st, e) { for (const [k, n] of Object.entries(st.numara || {})) if (!st.kisiler.includes(k) || !(n >= 35 && n <= 47)) e('numara kişisi kisiler içinde, değeri 35–47 olmalı: ' + k); if (st.numara && !st.numara[st.dogru]) e('numara verilirse doğru kişininki de yazılmalı'); if (st.desen != null && ![0, 1, 2, 3, 4].includes(st.desen)) e('desen 0–4'); },
  },
  kamera: {
    ad: 'Güvenlik kamerası', ic: 'camera', gorev: { A: 'Görüntü sende. {o.e} hangi düğmeyi ne yana çevireceğini söyle, plakayı oku.', B: 'Düğmeler ve araç kaydı sende. Görüntüyü yalnız {o} görüyor.' }, temiz: { A: 'Görüntü açıldı. Aracı ve okunan plakayı {o.e} tarif et.', B: 'Görüntü açıldı. {o.in} tarif ettiği aracı kayıtta bul.' }, secim: 'Görüntüdeki araç hangisi?',
    gen(X, st) { const r = X.rng('lab' + st.id), z = st.zor || 1, f = () => { const v = r.range(.1, .9); return Math.abs(v - .5) < .16 ? v + (v < .5 ? -.22 : .22) : v; }, hedef = { n: f(), k: f() }, bas = { n: .5, k: .5 }; if (z > 1) { hedef.h = f(); bas.h = .5; } const C = r.shuffle(st.araclar.map((a, i) => ({ ...a, id: i, ad: a.plaka }))); return { zor: z, hedef, bas, tol: z > 2 ? .045 : .06, C, i0: C.findIndex(c => c.id === st.dogru), a: st.araclar[st.dogru] }; }, dogru: ayni,
    hakem(X, st, d) { if (!bekler(X, st) && kadran(X, st, d, Object.keys(d.hedef))) X.lset(st, 'temiz', 1); return false; },
    ipucu: (X, st, d) => [`Netlik yüzde ${Math.round(d.hedef.n * 100)}, karşıtlık yüzde ${Math.round(d.hedef.k * 100)} dolayında görüntü açılır${d.hedef.h ? `, titreme yüzde ${Math.round(d.hedef.h * 100)}` : ''}.`, `Araç ${RENKAD[d.a.renk] || d.a.renk} renkli bir ${d.a.tip}.`, `Aranan plaka: ${d.a.plaka}.`],
    oyna(X, st, d, rol, n) { if (!bekler(X, st)) { if (rol === 'B' || (X.solo && !X.ctx.isBot)) for (const k in d.hedef) if (!ayarla(X, st, d, k)) return; } else if (n > 5) X.sec(st, d.i0); },
    denet(st, e) { if (!(st.araclar?.length >= 4)) e('en az 4 araç'); if (!st.araclar?.[st.dogru]) e('dogru geçersiz'); const t = st.araclar?.[st.dogru]; if (t) { const m = st.araclar.filter(a => a.renk === t.renk && a.tip === t.tip && [...a.plaka].every((c, i) => (st.gizli || []).includes(i) || c === t.plaka[i])); if (m.length !== 1) e('plaka + renk + tip tek aracı göstermiyor'); } for (const a of st.araclar || []) { if (!RENK[a.renk]) e('renk bilinmiyor: ' + a.renk); if (!TIP.includes(a.tip)) e('araç tipi bilinmiyor: ' + a.tip); } },
  },
  zehir: {
    ad: 'Zehir analizi', ic: 'flask', gorev: { A: 'Damlalık sende. Tepkimenin rengini {o.e} söyle.', B: 'Cetvel sende. Hangi çözeltinin en çok maddeyi eleyeceğini seç, söyle.' }, secim: 'Bardaktaki madde ne?',
    gen(X, st) { const r = X.rng('lab' + st.id), z = st.zor || 1, L = st.maddeler || ZEHIR, i0 = L.indexOf(st.dogru), R = 5; let T, t = 0; do { T = L.map(() => Array.from({ length: R }, () => r.int(0, 3))); t++; } while (t < 400 && (new Set(T.map(x => x.join())).size < L.length || !cozulur(T, i0, z > 1 ? 3 : 4))); return { zor: z, C: L.map((ad, i) => ({ id: i, ad })), i0, tb: T, R, hak: z > 1 ? 3 : 4 }; }, dogru: ayni,
    ipucu: (X, st, d) => { const b = cozulur(d.tb, d.i0, d.hak) || [0]; return [`En çok ayıran çözelti: ${b[0] + 1} numara.`, `Şu sırayla damlatın: ${b.map(x => x + 1).join(', ')}.`, `Sonuç: ${st.dogru}.`]; },
    oyna(X, st, d, rol, n) { const t = X.lget(st, 't', [0, []]), u = t[0] === X.tur(st) ? t[1] : [], b = cozulur(d.tb, d.i0, d.hak) || [0]; if ((rol === 'A' || (X.solo && !X.ctx.isBot)) && !(X.solo && X.ctx.isBot) && u.length < b.length) X.lset(st, 't', [X.tur(st), [...u, b[u.length]]]); else if (u.length >= b.length && n > 5) X.sec(st, d.i0); },
    denet(st, e) { if (!(st.maddeler || ZEHIR).includes(st.dogru)) e('dogru madde listede yok: ' + st.dogru); },
  },
  otopsi: {
    ad: 'Ölüm saati', ic: 'timer', gorev: { A: 'Ölçümler sende: beden ısısı, oda ısısı, giysi. {o.e} oku.', B: 'Soğuma cetveli sende. Hesabı {o.le} yap.' }, secim: 'Ölüm saati kaçtı?',
    gen(X, st) { const r = X.rng('lab' + st.id), ort = st.ortam ?? 20, hz = SOGUMA[ort], kalin = !!st.kalin, su = !!st.islak, k = hz * (kalin ? .5 : 1) * (su ? 2 : 1), sa = ((dk(st.bulunma) - dk(st.olum) + 1440) % 1440) / 60, t0 = dk(st.olum), n = r.int(1, 5), C = Array.from({ length: 8 }, (_, i) => { const s = st2(t0 + (i - n) * 30); return { id: s, ad: s }; }); return { zor: st.zor || 1, ort, kalin, su, hz, k, sa, isi: Math.round((37 - k * sa) * 10) / 10, C, i0: n }; }, dogru: ayni,
    ipucu: (X, st, d) => [`Beden 37 dereceden ${d.isi.toLocaleString('tr-TR')} dereceye düşmüş: fark ${(Math.round((37 - d.isi) * 10) / 10).toLocaleString('tr-TR')} derece.`, `Bu koşulda saatte ${d.k.toLocaleString('tr-TR')} derece soğur. Farkı buna bölün, bulunma saatinden geri gidin.`, `Ölüm saati: ${st.olum}.`],
    oyna(X, st, d, rol, n) { if (n > 4) X.sec(st, d.i0); },
    denet(st, e) { if (!SOGUMA[st.ortam ?? 20]) e('ortam 5, 10, 15, 20, 25 ya da 30 olmalı'); const d = LABS.otopsi.gen({ rng: () => Object.assign(() => .5, { int: a => a }) }, st); if (d.sa * 2 % 1) e('ölüm ile bulunma arası yarım saatin katı olmalı'); if (d.isi < d.ort + 2) e('beden ısısı ortamın altına iniyor; süreyi kısaltın'); },
  },
};
export const SOGUMA = { 5: 2, 10: 1.6, 15: 1.2, 20: 1, 25: .8, 30: .6 };
export const ZEHIR = ['Baldıran', 'Zakkum özü', 'Yüksük otu', 'Arsenik', 'Uyku ilacı', 'Kurtboğan', 'Metil alkol', 'Zararsız'];
export const RENK = { beyaz: '#dfe3ea', siyah: '#23262e', kirmizi: '#a8322e', mavi: '#2f5f9e', gri: '#8a8f99', yesil: '#3f7a56', sari: '#d6a935' };
export const RENKAD = { kirmizi: 'kırmızı', yesil: 'yeşil', sari: 'sarı' };
export const TIP = ['sedan', 'kamyonet', 'minibüs', 'motosiklet'];
export const SESLER = ['vapur', 'tren', 'saat', 'marti', 'yagmur', 'jenerator', 'kopek', 'cay', 'dalga', 'piyano', 'zil', 'ruzgar', 'motor'];
/** En kısa ayırt edici damla sırası (≤hak); yoksa null */
export function cozulur(T, i0, hak) { const R = T[0].length, all = Array.from({ length: R }, (_, i) => i), kal = s => T.filter((x, i) => i !== i0 && s.every(k => x[k] === T[i0][k])).length; const dene = (s, n) => { if (!kal(s)) return s; if (!n) return null; for (const k of all) if (!s.includes(k)) { const q = dene([...s, k], n - 1); if (q) return q; } return null; }; for (let n = 1; n <= hak; n++) { const q = dene([], n); if (q) return q; } return null; }
