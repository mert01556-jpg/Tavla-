// Telepati Testi: iki telefonda eşzamanlı tahmin oyunu.
// Ortak sözlük: plan (A) · st {i,ph,t} (A) · r<i> tur sonucu (A) · p<i>A / p<i>B seçimler · bk / bA / bB / bet iddia (iddia.js) · n<i>A / n<i>B "devam" · hA / hB ipucu · finA / finB rapor okundu
import { h, uid, hash, clamp, rng, trUpper, fmt, ek, sigdir } from '../../core/util.js';
import { icon, avatar } from '../../core/ui.js';
import { byId, fill, iconUrl, CATS } from './bank.js';
import { easeAfter, buildPlan, wipeSeen, markSeen, complete, judge, tally, starsFor, titleFor, mult, KIND, MODS } from './plan.js';
import { flat, JOURNEY } from './levels.js';
import { store } from '../../core/store.js';
import { Dust, Fx, Pulse, C } from './fx.js';
import { reportView, memoryCard } from './report.js';
import { createAtisma } from '../../shared/atisma.js';
import { SOZ, PH } from './soz.js';
import { itirazAcik, itirazHak, yeminKart, ITS, kartSec, bilgi, puan, puanTur, bilYaz, bilBant, iddiaSec, senet, borcYaz } from './iddia.js';

if (!document.getElementById('tp-css')) document.head.append(h('link', { id: 'tp-css', rel: 'stylesheet', href: 'js/games/telepathy/style.css' }));
const other = r => r === 'A' ? 'B' : 'A', LET = 'ABCD';
const SAY = { ask: [['zap', 'Çok kolay!'], ['circle-help', 'Emin değilim…'], ['laugh', 'Bilmezsen yandın!']], hit: [['smile', 'Biliyordum!'], ['heart', 'Kalbim seninle'], ['badge-check', 'Kesinlikle!']], miss: [['laugh', 'Hadi canım!'], ['eye', 'Bunu not ettim'], ['heart', 'Yine de seviyorum']] };
const MISS = ['Sürpriz cevap!', 'Bunu da öğrendik', 'İlginç…', 'Not edildi!'], HIT = ['TELEPATİ!', 'AYNI KALP!', 'TEK SES!'];
export default {
  create(ctx) {
    const S = ctx.shared, me = ctx.role, boss = ctx.isHost || ctx.solo, pa = other(me), P = ctx.players, root = ctx.root, off = []; let plan = null, res = [], cur = '', dead = false, auto = null, tokens = null, bubT, warm = -1, hintOpen = null, lastTick = 0, popT, reported = false, wave = { A: 0, B: 0 }, goldT = 0;
    const q$ = i => plan.r[i].c || byId(plan.r[i].q), lv = flat[ctx.level - 1], vs = lv?.mode === 'iddia', at = createAtisma(ctx, { sozler: SOZ, y: 40, alt: 46 }); ctx.phrases?.(PH); if (vs) document.documentElement.classList.add('tp-bahis'); // sonuç ekranı kendi bahsini göstermesin, borç burada belli oldu
    // ---------- iskelet ----------
    const bg = h('canvas.tp-bg'), fxc = h('canvas.tp-fx'), beat = h('canvas'), l1 = h('b'), l2 = h('span'), avA = avatar(P.A, 40), avB = avatar(P.B, 40), head = h('header.tp-head', h('div.tp-av.a', avA, h('i')), h('div.tp-ht', l1, l2), h('div.tp-av.b', avB, h('i')));
    const chip = h('div.tp-role'), qt = h('h2'), qbox = h('div.tp-q', chip, qt), grid = h('div.tp-grid'), sec = h('div.tp-sec'), beatRow = h('div.tp-beat', beat, sec), strip = h('div.tp-strip'), mbar = h('i'), mpct = h('b', '%0'), mx = h('em'), ticks = h('div.tp-ticks'), meter = h('div.tp-meter', icon('heart', 21), h('span', 'UYUM'), h('div.tp-mb', mbar, ticks), mpct, mx);
    const duel = { A: h('b'), B: h('b'), bar: h('i'), ad: h('span') }, dmet = h('div.tp-duel', h('div.tp-dr', duel.A, h('div.tp-db', duel.bar, h('u', icon('swords', 15))), duel.B), h('div.tp-dn', icon('heart-handshake', 16), duel.ad)), chips = h('div.tp-chips'), hearts = h('div.tp-hearts'), bub = h('div.tp-bub'), foot = h('div.tp-foot', hearts, bub), talk = h('div.tp-talk'), low = h('div.tp-low', vs ? dmet : meter, chips, foot), stage = h('div.tp', head, qbox, grid, h('div.tp-mid', beatRow, strip), low, talk), pop = h('div.tp-pop'), wait = h('div.tp-wait', h('div.tp-shuf', h('i'), h('i'), h('i')), h('p', 'Kartlar karılıyor…'));
    root.append(bg, stage, fxc, pop, wait); root.classList.add('tp-root'); if (lv?.color) root.style.setProperty('--lc', lv.color);
    const dust = new Dust(bg, rng(7)), fx = new Fx(fxc), pulse = new Pulse(beat);
    const resize = () => { const w = root.clientWidth, H = root.clientHeight; if (!w) return; dust.size(w, H); fx.size(w, H); pulse.size(beatRow.clientWidth, beatRow.clientHeight); if (plan) fit(); };
    const ro = new ResizeObserver(resize); ro.observe(root); ro.observe(beatRow);
    const pos = (el, dx = .5, dy = .5) => { const a = el.getBoundingClientRect(), b = root.getBoundingClientRect(); return [a.left - b.left + a.width * dx, a.top - b.top + a.height * dy]; };
    const fit = () => { const box = qbox.clientHeight - chip.offsetHeight - 6; sigdir(grid.classList.contains('two') ? 32 : 26, 17, 1, s => { qt.style.fontSize = s + 'px'; }, () => qt.scrollHeight <= box); const t = grid.classList.contains('two') ? 29 : grid.classList.contains('who') ? 23 : 17; const L = [...grid.querySelectorAll('.tp-l')]; sigdir(t, 14, .5, t => { for (const e of L) e.style.fontSize = t + 'px'; }, () => !L.some(e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)); };
    const img = n => { const i = new Image(); i.src = iconUrl(n); return i; }, warmUp = i => { if (i <= warm || !plan?.r[i]) return; warm = i; const q = q$(i); for (const o of q.o) img(o[0]); if (q.ic) img(q.ic); };
    const sf = (n, o) => ctx.audio.sfx(n, o), tone = o => ctx.audio.tone?.(o);
    // ---------- zaman ----------
    /** Açılış süresi: tür ya da özellik ilk kez geliyorsa tanıtım, tür değiştiyse kısa künye */
    const fresh = i => { const e = plan.r[i], P0 = plan.r.slice(0, i); return { k: !P0.some(x => x.k === e.k), m: [...e.m].filter(c => !P0.some(x => x.m.includes(c))) }; }, tn = () => plan.n || plan.r.length, uzat = i => i >= tn(), intro = i => { if (uzat(i)) return 2.6; const f = fresh(i), b = plan.r[i - 1]; return f.k || f.m.length ? 2.4 : b.k !== plan.r[i].k || plan.r[i].s || (plan.r[i].m.includes('x') && !b.m.includes('x')) ? 1.25 : .75; };
    const st = () => S.get('st'), pick = (r, i = st()?.i) => S.get('p' + i + r), openAt = s => s.t + intro(s.i), dl = s => openAt(s) + (plan.r[s.i].T || 1e9);
    const REV = e => e.k === 'i' || e.k === 't' ? 4.2 : e.k === 'm' ? 4.8 : e.k === 'c' ? 7 : 6;
    // ---------- soru ekranı ----------
    const subj = e => e.k === 'k' || e.k === 'd' ? e.s : null;
    const guessing = e => e.k === 'c' ? pick(me)?.a != null : subj(e) && subj(e) !== me;
    const qText = e => { const q = q$(st().i), s = subj(e) || (e.k === 'c' ? (guessing(e) ? pa : me) : 'A'); return fill(q.q, P[s].name, P[other(s)].name); };
    const optText = (e, t) => { const s = subj(e) || (e.k === 'c' ? (guessing(e) ? pa : me) : 'A'); return fill(t, P[s].name, P[other(s)].name); };
    function roleChip(e) {
      const g = guessing(e); let ic, tx, cl;
      if (e.k === 't') [ic, tx, cl] = ['shuffle', 'FARKLI şıkları seçin!', 'warn']; else if (e.k === 'm') [ic, tx, cl] = ['users', 'Aynı kişiyi gösterin', 'both']; else if (e.k === 'b' || e.k === 'i') [ic, tx, cl] = ['heart-handshake', 'İkiniz aynı şıkkı bulun', 'both'];
      else if (g) [ic, tx, cl] = ['eye', `${ctx.ek('in')} cevabını tahmin et`, 'g' + pa]; else [ic, tx, cl] = ['heart', 'Kendin için cevapla', 'g' + me];
      chip.className = 'tp-role ' + cl; chip.replaceChildren(icon(ic, 17), h('span', tx)); if (g && chip.offsetWidth > qbox.clientWidth) chip.lastChild.textContent = 'Onun cevabını tahmin et';
    }
    function drawCards(e, anim) {
      const q = q$(st().i), two = e.k === 'i' || e.k === 't' || q.o?.length === 2, who = e.k === 'm'; grid.className = 'tp-grid' + (two ? ' two' : who ? ' who' : '') + (anim ? ' in' : '') + (e.m.includes('x') ? ' gold' : '');
      const mk = (i, art, t, c = '') => { const b = h('button.tp-card', { class: c, style: { '--i': i }, dataset: { i }, onclick: () => choose(i) }, h('span.tp-c0', h('em.tp-let', who ? '' : LET[i]), h('span.tp-art', art), h('span.tp-l', t)), h('span.tp-own'), h('span.tp-ok', icon('check', 18))); if (who) b.querySelector('.tp-let').remove(); return b; };
      grid.replaceChildren(...(who ? ['A', 'B'].map((r, i) => mk(i, avatar({ ...P[r] }, 148), P[r].name, 'p' + r)) : q.o.map((o, i) => mk(i, h('img', { src: iconUrl(o[0]), alt: '', draggable: false }), optText(e, o[1])))));
      if (two) grid.append(h('span.tp-or', e.k === 't' ? icon('shuffle', 21) : 'ya da'));
      if (who) grid.append(h('span.tp-qic', h('img', { src: iconUrl(q.ic), alt: '' })));
    }
    function enterAsk(s, anim) { at.kapat();
      const e = plan.r[s.i]; stage.className = 'tp ask k-' + e.k + (e.k === 'd' ? ' deep' : ''); stage.style.removeProperty('--talk'); tokens?.forEach(t => t.el.remove()); tokens = null; strip.replaceChildren(); talk.classList.remove('on'); pop.classList.remove('on'); hideHint(); setBub(null);
      roleChip(e); qt.textContent = qText(e); drawCards(e, anim); fit(); chipsFor('ask'); progress(); marks(); warmUp(s.i + 1); warmUp(s.i + 2); warm = Math.max(warm, s.i + 2);
      if (anim) { sf('swoosh', { vol: .6 }); qt.classList.remove('in'); void qt.offsetWidth; qt.classList.add('in'); }
      if (uzat(s.i)) { if (ctx.time() < openAt(s) - .3) { banner('intro', [h('img', { src: iconUrl('swords'), alt: '' }), h('b', s.i === tn() ? 'Uzatma!' : 'Son uzatma!'), h('span', `${ek(P.A.name, 'le')} ${P.B.name} eşit. Bu tur belirleyici: ikiniz de hem cevaplayın hem tahmin edin!`)], 2350); sf('go'); ctx.haptic.big(); } } else if (ctx.time() < openAt(s) - .3 && intro(s.i) > 1) { const K = KIND[e.k], f = fresh(s.i), M = f.m.map(c => vs && c === 'e' ? { ...MODS.e, how: 'Eminsen dokun: bilirsen 2 puan. Yanılırsan 1 puan onun!' } : MODS[c]), pic = (n, k) => h('img', { src: iconUrl(n), alt: '', class: k || '' }), row = M.map(m => h('div.tp-mr', pic(m.ic), h('p', h('b', m.name), m.how)));
        const sb = subj(e), mine = sb === me, who = sb && h('div.tp-mr.who' + sb, avatar(P[sb], 42), h('p', h('b', mine ? 'Bu soru sana!' : `${ctx.ek('in')} aklını oku!`), mine ? 'İçinden geçeni seç.' : 'Sence hangisini seçer?')), gold = e.m.includes('x');
        if (f.k || M.length) banner('intro', f.k ? [pic(K.ic), h('b', K.name), h('span', K.how), who, ...row] : [pic(M[0].ic), h('b', M[0].name), h('span', M[0].how), who, ...row.slice(1)], 2150); else banner('intro mini' + (sb ? ' role' : ''), sb ? [avatar(P[sb], 58), h('p', h('b', mine ? 'Bu soru sana!' : `${ctx.ek('in')} aklını oku!`), gold ? h('span', 'Altın tur: iki kat değerli') : null)] : [pic(gold ? 'star' : K.ic), h('b', gold ? 'Altın Tur' : K.name)], 1000); }
      if (S.get('h' + other(me))?.i === s.i) showHint(S.get('h' + pa));
    }
    // ---------- seçim ----------
    function choose(i) {
      const s = st(); if (!plan || !ctx.running || s?.ph !== 'ask') return; const e = plan.r[s.i], t = ctx.time(); if (t < openAt(s) - .25 || t > dl(s) + .3 || S.get('r' + s.i)) return; const p = { ...(pick(me) || {}) };
      if (e.k === 'c') { if (p.a == null) { p.a = i; S.set('p' + s.i + me, p); sf('ok', { vol: .7 }); ctx.haptic.tap(); chipsFor('ask'); flip(e); return; } if (p.g === i) return; p.g = i; } else { if (p.a === i) return; p.a = i; }
      S.set('p' + s.i + me, p); sf('pop'); tone({ freq: me === 'A' ? 523 : 659, type: 'sine', dur: .3, vol: .12 }); ctx.haptic.ok(); const card = grid.children[i], [x, y] = pos(card); fx.burst(x, y, 16, [C[me], '#ffffff'], 150); wave[me] = 1.6; marks(); if (e.k === 'c') chipsFor('ask');
    }
    /** Karşılıklı tur: yanlış dokunulduysa ilk adıma dön */
    function redo() { const s = st(), p = pick(me); if (s.ph !== 'ask' || p?.a == null || p.g != null) return; S.set('p' + s.i + me, {}); sf('back'); ctx.haptic.tap(); chipsFor('ask'); flip(plan.r[s.i]); }
    /** Karşılıklı tur: ikinci adım (partnerini tahmin et) */
    function flip(e) { grid.classList.add('flip'); setTimeout(() => { if (dead || st()?.ph !== 'ask') return; roleChip(e); qt.textContent = qText(e); drawCards(e, true); fit(); marks(); }, 170); }
    function sure() { const s = st(), e = plan.r[s.i], p = pick(me) || {}; if (s.ph !== 'ask' || !e.m.includes('e') || subj(e) === me) return; S.set('p' + s.i + me, { ...p, e: p.e ? 0 : 1 }); sf(p.e ? 'back' : 'heart'); ctx.haptic.ok(); if (!p.e) { const [x, y] = pos(chips.querySelector('.sure') || chips); fx.burst(x, y, 20, [C.G, C.B], 170); } chipsFor('ask'); }
    function marks() {
      const s = st(); if (!s || !plan) return; const e = plan.r[s.i], mp = pick(me), pp = pick(pa), mine = e.k === 'c' ? mp?.g : mp?.a, done = { [me]: complete(e, me, mp), [pa]: complete(e, pa, pp) };
      if (s.ph === 'ask') { for (const c of grid.querySelectorAll('.tp-card')) { const on = +c.dataset.i === mine; c.classList.toggle('mine', on); c.classList.toggle('m' + me, on); const own = c.querySelector('.tp-own'); const o = e.k === 'c' && mp?.a === +c.dataset.i && guessing(e); own.replaceChildren(...(o ? [h('i', 'Senin cevabın')] : [])); } grid.classList.toggle('picked', mine != null); }
      for (const r of ['A', 'B']) head.querySelector('.' + r.toLowerCase()).className = 'tp-av ' + r.toLowerCase() + (s.ph === 'ask' ? (done[r] ? ' ok' : ' think') : '');
      l1.textContent = `${uzat(s.i) ? 'Uzatma' : `${s.i + 1}/${tn()}`} • ${trUpper(KIND[e.k].name)}`; l1.classList.toggle('gold', e.m.includes('x'));
      const pn = P[pa].name; if (s.ph === 'ask') l2.textContent = done.A && done.B ? 'İki kalp de hazır…' : done[pa] ? `${pn} seçti, sıra sende` : done[me] ? `${ctx.ek('in')} cevabı bekleniyor…` : `${pn} seçiyor…`; bilRoz(); fitHead();
    }
    /** Avatar rozetleri: bu oyunda kaç cevabı bildi */
    const bilRoz = () => { const b = bilgi(plan, res); for (const r of ['A', 'B']) { const el = head.querySelector('.' + r.toLowerCase()); let u = el.querySelector('u'); if (!b[r][0]) { u?.remove(); continue; } if (!u) el.append(u = h('u')); if (u.textContent !== '' + b[r][0]) { u.textContent = b[r][0]; u.classList.remove('pop'); void u.offsetWidth; u.classList.add('pop'); } } };
    const fitHead = () => { for (const [e, m] of [[l1, 15.5], [l2, 14.5]]) { const y = e.textContent; if (e._y === y && e._w === innerWidth) continue; e._y = y; e._w = innerWidth; sigdir(m, 11.5, .5, s => { e.style.fontSize = s + 'px'; }, () => e.scrollWidth <= e.clientWidth); if (!e.clientWidth) e._y = null; } };
    // ---------- alt satırlar ----------
    function progress(anim) {
      if (vs) { const p = puan(plan, res), t = p.A + p.B; for (const r of ['A', 'B']) { if (anim && duel[r].textContent !== '' + p[r]) { duel[r].classList.remove('pop'); void duel[r].offsetWidth; duel[r].classList.add('pop'); } duel[r].textContent = p[r]; } duel.bar.style.width = (t ? 10 + 80 * p.A / t : 50) + '%'; const b = S.get('bet'); duel.ad.textContent = b ? 'İddia: ' + S.get('bk').c[b.i].ad : ''; }
      const t = tally(plan, res), g = plan.g, all = plan.r.reduce((s, e, i) => s + (res[i] ? res[i].w : e.m.includes('x') ? 2 : 1), 0), now = Math.round(t.sm / all * 100); mbar.style.width = now + '%'; mpct.textContent = '%' + now; root.classList.toggle('heat', t.streak >= 3); mx.textContent = t.streak >= 2 ? `×${String(mult(t.streak)).replace('.', ',')}` : ''; mx.className = t.streak >= 2 ? 'on' : ''; meter.classList.toggle('hot', t.streak >= 3);
      ticks.replaceChildren(...g.map((v, i) => v > 0 ? h('i', { class: t.n && now >= v ? 'on' : '', style: { left: v + '%' } }, icon('star', 13)) : null).filter(Boolean)); const i = st()?.i ?? 0;
      hearts.replaceChildren(h('span', 'Turlar'), ...plan.r.slice(0, Math.max(tn(), i + 1)).map((e, k) => { const r = res[k]; return h('i', { class: (r ? r.m === 1 ? 'y' : r.m > 0 ? 'h' : 'n' : k === i ? 'c' : '') + (e.m.includes('x') ? ' x' : '') + (anim && k === i ? ' pop' : '') }, icon('heart', 19)); })); return t;
    }
    function chipsFor(k) {
      const s = st(); if (!s || !plan) return; const e = plan.r[s.i], L = SAY[k], pickN = k === 'ask' ? [L[(s.i + (me === 'A' ? 0 : 1)) % 3], L[(s.i + (me === 'A' ? 1 : 2)) % 3]] : L, kids = [];
      const c = (ic, t, fn, cls = '') => h('button.tp-chip', { class: cls, onclick: ev => { fn(ev); } }, icon(ic, 17), h('span', t));
      if (k === 'ask' && e.m.includes('e') && subj(e) !== me) { const on = pick(me)?.e; kids.push(c('heart', on ? 'Eminim ×2' : 'Kalbim Emin', sure, 'sure' + (on ? ' on' : ''))); pickN.length = 1; }
      if (k === 'ask' && e.k === 'c' && pick(me)?.a != null && pick(me)?.g == null) { kids.push(c('undo-2', 'Cevabımı değiştir', redo, 'hint')); pickN.length = 1; }
      if (k === 'ask' && subj(e) && plan.mode !== 'derin') { if (subj(e) === me) { if (!S.get('h' + me)) kids.push(c('lightbulb', 'İpucu Ver', askHint, 'hint')); } else if (!S.get('h' + pa)) kids.push(c('lightbulb', 'İpucu İste', () => { cool(() => { ctx.send('say', { w: 1 }); setBub(me, 'Bir ipucu versene!'); }); }, 'hint')); }
      chips.replaceChildren(...pickN.map(([ic, t]) => c(ic, t, () => cool(() => { ctx.send('say', { t }); setBub(me, t); }))), ...kids);
    }
    let coolT = 0; const cool = f => { const n = performance.now(); if (n < coolT) return; coolT = n + 1100; sf('tap'); ctx.haptic.tap(); f(); };
    function setBub(who, text, ic, stay) { clearTimeout(bubT); if (!who) { foot.classList.remove('say'); return; } bub.className = 'tp-bub ' + who + (ic ? ' hint' : ''); const w = () => h('span.tp-wv', Array.from({ length: 7 }, (_, i) => h('i', { style: { '--i': i } }))); bub.replaceChildren(ic ? icon(ic, 22) : w(), h('p', h('b', (who === me && !ic ? 'Sen' : P[who].name) + ': '), `“${text}”`), ic ? '' : w()); foot.classList.add('say'); if (!stay) bubT = setTimeout(() => { if (hintNow()) showHint(S.get('h' + pa)); else foot.classList.remove('say'); }, 3200); }
    ctx.on('say', d => { if (!d) return; const t = d.w ? 'Bir ipucu versene!' : String(d.t || '').slice(0, 40); setBub(pa, t); sf('pop', { vol: .6 }); ctx.haptic(8); if (d.w) chips.querySelector('.hint')?.classList.add('call'); });
    // ---------- ipucu ----------
    const hintNow = () => { const x = S.get('h' + pa); return x && x.i === st()?.i && st()?.ph === 'ask'; };
    const showHint = x => setBub(pa, x.w, 'lightbulb', true);
    function askHint() {
      sf('tap'); const s = st(), q = q$(s.i); if (hintOpen) return; const inp = h('input.input', { maxLength: 14, placeholder: 'Tek kelime…', autocomplete: 'off', 'aria-label': 'İpucu', enterKeyHint: 'send' }), err = h('p.tp-err');
      const go = () => { const w = inp.value.trim().replace(/["“”<>]/g, ''), low = w.toLocaleLowerCase('tr-TR'); if (!w) return; if (/\s/.test(w)) return bad('Yalnızca tek kelime!'); if (low.length > 2 && q.o.some(o => fill(o[1], P.A.name, P.B.name).toLocaleLowerCase('tr-TR').split(/[\s,.!?“”"]+/).some(x => x.length > 2 && (x.startsWith(low.slice(0, 4)) || low.startsWith(x.slice(0, Math.max(4, x.length))))))) return bad('Şıklarda geçen kelime olmaz!'); if (/^[a-d]$/i.test(low)) return bad('Harf söylemek yok!'); if (st().i !== s.i || st().ph !== 'ask') return hideHint(); S.set('h' + me, { i: s.i, w }); sf('magic', { vol: .7 }); ctx.haptic.ok(); hideHint(); chipsFor('ask'); setBub(me, w); }, bad = t => { err.textContent = t; sf('bad', { vol: .5 }); ctx.haptic.bad(); };
      hintOpen = h('div.tp-hint', h('div', h('h3', 'Tek kelimelik ipucu'), h('p', `Oyun boyunca bir hakkın var. ${P[pa].name} şimdi görecek.`), h('form', { onsubmit: ev => { ev.preventDefault(); go(); } }, inp, h('button.tp-go', { type: 'submit', 'aria-label': 'Gönder' }, icon('send', 22))), err, h('button.tp-x', { onclick: hideHint, 'aria-label': 'Kapat' }, icon('x', 20)))); hintOpen.addEventListener('click', ev => ev.target === hintOpen && hideHint()); root.append(hintOpen); setTimeout(() => inp.focus(), 60);
    }
    function hideHint() { hintOpen?.remove(); hintOpen = null; }
    // ---------- afiş ----------
    function banner(cls, kids, ms = 1500) { clearTimeout(popT); pop.className = 'tp-pop ' + cls; pop.replaceChildren(h('div', kids)); void pop.offsetWidth; pop.classList.add('on'); popT = setTimeout(() => pop.classList.remove('on'), ms); }
    // ---------- açılış anı ----------
    function enterRev(s, live) {
      const e = plan.r[s.i], r = S.get('r' + s.i); if (!r) return; res[s.i] = r; hideHint(); stage.className = 'tp rev k-' + e.k + (e.k === 'd' ? ' deep' : ''); pop.classList.remove('on'); setBub(null); l2.textContent = 'Cevaplar açılıyor…'; if (e.k === 'c') { const own = me; qt.textContent = fill(q$(s.i).q, P[own].name, P[other(own)].name); } if (!grid.children.length) { roleChip(e); qt.textContent = qText(e); drawCards(e); fit(); } marks();
      if (e.k === 'c' || subj(e)) { chip.className = 'tp-role both'; chip.replaceChildren(icon('sparkles', 17), h('span', e.k === 'c' ? 'Üstte tahmin, altta cevap' : 'Cevaplar açıldı')); }
      const to = e.k === 'c' ? { A: r.ga, B: r.gb } : { A: r.a, B: r.b }, el = ctx.time() - s.t; if (!live || el > 2.2) return settle(s, e, r, to, false);
      grid.classList.add('dim'); sf('heart'); tone({ freq: 196, type: 'sine', dur: 1.1, vol: .1 }); chips.classList.add('off');
      const [gx, gy] = pos(grid), T = tokens = ['A', 'B'].map(k => { const n = h('div.tp-tok.' + k, avatar(P[k], 54)); root.append(n); const from = pos(k === 'A' ? avA : avB), card = to[k] != null ? grid.querySelector(`[data-i="${to[k]}"]`) : null; const c = card ? pos(card, e.k === 'c' || r.m !== 1 || e.k === 't' ? .5 : k === 'A' ? .3 : .7, .36) : [gx + (k === 'A' ? -30 : 30), gy + 240]; return { k, el: n, from, to: c, none: !card, x: from[0], y: from[1] }; }); T.t0 = performance.now(); T.gx = gx; T.gy = gy; T.done = () => { if (!dead && cur === s.i + ':rev') settle(s, e, r, to, true); };
    }
    function flight(dt) {
      const T = tokens; if (!T?.t0) return; const t = (performance.now() - T.t0) / 1000, R = 34;
      for (const k of T) { const sg = k.k === 'A' ? -1 : 1; let x, y, sc = 1; const ox = u => T.gx + Math.cos(u * 7 + (sg < 0 ? Math.PI : 0)) * R, oy = u => T.gy + Math.sin(u * 7 + (sg < 0 ? Math.PI : 0)) * R * .7;
        if (t < .5) { const u = t / .5, q = u * u * (3 - 2 * u); x = k.from[0] + (ox(0) - k.from[0]) * q + sg * Math.sin(u * Math.PI) * 60; y = k.from[1] + (oy(0) - k.from[1]) * q; } else if (t < 1.15) { const u = t - .5; x = ox(u); y = oy(u); sc = 1 + Math.sin(u / .65 * Math.PI) * .14; } else { const u = clamp((t - 1.15) / .32), q = u * u * u; x = ox(.65) + (k.to[0] - ox(.65)) * q; y = oy(.65) + (k.to[1] - oy(.65)) * q - Math.sin(u * Math.PI) * 46; if (k.none) sc = 1 - u * .5; }
        k.x = x; k.y = y; k.el.style.transform = `translate(${x - 27}px,${y - 27}px) scale(${sc})`; k.el.style.opacity = k.none && t > 1.3 ? clamp((1.5 - t) * 5) : 1; fx.trail(x, y, C[k.k], dt); }
      if (t > 1.47) { T.t0 = 0; T.done(); }
    }
    function settle(s, e, r, to, live) {
      grid.classList.remove('dim', 'picked', 'in', 'flip'); const card = i => i == null ? null : grid.querySelector(`[data-i="${i}"]`), q = q$(s.i), t = progress(live), pts = t.pts[s.i];
      for (const c of grid.querySelectorAll('.tp-card')) c.classList.remove('mine', 'mA', 'mB');
      const own = (i, k, txt) => { const c = card(i); if (c) c.querySelector('.tp-own').append(h('i.' + k, avatar(P[k], 24), txt)); }, used = new Set();
      if (e.k === 'c') { for (const k of ['A', 'B']) { const c = card(to[k]), hit = r['h' + k]; if (c) { c.classList.add(hit ? 'hit' : 'p' + k + '1'); used.add(to[k]); } } used.add(r.a); used.add(r.b); for (const c of grid.querySelectorAll('.tp-own')) { c.replaceChildren(); c.classList.add('bot'); c.parentNode.querySelector('.tp-art').append(c); } if (r.a != null && r.a === r.b) card(r.a).querySelector('.tp-own').append(h('i.two', avatar(P.A, 24), avatar(P.B, 24), 'cevapları')); else { own(r.a, 'A', 'cevabı'); own(r.b, 'B', 'cevabı'); } }
      else for (const k of ['A', 'B']) { const c = card(to[k]); if (!c) continue; used.add(to[k]); c.classList.add(r.m === 1 ? 'hit' : 'p' + k + '1'); if (e.s && r.m !== 1) { const o = c.querySelector('.tp-own'); o.classList.add(k === 'A' ? 'r' : 'l'); o.append(h('i.' + k, k === e.s ? 'Gerçek cevap' : 'Tahmin')); } }
      for (const c of grid.querySelectorAll('.tp-card')) { if (!used.has(+c.dataset.i)) c.classList.add('out'); if (e.k === 'd') c.disabled = true; } // Derin Bağ: söz şeridi sohbet kartının üstüne çıksın, şıklardan kaçıp düğmenin üstüne inmesin
      // jetonlar kartın üstünde kalsın
      if (!live) { tokens?.forEach(k => k.el.remove()); tokens = ['A', 'B'].filter(k => to[k] != null).map(k => { const n = h('div.tp-tok.' + k, avatar(P[k], 54)); root.append(n); return { k, el: n }; }); }
      const seat = () => { const [gx, gy] = pos(grid, 0, 0); for (const k of tokens || []) { const c = card(to[k.k]); if (!c) { k.el.remove(); continue; } k.el.classList.add('sit'); k.el.style.transform = `translate(${gx + c.offsetLeft + c.offsetWidth * (k.k === 'A' ? .17 : .83) - 27}px,${gy + c.offsetTop - 17}px) scale(.76)`; } }; requestAnimationFrame(() => requestAnimationFrame(() => !dead && cur === s.i + ':rev' && seat()));
      const tx = i => i == null ? 'süre doldu' : e.k === 'm' ? P['AB'[i]].name : fill(q.o[i][1], P[e.s || 'A'].name, P[other(e.s || 'A')].name), full = r.m === 1, hasNull = e.k === 'c' ? r.ga == null || r.gb == null || r.a == null || r.b == null : r.a == null || r.b == null, x = rng(plan.r[s.i].q);
      const head1 = full ? (e.k === 't' ? 'ZIT KUTUPLAR!' : e.k === 'm' ? 'AYNI KİŞİ!' : HIT[x.int(0, 2)]) : r.m > 0 ? 'Yarı yarıya!' : hasNull ? 'Süre doldu' : e.k === 't' ? 'Fazla aynısınız!' : MISS[x.int(0, 3)];
      l2.textContent = full ? (t.streak > 1 ? `${t.streak} tur üst üste eşleştiniz` : 'Aynı şeyi düşündünüz') : r.m > 0 ? `${P[r.hA ? 'A' : 'B'].name} bildi` : 'Birbirinizi biraz daha tanıdınız'; if (e.k === 't') l2.textContent = full ? 'Farklı düşünmeyi başardınız' : 'Yine aynı şeyi düşündünüz'; fitHead();
      if (live) {
        dust.lift = full ? 1 : .3; const c = card(full ? to[me] : to.A ?? to.B) || grid, [bx, by] = pos(c, .5, .4);
        if (full) { goldT = 1.6; grid.classList.add('boom'); sf('collect'); setTimeout(() => !dead && sf(t.streak >= 3 ? 'magic' : 'star', { pitch: 1 + Math.min(.4, t.streak * .06) }), 110); [0, 1, 2, 3].forEach(i => ctx.audio.chime ? setTimeout(() => !dead && ctx.audio.chime(i + Math.min(6, t.streak)), 60 + i * 75) : 0); ctx.haptic.big(); if (e.k === 't') for (const k of ['A', 'B']) { const d = card(to[k]); if (d) fx.burst(...pos(d, .5, .4), 44, [C.G, C[k], '#ffffff']); } else fx.burst(bx, by, 90); } else if (r.m > 0) { sf('ok'); ctx.haptic.ok(); const d = card(to[r.hA ? 'A' : 'B']); if (d) fx.burst(...pos(d, .5, .4), 40); } else { sf('thud', { vol: .5 }); tone({ freq: 262, type: 'triangle', dur: .4, vol: .08 }); ctx.haptic(20); for (const k of ['A', 'B']) { const d = card(to[k]); if (d) fx.burst(...pos(d, .5, .4), 14, [C[k]], 130); } }
        banner(full ? 'win' : r.m > 0 ? 'half' : 'miss', [h('b', head1), full || r.m > 0 ? h('span', `+${fmt(pts)}`, mult(t.streak) > 1 ? h('em', `seri ×${String(mult(t.streak)).replace('.', ',')}`) : null, r.w > 1 ? h('em', 'iki kat') : null) : null], full ? 1500 : 1250);
      }
      if (vs) { const p = puanTur(e, r), ku = ['A', 'B'].filter(k => p[k]); l2.textContent = e.k === 'c' ? ku.length === 2 ? 'İkiniz de bildiniz' : ku.length ? `${P[ku[0]].name} puanı kaptı` : 'Bu tur puan yok' : full ? `${P[other(e.s)].name} bildi` : p[e.s] ? `Emindi ama yanıldı, puan ${ek(P[e.s].name, 'in')}` : `${P[other(e.s)].name} bilemedi`; fitHead();
        if (live) banner(ku.length ? 'win' : 'miss', [h('b', e.k === 'c' ? ku.length === 2 ? 'İKİNİZ DE!' : ku.length ? 'BİLDİ!' : 'Boşa gitti' : full ? 'BİLDİ!' : p[e.s] ? 'YANILDI!' : 'Bilemedi'), ku.length ? h('span', ku.map(k => h('em.' + k, `${P[k].name} +${p[k]}`))) : null], 1500); }
      if (live) sozAni(s, e, r, t);
      const line = e.k === 'c' ? ['A', 'B'].map(k => { const o = P[other(k)].name, long = P.A.name.length + P.B.name.length > 20; return h('span', h('b.c' + k, P[k].name), `${long ? '' : `, ${ek(o, 'i')}`} ${r['h' + k] ? 'bildi' : 'bilemedi'}`); }) : full && e.k !== 't' ? [h('span', h('b.gold', 'İkiniz de: '), tx(r.a))] : [h('span', h('b.cA', P.A.name + ': '), tx(r.a)), h('span', h('b.cB', P.B.name + ': '), tx(r.b))];
      const nx = h('button.tp-next', { onclick: () => next(s.i) }, h('span', 'Devam'), icon('arrow-right', 18)); if (e.k === 'd') { talk.replaceChildren(h('div.tp-th', { 'data-atisma-kacin': '' }, h('img', { src: iconUrl('message-circle'), alt: '' }), h('div', h('b', 'Sohbet kartı'), h('span', line.map((l, i) => [i ? ' • ' : '', ...l.childNodes])))), h('p', { 'data-atisma-kacin': '' }, fill(q.talk, P.A.name, P.B.name)), h('button.tp-next.big', { onclick: () => next(s.i) }, h('span', 'Konuştuk, devam'), icon('arrow-right', 20)), h('small')); talk.classList.add('on'); } else { strip.replaceChildren(h('div', { class: line.length > 1 ? 'n2' : '' }, line), nx); strip.style.setProperty('--d', (vs ? REV(e) + 1 : REV(e)) + 's'); if (itirazEdebilir(s)) strip.firstChild.replaceWith(h('button.tp-itz', { onclick: () => itirazEt(s.i) }, h('img', { src: iconUrl('gavel'), alt: '' }), h('span', 'İtiraz et', h('small', `${ek(P[e.s].name.length > 11 ? 'Partnerin' : P[e.s].name, 'in')} cevabı bu değil!`)))); }
      chips.classList.remove('off'); chipsFor(full || r.m > 0 ? 'hit' : 'miss'); nextMarks();
    }
    // ---------- itiraz (yalnız İddia) ----------
    const itirazEdebilir = s => { const e = plan.r[s.i], r = S.get('r' + s.i); return vs && e.k === 'k' && e.s !== me && r && !r.m && r.a != null && r.b != null && r.itz === undefined && itirazHak(S, me) && S.get('it' + me)?.i !== s.i; };
    function itirazEt(i) { const s = st(); if (!ctx.running || s?.ph !== 'rev' || s.i !== i || !itirazEdebilir(s)) return; S.set('it' + me, { i, t: +ctx.time().toFixed(2) }); sf('thud'); ctx.haptic.big(); itirazCiz(); }
    let ymEl = null, itSon = ''; function itirazCiz() {
      const s = st(); if (!vs || !s || !plan) return; const a = s.ph === 'rev' ? itirazAcik(S, s.i) : null, r = S.get('r' + s.i), e = plan.r[s.i]; stage.classList.toggle('itiraz', !!a);
      if (!a || a.o === me || S.get('iy' + me)?.i === s.i) { ymEl?.remove(); ymEl = null; }
      if (a && a.o === me) { const b = strip.querySelector('.tp-itz'); if (b) { b.disabled = true; b.classList.add('bek'); b.querySelector('span').textContent = `${ctx.ek('in')} kararı bekleniyor…`; } }
      if (a && a.o === pa && !ymEl && S.get('iy' + me)?.i !== s.i) { at.kapat(); const v = e.s === 'A' ? r.a : r.b; ymEl = yeminKart({ P, o: pa, soru: fill(q$(s.i).q, P[e.s].name, P[other(e.s)].name), cevap: fill(q$(s.i).o[v][1], P[e.s].name, P[other(e.s)].name), kalan: Math.max(1, ITS - (ctx.time() - a.t)), karar: v => { if (!ctx.running || S.get('iy' + me)?.i === s.i) return; S.set('iy' + me, { i: s.i, v }); sf(v ? 'pop' : 'heart'); ctx.haptic.ok(); itirazCiz(); } }); root.append(ymEl); sf('bad', { vol: .5 }); ctx.haptic([30, 60, 30]); }
      const k = s.i + ':' + r?.itz; if (s.ph === 'rev' && r?.itz !== undefined && itSon !== k) { itSon = k; if (cur !== s.i + ':rev' || ctx.time() - r.itt > 2) return; const g = other(e.s); at.kapat(); progress(true); bilRoz(); const b = strip.querySelector('.tp-itz'); b?.classList.remove('bek'); if (b) { b.disabled = true; b.querySelector('span').textContent = r.itz ? 'İtirazın haklı çıktı' : 'İtiraz hakkın bitti'; }
        if (r.itz) { banner('win', [h('b', 'YAKALANDI!'), h('span', h('em.' + g, `${P[g].name} +${puanTur(e, r)[g]}`))], 1700); sf('collect'); ctx.haptic.big(); const c = grid.querySelector(`[data-i="${e.s === 'A' ? r.a : r.b}"]`); if (c) fx.burst(...pos(c, .5, .4), 60, [C.G, C[g], '#ffffff']); l2.textContent = `${P[e.s].name} blöf yaptığını kabul etti`; } else { banner('half', [h('b', 'YEMİN ETTİ!'), h('span', 'Cevap geçerli')], 1500); sf('heart'); l2.textContent = `${ek(P[e.s].name, 'in')} cevabı geçerli`; } fitHead(); ctx.after(1100, () => !dead && cur === s.i + ':rev' && sozVer(r.itz ? 'yakalandi' : 'yemin', g, true, s.i)); }
    }
    /** Tur açılınca atışma şeridi: en çarpıcı an seçilir */
    function sozAni(s, e, r, t) {
      const g = subj(e) && other(e.s), full = r.m === 1, bos = ['A', 'B'].find(k => (k === 'A' ? r.a : r.b) == null), once = tally(plan, res.slice(0, s.i)).streak; let k, kim = me, onem = false;
      if (vs) { const p = puan(plan, res); if (p.gecti) { k = 'one'; kim = p.A > p.B ? 'A' : 'B'; onem = true; } }
      if (!k) { if (bos) [k, kim] = ['sure', bos]; else if (g && r.w > (e.m.includes('x') ? 2 : 1)) { k = full ? 'emin' : 'eminyan'; kim = g; onem = true; } else if (e.m.includes('x') && r.m > 0) { k = 'altin'; kim = g || (r.hA ? 'A' : 'B'); onem = true; } else if (e.k === 't') k = full ? 'zit' : 'itiraz'; else if (t.streak >= 3 && full) k = 'seri'; else if (once >= 3 && !r.m) { k = 'koptu'; onem = true; } else if (e.k === 'm') k = full ? 'ayni' : 'itiraz'; else if (g) { k = full ? 'bildi' : 'yanildi'; kim = g; } else if (e.k === 'c' && r.hA !== r.hB) { k = 'bildi'; kim = r.hA ? 'A' : 'B'; } else if (e.k === 'c') k = full ? 'seri' : 'yanildi'; else if (!full) k = 'itiraz'; else k = 'seri'; }
      ctx.after(e.k === 'd' ? 1900 : 1500, () => { /* sohbet kartı yerine oturmadan şerit yer seçmesin */ if (dead || cur !== s.i + ':rev' || ymEl || itirazAcik(S, s.i) || S.get('r' + s.i)?.itz !== undefined) return; sozVer(k, kim, onem, s.i); });
    }
    /** Söz şeridi tepki düğmelerinin yerinde çıkar: o sırada düğmeler gizlenir (şerit onlardan kaçıp puanı örtmesin) */
    function sozVer(k, kim, onem, i) { const ac = () => chips.classList.remove('yok'), ds = b => chips.querySelectorAll('button').forEach(x => x.disabled = b); ds(true); at.an(k, { kim, onem }); const e = root.querySelector('.at-s'); if (!e) return ds(false); chips.classList.add('yok'); const son = setInterval(() => { if (dead || !e.isConnected || cur !== i + ':rev') { clearInterval(son); if (e.isConnected && !dead) at.kapat(); ac(); ds(false); } }, 150); }
    const next = i => { if (S.get('n' + i + me)) return; S.set('n' + i + me, 1); sf('tap'); ctx.haptic.tap(); nextMarks(); };
    function nextMarks() { const s = st(); if (s?.ph !== 'rev') return; const m = S.get('n' + s.i + me), p = S.get('n' + s.i + pa), b = (plan.r[s.i].k === 'd' ? talk : strip).querySelector('.tp-next'); if (!b) return; b.classList.toggle('wait', !!m); b.querySelector('span').textContent = m && !p ? 'Bekleniyor…' : plan.r[s.i].k === 'd' ? 'Konuştuk, devam' : 'Devam'; const sm = talk.querySelector('small'); if (sm) sm.textContent = p && !m ? `${P[pa].name} hazır, seni bekliyor` : m && !p ? `${P[pa].name} hâlâ düşünüyor olabilir` : 'Acele yok, süre tutmuyoruz.'; }
    // ---------- rapor ----------
    let rep; function enterRep() { at.kapat(); stage.classList.add('gone'); pop.classList.remove('on'); hideHint(); if (vs) { tokens?.forEach(k => k.el.remove()); tokens = null; rep?.destroy(); const p = puan(plan, res); rep = senet({ P, t: p, kart: bkart(), b: bilgi(plan, res), me, done: () => { if (!S.get('fin' + me)) S.set('fin' + me, +ctx.time().toFixed(1)); rep.wait(ctx.solo ? null : P[pa].name); } }); root.append(rep.el); if (S.get('fin' + me)) rep.wait(P[pa].name); else if (!ctx.solo && S.get('fin' + pa)) rep.nudge(P[pa].name); fxc.style.zIndex = 10; reported = true; ctx.after(350, () => { if (dead) return; sf(rep.w === me ? 'win' : rep.w ? 'lose' : 'star'); fx.burst(...pos(rep.el.querySelector('.tps-p.w') || rep.el.querySelector('.tps-s'), .5, .35), 80); }); ctx.after(1150, () => { if (dead) return; sf('thud'); ctx.haptic.big(); }); return; } const t = tally(plan, res), ti = titleFor(t, plan.mode); tokens?.forEach(k => k.el.remove()); tokens = null; rep?.destroy(); rep = reportView({ plan, res, t, title: ti, P, b: bilgi(plan, res), stars: outcome(t).stars, win: outcome(t).win, goal: plan.g[0], q$, fx, sfx: sf, chime: i => ctx.audio.chime?.(i), haptic: ctx.haptic, pos, done: () => { if (!S.get('fin' + me)) S.set('fin' + me, +ctx.time().toFixed(1)); rep.wait(ctx.solo ? null : P[pa].name); } }); root.append(rep.el); if (S.get('fin' + me)) rep.wait(P[pa].name); else if (!ctx.solo && S.get('fin' + pa)) rep.nudge(P[pa].name); fxc.style.zIndex = 10; reported = true; }
    const outcome = t => { const j = ctx.level <= JOURNEY, s = starsFor(t.pct, plan.g); return j ? { win: s > 0, stars: s } : { win: true, stars: Math.max(1, s) }; };
    let finished; const bkart = () => S.get('bk').c[S.get('bet')?.i ?? 0];
    /** İddia sonucu: borç deftere yazılır, sonuç kapışma olarak bildirilir */
    function finishVs() { const p = puan(plan, res), w = p.A === p.B ? null : p.A > p.B ? 'A' : 'B', k = bkart(), b = bilgi(plan, res); if (!ctx.solo) { bilYaz(ctx, plan, res); const L = ctx.progress.get('borc', []); store.max(`s/telepathy/${ctx.level}`, 3); ctx.progress.set('borc', [{ id: uid(6), ic: k.ic, ad: k.ad, x: k.x, w, at: Date.now(), ok: 0 }, ...L].slice(0, 40)); }
      ctx.finish({ vs: true, winner: w, points: { A: p.A, B: p.B }, score: p.A + p.B, extra: { bahis: { ic: k.ic, x: k.x } }, text: w ? borcYaz(k.x, P[other(w)].name, P[w].name) : `${k.ad}: bu borç ikinizin`, stats: ['A', 'B'].map(r => ({ label: `${P[r].name.split(' ')[0]} bildi`, value: `${b[r][0]}/${b[r][1]}` })) }); }
    async function finish() { if (finished) return; finished = true; if (vs) return finishVs(); if (!ctx.solo) bilYaz(ctx, plan, res); const t = tally(plan, res), o = outcome(t), ease = ctx.level <= JOURNEY ? easeAfter(ctx, ctx.level, o.win) : 0, ti = titleFor(t, plan.mode), cats = Object.entries(t.cats).sort((a, b) => b[1].m / b[1].w - a[1].m / a[1].w || b[1].n - a[1].n);
      if (!ctx.solo) { const all = { ...ctx.progress.get('cat', {}) }; for (const [c, x] of cats) { const a = all[c] || [0, 0, 0]; all[c] = [+(a[0] + x.m).toFixed(2), a[1] + x.w, a[2] + x.n]; } ctx.progress.set('cat', all); const bt = ctx.progress.get('unvan'); if (!bt || t.pct >= bt.p) ctx.progress.set('unvan', { t: ti[0], p: t.pct }); }
      if (!ctx.solo && o.win && ((ctx.level > JOURNEY && t.pct >= 70) || (ctx.level <= JOURNEY && ctx.level % 8 === 0))) try { await ctx.memory({ title: ti[0], text: `${P.A.name} ve ${P.B.name}, ${lv.title} oyununda %${t.pct} uyum yakaladı.`, image: await memoryCard(P, ti, t, lv.title), key: ctx.level > JOURNEY ? `${plan.mode}-${t.pct >= 95 ? 3 : t.pct >= 82 ? 2 : 1}` : 'b' + ctx.level }); } catch (err) { console.warn(err); }
      const stats = [{ label: 'Eşleşen tur', value: `${String(t.hits).replace('.', ',')}/${t.n}` }, { label: 'En uzun seri', value: t.best }]; { const b = bilgi(plan, res); for (const r of ['A', 'B']) if (b[r][1]) stats.push({ label: `${P[r].name.split(' ')[0]} bildi`, value: `${b[r][0]}/${b[r][1]}` }); } if (o.win) ctx.finish({ win: true, stars: o.stars, score: t.score, sync: t.pct, stats, title: ti[0], text: ti[1] }); else ctx.finish({ win: false, stars: 0, score: t.score, sync: t.pct, stats, title: plan.g[0] - t.pct <= 15 ? 'Az kaldı!' : 'Daha yeni ısındınız', text: `Bu bölümün hedefi %${plan.g[0]} uyum. ${ease < plan.g[0] ? `Bir sonraki denemede %${ease} yetecek; artık birbirinizi daha iyi tanıyorsunuz.` : 'Artık birbirinizi daha iyi tanıyorsunuz.'}` }); }
    // ---------- iddia seçimi ----------
    let secim = null; const BS = 20;
    function bahis(k) {
      if (!vs || st()) return; const bk = S.get('bk'); if (!bk) return; wait.remove(); if (!secim) { secim = iddiaSec({ P, me, solo: ctx.solo, ben: bahisSec }); root.append(secim.el); stage.classList.add('iddia-sec'); sf('magic', { vol: .7 }); }
      if (k === 'b' + pa) { sf('tick'); ctx.haptic(8); } if (k === 'bet') { const b = S.get('bet'); sf(b.kura ? 'count' : 'ok'); ctx.after(b.kura ? 700 : 100, () => { sf('unlock'); ctx.haptic.ok(); at.an('iddia', { kim: b.kim || me, onem: true }); }); } bahisCiz();
    }
    const bahisCiz = () => { const bk = S.get('bk'); if (secim && bk) secim.ciz(bk, { A: S.get('bA'), B: S.get('bB') }, S.get('bet'), 1 - (ctx.time() - bk.t) / BS); };
    function bahisSec(i) { if (!ctx.running || S.get('bet') || S.get('b' + me) === i) return; S.set('b' + me, i); sf('pop'); ctx.haptic.ok(); bahisCiz(); }
    function bahisHakem() { const bk = S.get('bk'), b = S.get('bet'), t = ctx.time(); if (!bk) return; if (b) { if (t - b.t > (b.kura ? 3.6 : 2.6)) go(0, 'ask'); return; } const a = S.get('bA'), c = S.get('bB'), son = t - bk.t > BS; if (a != null && c != null && a === c) S.set('bet', { i: a, t }); else if (a != null && c != null) { if (bahisHakem.t ??= t, t - bahisHakem.t > 1.1) { const kim = ctx.rng('kura').chance(.5) ? 'A' : 'B'; S.set('bet', { i: kim === 'A' ? a : c, kura: 1, kim, t }); } } else if (son) S.set('bet', { i: a ?? c ?? 0, tek: 1, t }); }
    // ---------- akış (kurucu hakem) ----------
    const go = (i, ph) => S.set('st', { i, ph, t: +ctx.time().toFixed(2) });
    function referee() {
      const s = st(), t = ctx.time(); if (!s) return vs && bahisHakem(); const e = plan.r[s.i];
      if (s.ph === 'ask') { const a = pick('A'), b = pick('B'), both = complete(e, 'A', a) && complete(e, 'B', b); if (both) referee.b ||= t; else referee.b = 0; if ((both && t - referee.b > (e.k === 'i' || e.k === 't' ? .35 : .7)) || t > dl(s) + .7) { referee.b = 0; S.set('r' + s.i, judge(e, a, b)); markSeen(ctx, e.q); go(s.i, 'rev'); } }
      else if (s.ph === 'rev') { const ac = vs && itirazAcik(S, s.i), rr = S.get('r' + s.i); if (ac) { const y = S.get('iy' + other(ac.o)), v = y?.i === s.i ? y.v : undefined; if (v !== undefined || t - ac.t > ITS) S.set('r' + s.i, { ...rr, itz: v ? 1 : 0, itt: +t.toFixed(2) }); return; } if (rr?.itt && t - rr.itt < 3.4) return; const both = S.get('n' + s.i + 'A') && S.get('n' + s.i + 'B'), el = t - s.t; if ((both && el > 1.9) || (e.k !== 'd' && el > REV(e) + 1.5)) { const p = vs && puan(plan, res); s.i + 1 < tn() || (p && s.i + 1 < plan.r.length && p.A === p.B) ? go(s.i + 1, 'ask') : go(s.i, 'rep'); } }
      else if (s.ph === 'rep') { const a = S.get('finA'), b = S.get('finB'); if (t - s.t > 1 && (ctx.solo ? S.get('fin' + me) : (a && b) || ((a || b) && t - (a || b) > 25))) finish(); }
    }
    function sync() {
      if (dead || !plan) return; const s = st(); if (!s) return vs ? bahis() : undefined; if (secim) { const x = secim; secim = null; stage.classList.remove('iddia-sec'); x.el.classList.add('bye'); setTimeout(() => x.el.remove(), 320); } for (let i = 0; i < plan.r.length; i++) { const r = S.get('r' + i); if (!r) break; res[i] = r; }
      const k = s.i + ':' + s.ph; if (k === cur) return; if (s.ph === 'rev' && !S.get('r' + s.i)) return; const first = !cur; cur = k; wait.remove();
      if (s.ph === 'ask') { rep?.destroy(); rep = null; enterAsk(s, ctx.time() - s.t < 1.5);  if (first && s.i === 0 && !vs && ctx.time() - s.t < 1.5) ctx.after(2500, () => !dead && cur === '0:ask' && at.an('basla', { kim: me })); } else if (s.ph === 'rev') { at.kapat(); enterRev(s, !first && ctx.time() - s.t < 1.5); itirazCiz(); } else enterRep();
    }
    const begin = () => { plan = S.get('plan'); if (!plan) return; res = []; pulse.gap = 60; warmUp(0); warmUp(1); sync(); };
    S.on('*', k => { if (!ctx.running && k !== 'plan' && !plan) return; if (k === 'plan') return begin(); if (!plan) return; if (k[0] === 'b') { bahis(k); return; } if (k === 'st' || k[0] === 'r') { sync(); itirazCiz(); return; } if (k[0] === 'i') return itirazCiz(); if (k[0] === 'p') { const r = k.slice(-1), i = +k.slice(1, -1); if (i === st()?.i) { if (r === pa && complete(plan.r[i], pa, S.get(k))) { wave[pa] = 1.6; if (!marks.seen?.has(k)) { (marks.seen ||= new Set()).add(k); sf('tick'); ctx.haptic(8); } } marks(); } } else if (k[0] === 'n') nextMarks(); else if (k === 'fin' + pa) { if (!S.get('fin' + me) && !ctx.solo) { rep?.nudge(P[pa].name); sf('tick'); } } else if (k === 'h' + pa) { if (hintNow()) { showHint(S.get(k)); sf('magic', { vol: .7 }); ctx.haptic.ok(); } chipsFor(st()?.ph === 'ask' ? 'ask' : 'hit'); } });
    // ---------- döngü ----------
    let fogged = false; ctx.loop((dt, t) => {
      dust.step(dt, performance.now() / 1000); flight(dt); fx.step(dt); const s = st(); if (secim && plan && !s) { bahisCiz(); if (auto && ctx.running && S.get('bk') && S.get('b' + me) == null && t - S.get('bk').t > 1.5 + auto.slow) bahisSec(hash(ctx.seed + me) % 3); } if (!plan || !s) return; const e = plan.r[s.i]; goldT = Math.max(0, goldT - dt); for (const k of ['A', 'B']) { const w = s.ph === 'ask' && complete(e, k, pick(k)) ? .85 : .3; wave[k] += (w - wave[k]) * Math.min(1, dt * 4); }
      if (s.ph === 'ask') { const left = dl(s) - t, on = t >= openAt(s), sc = Math.max(0, Math.ceil(left)); stage.classList.toggle('lock', !on); const lim = !!e.T, u = lim && on ? clamp(1 - left / Math.min(e.T, 8)) : 0; pulse.step(dt, wave.A, wave.B, u, false); const txt = lim ? String(Math.min(sc, e.T)).padStart(2, '0') + ' sn' : 'Acele yok'; if (sec.dataset.t !== txt) { sec.dataset.t = txt; sec.replaceChildren(icon(lim ? 'timer' : 'heart', 23), h('b', txt)); sec.classList.toggle('hot', lim && sc <= 5 && on); pulse.gap = sec.offsetWidth / 2 + 12; if (lim && on && sc <= 5 && sc > 0 && sc !== lastTick && ctx.running) { lastTick = sc; sf(sc % 2 ? 'tick' : 'heart', { vol: .5 }); if (!complete(e, me, pick(me))) ctx.haptic(10); } }
        const f = e.m.includes('s') && t > openAt(s) + Math.max(4, Math.min(6, e.T * .4)); if (f !== fogged) { fogged = f; grid.classList.toggle('fog', f); if (f) sf('whoosh', { vol: .35 }); } }
      else { if (fogged) { fogged = false; grid.classList.remove('fog'); } if (beatRow.offsetParent && s.ph === 'rev') pulse.step(dt, 1, 1, .2, goldT > 0); }
      if (auto) robot(s, e, t);
    }, { always: true });
    if (boss) ctx.every(90, () => { if (plan && !finished) referee(); });
    // ---------- otomatik oyuncu (test) ----------
    function robot(s, e, t) {
      if (!ctx.running) return; const key = s.i + s.ph + (e.k === 'c' && pick(me)?.a != null ? 'g' : ''); if (auto.key !== key) { auto.key = key; auto.at = t + .5 + (hash(key + me) % 100) / 100 * auto.slow; return; } if (t < auto.at) return; const n = e.k === 'm' ? 2 : q$(s.i).o.length;
      if (s.ph === 'ask') { if (t < openAt(s)) return; const p = pick(me); if (complete(e, me, p)) return; const miss = me === 'A' && rng(ctx.seed + ':m' + s.i)() >= auto.skill, v = telepathic(ctx.seed, s.i, e, n, me, p, miss); choose(v); } else if (s.ph === 'rev') { if (ymEl) { if (t - s.t > 5) ymEl.querySelector(hash(ctx.seed + 'y' + s.i) % 2 ? '.k' : '.y').click(); } else if (t - s.t > 2.2 + auto.slow && !itirazAcik(S, s.i)) { if (itirazEdebilir(s) && hash(ctx.seed + 'it' + s.i) % 2) itirazEt(s.i); else next(s.i); } } else if (s.ph === 'rep' && t - s.t > 3) rep?.press();
    }
    return {
      async preload() { await new Promise(r => { const l = document.getElementById('tp-css'); if (l.sheet) return r(); l.addEventListener('load', r, { once: true }); setTimeout(r, 1500); }); for (const n of ['brain', 'heart-handshake', 'zap', 'users', 'repeat', 'shapes', 'star', 'heart-pulse', 'cloud-fog', 'infinity', 'message-circle', 'gift', 'gavel']) img(n); await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); resize(); },
      start() { ctx.audio.music?.(lv?.mode === 'derin' ? 'calm' : 'dream', { vol: .45 }); if (boss && !S.get('plan')) { const p = buildPlan(ctx); if (p.wipe.length) wipeSeen(ctx, p.wipe); delete p.wipe; if (vs) S.set('bk', { c: kartSec(ctx), t: +ctx.time().toFixed(2) }); S.set('plan', p); if (!vs) go(0, 'ask'); } begin(); resize(); },
      pause(why) { hideHint(); if (why === 'end') { stage.classList.add('gone'); rep?.el.classList.add('bye'); } }, resume() { sync(); },
      destroy() { dead = true; document.documentElement.classList.remove('tp-bahis'); ro.disconnect(); clearTimeout(bubT); clearTimeout(popT); rep?.destroy(); off.forEach(f => f()); },
      skor: () => { const p = plan ? puan(plan, res) : { A: 0, B: 0 }; return { A: p.A, B: p.B }; }, get st() { return st(); }, get plan() { return plan; }, q: q$, get reported() { return reported; },
      test: { autoplay(on = true, { skill = .85, slow = .6 } = {}) { auto = on ? { skill, slow } : null; }, choose, askHint, state: () => ({ st: st(), res, t: plan && tally(plan, res), n: plan?.r.length, picks: [pick('A'), pick('B')], plan }) },
    };
  },
  /** Tek kişilik oyunda partner: çoğu zaman aynı frekansta, bazen şaşırtır. */
  createBot(ctx, view) {
    const S = ctx.shared, me = ctx.role, hu = other(me), r = ctx.rng('bot'); let key, at = 0, hinted = false, talkAt = 0;
    const tick = () => { const plan = S.get('plan'), s = S.get('st'); if (plan && !s) { const bk = S.get('bk'); if (bk && S.get('b' + me) == null && ctx.time() - bk.t > 3.2) S.set('b' + me, r.int(0, 2)); return; } if (!plan || !s) return; const e = plan.r[s.i], t = ctx.time(), mine = S.get('p' + s.i + me), his = S.get('p' + s.i + hu), k = s.i + s.ph;
      if (k !== key) { key = k; at = t + 1.4 + r() * 1.8; talkAt = r() < .3 ? t + 2.6 + r() * 2 : 0; }
      if (talkAt && t > talkAt) { talkAt = 0; const a = s.ph === 'rev' ? (S.get('r' + s.i)?.m ? SAY.hit : SAY.miss) : SAY.ask; if (s.ph !== 'rep') ctx.send('say', { t: r.pick(a)[1] }); }
      if (s.ph === 'ask') { const q = view.q(s.i), n = e.k === 'm' ? 2 : q.o.length; if (complete(e, me, mine)) return; const last = e.T && t > s.t + 1.5 + e.T - .8;
        if (!hinted && e.k === 'k' && e.s === me && t > at + 2 && !his && e.T > 10) { hinted = true; tick.fix = [s.i, r.int(0, n - 1)]; ctx.shared.set('h' + me, { i: s.i, w: trUpper(q.o[tick.fix[1]][1].replace(/^["“]/, '')[0]) + '…' }); }
        const fixed = tick.fix?.[0] === s.i ? tick.fix[1] : null; if (!last && !(complete(e, hu, his) && t > at)) return; if (tick.w !== k) { tick.w = k; at = Math.max(at, t + .5 + r() * .7); if (!last) return; }
        const same = r() < .6, rnd = v => { let x; do x = r.int(0, n - 1); while (x === v && n > 1); return x; };
        if (e.k === 'c') ctx.shared.set('p' + s.i + me, { a: his?.g != null ? (same ? his.g : rnd(his.g)) : r.int(0, n - 1), g: his?.a != null ? (r() < .55 ? his.a : rnd(his.a)) : r.int(0, n - 1) }); else { const v = his?.a; ctx.shared.set('p' + s.i + me, { a: fixed ?? (v == null ? r.int(0, n - 1) : same !== (e.k === 't') ? v : rnd(v)), e: e.m.includes('e') && e.s !== me && r() < .3 ? 1 : 0 }); } }
      else if (s.ph === 'rev' && plan.mode === 'iddia' && itirazAcik(S, s.i)?.o === hu) { if (S.get('iy' + me)?.i !== s.i && t - itirazAcik(S, s.i).t > 2.4) S.set('iy' + me, { i: s.i, v: r() < .4 ? 1 : 0 }); }
      else if (s.ph === 'rev' && plan.mode === 'iddia' && e.k === 'k' && e.s === hu && S.get('r' + s.i)?.m === 0 && itirazHak(S, me) && S.get('r' + s.i).itz === undefined && t - s.t > 2.6 && tick.it !== s.i && (tick.it = s.i, r() < .3)) S.set('it' + me, { i: s.i, t: +t.toFixed(2) });
      else if (s.ph === 'rev' && !S.get('n' + s.i + me) && t - s.t > 2.6) S.set('n' + s.i + me, 1); };
    return { start() { ctx.every(150, tick); } };
  },
};
/** Aynı tohumdan aynı sezgi: iki otomatik oyuncu birbirini “tanır”. miss: bilerek ıskala */
function telepathic(seed, i, e, n, role, p, miss) { const f = k => hash(seed + ':' + i + k) % n; let v; if (e.k === 'c') v = p?.a == null ? f('own' + role) : f('own' + other(role)); else if (e.k === 't') v = (f('') + (role === 'A' ? 1 : 0)) % n; else v = f(''); if (miss && !(e.k === 'c' && p?.a == null)) v = (v + 1) % n; return v; }
