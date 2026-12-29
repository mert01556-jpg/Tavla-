// Ada arayüzü: künye kartı, sandık kartı, alt menü, eşya kartı, düzenleme çekmecesi, dilek/özet/gökyüzü sayfaları.
import { h, dayKey } from '../../core/util.js';
import { avatar, btn, ibtn, sheet as openSheet, icon, toast } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { store as S } from '../../core/store.js';
import { daysTogether } from '../../core/progress.js';
import { pairOrder, coupleName } from '../../screens/sh-couple.js';
import { heartIcon, countUp, pName, pEk } from '../../screens/sh-lib.js';
import { dateTR } from '../../screens/lf-kit.js';
import { upcoming } from '../../screens/lf-dates.js';
import { aic } from './icons.js';
import { thumb } from './thumbs.js';
import { simge } from './simge.js';
import { STAGES, stageOf, SKIES } from './world.js';
import { itemById, layout } from '../../shared/items.js';

const sheet = (f, o) => openSheet((el, close) => f(el, close)?.filter(Boolean), o);
const first = s => String(s || '').trim().split(/\s+/)[0]; const nf = n => Math.round(n).toLocaleString('tr-TR'); const press = (f, s = 'tap') => e => { audio.sfx(s); haptic.tap(); f?.(e); };
export function createHud(ctx, act) {
  const root = h('div.ada-ui'); ctx.root.append(root); const off = [];
  // ── künye ──
  const ln = h('b.hd-t'), l2 = h('span.hd-c'), l3 = h('span.hd-d'), avs = h('div.hd-a'), bar = h('i'), head = h('button.ada-head', { 'aria-label': 'Ada özeti', onclick: press(() => summary()) }, avs, h('div.hd-x', ln, l2, l3, h('div.hd-b', bar)), icon('chevron-down', 20));
  // ── sandık kartı ──
  const ct = h('b'), cd = h('span'), cbox = h('button.ada-card.ada-chest', { onclick: press(() => act.chest(), 'pop') }, thumb('sandik', 74), h('div.cd-x', ct, cd), h('span.cd-go', aic('gift', 22)));
  // ── alt menü ──
  const DK = [['ada', 'Adamız', 'tree-palm'], ['oyun', 'Oyun Seç', 'gamepad-2'], ['album', 'Anı Albümü', 'images'], ['ses', 'Sesli Sohbet', 'mic'], ['duzen', 'Özelleştir', 'palette']];
  const dk = h('nav.ada-dock', { 'aria-label': 'Ada menüsü' }, DK.map(([id, t, ic], i) => h('button', { class: i ? '' : 'on', onclick: press(() => act.dock(id), i ? 'swoosh' : 'tick') }, h('span.dk', icon(ic, 25)), h('span', t))));
  const qm = h('button.ada-qm', { 'aria-label': 'Hareketler', onclick: press(() => quick.classList.toggle('on')) }, icon('hand', 24)), quick = h('div.ada-quick', [['hand', 'El salla', 'wave'], ['music-2', 'Dans et', 'dance'], ['lamp', 'Dilek feneri', 'wish']].map(([ic, t, id]) => h('button', { 'aria-label': t, onclick: press(() => { quick.classList.remove('on'); act.quick(id); }) }, icon(ic, 21), h('span', t))));
  const slot = h('div.ada-slot'), low = h('div.ada-low', quick, h('div.ada-row', slot, h('div.ada-yn', h('button.ada-qm.gez', { 'aria-label': 'Adayı gez', onclick: press(() => act.gez(), 'swoosh') }, aic('footprints', 25), h('span', 'Adayı gez')), qm)), dk); root.append(head, low);
  let card = null, sel = null;
  const setCard = el => { if (card === el) return; const o = card; card = el; if (o) { o.classList.add('bye'); setTimeout(() => card !== o && o.remove(), 200); } if (el) { el.classList.remove('bye'); slot.append(el); } root.classList.toggle('info', !!el && el !== cbox); };
  /** Eşya/bilgi kartı. acts: [[etiket, simge, fn, sınıf]] */
  function info({ th, es, ic, title, text, cub, rozet, acts = [], sticky }) { const el = h('div.ada-card.ada-info', { role: 'dialog' }, h('div.nf-r', th ? thumb(th, 66) : es ? simge(es, 58) : ic && h('span.nf-i', aic(ic, 26)), h('div.cd-x', h('b', title), text && h('span', text)), !sticky && ibtn('x', () => home(), { aria: 'Kapat', cls: 'nf-x', sfx: 'back' })), cub != null && h('div.bar.nf-c', h('i', { style: { width: Math.round(cub * 100) + '%' } })), rozet && h('div.nf-z', rozet.map(([i, t, ok]) => h('span', { class: ok ? 'ok' : '' }, aic(i, 17), t))), acts.length ? h('div.nf-a', acts.map(([t, ic2, f, cls]) => { const b = btn(t, f, { cls: 'sm ' + (cls || 'ghost') }); if (ic2) b.prepend(ic2 === 'heart' ? heartIcon(18) : aic(ic2, 18)); return b; })) : null); setCard(el); return el; }
  const home = () => { sel = null; draw(); setCard(chestLeft ? cbox : null); }; let chestLeft = true;
  function draw() {
    const L = S.level, d = daysTogether(), n = S.count(`day/${dayKey()}/n`), p = S.count(`day/${dayKey()}/hearts`); ln.replaceChildren('Rüya Adamız', h('em', ' • '), 'Seviye ' + L.level); if (innerWidth < 380) ln.replaceChildren('Adamız', h('em', ' • '), 'Seviye ' + L.level); l2.textContent = coupleName() + (d ? ` • ${nf(d)} Gündür Birlikte` : ''); const short = coupleName() + (d ? ` • ${nf(d)} Gün` : '');
    l3.replaceChildren(...(n || p ? [n ? `Bugün ${n} Oyun` : 'Bugün', h('em', ` • +${nf(p)} Sevgi Puanı`)] : ['Bugünün ilk oyunu sizi bekliyor'])); bar.style.width = L.into / L.need * 100 + '%'; avs.replaceChildren(...pairOrder().map((q, i) => avatar({ ...q, hue: i ? 'pink' : 'cyan' }, 44)));
    const fit = (el, max, min) => { el.style.fontSize = max + 'px'; const k = el.clientWidth / el.scrollWidth; if (k < 1) el.style.fontSize = Math.max(min, Math.floor(max * k * 10) / 10) + 'px'; return max * k >= min; }; fit(ln, 17, 13); if (!fit(l2, 13.5, 11.2)) { l2.textContent = short; if (!fit(l2, 13.5, 11.2)) { l2.textContent = pairOrder().map(q => first(q.name)).join(' & ') + (d ? ` • ${nf(d)} Gün` : ''); fit(l2, 13.5, 11.2); } } fit(l3, 12.8, 10.8);
    const st = act.chestState(), my = act.chestMine(); chestLeft = st !== 'acildi'; cbox.dataset.st = st; const X = { hazir: ['Günün Ödülü Hazır!', 'Ortak sandığa dokunun'], cagri: ['Sandık Seni Bekliyor!', `${pName()} dokundu, sıra sende`], bekliyor: ['İlk Kilit Açıldı!', `${pEk('i')} bekliyor`], acildi: ['Bugünün Sandığı Açıldı', my ? `+${my.n} sevgi puanı kazandınız` : ''] }[st]; ct.textContent = X[0]; cd.textContent = X[1];
    if (card === cbox && !chestLeft) setCard(null); else if (!card && chestLeft && !editing) setCard(cbox);
  }
  // ── sandık sahnesi ──
  let wait = null; function chestWait() {
    if (wait || act.chestState() === 'acildi') return; const me = ctx.role, mk = r => h('div.cw-h', { class: r + (r === me ? ' on' : '') }, icon('hand', 40), h('span', r === me ? 'Sen' : first(pName()))); const solo = btn('Tek başıma aç, yarısı benim', () => { wait?.close(); act.chestSolo(); }, { cls: 'ghost block' });
    wait = sheet((el, close) => { el.append(h('div.cw-t', thumb('sandik', 150), h('i.cw-g')), h('h3.center', 'Bu sandık iki kalple açılır'), h('p.dim.center', ctx.partnerHere ? `${pEk('in')} de dokunması yeterli. Tam ödül ve sürpriz bir ada eşyası ikinizin olur.` : `${pName()} bugün adaya uğrayıp dokunduğunda tam ödül ikinizin olur. Dokunuşun burada bekler.`), h('div.cw-r', mk('A'), h('i.cw-l'), mk('B')), h('div.col', { style: { marginTop: '16px' } }, btn('Bekleyeceğim', close, { cls: 'primary block', ic: 'heart' }), solo)); }, { mid: true, cls: 'ada-sheet cw', onClose: () => { wait = null; } });
  }
  let doneDay = ''; function chestDone(r) {
    wait?.close(); if (doneDay === dayKey()) return; doneDay = dayKey(); const n = h('b.cr-n', '0'); sheet((el, close) => [h('div.cw-t.open', h('i.cw-g'), h('div.cw-o', thumb('sandik', 150), h('i.cw-b'), thumb('sandik', 150))), h('h3.center', r.duo ? 'Birlikte açtınız!' : 'Sandık aralandı'), h('div.cr-p', heartIcon(30), n), h('p.dim.center', r.duo ? 'Ortak sevgi puanınıza eklendi.' : 'Yarım ödül eklendi. Yarın birlikte açarsanız tamamı sizin.'), r.gift && h('div.cr-g', thumb(r.gift.m, 74), h('div', h('span', 'Adanıza bir armağan'), h('b', r.gift.name))), btn(r.gift ? 'Hemen yerleştir' : 'Harika', () => { close(); r.gift && act.placeGift(); }, { cls: 'primary block', ic: r.gift ? 'move' : 'heart' }), r.gift && btn('Çantaya koy', close, { cls: 'ghost block' })], { mid: true, cls: 'ada-sheet cw' }); countUp(n, r.duo ? r.T : r.n, { ms: 1100 }); audio.sfx('unlock'); haptic.big?.();
  }
  // ── özet ──
  function summary() {
    const D = `day/${dayKey()}/`, min = Math.max(1, Math.round(performance.now() / 60000)), L = S.level, st = stageOf(L.level), nx = STAGES[st + 1], mem = S.list('album/').filter(e => e.v.title).sort((a, b) => (b.v.at || b.t) - (a.v.at || a.t)).slice(0, 3), up = upcoming()[0], live = layout(S), pl = live.filter(i => !i.inv).length;
    const tile = (ic, v, t) => h('div.sm-t', aic(ic, 22), h('b', v), h('span', t));
    sheet((el, close) => [h('div.sm-h', h('div.hd-a', pairOrder().map((q, i) => avatar({ ...q, hue: i ? 'pink' : 'cyan' }, 56))), h('div', h('h3', coupleName()), h('p.dim', daysTogether() ? `${nf(daysTogether())} gündür birlikte` : 'Hikâyeniz yeni başlıyor'))),
      h('div.sm-g', tile('timer', min < 60 ? min + ' dk' : Math.floor(min / 60) + ' sa ' + min % 60 + ' dk', 'Bu oturum'), tile('gamepad-2', nf(S.count(D + 'n')), 'Biten oyun'), tile('heart', '+' + nf(S.count(D + 'hearts')), 'Sevgi puanı')),
      h('div.sm-l', h('div.row', h('b', STAGES[st].name), h('span.dim', `Seviye ${L.level}`), h('span.grow'), h('span.dim', `${nf(L.need - L.into)} puan kaldı`)), h('div.bar', h('i', { style: { width: L.into / L.need * 100 + '%' } })), h('p.dim', nx ? `Ada, seviye ${nx.lv} olduğunuzda büyüyüp “${nx.name}” olacak.` : 'Adanız en geniş hâline ulaştı.')),
      up && h('div.sm-u', aic(up.ic, 22), h('div', h('b', up.title), h('span', up.left === 0 ? 'Bugün! Ada sizin için süslendi.' : `${up.left} gün kaldı • ${dateTR(up.day, { year: false })}`))),
      mem.length ? h('div.sm-m', h('b', 'Son anılarınız'), mem.map(m => h('button', { onclick: press(() => { close(); act.dock('album'); }) }, aic(m.v.photo ? 'image' : 'heart', 20), h('span', m.v.title), h('em', dateTR(m.v.day || dayKey(), { year: false }))))) : h('p.dim.center', { style: { margin: '10px 0' } }, 'İlk anınız albüme eklendiğinde burada görünecek.'),
      h('p.sm-f', `Adada ${pl} eşya${act.visits() ? `, birlikte ${act.visits()} güzel gün` : ''}`)], { cls: 'ada-sheet sm' });
  }
  // ── dilek ──
  function wish() { sheet((el, close) => { const t = h('textarea.input', { maxLength: 80, placeholder: 'Bir dilek yaz…', 'aria-label': 'Dileğin' }), c = h('span.dim', '0/80'); t.addEventListener('input', () => { c.textContent = [...t.value].length + '/80'; }); const L = act.wishes(); return [h('h3', 'Dilek feneri'), h('p.dim', 'Dileğin fenerle göğe yükselir. Partnerin gökyüzünde ona dokunup okuyabilir.'), h('div', { style: { margin: '14px 0 6px' } }, t), h('div.row', { style: { marginBottom: '14px' } }, c, h('span.grow')), btn('Göğe bırak', () => { const v = t.value.trim(); if (!v) { t.focus(); return toast('Önce dileğini yaz', { ic: 'pencil' }); } close(); act.wishGo(v); }, { cls: 'gold block', ic: 'sparkles' }), L.length ? h('div.ws-l', h('b', 'Gökteki dilekler'), L.slice(0, 5).map(w => h('p', { class: w.r }, h('span', w.t), h('em', w.by)))) : null]; }, { cls: 'ada-sheet' }); }
  // ── düzenleme ──
  let editing = false, drawer = null, tab = 'canta'; const tools = h('div.ed-tools');
  function edit(on) { editing = on; root.classList.toggle('editing', on); if (on) { setCard(null); drawer = h('div.ed'); low.append(drawer); drawEd(); } else { drawer?.remove(); drawer = null; home(); } }
  function drawEd() {
    if (!drawer) return; const T = [['canta', 'Çanta', 'package-open'], ['gok', 'Gökyüzü', 'cloud'], ['kiyafet', 'Kıyafet', 'shirt'], ['magaza', 'Mağaza', 'store']]; const inv = layout(S).filter(i => i.inv), G = new Map(); for (const i of inv) (G.get(i.t) || G.set(i.t, []).get(i.t)).push(i); const cur = S.get('isl/sky', 'auto');
    const body = tab === 'canta' ? (G.size ? h('div.ed-s', [...G].map(([t, L]) => h('button.ed-i', { onclick: press(() => act.takeOut(L[0].id), 'pop') }, thumb(t === 'tas' ? 'tas' : itemById(t).m, 74), h('span', itemById(t).name), L.length > 1 && h('b', L.length)))) : h('div.ed-e', h('p', 'Çantan boş. Adadaki bir eşyaya dokunup taşıyabilir ya da mağazadan yenisini alabilirsin.')))
      : h('div.ed-s.sky', SKIES.map(([id, t]) => h('button.ed-k', { class: id + (cur === id ? ' on' : ''), onclick: press(() => { S.set('isl/sky', id); drawEd(); }, 'magic') }, aic({ auto: 'clock', dawn: 'sunrise', day: 'sun', sunset: 'sunset', night: 'moon' }[id], 24), h('span', t))));
    drawer.replaceChildren(h('div.ed-h', h('div.ed-n', T.map(([id, t, ic]) => h('button', { class: tab === id ? 'on' : '', onclick: press(() => { if (id === 'magaza') return act.shop(); if (id === 'kiyafet') return act.shop('kiyafet'); tab = id; drawEd(); }) }, aic(ic, 19), h('span', t)))), ibtn('check', () => act.edit(false), { aria: 'Düzenlemeyi bitir', cls: 'ed-ok', sfx: 'ok' })), tools, body); drawTools();
  }
  /** Seçili eşya araçları */
  function select(o) { sel = o; drawTools(); } function drawTools() { tools.hidden = !sel; drawer?.classList.toggle('has', !!sel); if (!sel) return; const b = (ic, t, f, cls = '') => h('button', { class: cls, 'aria-label': t, onclick: press(f) }, aic(ic, 22), h('span', t)); tools.replaceChildren(h('div.et-n', { class: sel.bad ? 'bad' : '' }, h('b', sel.name), h('span', sel.bad || 'Sürükleyip bırak')), h('div.et-b', b('rotate-ccw', 'Sola', () => act.rotate(-1)), b('rotate-cw', 'Sağa', () => act.rotate(1)), b('grid-3x3', 'Izgara', () => act.snap(), act.snapOn() ? 'on' : ''), b('package-open', 'Çantaya', () => act.stash()), b('check', 'Tamam', () => act.drop(), 'ok'))); }
  // ── sinema ──
  let cineEl = null; function cine(on, fns) { root.classList.toggle('cine', on); cineEl?.remove(); cineEl = null; if (!on) return; const t = h('b'), s = h('span'); cineEl = h('div.ada-cine', h('div.cn-t', t, s), h('div.cn-b', ibtn('chevron-left', () => fns.go(-1), { aria: 'Önceki' }), btn('Filmden çık', fns.close, { cls: 'ghost sm', ic: 'x' }), ibtn('chevron-right', () => fns.go(1), { aria: 'Sonraki' }))); root.append(cineEl); cineEl.set = (a, b) => { t.textContent = a; s.textContent = b; }; return cineEl; }
  const tip = h('div.ada-tip'); root.append(tip); let tipT; function hint(text, ms = 4200) { clearTimeout(tipT); tip.textContent = text; tip.classList.add('on'); tipT = setTimeout(() => tip.classList.remove('on'), ms); }
  let dt; off.push(S.on('change', k => { if (/^(day|spent|hearts|isl\/ch|since|c\/)/.test(k) || !k.startsWith('isl/')) { clearTimeout(dt); dt = setTimeout(() => { draw(); }, 120); } if (editing && k.startsWith('isl/')) { clearTimeout(drawEd.t); drawEd.t = setTimeout(drawEd, 80); } }));
  draw(); return { hizli: () => quick.classList.toggle('on'), root, draw, info, home, chestWait, chestDone, closeWait: () => wait?.close(), closeQuick() { const on = quick.classList.contains('on'); quick.classList.remove('on'); return on; }, get edH() { return low.offsetHeight; }, summary, wish, edit, drawEd, select, cine, hint, get editing() { return editing; }, get card() { return card; }, destroy() { off.forEach(f => f()); clearTimeout(dt); clearTimeout(tipT); clearTimeout(drawEd.t); } };
}
