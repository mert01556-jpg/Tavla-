// Uygulama açık olduğu sürece çalışan “hayat” servisi: sohbet kaydı, okunmamış sayısı, kalp atışı, tercihler, ortak sıfırlama.
// Yan etkili modül: bir kez içe aktarılması yeterli (main.js ya da herhangi bir ekran).
import { h, uid, ek } from '../core/util.js';
import { store, local, blobs, defterler } from '../core/store.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { toast, ov, avatar } from '../core/ui.js';
import { css, calm, unmem, dropThumbs } from './lf-kit.js';
import { zil } from '../core/zil.js';

const now = () => Math.round(session.online ? session.now() : Date.now());
export const partnerName = () => session.partner?.name || 'Partnerin';
export const mineIds = () => [local.get('device'), ...local.get('oldDevices', []), ...local.get('eskiBen', [])];

// ---------- kişiler ----------
// Defter değişince önceki kişiden ekranda ve bellekte hiçbir şey kalmasın
defterler.on('ac', () => { clearTimeout(ft); fresh = []; dropThumbs(); badge(); });
const kisiler = () => import('./kisiler.js'); zil.on('geldi', x => kisiler().then(m => m.haber(x)).catch(e => console.warn('zil', e))); session.on('yabanci', y => kisiler().then(m => m.yabanciSor(y)).catch(e => console.warn('yabancı', e))); setTimeout(() => zil.basla(), 2500);

// ---------- tercihler ----------
export function applyPrefs() { document.getElementById('app')?.classList.toggle('no-motion', !!local.get('calm')); audio.setVolumes?.(local.get('volMusic', .7), local.get('volSfx', .9)); }

// ---------- sohbet ----------
export const KEEP = 200;
export const chat = {
  open: false, // sesli sohbet ekranı açık mı
  /** eski → yeni */
  list() { const me = mineIds(); return store.list('chat/').map(e => ({ id: e.id, ...e.v, me: me.includes(e.v.f) })).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)); },
  add(k, x = {}) { const id = now().toString(36) + uid(4); store.set('chat/' + id, { f: local.get('device'), k, at: now(), ...x }); this.prune(); return id; },
  text(t) { t = t.trim().slice(0, 1000); return t && this.add('text', { x: t }); },
  async voice(dataUrl, d, w) { const v = 'c' + uid(10), no = defterler.id; await blobs.put(v, dataUrl); if (no !== defterler.id) return null; unmem(v); const id = this.add('voice', { v, d: Math.round(d * 10) / 10, w }); session.send('blob', { id: v, v: dataUrl }); return id; },
  beat(r) { session.send('beat', { r }); return this.add('beat', { r }); },
  del(m) { store.del('chat/' + m.id); if (m.v) { blobs.del(m.v); session.send('chat:del', m.v); } },
  prune() { if (session.paired && !session.isHost) return; const l = this.list(); for (const m of l.slice(0, Math.max(0, l.length - KEEP))) { store.del('chat/' + m.id); if (m.v) blobs.del(m.v); } },
  unread() { const s = local.get('chatSeen', 0); let n = 0; for (const m of this.list()) if (!m.me && m.at > s) n++; return n; },
  seen() { const l = this.list(), t = l.filter(m => !m.me).pop()?.at || 0; if (t > local.get('chatSeen', 0)) { local.set('chatSeen', t); store.set('chatseen/' + local.get('device'), t); } badge(); },
  /** partnerin okuduğu en son an */
  partnerSeen() { const d = session.partner?.device; return d ? store.get('chatseen/' + d, 0) : 0; },
  async want() { if (!session.online) return; const miss = []; const l = session.link; for (const m of this.list()) if (m.v && !(await blobs.has(m.v))) miss.push(m.v); if (miss.length && session.online && session.link === l) session.send('blob?', miss); },
};
export function badge() { const n = chat.unread(), app = document.getElementById('app'); if (n !== local.get('unread', 0)) local.set('unread', n); if (n) { app?.setAttribute('data-unread', n); app?.style.setProperty('--unread', `"${n > 99 ? '99+' : n}"`); } else app?.removeAttribute('data-unread'); }
export const preview = m => m.k === 'voice' ? 'Sesli not gönderdi' : m.k === 'beat' ? 'Kalp atışını gönderdi' : m.x;

let fresh = [], ft;
store.on('change', (k, v, remote) => {
  if (k === '*') return badge(); if (typeof k !== 'string') return;
  if (k === 'syncs' && Array.isArray(v) && v.length) store.max('bestSync', Math.max(...v));
  if (!k.startsWith('chat/')) return; badge(); if (!remote || !v || mineIds().includes(v.f) || v.at <= local.get('chatSeen', 0)) return;
  if (v.k === 'voice') setTimeout(() => chat.want(), 2500);
  fresh.push(v); clearTimeout(ft); ft = setTimeout(() => { const l = fresh.filter(m => m.k !== 'beat' || now() - m.at > 15000); fresh = []; if (chat.open || !l.length || ['play', 'count'].includes(runtime.phase)) return; audio.sfx('pop'); haptic([12, 60, 12]); const t = l.length > 1 ? `${partnerName()} ${l.length} mesaj gönderdi` : `${partnerName()}: ${preview(l[0])}`; toast(t.length > 84 ? t.slice(0, 82) + '…' : t, { ic: 'message-circle', ms: 3600 }); }, 180);
});
session.onMsg('chat:del', v => typeof v === 'string' && v.startsWith('c') && blobs.del(v));
session.on('online', () => setTimeout(() => chat.want(), 1800)); session.on('blob', id => /^[pvc]/.test(id) && setTimeout(() => unmem(id), 3000));

// ---------- kalp atışı ----------
export const BEAT = [0, 820, 1640];
export const cleanBeat = r => (Array.isArray(r) ? r : BEAT).map(Number).filter(x => x >= 0 && x <= 3600).sort((a, b) => a - b).slice(0, 24);
/** Ritmi titreşim desenine çevirir: her vuruş “lup-dup” */
export function beatPattern(r) { const p = []; r.forEach((t, i) => { const gap = (r[i + 1] ?? t + 700) - t; if (gap > 330) p.push(42, 95, 30, Math.max(20, gap - 167)); else p.push(Math.min(38, gap * .4 | 0), Math.max(20, gap - Math.min(38, gap * .4 | 0))); }); p.pop(); return p.map(Math.round); }
/** Vuruşları sırayla oynatır; fn(i) her vuruşta. Döner: iptal */
export function playBeat(r, fn) { r = cleanBeat(r); haptic(beatPattern(r)); const t = r.map((x, i) => setTimeout(() => { audio.sfx('heart', { vol: .8 }); fn?.(i); }, x)); return () => t.forEach(clearTimeout); }
export function showBeat(r) {
  css(); r = cleanBeat(r); const busy = ['play', 'count'].includes(runtime.phase), n = partnerName(), hrt = h('img', { src: 'assets/life/heart-' + (session.isHost ? 'b' : 'a') + '.webp', alt: '' });
  const el = h('div.lf-beat', { class: (busy ? 'mini ' : '') + (session.isHost ? 'fromB' : 'fromA') }, h('div.lf-beat-e'), h('div.lf-beat-h', hrt), h('p', h('b', ek(n, 'in')), ' kalbi şu an burada')); ov().append(el);
  playBeat(r, () => { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); if (!calm()) hrt.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' }); });
  setTimeout(() => { el.classList.add('bye'); setTimeout(() => el.remove(), 450); }, (r[r.length - 1] || 0) + 1300);
}
session.onMsg('beat', d => showBeat(d?.r));

// ---------- ortak ilerleme sıfırlama ----------
// Kayıt CRDT olduğundan “silmek” partnerden geri gelirdi. ‘epoch’ anahtarı yeni bir çağ başlatır: eski çağın sayaçları birleştirilmez.
const STAY = ['album/', 'chat', 'date/', 'since', 'quick', 'epoch', 'pets', 'couple'];
const stays = k => STAY.some(p => k.startsWith(p));
const filt = op => ({ k: Object.fromEntries(Object.entries(op.k || {}).filter(([k]) => stays(k))) });
function wipe() { store.d.k = filt(store.d).k; store.d.c = {}; store.d.m = {}; store.flush(); store.emit('change', '*'); }
const merge = store.merge.bind(store);
store.merge = op => {
  if (op && typeof op === 'object') { const theirs = op.k?.epoch?.t || 0, mine = store.d.k.epoch?.t || 0, snap = op.k && op.c && op.m;
    if (theirs > mine && op.k.epoch.v) { wipe(); toast(`${partnerName()} ilerlemeyi sıfırladı. Yeni bir sayfa açıldı.`, { ic: 'refresh-cw', ms: 4200 }); } else if (snap && theirs < mine) op = filt(op); }
  merge(op);
};
export function resetProgress() { wipe(); store.set('epoch', { by: local.get('device') }); store.flush(); }
/** Yedekten geri yükleme: çağ denetimini atlar, sonra partnere de yollar */
export function restore(snap) { snap = snap || {}; const s = { k: { ...snap.k }, c: snap.c || {}, m: snap.m || {} }; delete s.k.epoch; merge(s); store.flush(); if (session.online) session.send('sync', store.snapshot()); }

applyPrefs(); badge(); css();
