// Kabuk ekranlarının ortak parçaları: bölüm bilgisi, oyunu başlatma akışı, dünya görseli, bağlantı metinleri.
import { h, ek, fmt } from '../core/util.js';
import { icon, btn, ibtn, sheet, avatar, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic, shareText } from '../core/native.js';
import { session } from '../core/session.js';
import { store, blobs, local } from '../core/store.js';
import { runtime } from '../core/runtime.js';
import { app } from '../core/app.js';
import { starsOf, totalStars } from '../core/progress.js';
import { gameById } from '../games/registry.js';
import { botPicker } from './sh-duel.js';
import { calm } from './sh-move.js';
import { cagir, cagirYazisi } from './sh-bildirim.js';
import { vakitKur } from './sh-vakit.js';

export const GICON = { race: 'car', golf: 'trophy', tavla: 'dices', hockey: 'zap', words: 'keyboard', pisti: 'layers', yedili: 'flame', pool: 'target', okey: 'grid-2x2', penalty: 'award', wheel: 'refresh-cw', four: 'circle-check', battle: 'compass', quiz: 'lightbulb', draw: 'palette', names: 'list', sonkat: 'moon-star', tassur: 'arrow-down', xox: 'x', detective: 'search', worlds: 'moon', birds: 'wand-sparkles', telepathy: 'heart-handshake', secrets: 'notebook-pen', island: 'tree-palm' };

// ---------- bölümler ----------
const cache = {};
export function loadLevels(id) {
  return cache[id] ||= import(`../games/${id}/levels.js`).catch(e => { console.warn('levels.js', id, e.message); delete cache[id]; return {}; }).then(m => {
    const chapters = m.chapters?.length ? m.chapters : m.renderMenu || m.setup ? [] : [{ title: gameById(id)?.sub || 'Yolculuk', levels: Array.from({ length: 10 }, (_, i) => ({ title: 'Bölüm ' + (i + 1) })) }];
    const flat = []; chapters.forEach((c, ci) => (c.levels || []).forEach((l, li) => flat.push({ ...l, n: flat.length + 1, ch: ci, li, chapter: c })));
    return { chapters, flat, total: flat.length, renderMenu: m.renderMenu, setup: m.setup };
  });
}
export const isUnlocked = (game, L, n) => {
  if (globalThis.__unlock === true) return true; const l = L.flat[n - 1]; if (L.flat.length && !l) return false;
  if (l?.chapter.needStars > totalStars(game)) return false; return n <= 1 || starsOf(game, n - 1) > 0;
};
/** Sıradaki bölüm: açık ve henüz geçilmemiş ilk bölüm; hepsi bittiyse 3 yıldızı eksik olan ilk bölüm */
export function nextLevel(game, L) { const f = L.flat.filter(l => !l.mode); return (f.find(l => !starsOf(game, l.n) && isUnlocked(game, L, l.n)) || f.find(l => starsOf(game, l.n) < 3 && isUnlocked(game, L, l.n)) || f[0])?.n || 1; }
/** Sırası olmayan seçimler (serbest kip, deste) numarayla değil adıyla anılır */
export const adiyla = l => !!(l?.mode || l?.adiyla), bolumAdi = l => adiyla(l) ? l.title : `Bölüm ${l.n}`;
export const bestSync = game => store.getMax('y/' + game, 0);

/** Bir maçın o anki kipi: kapışma mı (birlikte oyunların içindeki kapışmalar dâhil), anlatımı, özel adı, yarım kalınca saklanıyor mu */
export function kip(d) {
  const g = d?.meta || {}, n = d?.level || 0, p = d?.params || {}, u = !g.vs && g.duello?.mi(n, p) ? g.duello : null;
  return { vs: !!(g.vs || u), duello: u, ozel: u ? null : g.ozel?.(n, p) || null, elAdi: u?.elAdi || g.elAdi || 'el', saklar: !!g.saklar?.(n, p), g: u ? { ...g, how: u.how, pics: u.pics } : { ...g, ...g.anlat?.(p) } };
}
/** Yeni bir maça taşınacak seçimler: “kaldığın yerden” ve “baştan” işaretleri bir kez kullanılır */
export const yeniMac = p => { const { yeni, devam, ...q } = p || {}; void yeni; void devam; return q; };

// ---------- partner ----------
export const pName = () => session.partner?.name || 'Partnerin';
/** Partnerin adı ekiyle; adı henüz bilinmiyorsa düzgün Türkçe karşılığı */
export const pEk = t => session.partner?.name ? ek(session.partner.name, t) : { in: 'Partnerinin', i: 'Partnerini', e: 'Partnerine', le: 'Partnerinle', de: 'Partnerinde', den: 'Partnerinden' }[t];
/** Uzun ad kelime ortasından bölünmesin: en uzun kelime `w` pikseline sığacak yazı boyu */
export const fitName = (name, w, base) => ({ fontSize: Math.max(11, Math.min(base, w / (Math.max(1, ...String(name || '').split(/\s+/).map(x => x.length)) * .59))).toFixed(1) + 'px' });
const sName = () => { const f = (session.partner?.name || 'Partnerin').split(/\s+/)[0]; return f.length > 10 ? 'Partnerin' : f; };
export const partnerCard = () => session.partner || { name: '?', hue: session.side === 'B' ? 'cyan' : 'pink' };
const wantAvatar = async () => { const a = session.partner?.avatar; if (session.online && a?.startsWith?.('blob:') && !(await blobs.has(a.slice(5)))) session.send('blob?', [a.slice(5)]); };
session.on('partner', wantAvatar); session.on('online', wantAvatar);
let lostAt = 0; session.on('status', s => { lostAt = s === 'lost' ? Date.now() : 0; });
/** Bağlantı durumu: {key, short, long, tone} */
export function connState() {
  const off = !navigator.onLine && !session.dev;
  if (session.online) return { key: 'on', short: `${sName()} bağlı`, long: `${pName()} şu an seninle`, tone: 'on' };
  if (!session.paired) return { key: 'none', short: 'Partnerini bağla', long: 'Henüz bir partnerle eşleşmedin', tone: 'none' };
  if (off) return { key: 'net', short: 'İnternet yok', long: 'Telefonun internete bağlı değil', tone: 'off' };
  const lost = lostAt && Date.now() - lostAt < 15000;
  return { key: lost ? 'lost' : 'wait', short: lost ? 'Yeniden bağlanıyor' : `${sName()} bekleniyor`, long: `${pName()} uygulamayı açınca kendiliğinden bağlanırsınız`, tone: 'wait' };
}
export const inviteText = () => `${session.me.name} seni DUO: Kalpten Kalbe’de bekliyor! Uygulamayı aç, kendiliğinden bağlanacağız.`;
export async function doShare(text) { const r = await shareText(text); if (r === 'copied') toast('Mesaj kopyalandı, istediğin yere yapıştırabilirsin', { ic: 'copy' }); else if (!r) toast('Paylaşım açılamadı', { ic: 'triangle-alert' }); }

// ---------- görsel ----------
export function worldArt(id, { small, lazy, cls = '' } = {}) {
  const g = gameById(id) || {}, el = h('div.w-art', { class: cls, dataset: { art: id }, style: { '--c1': g.c1 || '#6fdcf5', '--c2': g.c2 || '#ff8fc4' } });
  const w = !small && !lazy && warmed.get(id), hot = w && w.naturalWidth ? w : null, img = hot || h('img', { decoding: 'async', loading: lazy ? 'lazy' : 'eager', src: `assets/art/worlds/${id}${small ? '-s' : ''}.webp` }); if (hot) warmed.delete(id); img.alt = ''; img.draggable = false;
  img.onerror = () => { if (small && !img.dataset.t) { img.dataset.t = 1; img.src = `assets/art/worlds/${id}.webp`; return; } img.remove(); el.classList.add('none'); el.append(rock(id)); };
  const t0 = performance.now(); img.onload = () => { if (performance.now() - t0 > 70 && img.isConnected && !calm()) img.animate([{ opacity: 0, transform: 'scale(.93)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); }; // geç gelen görsel zıplamasın
  el.append(img); return el;
}
/** Yakında görünecek adaların görselini önceden çöz (en son 7'si tutulur) */
const warmed = new Map();
export function warmArt(id) { if (!id) return; let i = warmed.get(id); if (i) { warmed.delete(id); warmed.set(id, i); return; } i = new Image(); i.src = `assets/art/worlds/${id}.webp`; i.decode().catch(() => {}); warmed.set(id, i); if (warmed.size > 7) warmed.delete(warmed.keys().next().value); }
function rock(id) { // görsel yoksa: ışıklı küçük ada
  const g = gameById(id) || {}, u = 'rk' + id; const d = h('div.w-rock', { html: `<svg viewBox="0 0 300 300"><defs><linearGradient id="${u}a" x1="0" x2="1"><stop offset="0" stop-color="${g.c1}"/><stop offset="1" stop-color="${g.c2}"/></linearGradient><linearGradient id="${u}b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a5599"/><stop offset="1" stop-color="#141a42"/></linearGradient></defs><path d="M52 168c-8 26 22 34 36 56 12 20 26 52 58 56 30-2 40-34 58-54 20-20 52-30 44-58z" fill="url(#${u}b)"/><path d="M96 200l22 48 14-30zM170 206l-6 52 30-40z" fill="#0c1134" opacity=".45"/><ellipse cx="150" cy="166" rx="102" ry="30" fill="url(#${u}a)"/><ellipse cx="150" cy="160" rx="92" ry="24" fill="#fff" opacity=".16"/><circle cx="150" cy="104" r="50" fill="url(#${u}a)" opacity=".95"/><circle cx="150" cy="104" r="50" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/></svg>` }); d.append(icon(GICON[id] || 'sparkles', 44)); return d;
}
/** Yan menü şeridi: oyunun kendi afişi; yoksa adasından kesit */
export function bannerArt(id, lazy) {
  const g = gameById(id) || {}, el = h('div.dw-art', { style: { '--c1': g.c1 || '#6fdcf5', '--c2': g.c2 || '#ff8fc4', '--s0': g.sky?.[0] || '#0b1230', '--s1': g.sky?.[1] || '#231540' } }), img = h('img', { alt: '', draggable: false, decoding: 'async', loading: lazy ? 'lazy' : 'eager', src: `assets/art/banner/${id}.webp` });
  img.onerror = () => { if (!img.dataset.t) { img.dataset.t = 1; el.classList.add('kes'); img.src = `assets/art/worlds/${id}.webp`; return; } img.remove(); el.classList.add('none'); el.append(rock(id)); }; el.append(img); return el;
}
export const heartIcon = (s = 18) => { const i = icon('heart', s); i.classList.add('fillh'); return i; };
/** İki ip + ortadaki durum. state: 'search' | 'join' | 'idle' */
export function pairThreads(state = 'search') { return h('div.pth', { class: state, html: '<svg viewBox="0 0 200 60" preserveAspectRatio="none"><defs><linearGradient id="ptA"><stop offset="0" stop-color="#6fdcf5"/><stop offset="1" stop-color="#6fdcf5" stop-opacity="0"/></linearGradient><linearGradient id="ptB"><stop offset="0" stop-color="#ff8fc4" stop-opacity="0"/><stop offset="1" stop-color="#ff8fc4"/></linearGradient><linearGradient id="ptG"><stop offset="0" stop-color="#6fdcf5"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff8fc4"/></linearGradient></defs><path class="a" d="M0 30C30 4 60 56 96 30"/><path class="b" d="M200 30C170 56 140 4 104 30"/><path class="g" d="M0 30C32 -2 68 -2 100 30S168 62 200 30"/><path class="g g2" d="M0 30C32 62 68 62 100 30S168 -2 200 30"/></svg>' }); }
/** Sayı sayacı */
export function countUp(el, to, { from = 0, ms = 900, f = fmt, tick } = {}) { const t0 = performance.now(); let lastT = 0; const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - (1 - k) ** 3; el.textContent = f(from + (to - from) * e); if (tick && t - lastT > 70 && k < 1) { lastT = t; tick(k); } if (k < 1 && el.isConnected) requestAnimationFrame(step); }; el.textContent = f(from); requestAnimationFrame(step); }

// ---------- kapışma kurulumu ----------
/** Meydan’da en son seçilen kurallar (sh-duel.js 'setup/<oyun>' altına yazar); yoksa oyunun varsayılanı */
export function setupParams(id, L) { const o = { ...(store.get('setup/' + id) || {}) }; for (const x of L?.setup?.options || []) if (!x.items.some(i => i.v === o[x.key])) o[x.key] = x.def ?? x.items[0]?.v; return o; }
/** “3 el • Orta” gibi kısa özet */
export function setupText(id, L) { const p = setupParams(id, L); return (L?.setup?.options || []).map(x => x.items.find(i => i.v === p[x.key])?.t).filter(Boolean).slice(0, 2).join(' • '); }
/** Hiç sormadan başlat: kapışmada son ayarlar, bölümlü oyunda sıradaki bölüm, adada ziyaret */
export async function quickPlay(id, vakit = '') { const g = gameById(id); if (!g) return; if (g.hub) return runtime.play(id, 1, {}, { role: session.side }); const L = await loadLevels(id); return g.vs ? launch(id, 0, vakitKur(vakit, id, L.setup, setupParams(id, L))) : launch(id, nextLevel(id, L)); }

// ---------- son oynananlar ve favoriler ----------
runtime.on('enter', d => { if (gameById(d.game)?.kind) local.set('recent', [d.game, ...(local.get('recent') || []).filter(x => x !== d.game)].slice(0, 6)); });
export const recents = () => (local.get('recent') || []).filter(id => gameById(id)?.kind);
/** Favoriler iki telefonda da görünür: 'fav/A' ve 'fav/B' ortak kayıtta durur */
const other = s => s === 'B' ? 'A' : 'B', favList = v => Array.isArray(v) ? v.filter(id => gameById(id)) : [];
export const favs = { mine: () => favList(local.get('favs')), theirs: () => session.paired ? favList(store.get('fav/' + other(session.side))) : [], has: id => favs.mine().includes(id),
  toggle(id) { const l = favs.mine(), on = !l.includes(id); local.set('favs', on ? [...l, id] : l.filter(x => x !== id)); favs.push(); return on; }, push() { if (session.paired) store.set('fav/' + (session.side || 'A'), favs.mine()); } };
session.on('online', () => { if (String(store.get('fav/' + session.side) || '') !== String(favs.mine())) favs.push(); });

// ---------- başlatma ----------
const roleChoice = g => g.roles && g.roles.A !== g.roles.B && !/^Oyuncu/.test(g.roles.A);
/** Oyunu başlat: bağlıysa partnerle, değilse nasıl oynanacağını sorar */
export function launch(game, level, params = {}) {
  const g = gameById(game); if (!g) return;
  if (g.hub) return runtime.play(game, level || 1, params, { role: session.side });
  if (session.online) return runtime.play(game, level, params);
  let off, going; const start = (role, bot) => { if (going) return; going = true; local.set('soloRole', role); s.close(); runtime.play(game, level, bot ? { ...params, bot } : params, { solo: true, role }); };
  const s = sheet((el, close) => {
    const bot = h('div.mode-bot'), roles = () => g.vs ? [botPicker(b => start(session.side, b))] : roleChoice(g) ? [h('p.dim', 'Hangi rolü denemek istersin?'), h('div.role-pick', ['A', 'B'].map(r => h('button.role-b', { class: r, onclick: () => { audio.sfx('pop'); haptic.tap(); start(r); } }, h('i'), h('b', g.roles[r]), icon('chevron-right', 18))))] : [btn('Botla dene', () => start(session.side), { cls: 'ghost block', ic: 'bot' })];
    bot.append(h('div.row', h('span.mode-ic', icon('bot', 24)), h('div.grow', h('b', 'Botla dene'), h('p.dim', g.vs ? 'Partnerin gelene kadar ısın. Aranızdaki skora yazılmaz.' : 'Oyunu tanı, partnerin gelene kadar ısın. Yarım kalp puanı kazandırır.'))), ...roles());
    return [h('h3', 'Nasıl oynayalım?'), h('div.mode-duo', h('div.mode-pair', avatar(session.me, 52), pairThreads('search'), avatar(partnerCard(), 52)), h('b', session.paired ? `${pName()} şu an bağlı değil` : 'Partnerinle, iki telefonda'), h('p.dim', session.paired ? 'Çağır, telefonuna bildirim gitsin. Geldiği anda oyun ikinizde birden başlar.' : 'DUO en güzel birlikte. Bir kez eşleşmeniz yeter.'),
      session.paired ? h('div.row', btn(cagirYazisi(), () => { close(); cagir({ game, level, params }); }, { cls: 'primary grow', ic: 'bell' }), ibtn('send', () => doShare(inviteText()), { aria: 'Mesajla haber ver' })) : btn('Partnerimle', () => { close(); app.go('connect', { game, level }); }, { cls: 'primary block', ic: 'heart-handshake' })), bot];
  }, { cls: 'mode', onClose: () => off?.() });
  if (g.roles && level) loadLevels(game).then(L => { const r = L?.flat[level - 1]?.roles; if (r) for (const k of ['A', 'B']) { const b = document.querySelector(`.role-pick .role-b.${k} b`); if (b) b.textContent = r[k]; } }).catch(() => {}); // rolleri bölüme göre değişen oyunlar
  off = session.on('online', () => { if (going) return; going = true; s.close(); if (!runtime.active || runtime.phase === 'result') runtime.play(game, level, params); });
}
session.on('unpaired', () => toast(`${pName()} bağınızı kaldırdı. Defteriniz sende duruyor.`, { ic: 'unlink', ms: 4000 }));
import('./lf-live.js').catch(e => console.warn('lf-live', e)); // sohbet, kalp atışı, tercihler: uygulama boyunca açık
