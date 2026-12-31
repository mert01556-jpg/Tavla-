// Çift kartı (üst bilgi) ve bağlantı ayrıntıları sayfası.
import { h, fmt } from '../core/util.js';
import { icon, btn, sheet, avatar, confirmBox, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { session } from '../core/session.js';
import { store, defterler } from '../core/store.js';
import { runtime } from '../core/runtime.js';
import { bond, daysTogether, streak, series, recentDuels } from '../core/progress.js';
import { gameById } from '../games/registry.js';
import { etiket, kisiSeridi, kisiEkle } from './kisiler.js';
import { cagir, cagirYazisi } from './sh-bildirim.js';
import { fitName, connState, partnerCard, pairThreads, pName, pEk, inviteText, doShare, heartIcon } from './sh-lib.js';

/** A solda (camgöbeği), B sağda (pembe) */
export const pairOrder = () => session.side === 'B' ? [partnerCard(), session.me] : [session.me, partnerCard()];
export const coupleName = () => session.partner ? pairOrder().map(p => p.name).join(' & ') : session.me.name;

export function levelRing(size = 64) {
  const L = store.level, c = 2 * Math.PI * 29, [a, b] = pairOrder();
  return h('div.lvr', { style: { '--z': size + 'px' }, 'aria-label': 'Ortak seviye ' + L.level }, h('div.lvr-s', { html: `<svg viewBox="0 0 64 64"><defs><linearGradient id="lvg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#6fdcf5"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff8fc4"/></linearGradient></defs><circle cx="32" cy="32" r="29" fill="rgba(8,12,36,.55)" stroke="rgba(160,180,255,.18)" stroke-width="4"/><circle cx="32" cy="32" r="29" fill="none" stroke="url(#lvg)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(L.into / L.need * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>` }), avatar(a, size * .53), avatar(b, size * .53), h('b.lvr-n', L.level));
}

/** Kısa ad: dar yerlerde ilk ad, o da uzunsa kısaltılır */
export const shortName = n => { if (!n || n === '?') return 'Partnerin'; const f = String(n).split(/\s+/)[0]; return f.length > 9 ? f.slice(0, 8) + '…' : f; };
/** Bütün kapışmaların halat çekmesi: mavi ile pembe arasındaki düğüm önde olana doğru kayar */
export function duelBar(game) {
  const s = series(game), n = s.A + s.B, k = n ? .5 + (s.A - s.B) / (n + 4) * .42 : .5;
  return h('span.dbar', { class: n ? '' : 'none', 'aria-label': `Kapışma skoru: ${pairOrder()[0].name} ${s.A}, ${pairOrder()[1].name} ${s.B}` }, h('b.cA', fmt(s.A)), h('span.dbar-l', { style: { '--k': k } }, h('i.a'), h('i.b'), h('span.dbar-k', icon('swords', 14))), h('b.cB', fmt(s.B)));
}
/** Oyunun kapışma skoru: “Can 5 – 3 Elif” + kim önde */
export function duelScore(s) { const [a, b] = pairOrder(), d = s.A - s.B; return h('span.dsc', { 'aria-label': `${a.name} ${s.A}, ${b.name} ${s.B}` }, h('em.cA', { class: d > 0 ? 'up' : '' }, shortName(a.name)), h('b', h('i.cA', fmt(s.A)), '–', h('i.cB', fmt(s.B))), h('em.cB', { class: d < 0 ? 'up' : '' }, shortName(b.name))); }

export function connBadge() {
  const s = connState();
  return h('span.cnb', { class: s.tone }, h('span.cnb-i', icon('smartphone', 25), icon(s.key === 'none' ? 'plus' : s.key === 'net' ? 'wifi-off' : 'link', 15), icon('smartphone', 25)), h('span.cnb-t', s.short));
}

/** Kart kendini günceller. destroy: dönen fonksiyon */
export function coupleCard(app) {
  const el = h('button.cpl', { onclick: () => { audio.sfx('tap'); haptic.tap(); session.paired || session.online ? connSheet(app) : app.go('connect'); } });
  const draw = () => { const d = daysTogether(), nm = coupleName(), bd = bond();
    el.setAttribute('aria-label', connState().long);
    el.replaceChildren(levelRing(62), h('span.cpl-m', h('b.cpl-n', { class: nm.length > 22 ? 'xs' : nm.length > 14 ? 's' : '' }, nm), h('span.cpl-d', defterler.liste.length > 1 && defterler.aktif.tur !== 'partner' ? `${etiket(defterler.aktif).ad} • Seviye ${store.level.level}` : d ? `Birlikte ${fmt(d)}. gün` : `Ortak seviye ${store.level.level}`), session.paired && h('span.cpl-b', icon('heart-handshake', 15), h('span.lg', 'Kalp Bağı'), `%${bd}`)), connBadge(), ...(session.paired ? [duelBar()] : [])); };
  let tm; const later = () => { tm ||= setTimeout(() => { tm = 0; draw(); }, 120); };
  let lt; const off = [session.on('status', s => { later(); clearTimeout(lt); if (s === 'lost') lt = setTimeout(draw, 15200); }), () => clearTimeout(lt), session.on('partner', later), session.on('profile', later), session.on('blob', later), store.on('change', later)]; addEventListener('online', later); addEventListener('offline', later); draw();
  return [el, () => { off.forEach(f => f()); clearTimeout(tm); removeEventListener('online', later); removeEventListener('offline', later); }];
}

export function connSheet(app) {
  const off = [], cogul = defterler.liste.filter(e => defterler.kisili(e)).length > 1; let iv, sig;
  const s = sheet((el, close) => {
    const top = h('div.cs-top'), info = h('div.cs-info'), act = h('div.col'), draw = () => {
      const c = connState(), [a, b] = pairOrder(), on = c.tone === 'on', ms = Math.round(session.rtt), direct = session.quality === 'doğrudan';
      const k = [c.key, a.name, a.avatar, b.name, b.avatar].join('|'); if (k !== sig) sig = k, /* ip her yoklamada baştan çizilmesin */ top.replaceChildren(h('div.cs-p', { class: session.side === 'A' || on ? '' : 'away' }, avatar(a, 74), h('b', { style: fitName(a.name, 112, 17) }, a.name)), pairThreads(on ? 'join' : 'search'), h('div.cs-p', { class: session.side === 'B' || on ? '' : 'away' }, avatar(b, 74), h('b', { style: fitName(b.name, 112, 17) }, b.name)));
      const L = store.level, st = streak();
      info.replaceChildren(h('h3', on ? `${pName()} şu an seninle` : c.key === 'net' ? 'İnternetin kesik görünüyor' : `${pName()} bekleniyor`),
        h('p.dim', on ? (direct ? 'Telefonlarınız doğrudan bağlı. En hızlı bağlantı bu.' : 'Bağlantı internet üzerinden aktarılıyor. Oynamak için yeterli; aynı Wi-Fi’da daha da hızlanır.') : c.key === 'net' ? 'Wi-Fi’ı ya da mobil veriyi kontrol et. İnternet gelince kendiliğinden bağlanırsınız.' : `${pName()} uygulamayı açınca kendiliğinden bağlanırsınız. Kod girmenize gerek yok.`),
        h('div.cs-grid', stat(on ? (ms < 1 ? '1 ms' : ms + ' ms') : 'Kapalı', 'Gecikme'), stat('%' + bond(), 'Kalp Bağı'), stat(st.n ? st.n + ' gün' : 'Bugün başlar', 'Seri'), stat(`${fmt(L.into)} / ${fmt(L.need)}`, `Seviye ${L.level} ilerlemesi`)), ...[duels()].filter(Boolean));
    };
    const drawAct = () => act.replaceChildren(session.online ? btn(`${pEk('e')} kalp yolla`, e => { runtime.react('❤️'); audio.sfx('heart'); }, { cls: 'primary block', ic: 'heart' }) : btn(cagirYazisi(), () => { close(); cagir(); }, { cls: 'primary block', ic: 'bell' }), !session.online && btn('Mesajla haber ver', () => doShare(inviteText()), { cls: 'ghost block', ic: 'send' }), cogul ? btn('Kişiler', () => { close(); app.go('kisiler'); }, { cls: 'ghost block', ic: 'users' }) : btn('Kişi ekle', () => { close(); kisiEkle(); }, { cls: 'ghost block', ic: 'plus' }), btn('Bağlantı ayarları', () => { close(); app.go('connect'); }, { cls: 'ghost block', ic: 'link' }));
    draw(); drawAct(); iv = setInterval(draw, 1500); off.push(session.on('status', () => { draw(); drawAct(); })); return [cogul && kisiSeridi(close), h('div.scroll', top, info, act)].filter(Boolean);
  }, { cls: 'cs', onClose: () => { clearInterval(iv); off.forEach(f => f()); } }); return s;
}
/** Son kapışmalar: kim, hangi oyunda */
function duels() { const l = recentDuels().slice(0, 4); if (!l.length) return null; const [a, b] = pairOrder(); return h('div.cs-d', h('h4', 'Son kapışmalar'), duelBar(), l.map(d => h('div.cs-dr', { class: d.w || 'draw' }, h('i'), h('span.grow', gameById(d.g)?.title || 'Kapışma'), h('b', d.w ? shortName((d.w === 'A' ? a : b).name) : 'Berabere'), d.p && h('em', `${fmt(d.p.A)} – ${fmt(d.p.B)}`)))); }
const stat = (v, l) => h('div.cs-s', h('b', v), h('span', l));
