// Çalışan oyunun çerçevesi: hazır ekranı, geri sayım, sağ üst ray, balonlar, duraklatma, kopma, sonuç.
import { h, clamp } from '../core/util.js';
import { icon, btn, ibtn, avatar, REACTIONS, toast, floatEmoji, confirmBox } from '../core/ui.js';
import { runtime } from '../core/runtime.js';
import { session } from '../core/session.js';
import { audio } from '../core/audio.js';
import { voice } from '../core/voice.js';
import { store, local } from '../core/store.js';
import { haptic, keepAwake } from '../core/native.js';
import { yon, yonSecici } from '../core/yon.js';
import { app as router } from '../core/app.js';
import { series } from '../core/progress.js';
import { balon, balonKapat, doldur, openTaunts, ton } from '../shared/atisma.js';
import { loadLevels, worldArt, pairThreads, pName, pEk, fitName, launch, kip, yeniMac, adiyla } from './sh-lib.js';
import { howTo } from './sh-how.js';
import { resultView } from './sh-result.js';
import { vsView, rovans } from './sh-vs.js';
import { setupChips, SIMSEK } from './sh-duel.js';
import { chat, preview, mineIds } from './lf-live.js';
import { sohbetAc } from './sh-sohbet.js';

const PHRASES = ['Hazır ol!', 'Şimdi!', 'Bekle beni', 'Yardım lazım', 'Süpersin!', 'Bana bak', 'Az kaldı!', 'Seni seviyorum'];
let restarting = false; // yeniden başlatırken 'leave' menüye götürmesin
const quietLeave = () => { restarting = true; try { runtime.leave(true); } finally { restarting = false; } };
// Kopukken çıktığımız oyuna, partner geri gelince zorla döndürülmeyelim (o da çıkış haberini aynı anda alır)
const left = new Set();
runtime.on('leave', c => { if (!c.solo && !c.meta?.hub) left.add(c.id); });
runtime.on('enter', c => { if (!c.resume || !left.has(c.id)) return; restarting = true; try { runtime.leave(); } finally { restarting = false; } router._tk = {}; });
/** Yeniden başlat: önce iki telefon sessizce çıkar, sonra kurallı davet gider */
async function restart() {
  const d = runtime.cur; if (!d) return; const { game, level, params, solo, role } = d; if (!solo && !session.online) return toast('Önce bağlantının gelmesini bekleyelim', { ic: 'wifi-off' });
  const sakli = kip(d).saklar; if (sakli && !await confirmBox('Baştan başlayalım mı?', 'Kayıtlı ilerlemeniz silinir, her şey en başa döner.', { yes: 'Baştan başla', no: 'Vazgeç', danger: true }) || runtime.cur !== d) return;
  if (!solo) session.send('sh:restart', d.id); quietLeave(); runtime.play(game, level, { ...yeniMac(params), ...(sakli && { yeni: 1 }) }, solo ? { solo, role } : {});
}
/** Kapışmada pes etmek: sonucu kurucu yazar */
const pesSonuc = (d, kim) => { let p; try { p = d.view?.skor?.(); } catch {} runtime.finish(d, { vs: true, winner: kim === 'A' ? 'B' : 'A', points: p || { A: 0, B: 0 }, extra: { pes: kim } }); };
async function pesEt() { const d = runtime.cur; if (!d) return; if (!await confirmBox('Pes mi ediyorsun?', d.solo ? 'Bu maçı bot kazanır.' : `Galibiyet ${pEk('in')} hanesine yazılır. Üstelik bunu unutturmaz.`, { yes: 'Pes ediyorum', no: 'Asla', danger: true }) || runtime.cur !== d || d.done) return; if (d.solo || session.isHost) return pesSonuc(d, d.role); if (!session.online) return toast('Önce bağlantının gelmesini bekleyelim', { ic: 'wifi-off' }); session.send('sh:pes', d.id); }
session.onMsg('sh:pes', id => { const d = runtime.cur; if (d?.id === id && kip(d).vs && session.isHost && !d.done) pesSonuc(d, d.role === 'A' ? 'B' : 'A'); });
session.onMsg('sh:restart', id => { if (runtime.cur?.id !== id) return; toast(`${pName()} bölümü yeniden başlattı`, { ic: 'rotate-ccw' }); yon.tut(8000); quietLeave(); setTimeout(() => { if (!runtime.active && router.cur?.name === 'game') yon.don(false, () => !runtime.active && router.go('home', {}, { root: true })); }, 8000); });

export function mount(el, p, app) {
  const host = h('div.fill.gm-host'), ui = h('div.gm-ui'); el.append(host, ui); const off = [], tms = new Set(); let d = runtime.cur, L, ready, panel, cnt, res, bubT, raf, how, soh, git;
  const after = (ms, f) => { const t = setTimeout(() => { tms.delete(t); f(); }, ms); tms.add(t); return t; };
  if (d?.root) host.append(d.root); if (kip(d).vs) d.s0 ||= series(d.game);
  const hub = () => !!runtime.cur?.meta?.hub, other = () => runtime.cur?.ctx?.partner || session.partner || { name: pName(), hue: 'pink' }, mine = () => runtime.cur?.ctx?.me || session.me;

  // ---------- hazır ekranı ----------
  function openReady() {
    const g = d.meta, K = kip(d), lab = h('div.rd-lv'), roles = h('div.rd-pl'), load = h('div.rd-load', h('i.a'), h('i.b'), h('s')), lt = h('p.rd-lt'), go = btn('Hazırım', () => { const v = !runtime.cur?.ready.me; runtime.setReady(v); audio.sfx(v ? 'ok' : 'back'); v && haptic.ok(); }, { cls: 'primary block big', disabled: true });
    how?.stop(); how = howTo(K.g); const quick = hub() || d.resume;
    ready = h('div.rd', { class: quick ? 'quick' : '', style: { '--c1': g.c1 || '#6fdcf5', '--c2': g.c2 || '#ff8fc4', '--s0': g.sky?.[0] || '#0b1230', '--s1': g.sky?.[1] || '#231540' } },
      quick ? [h('div.rd-art', worldArt(d.game)), h('h2.center', d.resume ? 'Oyununuza dönülüyor' : 'Adanıza iniliyor'), h('p.dim.center', d.resume ? 'Kaldığınız yerden sürecek.' : g.tag || ''), load]
        : [h('div.topbar', ibtn('chevron-left', () => runtime.leave(), { aria: 'Vazgeç', sfx: 'back' }), h('h2', g.title)), h('div.rd-art', worldArt(d.game)), lab, roles, how.el, h('div.rd-ft', load, lt, go)]);
    if (d.invited && !d.resume) { audio.sfx('magic'); haptic.big(); } ready.api = { lab, roles, load, lt, go }; el.append(ready); drawReady(); if (!quick) loadLevels(d.game).then(x => { L = x; const l = x.flat[d.level - 1]; if (ready && K.vs) { const cs = K.duello ? (K.duello.ozet?.(d.params) || []).map(([ic, t]) => ({ ic, t })) : setupChips(x.setup, d.params); lab.replaceChildren(h('h3', { style: !d.invited ? {} : { fontSize: clamp((Math.min(innerWidth, 480) - 40) / ((pName().length + 15) * .56), 17, innerHeight > 720 ? 27 : 24).toFixed(1) + 'px' } }, d.invited ? `${pName()} meydan okuyor!` : K.duello ? K.duello.ad : d.solo ? 'Isınma maçı' : 'Meydan okudun!'), cs.length || g.yon ? h('div.rd-ku', cs.map(c => h('span', c.ic && icon(c.ic, 16), c.t)), yonSecici(g, { cip: true })) : h('p', g.tag)); } else if (ready) lab.replaceChildren(h('h3', K.ozel?.ad || (l ? l.title : g.sub)), h('p', K.ozel ? K.ozel.alt || g.tag : l ? adiyla(l) ? l.tag || g.tag : `Bölüm ${d.level}${l.tag ? ' • ' + l.tag : ''}` : g.tag)); drawReady(); });
  }
  function drawReady() {
    const c = runtime.cur; if (!ready || !c) return; const { roles, load, lt, go } = ready.api, net = c.solo || session.online, all = c.loaded.me && c.loaded.peer;
    load.className = 'rd-load' + (c.loaded.me ? ' me' : '') + (c.loaded.peer ? ' peer' : '') + (c.role === 'B' ? ' swap' : ''); if (ready.classList.contains('quick')) return;
    const K = kip(c), RL = L?.flat[c.level - 1]?.roles || c.meta.roles, card = (pl, r, st, k) => h('div.rd-p', { class: r + ' ' + k }, avatar(pl, 58), h('b', { style: fitName(pl.name, Math.min(innerWidth * .36, 170), 17) }, pl.name), /^(Oyuncu|Ada)/.test(RL?.[r] || 'Oyuncu') ? null : h('span', RL[r]), h('i', k === 'ok' ? icon('check', 15) : null, st));
    const me = c.role, pr = me === 'A' ? 'B' : 'A', mk = c.ready.me ? 'ok' : c.loaded.me ? 'wait' : 'load', pk = !net ? 'gone' : c.ready.peer ? 'ok' : c.loaded.peer ? 'wait' : 'load', T = { ok: 'Hazır', wait: 'Bekliyor', load: 'Yükleniyor', gone: 'Bağlantı yok' };
    const a = card({ ...mine(), hue: me === 'A' ? 'cyan' : 'pink' }, me, T[mk], mk), b = card(other(), pr, T[pk], pk); roles.replaceChildren(me === 'A' ? a : b, K.vs ? h('div.rd-vs', { class: c.ready.me && c.ready.peer ? 'on' : '' }, h('span', { html: SIMSEK }), !c.solo && h('b', (q => `${q.A}–${q.B}`)(series(c.game)))) : pairThreads(c.ready.me && c.ready.peer ? 'join' : 'search'), me === 'A' ? b : a);
    lt.textContent = !net ? `${pEk('le')} bağlantı bekleniyor…` : !c.loaded.me ? 'Dünya hazırlanıyor…' : !c.loaded.peer ? `${pEk('in')} telefonu yüklüyor…` : c.ready.me && !c.ready.peer ? `${pName()} hazır olunca başlıyor` : c.ready.peer && !c.ready.me ? (c.solo ? 'Hazır olduğunda başla' : `${pName()} seni bekliyor!`) : c.invited ? `${pName()} seni oyuna çağırdı` : 'İkiniz de hazır olunca başlar';
    go.disabled = !c.loaded.me; go.classList.toggle('waiting', c.ready.me); go.querySelector('span').textContent = c.ready.me ? 'Hazırsın' : 'Hazırım'; void all;
  }
  const closeReady = () => { how?.stop(); const r = ready; ready = null; if (r) { r.classList.add('bye'); setTimeout(() => r.remove(), 420); } };

  // ---------- ray ----------
  const mic = h('button.gm-r.mic', { onclick: async () => { haptic.tap(); try { const v = await voice.toggle(); audio.sfx(v ? 'ok' : 'back'); toast(v ? `Sesin açık, ${pName()} seni duyuyor` : `Sesin kapalı, ${pName()} seni duymuyor`, { ic: v ? 'mic' : 'mic-off', ms: 1700 }); } catch { toast('Mikrofon izni verilmedi. Telefon ayarlarından açabilirsin.', { ic: 'mic-off' }); } drawMic(); } });
  const drawMic = () => { const v = voice.enabled; mic.hidden = !!runtime.cur?.solo && voice.state === 'off'; /* botla ısınırken de hat açık kalır, susturma elde olsun */ mic.replaceChildren(h('i'), icon(v ? 'mic' : 'mic-off', 21)); mic.classList.toggle('on', v); mic.classList.toggle('sus', !v && session.online); mic.setAttribute('aria-label', v ? 'Mikrofonu sustur' : 'Mikrofonu aç'); };
  const rx = h('button.gm-r', { 'aria-label': 'Tepki, söz ve mesaj', onclick: () => { audio.sfx('pop'); haptic.tap(); fan(); } }, icon('smile', 23), h('em.gm-ok', { hidden: true })), drawOk = () => { const n = runtime.cur?.solo ? 0 : chat.unread(), e = rx.lastChild; e.hidden = !n; e.textContent = n > 9 ? '9+' : n; };
  const pz = h('button.gm-r.pz', { onclick: () => { audio.sfx('tap'); haptic.tap(); hub() ? app.back() : runtime.pause(); } }), rail = h('div.gm-rail', pz, rx, mic), glow = h('div.gm-glow'); ui.append(glow, rail);
  const drawRail = () => { const on = ['play', 'count'].includes(runtime.phase) && !ready && !soh; rail.classList.toggle('on', on); pz.replaceChildren(icon(hub() ? 'chevron-left' : 'pause', 22)); pz.setAttribute('aria-label', hub() ? 'Menüye dön' : 'Duraklat'); drawMic(); drawOk(); if (!on) fan(false); };
  const sozler = () => { const l = (runtime.cur?.phrases || []).filter(t => typeof t === 'string' && t && (t[0] !== '!' || ton() === 'igneli')).slice(0, 8).map(t => doldur(t, other().name)); return l.length ? l : PHRASES; };
  /** Oyunun üstünde küçük sohbet penceresi; oyun durmaz */
  function sohbet(odak) { if (soh) return; balonKapat(); soh = sohbetAc(el, { oyun: host, kim: other(), kapandi: () => { soh = null; drawOk(); drawRail(); } }); drawRail(); if (odak) after(260, () => soh?.odak()); }
  let fanEl; function fan(open = !fanEl) {
    if (fanEl) { const f = fanEl; fanEl = null; f.classList.add('bye'); setTimeout(() => f.remove(), 200); rail.classList.remove('open'); } if (!open) return; balonKapat(); rail.classList.add('open');
    const at = (i, n, r, a0, a1) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return { left: -Math.cos(a) * r + 'px', top: Math.sin(a) * r + 'px', '--i': i }; };
    fanEl = h('div.gm-fan', h('div.gm-fs', { onclick: () => fan(false) }), h('div.gm-fo', REACTIONS.map((e, i) => h('button', { style: i < 3 ? at(i, 3, 74, -14, 72) : at(i - 3, 5, 134, -13, 77), 'aria-label': 'Tepki ' + e, onclick: () => { runtime.react(e); audio.sfx('react'); haptic.tap(); fan(false); } }, e))), h('div.gm-ph', !runtime.cur?.solo && h('button.gm-ms', { onclick: () => { audio.sfx('pop'); haptic.tap(); fan(false); sohbet(true); } }, icon('message-circle', 20), 'Mesaj yaz', chat.unread() ? h('em', chat.unread()) : null), sozler().map(t => h('button', { onclick: () => { runtime.say(t); audio.sfx('pop'); haptic.tap(); fan(false); } }, t)))); ui.append(fanEl);
  }
  // Oyunda parmak mikrofonun dibine sürüklenirse kulakçık kenara çekilir, bırakınca döner
  let kx, ky, ks = false, kt; const kac = v => { clearTimeout(kt); if (v) rail.classList.add('kac'); else kt = setTimeout(() => rail.classList.remove('kac'), 420); };
  el.addEventListener('pointerdown', e => { ks = !rail.contains(e.target); kx = e.clientX; ky = e.clientY; }, { passive: true, capture: true });
  el.addEventListener('pointermove', e => { if (!ks || !e.buttons || Math.hypot(e.clientX - kx, e.clientY - ky) < 10 || mic.hidden) return; const near = e.clientX > el.clientWidth - 120 && e.clientY < rail.offsetTop + rail.offsetHeight + (yon.yatay ? 30 : 80); if (near !== rail.classList.contains('kac')) kac(near); }, { passive: true, capture: true });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { ks = false; if (rail.classList.contains('kac')) kac(false); }, { passive: true, capture: true });
  // Ses halkası saniyede ~22 kez, basamaklı değişir: ses yokken hiç kare istenmez, oyunun karelerine karışmaz
  const yuv = v => Math.round(clamp(v) * 20) / 20; let halka = 0, isik = 0; const levels = () => { const a = voice.enabled ? yuv(voice.level * 1.6) : 0, b = voice.partnerTalking ? yuv(.35 + voice.remoteLevel * 1.4) : 0; if (a !== halka) mic.style.setProperty('--lv', halka = a); if (b !== isik) glow.style.opacity = isik = b; raf = setTimeout(levels, a || b ? 45 : 160); }; levels();

  // ---------- balon ----------
  const bub = h('div.gm-bub'); ui.append(bub);
  const say = (text, who, me) => { if (!me) return void (res?.balon ? res.balon(text) : balon(res?.el || ui, { ...who, hue: runtime.cur?.role === 'B' ? 'cyan' : 'pink' }, text, { ton: 'soz' })); clearTimeout(bubT); bub.className = `gm-bub ${who?.hue || 'pink'} me`; bub.replaceChildren(avatar(who, 34), h('span', text)); void bub.offsetWidth; bub.classList.add('on'); bubT = after(1500, () => bub.classList.remove('on')); };
  let yeni = 0; const mesaj = (k, v, remote) => { if (typeof k !== 'string' || !(k.startsWith('chat/') || k === '*')) return; drawOk(); if (!remote || !v || k === '*' || soh || mineIds().includes(v.f) || v.at <= yeni || v.at <= local.get('chatSeen', 0) || v.k === 'beat' || !['play', 'count'].includes(runtime.phase) || ready) return; yeni = v.at; balon(ui, { ...other(), hue: runtime.cur?.role === 'B' ? 'cyan' : 'pink' }, String(preview(v)).slice(0, 160), { ton: 'mesaj', tikla: () => sohbet() }); };

  // ---------- katmanlar ----------
  const drop = () => { const q = panel; panel = null; if (q) { clearInterval(q.iv); q.classList.add('bye'); setTimeout(() => q.remove(), 180); } };
  const open = (cls, ...kids) => { drop(); panel = h('div.gm-pn', { class: cls }, h('div.gm-bx', { role: 'dialog' }, ...kids)); el.append(panel); return panel; };
  function pauseMenu(why) {
    const c = runtime.cur, K = kip(c), l = L?.flat[c.level - 1], yer = K.duello?.ad || K.ozel?.ad || (l ? adiyla(l) ? l.title : `Bölüm ${c.level}: ${l.title}` : '');
    open('pause', h('h2', why === 'partner' ? `${pName()} duraklattı` : 'Duraklatıldı'), h('p.dim', `${c.meta.title}${yer ? ' • ' + yer : ''}`), K.saklar && h('p.gm-sak', icon('check', 17), K.vs ? 'Maç saklanır, kaldığınız yerden sürer.' : 'İlerlemeniz kayıtlı, kaldığınız yerden sürer.'), btn('Devam', () => runtime.resume(), { cls: 'primary block big', ic: 'play' }), K.vs && !c.solo ? btn('Pes et', pesEt, { cls: 'ghost block gm-pes', ic: 'x' }) : btn('Yeniden başlat', restart, { cls: 'ghost block', ic: 'rotate-ccw' }),
      h('div.gm-two', btn('Nasıl oynanır', () => { const w = howTo(K.g); open('how', h('h2', 'Nasıl oynanır?'), w.el, btn('Anladım', () => { w.stop(); pauseMenu(why); }, { cls: 'cyan block' })); }, { cls: 'ghost', ic: 'circle-help' }), btn('Ses', () => sound(why), { cls: 'ghost', ic: 'volume-2' })), yonSecici(c.meta), btn('Atışma sözleri', () => openTaunts(), { cls: 'ghost block', ic: 'flame' }), btn('Oyundan çık', cik, { cls: 'ghost block', ic: 'log-out', sfx: 'back' }));
  }
  async function cik() { const c = runtime.cur, K = kip(c); if (K.vs && !c.solo && !await (K.saklar ? confirmBox('Mola mı veriyoruz?', 'Maç saklanır, kaldığınız yerden sürer.', { yes: 'Mola ver', no: 'Oyna' }) : confirmBox('Kapışma yarım mı kalsın?', 'Çıkarsan skor yazılmaz, bu maç hiç oynanmamış sayılır.', { yes: 'Çık', no: 'Oyna' }))) return; if (runtime.cur === c) runtime.leave(); }
  function sound(why) {
    const sl = (t, ic, k, def, f) => { const r = h('input.rng', { type: 'range', min: 0, max: 1, step: .05, value: local.get(k, def), 'aria-label': t, oninput: () => { local.set(k, +r.value); audio.setVolumes?.(local.get('volMusic', .7), local.get('volSfx', .9)); f?.(+r.value); }, onchange: () => audio.sfx('pop') }); return h('label.gm-sl', icon(ic, 21), h('span', t), r); };
    const vb = h('button.gm-tg', { 'aria-pressed': local.get('haptics', true), onclick: () => { const v = !local.get('haptics', true); local.set('haptics', v); vb.setAttribute('aria-pressed', v); vb.classList.toggle('on', v); haptic(30); }, class: local.get('haptics', true) ? 'on' : '' }, icon('vibrate', 21), h('span', 'Titreşim'), h('i'));
    open('snd', h('h2', 'Ses ayarları'), sl('Müzik', 'music', 'volMusic', .7), sl('Efektler', 'volume-2', 'volSfx', .9), !runtime.cur?.solo && sl(`${pEk('in')} sesi`, 'headphones', 'volVoice', 1, v => voice.setVolume(v)), vb, btn('Tamam', () => pauseMenu(why), { cls: 'cyan block' }));
  }
  function lost() {
    const t = h('h2'), s = h('p.dim'), more = h('div.col', { hidden: true }, h('p.dim', 'Beklemek zorunda değilsiniz. ' + ((K => K.saklar ? K.vs ? 'Çıkarsan maç saklanır, sonra kaldığınız yerden sürer.' : 'Çıkarsan ilerlemeniz saklanır, sonra kaldığınız yerden sürer.' : K.vs ? 'Çıkarsan bu maç sayılmaz.' : 'Çıkarsan bu bölüm yarım kalır, yıldızlarınız durur.')(kip(runtime.cur)))), btn('Ana menüye dön', () => { git = 'home'; runtime.leave(); }, { cls: 'ghost block', ic: 'log-out' })), n = open('net', h('div.gm-nt', ...(runtime.cur?.role === 'B' ? [h('span.aw', avatar(other(), 62)), pairThreads('search'), avatar(mine(), 62)] : [avatar(mine(), 62), pairThreads('search'), h('span.aw', avatar(other(), 62))])), t, s, more);
    const t0 = d.lostAt ||= Date.now(), draw = () => { const off = !navigator.onLine && !session.dev, uzun = Date.now() - t0 > 12000; if (uzun) more.hidden = false; t.textContent = off ? 'İnternetin kesildi' : `${pEk('i')} bekliyoruz`; s.textContent = off ? 'Bağlantı gelince oyununuz kaldığı yerden sürecek.' : `${uzun ? 'Bağlantı hâlâ gelmedi.' : 'Bağlantı kısa süreliğine koptu.'} Oyununuz güvende, gelince kaldığınız yerden sürecek.`; }; n.cikis = () => { more.hidden = false; }; draw(); n.iv = setInterval(draw, 1000);
  }

  // ---------- geri sayım ----------
  function count(c) {
    clearInterval(cnt); el.querySelector('.gm-ct')?.remove(); if (c.meta.hub) return; const box = h('div.gm-ct'); el.append(box); let last;
    cnt = setInterval(() => { const n = Math.ceil((c.at - c.ctx.now()) / 1000); if (n === last || n > 3) return; last = n; if (n > 0) { box.replaceChildren(h('i.a'), h('i.b'), h('b', { dataset: { n } }, n)); audio.sfx('count', { pitch: 1 + (3 - n) * .06 }); haptic(14); } }, 40);
  }
  const uncount = go => { clearInterval(cnt); const b = el.querySelector('.gm-ct'); if (!b) return; if (go) { b.replaceChildren(h('b.go', 'Başla!')); audio.sfx('go'); haptic.ok(); after(620, () => b.remove()); } else b.remove(); };

  // ---------- olaylar ----------
  off.push(
    runtime.on('mount', x => { d = x; host.append(x.root); if (kip(x).vs) x.s0 ||= series(x.game); }),
    runtime.on('loaded', c => { drawReady(); if ((hub() || rovans.mi(c) || c.params?.ada?.hazir) && !c.ready.me) runtime.setReady(); /* rövanşı ikisi de istedi: yeniden sorma */ if (hub()) after(250, closeReady); }),
    runtime.on('ready', drawReady),
    runtime.on('phase', (ph, c, why) => {
      if (ph !== 'play') uncount(); if (ph !== 'pause') drop(); if (ph === 'result' || ph === 'idle') soh?.kapat();
      if (ph === 'count') { closeReady(); count(c); } else if (ph === 'play') { c.lostAt = 0; closeReady(); uncount(true); } else if (ph === 'pause') why === 'net' ? lost() : pauseMenu(why); drawRail();
    }),
    runtime.on('net', on => { if (runtime.phase === 'pause' && !on) lost(); drawReady(); if (ready && !on) toast('Bağlantı koptu, yeniden deneniyor', { ic: 'wifi-off' }); }),
    runtime.on('say', (t, who) => say(t, who || other())), runtime.on('said', t => say(t, mine(), true)),
    runtime.on('result', (c, r, rw) => { audio.stopMusic?.(1.2); after(2600, () => runtime.cur === c && runtime.phase === 'result' && audio.music?.(r.win ? 'menu' : 'calm', { vol: .5 })); if (r.win && !r.vs) store.max(`y/${c.game}`, r.sync), store.max(`y/${c.game}/${c.level}`, r.sync); after(r.win ? 500 : 350, () => yon.don(false, () => { /* sonuç dik ekrandadır; örtünün altında kurulur */ if (runtime.cur !== c || res) return; res = (r.vs ? vsView : resultView)(c, r, rw, lv => c.solo || session.online ? runtime.play(c.game, lv, yeniMac(c.params), c.solo ? { solo: true, role: c.role } : {}) : launch(c.game, lv, yeniMac(c.params)), hedef => { git = hedef; runtime.leave(); }); el.append(res.el); })); }),
    runtime.on('leave', c => { if (restarting) return; if (c.params?.ada && (!git || git === 'home')) { git = null; return void runtime.play('island', 1, { masa: c.params.ada }, { role: session.side }); } /* ada masasında başlayan maç aynı masaya döner */ const git0 = git; git = null; yon.don(false, () => { if (runtime.active) return; const git = git0; if (c.invited && !c.started && !c.solo && !git && app.stack.length) { const p = app.stack.pop(); return void app.go(p.name, p.params, { replace: true, pop: true, yer: p.yer }); } /* davete girip vazgeçen, geldiği ekrana döner */ const g = git && git !== 'home' ? { id: git, no: 1 } : c.meta, ev = git === 'home'; ev || g.hub || !g.no ? app.go('home', {}, { root: true }) : (app.stack = [{ name: 'home', params: { game: g.id } }], app.go('levels', { game: g.id, level: c.result?.win || g !== c.meta ? undefined : c.level }, { replace: true })); }); }),
    yon.on('degisti', () => { fan(false); balonKapat(); soh?.kapat(); }),
    voice.on('change', drawMic), session.on('status', drawMic), store.on('change', mesaj), voice.on('talk', t => glow.className = 'gm-glow ' + (other().hue || 'pink') + (t ? ' on' : '')),
  );
  app.cur && (app.cur.onBack = () => { const ph = runtime.phase; if (soh) return void soh.kapat(); if (fanEl) return void fan(false); if (hub()) return void runtime.leave(); if (ph === 'play') return void runtime.pause(); if (ph === 'pause') { if (panel?.classList.contains('how') || panel?.classList.contains('snd')) return void pauseMenu(runtime.why); return void (runtime.why === 'net' ? panel?.cikis?.() : runtime.resume()); } if (ph === 'ready' || ph === 'result') return void runtime.leave(); });
  voice.setVolume(local.get('volVoice', 1)); drawMic(); if (d) { if (runtime.phase === 'ready') { openReady(); if (d.loaded.me && hub()) { if (!d.ready.me) runtime.setReady(); after(250, closeReady); } else if (d.loaded.me && rovans.mi(d) && !d.ready.me) runtime.setReady(); } else if (runtime.phase === 'count') count(d); else if (runtime.phase === 'pause') runtime.why === 'net' ? lost() : pauseMenu(runtime.why); else if (runtime.phase === 'idle') app.go('home', {}, { root: true }); } else app.go('home', {}, { root: true });
  if (!L && d && !d.meta.hub) loadLevels(d.game).then(x => L = x); drawRail(); keepAwake(true); void floatEmoji;
  return () => { off.forEach(f => f()); soh?.kapat(); drop(); how?.stop(); res?.stop(); clearInterval(cnt); tms.forEach(clearTimeout); clearTimeout(raf); if (!runtime.active) keepAwake(false); };
}
