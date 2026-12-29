// Masa Hokeyi: maç akışı, güçler, arayüz. Fizik ve ağ: engine.js · görüntü: gl.js + scene.js · akıl: brain.js · belge: docs/oyunlar/hockey.md
import { h, clamp, uid } from '../../core/util.js';
import { icon as ic, avatar } from '../../core/ui.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { createEngine, HZ, HL, GW, RM } from './engine.js';
import { createBrain, SKILL } from './brain.js';
import { createView } from './gl.js';
import { createScene, GUC, RENK, icon as gucIcon } from './scene.js';
import { createSound } from './sound.js';
import { SOZLER, SOZ_RAY, SPIKER } from './sozler.js';
import { setup } from './levels.js';
const HERE = new URL('./', import.meta.url).href, VAR = new URL('../../../assets/games/hockey/', import.meta.url).href;
if (!document.querySelector('link[data-hk]')) document.head.append(h('link', { rel: 'stylesheet', href: HERE + 'style.css', dataset: { hk: 1 } }));
const img = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => rej(new Error('görsel yok: ' + src)); i.src = src; });
const KMH = .62, pick = a => a[Math.random() * a.length | 0];

export default {
  create(ctx) {
    const me = ctx.role, peer = ctx.partnerRole, host = ctx.isHost || ctx.solo, P = {}; for (const o of setup.options) P[o.key] = o.items.some(i => i.v === ctx.params?.[o.key]) ? ctx.params[o.key] : o.def;
    const sahne = P.sahne, guclu = P.guc === 'acik', hedef = P.hedef, turHedef = P.tur > 1 ? 2 : 1, sh = ctx.shared, sakin = !!local.get('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches, ad = r => ctx.players[r]?.name || 'Partnerin';
    const cv = h('canvas.hk'), snd = createSound(ctx.audio); let V, S, eng, live = false, bitti = false, ap = null, bot = null, dpr = Math.min(2, devicePixelRatio || 1);
    // ---------- arayüz ----------
    const sM = h('div.hk-s.m', '0'), sP = h('div.hk-s.p', '0'), tur = h('div.hk-t'), orta = h('div.hk-o', h('span', `${hedef} gol`), P.tur > 1 && tur), an = h('div.hk-an', h('span')), efM = h('div.hk-e.m'), efP = h('div.hk-e.p'), ipE = h('div.hk-g', h('span')), par = h('div.hk-f', ic('hand', 28)), vin = h('div.hk-v'), rep = h('div.hk-r', h('span', h('i'), 'TEKRAR')), bT = h('div.hk-bar.t'), bB = h('div.hk-bar.b'), km = h('div.hk-km'), avP = avatar({ ...ctx.partner, hue: peer === 'A' ? 'cyan' : 'pink' }, 36);
    const hud = h('div.hk-h', avatar({ ...ctx.me, hue: me === 'A' ? 'cyan' : 'pink' }, 36), sM, orta, sP, avP), adlar = h('div.hk-n', h('span', ctx.me.name), h('span', ctx.partner.name)), ui = h('div.hk-u', { style: { '--m': RENK[me].css, '--p': RENK[peer].css } }, vin, bT, bB, hud, adlar, an, efP, efM, ipE, par, km, rep);
    ctx.root.append(cv, ui); const at = createAtisma(ctx, { sozler: SOZLER, sure: 3300, capa: avP, capaYon: 'alt', y: 41 }); ctx.phrases(SOZ_RAY);
    let anT = 0; const spiker = (k, v = {}, c) => { const t = performance.now(); if (t < anT || bitti) return; anT = t + 2300; const e = an.firstChild; e.textContent = (Array.isArray(k) ? pick(k) : k).replace(/\{(\w)\}/g, (_, x) => ad(v[x])); an.style.setProperty('--c', c || 'rgba(255,210,122,.75)'); an.classList.add('on'); clearTimeout(an.t); an.t = setTimeout(() => an.classList.remove('on'), 1900); };
    const ipler = local.get('hkIp', {}); let ipAcik = null; const ipucu = (k, metin, simge, ms = 5200) => { if ((ipler[k] || 0) >= 2 || ipAcik || ap) return; ipler[k] = (ipler[k] || 0) + 1; local.set('hkIp', ipler); ipAcik = k; ipE.firstChild.replaceChildren(ic(simge, 24), metin); ipE.classList.add('on'); clearTimeout(ipE.t); ipE.t = setTimeout(() => ipKapat(k), ms); }, ipKapat = k => { if (ipAcik !== k) return; ipAcik = null; ipE.classList.remove('on'); par.classList.remove('on'); };

    // ---------- maç durumu ----------
    // sk (yalnız kurucu yazar): {n ralli, at servis adımı, side, A, B, rA, rB, rs, done, lg gol sırası, ph, tn}
    const bos = () => ({ n: 0, at: 0, side: me, A: 0, B: 0, rA: 0, rB: 0, rs: [], done: [], lg: '', ph: 'oyun', tn: 0 }); let sk = bos(), n = 0; const gosterilen = new Set(), bekleyen = new Map(), st = { A: { hiz: 0, sut: 0, kur: 0 }, B: { hiz: 0, sut: 0, kur: 0 } };
    let ralli = 0, enRalli = 0, servisT = 0, heyecan = 0, anlar = [], kritik = 0, sonDuraklama = '', kayit = [], tekrar = null, golT = 0, kapanis = null;
    const skor = () => { const o = { A: sk.A, B: sk.B }; for (const [pid, con] of bekleyen) if (!sk.done.includes(pid)) o[con === 'A' ? 'B' : 'A']++; return o; };
    const hudCiz = () => { const s = skor(); for (const [e, r, w] of [[sM, me, 'me'], [sP, peer, 'op']]) { const v = String(s[r]); if (e.textContent !== v) { const art = +v > +e.textContent; e.textContent = v; if (art) { e.classList.remove('zip'); void e.offsetWidth; e.classList.add('zip'); S?.digit(w); } } } if (P.tur > 1) tur.replaceChildren(...Array.from({ length: 3 }, (_, i) => h('i', { class: sk.rs[i] ? (sk.rs[i].A > sk.rs[i].B ? 'A' : 'B') : '' }))); };
    const yaz = o => { const v = { ...sk, ...o }; sh.set('sk', v); skAl(v); };
    /** Kurucu: yeni servis */
    const servis = (side, gecik = 1.25) => { if (!host || bitti) return; yaz({ n: sk.n + 1, at: Math.round((ctx.time() + gecik) * HZ), side, ph: 'oyun' }); };
    /** Golü henüz işlenmemiş disk var mı? (gösterim geriden geldiği için p.fin tek başına yetmez) */
    const canli = () => [...eng.pucks.values()].some(p => !sk.done.includes(p.id)); let srvNo = 0, bosta = 0;
    /** Emniyet: masada oynanacak disk kalmadıysa yeniden servis */
    const bekci = dt => { if (!host || bitti || sk.ph !== 'oyun' || !sk.n || eng.tick < sk.at || canli()) { bosta = 0; return; } if ((bosta += dt) > 4.5) { bosta = 0; servis(sk.lg ? (sk.lg.at(-1) === 'A' ? 'B' : 'A') : sk.side); } };
    function golYaz(pid, con) { // kurucu: golü bir kez işle
      const pn = parseInt(pid); if (!host || sk.done.includes(pid) || sk.ph !== 'oyun' || pn > sk.n || pn < Math.max(sk.n - 1, sk.nb || 0)) return; const w = con === 'A' ? 'B' : 'A', o = { A: sk.A, B: sk.B, done: [...sk.done, pid].slice(-8), lg: sk.lg + w }; o[w]++; o.st = st; let son = null;
      if (o[w] >= hedef) { o.rs = [...sk.rs, { A: o.A, B: o.B }]; const rk = 'r' + w; o[rk] = sk[rk] + 1; o.ph = o[rk] >= turHedef ? 'bitti' : 'ara'; son = o.ph; o.tn = tk?.n || 0; } yaz(o);
      if (son === 'bitti') { kapanis = ctx.after(sakin ? 2600 : 6100, bitir); return; } if (son === 'ara') { ctx.after(5200, () => { if (sk.ph !== 'ara') return; yaz({ A: 0, B: 0, lg: '', nb: sk.n + 1 }); servis(con, 1.6); }); return; }
if (pn < sk.n) return; // kopmadan hemen önce yenen gol: sayı yazılır, yeni servis zaten açık
      const no = ++srvNo; ctx.after(2300, () => { if (no === srvNo && sk.n === pn && !canli()) servis(con); }); // çift diskte öteki disk oyunda kalır
    }
    function bitir() {
      if (!host) return; const w = sk.rA > sk.rB ? 'A' : 'B', son = sk.rs[sk.rs.length - 1] || { A: 0, B: 0 }, pts = P.tur > 1 ? { A: sk.rA, B: sk.rB } : son, sa = { ...st.A }, sb = { ...st.B }, o = sh.get('st'); if (o && !ctx.solo) Object.assign(me === 'A' ? sb : sa, o); const L = w === 'A' ? 'B' : 'A';
      ctx.finish({ winner: w, points: pts, rounds: P.tur > 1 ? sk.rs : undefined, stats: [{ label: 'En hızlı (km/sa)', value: `${Math.round(sa.hiz * KMH)} – ${Math.round(sb.hiz * KMH)}` }, { label: 'Kurtarışlar', value: `${sa.kur} – ${sb.kur}` }, { label: 'Kaleye şut', value: `${sa.sut} – ${sb.sut}` }, { label: 'En uzun ralli', value: `${enRalli} vuruş` }], text: pts[L] === 0 ? 'Kalesini gole kapattı. Bu skor yıllarca anlatılır.' : pts[w] - pts[L] === 1 ? 'Son gole kadar nefesler tutuldu.' : undefined });
    }
    const sKritik = () => { const s = skor(), m = r => s[r] === hedef - 1 && sk['r' + r] === turHedef - 1; return (m(me) ? 1 : 0) | (m(peer) ? 2 : 0); };
    /** İki telefonda da: gol anı (kendi gösterdiği anda), bir kez */
    function golGoster(pid, con, p) {
      if (gosterilen.has(pid)) return; gosterilen.add(pid); if (bitti || (sk.ph !== 'oyun' && !sk.done.includes(pid))) return; // tur bittikten sonra öteki disk sayılmaz
      bekleyen.set(pid, con); const w = con === 'A' ? 'B' : 'A', benim = w === me, x = p ? p.s.x : 0, side = con === me ? -1 : 1, c = RENK[w], kendi = p?.last === con, s = skor(), hizli = performance.now() - servisT < 3400, tek = S.C[w].ui; golT = performance.now(); enRalli = Math.max(enRalli, ralli);
      S.goal(x, side, tek); snd.play('korna', { vol: .55, pitch: benim ? 1 : .84, gap: 600 }); snd.play(benim || ctx.solo ? 'cosku' : 'cosku', { vol: benim ? .9 : .62, when: .08, gap: 900 }); snd.play('smac', { vol: .9, pitch: .7 }); ctx.haptic(benim ? [30, 40, 60, 40, 90] : [90, 50, 40]); heyecan = 1; hudCiz(); at.kapat();
      const mac = sk.ph === 'bitti' || (sk.ph === 'oyun' && s[w] >= hedef && sk['r' + w] >= turHedef - 1), /* 'ara': tur zaten yazıldı, maç sürüyor */ turB = s[w] >= hedef, lg = sk.done.includes(pid) ? sk.lg : sk.lg + w;
      at.duyur(kendi ? 'KENDİ KALESİNE!' : 'GOL!', { kim: w, alt: turB ? `${s.A} – ${s.B}` : kendi ? `Teşekkürler {kim}`.replace('{kim}', ad(con)) : hizli ? 'Göz açıp kapayana kadar!' : `${s[me]} – ${s[peer]}`, sure: 1350, sessiz: true });
      ctx.after(900, () => { const l = lg.length; if (mac) return; if (turB) at.an('tur', { kim: w, onem: true }); else if (kendi) at.an('kendi', { kim: con, onem: true }); else if (kritikSonra()) at.an(sKritik() === 3 ? 'altin' : 'macTopu', { kim: w, onem: true }); else if (l > 2 && lg.slice(-3) === w + w + w) at.an('seri', { kim: w, onem: true }); else if (s.A === s.B) at.an('esit', { kim: w, onem: true }); else if (hizli) at.an('hizliGol', { kim: w, onem: true }); else { const a = anlar.pop(); if (a && Math.random() < .55) at.an(a.k, { kim: a.kim, onem: true }); else at.an('gol', { kim: w, onem: true }); } anlar = []; });
      if (turB && !mac) ctx.after(1700, () => at.duyur('TUR BİTTİ', { kim: w, alt: `${ad(w)} turu aldı`, sure: 1500 }));
      if (mac) { bitti = true; ap && (ap.dur = true); ctx.audio.stopMusic?.(.6); snd.play('cosku', { vol: .8, when: 1.2, pitch: .96, gap: 0 }); vin.classList.remove('on'); if (!sakin) ctx.after(1500, () => tekrarla(x, side, tek)); else ctx.after(900, () => at.duyur(benim ? 'KAZANDIN!' : 'MAÇ BİTTİ', { kim: w, alt: `${ad(w)} kazandı` })); if (host && (s[me === w ? peer : me] === 0)) fotoIste = `${ad(w)} masa hokeyinde ${s.A} – ${s.B} kazandı, kalesi hiç açılmadı`; }
      if (!host) sh.set('st', st[me]);
    }
    const kritikSonra = () => sKritik();
    let fotoIste = null; function foto() { const t = fotoIste; fotoIste = null; try { const c = document.createElement('canvas'); c.width = 420; c.height = 560; const k = 420 / cv.width; c.getContext('2d').drawImage(cv, 0, -(cv.height * k - 560) * .35, 420, cv.height * k); ctx.memory({ title: 'Buzda sıfır çekti', text: t, image: c.toDataURL('image/webp', .82), key: uid(6) }); } catch (e) { console.warn(e); } }
    /** Maçı bitiren golün ağır çekim tekrarı (yalnız görüntü) */
    function tekrarla(x, side, c) { if (kayit.length < 10) return; const son = kayit.golde || kayit[kayit.length - 1].t; tekrar = { t: son - 1.25, son, x, side, c, fr: kayit.slice(), bas: performance.now() }; rep.classList.add('on'); bT.style.height = 'calc(var(--st) + 70px)'; bB.style.height = 'calc(var(--sb) + 52px)'; hud.style.opacity = adlar.style.opacity = 0; efM.replaceChildren(); efP.replaceChildren(); snd.play('servis', { vol: .5, pitch: .6 }); }
    function tekrarBitti() { const c = tekrar; tekrar = null; V.cam(1, 0, 0); S.goal(c.x, c.side, c.c); snd.play('smac', { vol: .9, pitch: .55 }); snd.play('korna', { vol: .4, pitch: .8 }); ctx.haptic([40, 40, 80]); rep.classList.remove('on'); bT.style.height = bB.style.height = 0; hud.style.opacity = adlar.style.opacity = 1; const w = c.side > 0 ? me : peer; at.duyur(w === me ? 'KAZANDIN!' : 'MAÇ BİTTİ', { kim: w, alt: `${ad(w)} buzun hâkimi`, sure: 1700 }); fotoIste && ctx.after(120, () => { if (fotoIste) cekim = true; }); }
    let cekim = false;

    // ---------- güçler ----------
    // tk (kurucu): {n,k,x,y,at} A'nın çerçevesinde · al/<n>: {k,w,t} diskin o anki sahibi yazar · dw/<n>: duvar kırıldı (duvarın sahibi yazar)
    let tk = null, tkNext = 6.5, torba = [], fxl = [], wallHp = { [me]: 0, [peer]: 0 }; const yon = me === 'A' ? 1 : -1, jet = ctx.rng('guc');
    const aktif = (k, w) => fxl.find(e => e.k === k && e.w === w && e.n > sk.tn), kalan = e => GUC[e.k].sure - (eng.tick - e.t) / HZ;
    function tkKur(v) { tk = v; eng.setToken(v ? { n: v.n, k: v.k, x: v.x * yon, y: v.y * yon, t: v.at, done: !!sh.get('al/' + v.n) } : null); if (v && !sh.get('al/' + v.n)) ipucu('guc', 'Diski simgeye çarptır, güç senin olsun', 'zap'); }
    function tkDongu() { if (!host || !guclu || bitti || sk.ph !== 'oyun' || !live) return; const t = ctx.time(); if (tk && !sh.get('al/' + tk.n) && t < tk.at / HZ + 12) return; if (tk && tk.n && !tk.bitis) { tk.bitis = t; tkNext = t + jet.range(4, 7); } if (t < tkNext) return; if (!torba.length) torba = jet.shuffle(['dev', 'cift', 'duvar', 'hiz', 'dar', 'hayalet']); let k = torba.pop(); if (k === 'cift' && eng.pucks.size > 1) k = 'dev'; const v = { n: (tk?.n || 0) + 1, k, x: jet.int(-30, 30), y: jet.pick([0, 0, -22, 22]), at: Math.round((t + .3) * HZ) }; sh.set('tk', v); tkKur(v); }
    function aldi(no, v, uzak) { if (!v || fxl.some(e => e.n === no)) return; const G = GUC[v.k]; if (!G) return; if (tk?.n === no && eng) { const q = tk; S.pick(q.x * yon, q.y * yon, G.renk); eng.setToken(null); } snd.play('guc', { vol: .7, pitch: v.w === me ? 1 : .82 }); if (v.w === me) ctx.haptic([12, 30, 26]); if (!uzak || eng.tick - v.t < HZ * 14) { fxl = fxl.filter(e => !(e.k === v.k && e.w === v.w)); fxl.push({ ...v, n: no }); if (v.k === 'duvar') wallHp[v.w] = 3; } anT = 0; spiker(v.w === me ? `${G.ad}! ${G.alt}` : v.k === 'hayalet' ? 'Dikkat, disk görünmez oldu!' : `${ad(v.w)}: ${G.ad}`, {}, G.renk); anlar.push({ k: v.k === 'cift' ? 'cift' : 'guc', kim: v.w }); ipKapat('guc'); efCiz(); }
    function efCiz() { for (const [box, w] of [[efM, me], [efP, peer]]) { const l = fxl.filter(e => e.w === w && GUC[e.k].sure && e.n > sk.tn && kalan(e) > 0 && (e.k !== 'duvar' || wallHp[w] > 0)), key = l.map(e => e.n).join(); if (box.key !== key) { box.key = key; box.replaceChildren(...l.map(e => { const c = h('canvas', { width: 36, height: 36 }), g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; gucIcon(g, e.k, 3, 3, 30); const el = h('div.hk-c', { style: { '--c': GUC[e.k].renk } }, h('i', c), h('b', GUC[e.k].ad)); el.ef = e; return el; })); } for (const el of box.children) el.style.setProperty('--k', clamp(kalan(el.ef) / GUC[el.ef.k].sure).toFixed(3)); } }
    function guclerUygula() { fxl = fxl.filter(e => !GUC[e.k].sure || kalan(e) > -.1).filter(e => GUC[e.k].sure); const f = eng.field, on = (k, w) => { const e = aktif(k, w); return e && kalan(e) > 0; }, y = (a, b) => a + (b - a) * .14; eng.mine.r = y(eng.mine.r, on('dev', me) ? 12.4 : RM); eng.foe.r = y(eng.foe.r, on('dev', peer) ? 12.4 : RM); eng.mine.boost = on('hiz', me) ? 1 : 0; eng.foe.boost = on('hiz', peer) ? 1 : 0; f.g0 = on('dar', me) ? 14 : GW; f.g1 = on('dar', peer) ? 14 : GW; for (const w of [me, peer]) if (!on('duvar', w)) wallHp[w] = 0; f.w0 = wallHp[me]; f.w1 = wallHp[peer]; }
    const duvarKir = w => { wallHp[w] = 0; S.shatter(0, (w === me ? -1 : 1) * 88); snd.play('kirik', { vol: .8 }); ctx.haptic(w === me ? [30, 30, 30] : 14); anlar.push({ k: 'buz', kim: w === me ? peer : me }); spiker('Buz duvarı tuzla buz!', {}, GUC.duvar.renk); };

    // ---------- motor olayları ----------
    const glow = { mine: 0, foe: 0, pm: 0, pf: 0 }, son = { hit: 0, wall: 0 };
    const on = {
      hit(p, by, pow) {
        const s = p.s, v = Math.hypot(s.vx, s.vy), m = by === me ? eng.mine : eng.foe, k = clamp(pow / 420), dx = s.x - m.x, dy = s.y - m.y, d = Math.hypot(dx, dy) || 1, t = performance.now(), my = by === me, guclu_ = v > 300; if (pow < 5 && !guclu_) return; glow[my ? 'mine' : 'foe'] = Math.max(glow[my ? 'mine' : 'foe'], .3 + k); glow[my ? 'pm' : 'pf'] = Math.max(.3, k); if (t - son.hit < 45 && k < .3) return; son.hit = t; if (t - (son['r' + by] || 0) > 220) { ralli++; son['r' + by] = t; } heyecan = Math.min(1, heyecan + .05 + k * .12);
        S.spark(s.x - dx / d * 5, s.y - dy / d * 5, dx / d, dy / d, Math.max(.12, k), S.C[by].ui); snd.play(k > .55 ? 'smac' : 'tok', { vol: .28 + k * .75, pitch: k > .55 ? .95 + Math.random() * .12 : .9 + k * .3 + Math.random() * .1, pan: s.x / 70 }); if (my) ctx.haptic(k > .55 ? 26 : k > .2 ? 14 : 7); if (guclu_) { S.wave(s.x, s.y, .7); S.shakeBy(2 + k * 4, 0, my ? -4 : 4); }
        if (my || ctx.solo) { const q = st[by]; q.hiz = Math.max(q.hiz, v); const ileri = (my ? s.vy : -s.vy); if (ileri > 170) q.sut++; const gelen = my ? -p.inv : p.inv, y = my ? s.y : -s.y; if (gelen > 175 && y < -58) { q.kur++; } }
        const gelen = my ? -p.inv : p.inv, yer = my ? s.y : -s.y; if (gelen > 220 && yer < -62) { S.ring(s.x, s.y, 22, S.C[by].ui, .4); snd.play('alkis', { vol: .5, gap: 2500 }); spiker(SPIKER.kurtaris, { o: by }, RENK[by].css); anlar.push({ k: 'kurtaris', kim: by }); } else if (v > 372 && ralli > 1) { kmGoster(p, v, by); if (Math.random() < .3) { spiker(SPIKER.fuze, { k: by }, RENK[by].css); anlar.push({ k: 'fuze', kim: by }); } } if (ralli === 14 || ralli === 26) { spiker(SPIKER.ralli); snd.play('alkis', { vol: .55, gap: 2000 }); }
        p.bantN = 0; if (my) ipKapat('vur');
      },
      wall(p, x, y) { const v = Math.hypot(p.s.vx, p.s.vy), k = clamp(v / 380), t = performance.now(); if (v < 14 || t - son.wall < 30) return; son.wall = t; p.bantN = (p.bantN || 0) + 1; const nx = Math.abs(x) > 44 ? -Math.sign(x) : 0, ny = Math.abs(y) > 99 ? -Math.sign(y) : 0; S.pulse(x, y, .25 + k * .9, p.last ? S.C[p.last].ui : [1, .9, .7]); S.spark(x - nx * 5, y - ny * 5, nx || .01, ny, k * .5, S.T.ac); if (k > .5) S.wave(x, y, k * .55); snd.play('bant', { vol: .16 + k * .6, pitch: .86 + k * .24 + Math.random() * .06, pan: x / 60 }); },
      post(p, x, y) { S.spark(x, y, 0, -Math.sign(y), .8, [1, .9, .6]); S.pulse(x, y, 1.3, [1, .85, .5]); S.ring(x, y, 20, [1, .85, .5], .4); snd.play('direk', { vol: .85, pan: x / 60, gap: 160 }); const v = Math.hypot(p.s.vx, p.s.vy); if (performance.now() - (son.direk || 0) > 700) { son.direk = performance.now(); if (v > 90) { snd.play('ooo', { vol: .8, when: .06, gap: 1500 }); spiker(SPIKER.direk); if (p.last) anlar.push({ k: 'direk', kim: p.last }); heyecan = 1; S.shakeBy(4); } } },
      ice(p, w, tahmin) { S.spark(p.s.x, p.s.y, 0, w === me ? 1 : -1, .7, [.7, .95, 1]); S.wave(p.s.x, p.s.y, .8); snd.play('catlak', { vol: .7, gap: 90 }); if (tahmin) return; wallHp[w] = Math.max(w === me || ctx.solo ? 0 : 1, wallHp[w] - 1); if (!wallHp[w] && (w === me || ctx.solo)) { const e = aktif('duvar', w); if (e) sh.set('dw/' + e.n, w); duvarKir(w); } },
      goal(p, con) { if (con === me || ctx.solo) { golGoster(p.id, con, p); if (host) golYaz(p.id, con); else sh.set('gB', [...(sh.get('gB') || []), p.id].slice(-6)); } else golGoster(p.id, con, p); },
      pick(t, w, p) { const no = t.n; if (sh.get('al/' + no)) return; if (t.k === 'cift') eng.split(p.id, `${sk.n}x${no}`); sh.set('al/' + no, { k: t.k, w, t: eng.tick }); aldi(no, sh.get('al/' + no)); },
      split(x, y) { S.ring(x, y, 30, [1, .82, .46], .5); snd.play('guc', { vol: .4, pitch: 1.4, gap: 200 }); },
      stall(p, w) { spiker(SPIKER.oyalanma, { k: w }); anlar.push({ k: 'oyalanma', kim: w }); if (w === me) { ctx.haptic([20, 60, 20]); ipucu('vur', 'Oyalanma! Birazdan masa diski karşıya iter', 'timer', 2600); } },
      cross(p) { if (p.bantN >= 2) anlar.push({ k: 'bant', kim: p.last || me }); },
    };
    function kmGoster(p, v, by) { const o = V.pt(p.s.x, p.s.y, 6); km.replaceChildren(String(Math.round(v * KMH)), h('small', 'km/sa')); km.style.setProperty('--c', RENK[by].css); const x = clamp(o[0], 60, V.w - 60), y = Math.max(150, o[1] - 34); km.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,0) scale(.5)`, opacity: 0 }, { transform: `translate(${x}px,${y - 14}px) translate(-50%,0) scale(1.12)`, opacity: 1, offset: .25 }, { transform: `translate(${x}px,${y - 40}px) translate(-50%,0) scale(1)`, opacity: 0 }], { duration: 850, easing: 'ease-out' }); }

    eng = createEngine({ me, ice: sahne, solo: ctx.solo, on });
    // ---------- ortak kayıt ----------
    function skAl(v) {
      if (!v) return; const eski = sk; sk = v; for (const [pid] of [...bekleyen]) if (sk.done.includes(pid) || parseInt(pid) < sk.n || sk.ph !== 'oyun') bekleyen.delete(pid);
      for (const [i, pid] of sk.done.entries()) if (!gosterilen.has(pid) && live) { const w = sk.lg[sk.lg.length - sk.done.length + i]; if (!w) { gosterilen.add(pid); continue; } setTimeout(() => golGoster(pid, w === 'A' ? 'B' : 'A', null), 500); }
      if (v.n > n) { n = v.n; if (live) servisKur(eski); } hudCiz();
    }
    function servisKur() { eng.serve(sk.n, sk.at, sk.side); S.clear(); ralli = 0; anlar = []; const bek = Math.max(0, sk.at / HZ - ctx.time()); kritik = sKritik(); vin.classList.toggle('on', !!kritik); servisT = performance.now() + bek * 1000; snd.play('servis', { vol: .7, when: Math.max(0, bek - .35) }); at.kapat(); ctx.after(bek * 1000, () => { at.kapat(); });
      if (kritik && kritik !== servisKur.k) { ctx.after(150, () => at.duyur(kritik === 3 ? 'ALTIN GOL' : 'MAÇ SAYISI', { ton: 'altin', alt: kritik === 3 ? 'Atan kazanır!' : `${ad(kritik === 1 ? me : peer)} bir gol uzakta`, sure: 1150 })); ctx.audio.music(VAR + 'gergin.ogg', { vol: .5, fade: .8 }); } servisKur.k = kritik;
      if (!kritik) spiker(SPIKER.servis, { k: sk.side }, RENK[sk.side].css); if (sk.side === me) ctx.after(bek * 1000 + 300, () => ipucu('vur', 'Disk sende! Hızla it, karşı kaleye yolla', 'zap')); }
    ctx.onCleanup(sh.on('*', (k, v, uzak) => { if (!uzak || !eng) return; if (k === 'sk') { if (!host) skAl(v); } else if (k === 'gB') { if (host) for (const pid of v) golYaz(pid, peer); } else if (k === 'tk') { if (live) tkKur(v); } else if (k.startsWith('al/')) { if (live) aldi(+k.slice(3), v, true); } else if (k.startsWith('dw/')) { if (v !== me && wallHp[v]) duvarKir(v); } }));
    if (!ctx.solo) ctx.onState('p', k => { if (live) eng.receive(k, ctx.time()); });

    // ---------- dokunma ----------
    let pid = null, yol = 0, lx = 0, ly = 0; const git = e => { if (!V) return; const r = cv.getBoundingClientRect(), off = e.pointerType === 'mouse' ? 0 : 30 + 26 * Math.min(1.1, V.k), x = e.clientX - r.left, y = e.clientY - r.top, q = V.un(x, y - off); eng.mine.tx = q[0]; eng.mine.ty = q[1]; yol += Math.hypot(x - lx, y - ly); lx = x; ly = y; if (yol > 170) ipKapat('sur'); };
    ctx.listen(ctx.root, 'pointerdown', e => { if (!ctx.running || e.target.closest?.('button,.at-l')) return; pid = e.pointerId; const r = cv.getBoundingClientRect(); lx = e.clientX - r.left; ly = e.clientY - r.top; try { ctx.root.setPointerCapture(pid); } catch {} git(e); }); ctx.listen(ctx.root, 'pointermove', e => { if (e.pointerId === pid || (pid == null && e.pointerType === 'mouse' && ctx.running)) git(e); }); for (const k of ['pointerup', 'pointercancel']) ctx.listen(ctx.root, k, e => { if (e.pointerId === pid) pid = null; });
    ctx.listen(ctx.root, 'touchmove', e => e.preventDefault(), { passive: false });

    // ---------- kare ----------
    const probe = h('div', { style: { position: 'absolute', visibility: 'hidden', paddingTop: 'var(--st)', paddingBottom: 'var(--sb)' } }); ctx.root.append(probe);
    const boyut = () => { if (!V) return; const cs = getComputedStyle(probe); V.resize(ctx.root.clientWidth || 390, ctx.root.clientHeight || 844, parseFloat(cs.paddingTop) || 0, parseFloat(cs.paddingBottom) || 0, dpr); };
    const mirror = p => ({ id: p.id, x: -p.dx, y: -p.dy, vx: -p.s.vx, vy: -p.s.vy, w: p.s.w }), duz = p => ({ id: p.id, x: p.dx, y: p.dy, vx: p.s.vx, vy: p.s.vy, w: p.s.w }); let txT = 0, yavas = 0, kare = 0; const F = { mine: { glow: 0, pop: 0 }, foe: { glow: 0, pop: 0 }, pucks: [], score: [0, 0], token: null, fx: {}, kritik: 0 };
    function akil(dt) {
      const ps = [...eng.pucks.values()].filter(p => !p.fin && eng.tick >= p.at);
      if (ap && !ap.dur) { const q = ap.b.think(dt, { pucks: ps.map(duz), me: eng.mine, foe: eng.foe, field: eng.field }); eng.mine.tx = q.x; eng.mine.ty = q.y; }
      if (bot && !bitti) { const f = eng.field, m = eng.foe, q = bot.think(dt, { pucks: ps.map(mirror), me: { x: -m.x, y: -m.y, r: m.r }, foe: { x: -eng.mine.x, y: -eng.mine.y }, field: { ...f, g0: f.g1, g1: f.g0, w0: f.w1, w1: f.w0 } }); m.tx = -q.x; m.ty = -q.y; }
    }
    ctx.loop((dt, time) => {
      if (!V) return; const run = ctx.running && live; if (run) { guclerUygula(); akil(dt); eng.advance(time); bekci(dt); if (!ctx.solo) { const t = performance.now(); if (eng.urgent || t - txT > 28) { const u = eng.urgent; txT = t; ctx.state('p', eng.packet()); if (u) ctx.send('h', 0); } } heyecan = Math.max(0, heyecan - dt * .16); if (dt < .05) { yavas = yavas * .97 + dt * .03; if (++kare > 150 && yavas > .0225 && dpr > 1.2) { dpr = Math.max(1.15, dpr - .35); kare = 0; boyut(); } } if ((kare & 7) === 0 && !tekrar) efCiz(); }
      let R = null; if (tekrar) { tekrar.t += dt * (tekrar.t > tekrar.son - .42 ? .3 : .62); if (tekrar.t >= tekrar.son) tekrarBitti(); else { const a = tekrar.fr; let i = a.length - 1; while (i > 0 && a[i].t > tekrar.t) i--; const f0 = a[i], f1 = a[i + 1] || f0, u = clamp((tekrar.t - f0.t) / Math.max(.001, f1.t - f0.t)), L = (x, y) => x + (y - x) * u; R = { m: [L(f0.m[0], f1.m[0]), L(f0.m[1], f1.m[1])], f: [L(f0.f[0], f1.f[0]), L(f0.f[1], f1.f[1])], p: f0.p.map(p => { const q = f1.p.find(z => z.id === p.id) || p; return { ...p, x: L(p.x, q.x), y: L(p.y, q.y) }; }) }; const pk = R.p[0], e = clamp((performance.now() - tekrar.bas) / 900), z = 1 + .55 * e * e * (3 - 2 * e); pk && V.cam(z, pk.x * .7 * e, clamp(pk.y, -80, 80) * e); } }
      // görüntü durumu
      const gk = Math.exp(-dt * 6); for (const [o, k, q] of [[F.mine, 'mine', 'pm'], [F.foe, 'foe', 'pf']]) { const m = eng[k]; glow[k] *= gk; glow[q] *= Math.exp(-dt * 11); o.x = m.x; o.y = m.y; o.r = m.r; o.glow = glow[k]; o.pop = glow[q]; o.turbo = m.boost; } if (R) { F.mine.x = R.m[0]; F.mine.y = R.m[1]; F.foe.x = R.f[0]; F.foe.y = R.f[1]; }
      F.pucks.length = 0; let hiz = 0; const giz = fxl.find(e => e.k === 'hayalet' && kalan(e) > 0 && e.n > sk.tn); if (R) F.pucks.push(...R.p); else for (const p of eng.pucks.values()) { const v = eng.tick < p.at ? 0 : Math.hypot(p.s.vx, p.s.vy) * (p.own ? 1 : p.rate); if (!p.fin) hiz = Math.max(hiz, v); F.pucks.push({ id: p.id, x: p.dx, y: p.dy, v, last: p.last, fin: p.fin, drop: clamp((p.at - eng.tick) / HZ / .9), turbo: p.last && (p.last === me ? eng.mine.boost : eng.foe.boost) && v > 60, gizli: giz && giz.w === peer && p.y !== undefined ? 1 : giz && giz.w === peer, hayalet: giz && giz.w === me }); }
      if (run && !tekrar) { if (!bitti || !kayit.golde) { kayit.push({ t: time, m: [F.mine.x, F.mine.y], f: [F.foe.x, F.foe.y], p: F.pucks.filter(p => !p.fin || !bitti).map(p => ({ ...p, fin: false, gizli: false })) }); while (kayit.length && kayit[0].t < time - 2.4) kayit.shift(); } if (bitti && !kayit.golde) kayit.golde = time; }
      const s = skor(); F.score[0] = s[me]; F.score[1] = s[peer]; F.kritik = bitti ? 0 : kritik; const fw = eng.field; F.fx.w0 = fw.w0; F.fx.w1 = fw.w1; F.fx.g0 = fw.g0; F.fx.g1 = fw.g1; F.token = tk && live && !tekrar && !sh.get('al/' + tk.n) && time > tk.at / HZ && time < tk.at / HZ + 12 && sk.ph === 'oyun' ? { k: tk.k, x: tk.x * yon, y: tk.y * yon, age: time - tk.at / HZ, left: tk.at / HZ + 12 - time } : null; if (tk && !F.token && eng && time > tk.at / HZ + 12) eng.setToken(null);
      S.draw(F, dt); if (cekim) { cekim = false; foto(); } snd.update(run ? clamp(hiz / 380) : 0, heyecan);
      if (ipAcik === 'sur') { const m = eng.mine, t = performance.now() / 700, off = 30 + 26 * V.k, o = V.pt(Math.sin(t) * 22, m.y + Math.sin(t * 2) * 5); par.style.transform = `translate(${o[0]}px,${o[1] + off}px)`; if (pid == null && !ap) { eng.mine.tx = Math.sin(t) * 22; eng.mine.ty = -72 + Math.sin(t * 2) * 5; } }
    }, { always: true });

    return {
      async preload() { const [a, b, p, base, light] = await Promise.all([VAR + 'mallet-a.webp', VAR + 'mallet-b.webp', VAR + 'puck.webp', VAR + sahne + '.webp', VAR + sahne + '-isik.webp'].map(img)); await Promise.all([snd.load(), document.fonts?.load('800 100px "Baloo 2"').catch(() => {})]); V = createView(cv); boyut(); S = createScene(V, { a, b, p, base, light }, { me, sahne, sakin }); const ro = new ResizeObserver(boyut); ro.observe(ctx.root); ctx.onCleanup(() => ro.disconnect()); hudCiz(); },
      start({ resumed } = {}) {
        eng.advance(ctx.time()); live = true; snd.start(); ctx.audio.music(VAR + 'muzik.ogg', { vol: .42, fade: 1 }); if (ctx.solo) { bot = createBrain(ctx.params?.bot || 'orta'); eng.foe.max = (SKILL[ctx.params?.bot] || SKILL.orta).swing * 1.15; }
        if (guclu) ctx.every(500, tkDongu); const v = sh.get('sk');
        if (resumed && v) { sk = v; n = v.n; for (const pid of sk.done) gosterilen.add(pid); for (const k in sh.all()) if (k.startsWith('al/')) { const e = sh.get(k); if (e && GUC[e.k]?.sure && eng.tick - e.t < HZ * GUC[e.k].sure) { fxl.push({ ...e, n: +k.slice(3) }); if (e.k === 'duvar' && !sh.get('dw/' + k.slice(3))) wallHp[e.w] = 3; } } tk = sh.get('tk') || null; if (tk) tkKur(tk); hudCiz(); if (sk.st && host) { Object.assign(st.A, sk.st.A); Object.assign(st.B, sk.st.B); } if (sk.ph === 'bitti') { bitti = true; if (host) ctx.after(900, bitir); return; } if (host) { for (const pid of sh.get('gB') || []) if (!sk.done.includes(pid)) { gosterilen.add(pid); golYaz(pid, peer); if (sk.ph !== 'oyun') return; } if (sk.ph === 'ara') yaz({ A: 0, B: 0, lg: '', nb: sk.n + 1 }); servis(sk.side, 1.4); } else if (!host) at.duyur('DEVAM', { ton: 'altin', alt: 'Kaldığınız skordan', sure: 1100 }); return; }
        at.duyur('BUZA ÇIK!', { ton: 'altin', alt: `${hedef} golü bulan ${P.tur > 1 ? 'turu' : 'maçı'} alır`, sure: 1250 }); par.classList.add('on'); ipucu('sur', 'Parmağını sürükle; raket parmağının hemen üstünde', 'hand', 6500); if (ipAcik !== 'sur') par.classList.remove('on'); if (host) servis(ctx.rng('ilk').pick(['A', 'B']), 2.2); else { const q = sh.get('sk'); if (q) skAl(q); }
      },
      pause(why) { sonDuraklama = why; snd.stop(); pid = null; if (why !== 'end') at.kapat(); },
      resume() { snd.start(); if (sonDuraklama === 'net' && host && sk.ph === 'oyun' && !bitti) servis(canli() || !sk.lg ? sk.side : sk.lg.at(-1) === 'A' ? 'B' : 'A', 1.4); sonDuraklama = ''; },
      destroy() { snd.destroy(); clearTimeout(an.t); clearTimeout(ipE.t); V?.destroy(); },
      skor: () => P.tur > 1 ? { A: sk.rA, B: sk.rB } : { A: sk.A, B: sk.B },
      test: { autoplay(v = true, beceri = 'orta') { ap = v ? { b: createBrain(beceri) } : null; }, eng, get sk() { return sk; }, get fx() { return fxl; }, get view() { return V; }, get scene() { return S; }, coz(v) { dpr = v; kare = -1e9; boyut(); }, guc(k) { if (host) { torba.push(k); tkNext = 0; } }, durum: () => ({ sk: { ...sk }, tick: eng.tick, D: Math.round(eng.lag * 1000), stat: { undo: eng.stat.undo, takes: eng.stat.takes, jump: eng.stat.jump.slice() }, st, dpr, kare: yavas }) },
    };
  },
  createBot() { return { start() {}, pause() {}, resume() {}, destroy() {} }; }, // rakip raket oyuncunun kendi motorunda yürür: sıfır gecikme
};
