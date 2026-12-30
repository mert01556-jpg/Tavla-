// Telepati Testi kurulum ekranı: serbest oyunlar, 40 bölümlük yolculuk, uyum haritası ve çiftin kendi soruları.
import { h, uid, fmt } from '../../core/util.js';
import { BANK, CATS, SOLO_CATS, COUNT, iconUrl } from './bank.js';
import { KIND, MODS, customList, easedGoals } from './plan.js';
import { chapters, flat, JOURNEY } from './levels.js';
import { bilBant, borcYaz } from './iddia.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';

const HEART = '<svg class="hb" viewBox="0 0 24 24" stroke-linejoin="round"><path d="M12 21C6.5 17 2 13.2 2 8.3A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 10 2.3C22 13.2 17.5 17 12 21z"/></svg>';
const IDEAS = [['Bu hafta sonu ne yapalım?', 'b'], ['En sevdiğim yemek hangisi?', 'k'], ['Beni en çok ne güldürür?', 'k'], ['İlk tatilimiz nereye olsun?', 'b'], ['En utandığım an hangisiydi?', 'k'], ['Hangi huyum seni gülümsetir?', 'b'], ['Bana en çok hangi renk yakışır?', 'k'], ['Bizim şarkımız hangisi?', 'b']];
const MODES = [['klasik', 'brain', '#ffcf8a', '#ff6fa5'], ['yildirim', 'zap', '#fff0a8', '#ff9a3c'], ['kim', 'users', '#a6ecfb', '#ff8fc4'], ['derin', 'infinity', '#d9b8ff', '#7f8cff'], ['bizim', 'notebook-pen', '#ffd0a0', '#c78bff']];

export function render(el, api) {
  const { ui, store } = api, { icon, btn, sheet, stars, confirmBox, toast } = ui, tap = f => e => { audio.sfx('tap'); haptic.tap(); f(e); };
  if (!document.getElementById('tp-css')) document.head.append(h('link', { id: 'tp-css', rel: 'stylesheet', href: 'js/games/telepathy/style.css' }));
  const img = n => h('img', { src: iconUrl(n), alt: '', draggable: false }), root = h('div.tpm'), gp = (k, d) => store.get('g/telepathy/' + k, d); let sel = 0, tm; el.append(root);
  const lvOf = m => flat.findIndex(l => l.mode === m) + 1, open = n => api.unlocked ? api.unlocked(n) : n === 1 || api.stars(n - 1) > 0, next = () => { for (let n = 1; n <= JOURNEY; n++) if (!api.stars(n) && open(n)) return n; for (let n = 1; n <= JOURNEY; n++) if (api.stars(n) < 3 && open(n)) return n; return 1; };

  function draw() {
    const y = root.scrollTop, un = gp('unvan'), nx = next(); sel ||= nx; const jst = flat.slice(0, JOURNEY).reduce((s, l, i) => s + api.stars(i + 1), 0);
    const seen = Object.keys(BANK).reduce((s, c) => s + [...gp('seen/' + c, '')].filter(x => x === '1').length, 0);
    root.replaceChildren(
      h('div.tpm-hero', h('div', h('small', un ? `En iyi unvanınız • %${un.p}` : `${fmt(COUNT)} soru sizi bekliyor`), h('h3', un ? un.t : 'Birbirinizi ne kadar tanıyorsunuz?'), un ? h('p', `${fmt(seen)}/${fmt(COUNT)} soruyu birlikte gördünüz`) : null, h('button.tpm-map', { onclick: tap(mapSheet) }, icon('activity', 18), 'Uyum haritası')), h('img', { src: 'assets/games/telepathy/hero.webp', alt: '' }), h('button.tpm-go', { onclick: () => { audio.sfx('go'); haptic.ok(); api.launch(nx, {}); } }, icon('play', 22), h('span', h('small', jst ? 'Yolculuğa devam' : 'Yolculuğa başla'), h('b', `${nx}. ${flat[nx - 1].title}`)), icon('chevron-right', 22))),
      h('button.tpm-id', { dataset: { mode: 'iddia' }, onclick: () => { audio.sfx('go'); haptic.ok(); api.launch(lvOf('iddia'), {}); } }, img('handshake'), h('div', h('small', 'Birbirinize karşı'), h('b', 'İddia'), h('span', 'Kartını seç, partnerinin aklını oku. Kaybeden borcunu öder!')), icon('chevron-right', 22)),
      defter(), bilBant(oyuncular(), gp('bil', {}), 'Kim kimi daha iyi tanıyor?'),
      h('h4', 'Serbest oyunlar'),
      h('div.tpm-modes', MODES.map(([m, ic, a, b], i) => { const n = lvOf(m), l = flat[n - 1], cu = m === 'bizim' ? customList().length : 0; return h('button.tpm-m', { class: i === 4 ? 'w' : '', style: { '--m1': a, '--m2': b }, dataset: { mode: m }, onclick: tap(() => m === 'klasik' ? catSheet() : m === 'bizim' ? ownSheet() : api.launch(n, {})) }, img(ic), i < 4 && api.stars(n) ? stars(api.stars(n), 3, 14) : null, h('b', l.title), h('span', m === 'bizim' ? cu ? `${cu} sorunuz hazır` : 'Kendi sorularınızı yazın, birbirinizi sınayın' : l.tag)); })),
      h('h4', 'Yolculuk', h('span', `${jst}/${JOURNEY * 3} yıldız`)),
      ...chapters.slice(0, 5).map((c, ci) => { const base = ci * 8, T = api.totalStars, lock = !globalThis.__unlock && c.needStars > T, got = c.levels.reduce((s, _, i) => s + api.stars(base + i + 1), 0);
        return h('section.tpm-ch', { class: lock ? 'lock' : '', style: { '--cc': c.color } }, h('div.tpm-chh', h('div', h('b', c.title), h('p', c.sub)), lock ? icon('lock', 20) : h('span', icon('star', 16), `${got}/24`)),
          lock ? h('div.tpm-gate', icon('star', 16), `${c.needStars - T} yıldız daha toplayınca açılır`) : [h('div.tpm-ls', c.levels.map((l, i) => { const n = base + i + 1, s = api.stars(n), o = s > 0 || open(n); return h('button.tpm-l', { class: (s === 3 ? 'pf' : s ? 'ok' : o ? n === nx ? 'nx' : '' : 'lk') + (sel === n ? ' sel' : ''), dataset: { n }, 'aria-label': `Bölüm ${n}: ${l.title}`, onclick: () => { haptic.tap(); if (!o) { audio.sfx('bad', { vol: .5 }); toast('Önce bir önceki bölümü geçin', { ic: 'lock' }); return; } audio.sfx('pop'); sel = n; draw(); } }, h('i', { html: HEART }, h('span', o ? n : icon('lock', 18))), s ? stars(s, 3, 14) : null); })), sel > base && sel <= base + 8 ? card(sel) : null]); }));
    root.scrollTop = y;
  }
  const oyuncular = () => { const s = api.session, m = { name: 'Sen', ...s.me }, p = { name: 'Partnerin', ...s.partner }, a = s.side !== 'B'; return { A: { ...(a ? m : p), hue: 'cyan' }, B: { ...(a ? p : m), hue: 'pink' } }; };
  // ---------- iddia defteri ----------
  const borcMetni = b => { const P = oyuncular(); return b.w ? borcYaz(b.x, P[b.w === 'A' ? 'B' : 'A'].name, P[b.w].name) : `${b.ad}: berabere kaldınız, ikiniz de borçlusunuz`; };
  function defter() { const L = gp('borc', []), acik = L.filter(b => !b.ok); return h('button.tpm-df', { onclick: tap(defterSheet) }, icon('notebook-pen', 24), h('div', h('b', 'İddia defteri'), h('span', acik.length ? `${acik.length} borç ödenmeyi bekliyor` : L.length ? 'Bütün borçlar ödendi, tertemiz' : 'Borçlar burada durur, kendi iddianı da ekle')), icon('chevron-right', 20)); }
  function defterSheet() {
    const box = h('div.scroll.tpd'), inp = h('input.input', { maxLength: 60, placeholder: 'Kaybeden tatlı ısmarlar', 'aria-label': 'Yeni iddia', enterKeyHint: 'done' }); let of;
    const ekle = () => { const x = inp.value.trim().replace(/[{}<>]/g, ''); if (x.length < 4) { audio.sfx('bad', { vol: .5 }); inp.focus(); return; } store.set('g/telepathy/iddiam', [{ id: uid(6), x }, ...gp('iddiam', [])].slice(0, 20)); inp.value = ''; audio.sfx('ok'); haptic.ok(); };
    const ciz = () => { const L = gp('borc', []), K = gp('iddiam', []); box.replaceChildren(...(L.length ? L.slice(0, 20).map(b => h('div.tpd-i', { class: b.ok ? 'ok' : '' }, img(b.ic), h('div', h('p', borcMetni(b)), h('small', new Date(b.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + (b.ok ? ' • ödendi' : ''))), h('button', { 'aria-label': b.ok ? 'Ödenmedi say' : 'Ödendi', onclick: () => { audio.sfx(b.ok ? 'back' : 'coin'); haptic.ok(); store.set('g/telepathy/borc', gp('borc', []).map(q => q.id === b.id ? { ...q, ok: b.ok ? 0 : 1 } : q)); } }, icon(b.ok ? 'undo-2' : 'check', 22)))) : [h('p.dim', 'Henüz borç yok. İddia oyununda kaybeden buraya yazılır, ödeyince işaretlersiniz.')]),
      h('h4', 'Kendi iddialarınız'), h('div.tpd-e', inp, btn('Ekle', ekle, { cls: 'primary', ic: 'plus' })), ...K.map(k => h('div.tpq-i', h('div', h('b', k.x)), h('button', { 'aria-label': 'Sil', onclick: tap(() => store.set('g/telepathy/iddiam', gp('iddiam', []).filter(q => q.id !== k.id))) }, icon('trash-2', 19)))), K.length ? '' : h('p.dim', 'Ekledikleriniz seçim kartlarının arasına karışır.')); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ekle(); } }); of = store.on('change', k => typeof k === 'string' && /telepathy\/(borc|iddiam)/.test(k) && ciz()); ciz();
    sheet((s, close) => [h('h3', 'İddia defteri'), h('p.dim', 'Ödenen borcu işaretleyin. Defter iki telefonda da aynı.'), box, btn('Tamam', () => close(), { cls: 'cyan block' })], { onClose: () => { of(); draw(); } });
  }
  function card(n) { const l = flat[n - 1], g = easedGoals(n, k => gp(k, 0), api.solo), ks = [...new Set([...l.r.matchAll(/[kbimct]/g)].map(m => m[0]))], md = [['*', 'x'], ['!', 'e'], ['~', 's']].filter(([c]) => l.r.includes(c)).map(([, k]) => MODS[k].name); return h('div.tpm-card', h('div', h('b', `${n}. ${l.title}`), h('p', `Hedef %${g[0]} uyum • ${[...l.r.matchAll(/[kbimct]/g)].length} tur`), h('p', l.tag && !/final/i.test(l.tag) ? l.tag : [...ks.map(k => KIND[k].name), ...md].slice(0, 3).join(', '))), btn('Oyna', () => api.launch(n, {}), { cls: 'primary', ic: 'play', sfx: 'go' })); }

  // ---------- Klasik: konu seçimi ----------
  function catSheet() {
    let on = new Set(gp('cats', SOLO_CATS).filter(c => SOLO_CATS.includes(c))); if (!on.size) on = new Set(SOLO_CATS);
    sheet((s, close) => { const box = h('div.tpc'), dr = () => box.replaceChildren(...SOLO_CATS.map(c => h('button', { class: on.has(c) ? 'on' : '', 'aria-pressed': on.has(c), onclick: tap(() => { on.has(c) ? on.size > 1 && on.delete(c) : on.add(c); dr(); }) }, img(CATS[c].ic), h('span', CATS[c].name)))); dr(); return [h('h3', 'Hangi konular?'), h('p.dim', '10 tur, her turda roller değişir. Son tur altın: iki kat değerli.'), box, btn('Başlayalım', () => { store.set('g/telepathy/cats', [...on]); close(); api.launch(lvOf('klasik'), { cats: [...on] }); }, { cls: 'primary block', ic: 'play', sfx: 'go' })]; });
  }
  // ---------- uyum haritası ----------
  function mapSheet() {
    const c = gp('cat', {}), L = Object.keys(CATS).filter(k => c[k]?.[1]).map(k => [k, Math.round(c[k][0] / c[k][1] * 100), c[k][2]]).sort((a, b) => b[1] - a[1]);
    sheet((s, close) => { const bars = L.map(([k, p, n]) => h('div.tp-cb', { class: p >= 70 ? 'g' : '', dataset: { p } }, img(CATS[k].ic), h('div', h('span', `${CATS[k].name} (${n})`, h('b', '%' + p)), h('div', h('i'))))); setTimeout(() => bars.forEach(b => b.querySelector('i').style.width = b.dataset.p + '%'), 120); return [h('h3', 'Uyum haritanız'), h('p.dim', L.length ? 'Birlikte oynadığınız bütün turların konu konu özeti. Parantez içi tur sayısı.' : 'Partnerinle ilk oyununuzu bitirince konu konu uyumunuz burada görünecek.'), h('div.tpu', bars), h('div', { style: { marginTop: '16px' } }, btn('Tamam', () => close(), { cls: 'cyan block' }))]; });
  }
  // ---------- bizim sorularımız ----------
  function ownSheet() {
    const box = h('div.tpq'), sh = sheet(() => [h('h3', 'Bizim Sorularımız'), box], { onClose: () => { off(); draw(); } }), off = store.on('change', k => typeof k === 'string' && k.startsWith('g/telepathy/q/') && list.on && list());
    function list() { list.on = true; const L = customList(), miss = 3 - L.length; box.replaceChildren(h('p.dim', L.length ? miss > 0 ? `Oynamak için ${miss} soru daha yazın.` : 'Her oyunda en çok 10 soru karışık gelir.' : 'Yalnız ikinizin bileceği sorular yazın. Partnerinin telefonunda da görünür.'), ...L.map(q => h('div.tpq-i', h('div', h('b', q.q), h('span', `${q.o.length} şık • ${q.k === 'b' ? 'ikiniz aynı cevabı arar' : `${q.by || 'yazan'} cevaplar, partneri tahmin eder`}`)), h('button', { 'aria-label': 'Düzenle', onclick: tap(() => form(q)) }, icon('pencil', 19)), h('button', { 'aria-label': 'Sil', onclick: tap(async () => { if (await confirmBox('Soru silinsin mi?', q.q, { yes: 'Sil', danger: true })) store.del('g/telepathy/q/' + q.id); }) }, icon('trash-2', 19)))), h('div.row', btn('Soru yaz', () => form(), { cls: (miss > 0 ? 'primary' : 'ghost') + ' grow', ic: 'plus' }), miss > 0 ? null : btn('Oyna', () => { sh.close(); api.launch(lvOf('bizim'), {}); }, { cls: 'primary grow', ic: 'play', sfx: 'go' }))); }
    function form(q) {
      list.on = false; let kind = q?.k || 'k'; const qi = h('input.input', { maxLength: 80, placeholder: 'Soruyu buraya yaz', value: q?.q || '', 'aria-label': 'Soru' }), os = [0, 1, 2, 3].map(i => h('input.input', { maxLength: 28, placeholder: i < 2 ? `${i + 1}. şık` : `${i + 1}. şık (istersen)`, value: q?.o[i] || '', 'aria-label': `${i + 1}. şık` })), err = h('div.tpq-e'), seg = h('div.tpq-s'), ds = () => seg.replaceChildren(...[['k', q?.by && q.by !== api.session.me.name ? `${q.by} cevaplar, sen tahmin edersin` : 'Ben cevaplarım, partnerim tahmin eder'], ['b', 'İkimiz aynı cevabı buluruz']].map(([k, t]) => h('button', { class: kind === k ? 'on' : '', onclick: tap(() => { kind = k; ds(); }) }, t))); ds();
      const save = () => { const t = qi.value.trim(), o = os.map(x => x.value.trim()).filter(Boolean), bad = m => { err.textContent = m; audio.sfx('bad', { vol: .5 }); haptic.bad(); }; if (t.length < 5) return bad('Önce soruyu yaz.'); if (o.length < 2) return bad('En az iki şık gerekiyor.'); if (new Set(o.map(x => x.toLocaleLowerCase('tr-TR'))).size < o.length) return bad('Aynı şık iki kez yazılmış.'); store.set('g/telepathy/q/' + (q?.id || uid(8)), { q: t, o, k: kind, by: q?.by || api.session.me.name, s: q ? q.s : api.session.side }); audio.sfx('ok'); haptic.ok(); list(); };
      for (const x of [qi, ...os]) x.addEventListener('input', () => { err.textContent = ''; });
      box.replaceChildren(q ? '' : h('div.tpq-ideas', IDEAS.map(([t, k]) => h('button.chip', { onclick: tap(() => { qi.value = t; kind = k; ds(); os[0].focus(); }) }, icon('lightbulb', 16), t))), h('label', 'Soru', qi), seg, ...os.map((o, i) => h('div.tpq-o', h('i', 'ABCD'[i]), o)), err, h('div.row', btn('Vazgeç', list, { cls: 'ghost grow', sfx: 'back' }), btn('Kaydet', save, { cls: 'primary grow', ic: 'check' })));
    }
    list();
  }
  draw(); const f = root.querySelector('.tpm-card'); if (sel > 4 && f) f.scrollIntoView({ block: 'center' });
  const off = store.on('change', () => { tm ||= setTimeout(() => { tm = 0; if (root.isConnected) draw(); }, 250); });
  return () => { off(); clearTimeout(tm); root.remove(); };
}
