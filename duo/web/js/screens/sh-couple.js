// Çift kartı (üst bilgi) ve bağlantı ayrıntıları sayfası.
import { h, fmt } from '../core/util.js';
import { icon, btn, sheet, avatar, confirmBox, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { session } from '../core/session.js';
import { store } from '../core/store.js';
import { runtime } from '../core/runtime.js';
import { bond, daysTogether, streak } from '../core/progress.js';
import { fitName, tellBtn, connState, partnerCard, pairThreads, pName, pEk, inviteText, doShare, heartIcon } from './sh-lib.js';

/** A solda (camgöbeği), B sağda (pembe) */
export const pairOrder = () => session.side === 'B' ? [partnerCard(), session.me] : [session.me, partnerCard()];
export const coupleName = () => session.partner ? pairOrder().map(p => p.name).join(' & ') : session.me.name;

export function levelRing(size = 64) {
  const L = store.level, c = 2 * Math.PI * 29, [a, b] = pairOrder();
  return h('div.lvr', { style: { '--z': size + 'px' }, 'aria-label': 'Ortak seviye ' + L.level }, h('div.lvr-s', { html: `<svg viewBox="0 0 64 64"><defs><linearGradient id="lvg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#6fdcf5"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff8fc4"/></linearGradient></defs><circle cx="32" cy="32" r="29" fill="rgba(8,12,36,.55)" stroke="rgba(160,180,255,.18)" stroke-width="4"/><circle cx="32" cy="32" r="29" fill="none" stroke="url(#lvg)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(L.into / L.need * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>` }), avatar(a, size * .53), avatar(b, size * .53), h('b.lvr-n', L.level));
}

export function connBadge() {
  const s = connState();
  return h('span.cnb', { class: s.tone }, h('span.cnb-i', icon('smartphone', 25), icon(s.key === 'none' ? 'plus' : s.key === 'net' ? 'wifi-off' : 'link', 15), icon('smartphone', 25)), h('span.cnb-t', s.short));
}

/** Kart kendini günceller. destroy: dönen fonksiyon */
export function coupleCard(app) {
  const el = h('button.cpl', { onclick: () => { audio.sfx('tap'); haptic.tap(); session.paired || session.online ? connSheet(app) : app.go('connect'); } });
  const draw = () => { const d = daysTogether(), nm = coupleName(), bd = bond();
    el.setAttribute('aria-label', connState().long);
    el.replaceChildren(levelRing(62), h('span.cpl-m', h('b.cpl-n', { class: nm.length > 22 ? 'xs' : nm.length > 14 ? 's' : '' }, nm), h('span.cpl-d', d ? `Birlikte ${fmt(d)}. gün` : `Ortak seviye ${store.level.level}`), session.paired && h('span.cpl-b', h('span.bar', h('i', { style: { width: bd + '%' } })), h('span', 'Kalp Bağı %' + bd))), connBadge()); };
  let tm; const later = () => { tm ||= setTimeout(() => { tm = 0; draw(); }, 120); };
  let lt; const off = [session.on('status', s => { later(); clearTimeout(lt); if (s === 'lost') lt = setTimeout(draw, 15200); }), () => clearTimeout(lt), session.on('partner', later), session.on('profile', later), session.on('blob', later), store.on('change', later)]; addEventListener('online', later); addEventListener('offline', later); draw();
  return [el, () => { off.forEach(f => f()); clearTimeout(tm); removeEventListener('online', later); removeEventListener('offline', later); }];
}

export function connSheet(app) {
  const off = []; let iv;
  const s = sheet((el, close) => {
    const top = h('div.cs-top'), info = h('div.cs-info'), act = h('div.col'), draw = () => {
      const c = connState(), [a, b] = pairOrder(), on = c.tone === 'on', ms = Math.round(session.rtt), direct = session.quality === 'doğrudan';
      top.replaceChildren(h('div.cs-p', { class: session.side === 'A' || on ? '' : 'away' }, avatar(a, 74), h('b', { style: fitName(a.name, 112, 17) }, a.name)), pairThreads(on ? 'join' : 'search'), h('div.cs-p', { class: session.side === 'B' || on ? '' : 'away' }, avatar(b, 74), h('b', { style: fitName(b.name, 112, 17) }, b.name)));
      const L = store.level, st = streak();
      info.replaceChildren(h('h3', on ? `${pName()} şu an seninle` : c.key === 'net' ? 'İnternetin kesik görünüyor' : `${pName()} bekleniyor`),
        h('p.dim', on ? (direct ? 'Telefonlarınız doğrudan bağlı. En hızlı bağlantı bu.' : 'Bağlantı internet üzerinden aktarılıyor. Oynamak için yeterli; aynı Wi-Fi’da daha da hızlanır.') : c.key === 'net' ? 'Wi-Fi’ı ya da mobil veriyi kontrol et. İnternet gelince kendiliğinden bağlanırsınız.' : `${pName()} uygulamayı açınca kendiliğinden bağlanırsınız. Kod girmenize gerek yok.`),
        h('div.cs-grid', stat(on ? (ms < 1 ? '1 ms' : ms + ' ms') : 'Kapalı', 'Gecikme'), stat('%' + bond(), 'Kalp Bağı'), stat(st.n ? st.n + ' gün' : 'Bugün başlar', 'Seri'), stat(`${fmt(L.into)} / ${fmt(L.need)}`, `Seviye ${L.level} ilerlemesi`)));
    };
    const drawAct = () => act.replaceChildren(session.online ? btn(`${pEk('e')} kalp yolla`, e => { runtime.react('❤️'); audio.sfx('heart'); }, { cls: 'primary block', ic: 'heart' }) : btn(tellBtn(), () => doShare(inviteText()), { cls: 'primary block', ic: 'send' }), btn('Eşleşme ayarları', () => { close(); app.go('connect'); }, { cls: 'ghost block', ic: 'link' }));
    draw(); drawAct(); iv = setInterval(draw, 1500); off.push(session.on('status', () => { draw(); drawAct(); })); return [top, info, act];
  }, { cls: 'cs', onClose: () => { clearInterval(iv); off.forEach(f => f()); } }); return s;
}
const stat = (v, l) => h('div.cs-s', h('b', v), h('span', l));
