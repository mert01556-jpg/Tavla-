// Ses hattının her ekrandaki yüzü: kenar kulakçığı (canlı mikrofon göstergesi + tek dokunuş susturma), izin açıklaması, “yan yana mısınız?” kartı, ses paneli.
import { h, ek } from './util.js';
import { icon, btn, sheet, toast, topSheet } from './ui.js';
import { audio } from './audio.js';
import { haptic } from './native.js';
import { local } from './store.js';
import { session } from './session.js';
import { runtime } from './runtime.js';

const N = globalThis.DuoNative, name = () => session.partner?.name || 'Partnerin', eki = t => session.partner ? ek(name(), t) : { e: 'Partnerine', i: 'Partnerini', in: 'Partnerinin', le: 'Partnerinle' }[t], root = () => document.getElementById('app');
const link = h('link', { rel: 'stylesheet', href: 'css/voice.css' }); document.head.append(link);

export function voiceUI(voice) {
  // ---------- kulakçık ----------
  const ic = h('span.vx-i'), me = h('i.vx-m'), pt = h('i.vx-p'), dot = h('i.vx-d'), tab = h('button.vx-tab', { hidden: true }, me, ic, pt, dot); let pos = local.get('voiceTab', { s: 'r', y: .68 }), sig = '', shown = false, H = 0;
  const T = {
    live: ['mic', () => `Mikrofonun açık, ${name()} seni duyuyor. Susturmak için dokun`], relay: ['mic', () => `Mikrofonun açık, yedek hattan ${eki('e')} gidiyor. Susturmak için dokun`], muted: ['mic-off', () => 'Mikrofonun kapalı. Açmak için dokun'],
    ask: ['mic', () => 'Birbirinizi duymak için mikrofon izni ver'], denied: ['mic-off', () => 'Mikrofon izni kapalı'], room: ['users', () => 'Yan yanasınız, ses kapalı. Ayrılınca dokun'], off: ['mic-off', () => 'Ses hattı kapalı'],
  };
  const inPlay = () => document.body.dataset.screen === 'game' && !!document.querySelector('.gm-rail.on'); // oyun akarken sağ üst köşe rayındır (duraklat + mikrofon)
  function place() { H = root()?.clientHeight || innerHeight; const g = document.body.dataset.screen === 'game'; tab.className = `vx-tab ${g ? 'r game' : pos.s} ${voice.state} ${session.isHost ? 'ca' : 'cb'}`;  tab.style.top = g ? '' : clampY(H * (free ?? pos.y)) + 'px'; }
  const clampY = y => Math.max(90, Math.min(H - 190, y));
  /** Kulakçık bir düğmenin, sürgünün ya da yazının üstüne denk gelirse en yakın boş yere kayar. Kullanıcının seçtiği yer değişmez, yalnız o ekranda kaçınır. */
  const resim = e => { if (e.closest('[data-vx-kacin]')) return true; const g = e.closest('svg') || (e.matches('img,canvas') ? e : null); if (!g) return false; const r = g.getBoundingClientRect(); return r.width * r.height < innerWidth * H * .3; }; // ekranı kaplayan sahne sayılmaz
  let free = null, avT = 0, avS = ''; const avoid = ms => { clearTimeout(avT); avT = setTimeout(() => {
    if (!shown || drag || document.body.dataset.screen === 'game' || !tab.isConnected) return; if (document.querySelector('.scrim')) return avoid(900); const R = root().getBoundingClientRect(), y0 = clampY(H * pos.y), x0 = pos.s === 'l' ? R.left : R.right - 44; tab.style.visibility = 'hidden';
    const cost = y => { let c = 0; for (const dy of [3, 16, 28, 40, 50]) for (const dx of pos.s === 'l' ? [43, 30, 14] : [1, 14, 30]) { const e = document.elementFromPoint(x0 + dx, R.top + y + dy); if (!e) continue; if (e.closest('button,a,input,select,textarea,[role=button],[role=switch],[role=slider]')) c += 3; else if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || resim(e)) c += 1; } return c; };
    let best = y0, bc = Infinity; for (let d = 0; d <= 230 && bc > 0; d += 14) for (const y of d ? [y0 - d, y0 + d] : [y0]) { if (y !== clampY(y)) continue; const c = cost(y) + d / 200; if (c < bc - .5 || c < 1 && bc >= 1) { bc = c; best = y; } if (c < 1.2) d = 999; }
    tab.style.visibility = ''; const f = best === y0 ? null : best / H; if (f !== free) { free = f; place(); } }, ms); };
  addEventListener('scroll', () => { if (shown) avoid(420); }, { capture: true, passive: true });
  function draw() {
    if (!tab.isConnected) root()?.append(tab); const s = voice.state, scr = document.body.dataset.screen; shown = s !== 'off' && !inPlay() && !['voice', 'welcome'].includes(scr) && !(scr === 'connect' && !session.online) && !document.activeElement?.matches?.('input:not([type=range]),textarea');
    if (tab.hidden === shown) tab.hidden = !shown; if (shown && scr !== avS && !document.querySelector('.sheet')) { avS = scr; free = null; sig = ''; avoid(750); } if (!shown || drag) return; const k = s + pos.s + pos.y + root().clientHeight + (scr === 'game') + session.side; if (k !== sig) { sig = k; ic.replaceChildren(icon(T[s][0], 21)); tab.setAttribute('aria-label', T[s][1]()); place(); }
  }
  let raf = 0, la, lb; const pulse = () => { const canli = shown && (voice.enabled || voice.partnerTalking); raf = setTimeout(pulse, canli ? 45 : 240); /* ses yokken hiç kare istenmez */ if (!shown) return; const a = voice.enabled ? Math.round(Math.min(1, voice.level * 1.8) * 20) / 20 : 0, b = voice.partnerTalking ? Math.round(Math.min(1, .3 + voice.remoteLevel * 1.6) * 20) / 20 : 0; if (a !== la) me.style.setProperty('--v', (la = a).toFixed(2)); if (b !== lb) pt.style.setProperty('--v', (lb = b).toFixed(2)); }; raf = setTimeout(pulse, 240);

  // dokun: sustur/aç • basılı tut: panel • sürükle: yerini değiştir
  /** Uzun basınca panel parmağın altına açılır; parmak kalkarken doğan click paneldeki bir anahtarı çevirmesin */
  const swallow = () => { const f = e => { e.stopPropagation(); e.preventDefault(); }, off = () => setTimeout(() => removeEventListener('click', f, true), 350); addEventListener('click', f, true); addEventListener('pointerup', off, { once: true, capture: true }); addEventListener('pointercancel', off, { once: true, capture: true }); };
  let drag = null, okAt = 0; const down = e => { const r = tab.getBoundingClientRect(); drag = { x: e.clientX, y: e.clientY, dy: e.clientY - r.top, moved: false, t: setTimeout(() => { if (!drag || drag.moved) return; drag.long = true; haptic(20); swallow(); panel(); }, 460) }; tab.setPointerCapture(e.pointerId); };
  tab.addEventListener('pointerdown', down); tab.addEventListener('pointermove', e => { if (!drag || drag.long) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return; drag.moved = true; free = null; clearTimeout(drag.t); if (document.body.dataset.screen === 'game') return; const R = root().getBoundingClientRect(); pos = { s: e.clientX - R.left < R.width / 2 ? 'l' : 'r', y: (e.clientY - drag.dy - R.top) / R.height }; place(); tab.classList.add('drag'); });
  const up = e => { const d = drag; drag = null; if (!d) return; clearTimeout(d.t); if (d.moved) { if (document.body.dataset.screen === 'game') return; pos.y = Math.max(.1, Math.min(.8, pos.y)); local.set('voiceTab', pos); free = null; sig = ''; draw(); haptic.tap(); } else if (!d.long && e.type === 'pointerup') okAt = performance.now(); }; tab.addEventListener('pointerup', up); tab.addEventListener('pointercancel', up); tab.addEventListener('click', e => { if (!e.detail || performance.now() - okAt < 700) { okAt = 0; tap(); } }); // click'te açılır: pointerup'ta açılan sayfayı aynı dokunuşun click'i kapatıyordu
  async function tap() {
    haptic.tap(); const s = voice.state; if (s === 'denied') return denied(); if (s === 'ask' && !local.get('voiceSeen')) return void ask().catch(() => {}); if (s === 'room') return apart();
    try { const v = await voice.toggle(); audio.sfx(v ? 'ok' : 'back'); toast(v ? `${name()} seni duyabilir` : 'Mikrofonun kapandı', { ic: v ? 'mic' : 'mic-off', ms: 1600 }); } catch { denied(); }
  }

  // ---------- izin ----------
  let asking = null; const row = (i, t, s) => h('li', h('span', icon(i, 20)), h('div', h('b', t), s && h('small', s)));
  /** Amacı anlatır, sonra sistem iznini ister → Promise<bool>; reddedilirse hata */
  function ask() {
    if (asking) return asking; let done = false; const sonra = (close, res) => { done = true; const a = local.get('voiceAsk', { n: 0 }); local.set('voiceAsk', { n: a.n + 1, at: Date.now() }); close(); res(false); };
    return asking = new Promise((res, rej) => {
      const open = () => { const s = sheet((el, close) => {
        const go = btn('İzin ver', async () => { done = true; go.disabled = true; try { await voice._request(); audio.sfx('unlock'); haptic.ok(); close(); toast(session.online ? `Ses açık. ${name()} seni duyabilir` : 'Mikrofon hazır', { ic: 'mic' }); res(true); } catch (e) { close(); rej(e); setTimeout(denied, 250); } }, { cls: 'primary block big', ic: 'mic', sfx: 'pop' });
        return [h('div.vx-hero', h('i'), h('i'), h('i'), h('span', icon('mic', 34))), h('h3.center', 'Birbirinizi hep duyun'), h('p.dim.center', `Oyunda da menüde de ${eki('le')} aynı odadaymış gibi konuşun. Düğmeye basmak yok.`),
          h('ul.vx-ul', row('heart-handshake', 'Yalnız ikiniz uygulamadayken', 'Biriniz çıkınca mikrofon kapanır.'), row('mic-off', 'Tek dokunuşla sessiz', 'Kenardaki düğmeye bir kez dokun.'), row('lock', 'Aranızda kalır', 'Ses şifreli gider, kaydedilmez.')), go, btn('Sonra', () => sonra(close, res), { cls: 'ghost block', sfx: 'back' })];
      }, { lock: true, cls: 'vx-ask', onBack: () => sonra(s.close, res), onClose: () => { if (!done) setTimeout(() => !done && (session.online ? open() : (done = true, res(false))), 900); } }); }; // ekran değişince kapanırsa yeniden gelir
      open();
    }).finally(() => { asking = null; });
  }
  let dOpen; function denied() {
    if (dOpen) return; const none = voice.perm === 'none', again = !none && !!N?.micPermission && N.micPermission() !== 'denied'; // again: sistem penceresi hâlâ açılabiliyor, ayarlara yollamaya gerek yok
    const retry = close => btn(again ? 'İzin ver' : 'Yeniden dene', async () => { close(); try { const v = await voice.toggle(true); if (v) toast(`${name()} seni duyabilir`, { ic: 'mic' }); } catch { toast(voice.perm === 'none' ? 'Mikrofon hâlâ bulunamadı' : 'İzin hâlâ kapalı', { ic: 'mic-off' }); } }, { cls: (again || none || !N?.openSettings ? 'primary' : 'ghost') + ' block', ic: again ? 'mic' : 'refresh-cw' });
    dOpen = sheet((el, close) => [h('div.vx-hero.off', h('span', icon('mic-off', 34))), h('h3.center', none ? 'Mikrofon bulunamadı' : 'Mikrofon izni kapalı'), h('p.dim.center', none ? `Bu telefonda çalışan bir mikrofon görünmüyor. ${eki('i')} yine de duyarsın.` : `${name()} seni duyamıyor, ama sen onu duyarsın. Yazışmaya da devam edebilirsiniz.`),
      !none && !again && h('p.vx-step', icon('settings', 19), h('span', 'Uygulama ayarları › İzinler › Mikrofon › “Uygulamayı kullanırken izin ver”')), h('div.col', { style: { marginTop: '16px' } }, !none && !again && N?.openSettings && btn('Ayarları aç', () => { close(); N.openSettings(); }, { cls: 'primary block', ic: 'settings' }), retry(close), btn('Kapat', () => close(), { cls: 'ghost block', sfx: 'back' }))], { onClose: () => { dOpen = null; } });
  }

  // ---------- yan yana mısınız? ----------
  let card; const dropCard = () => { const c = card; card = null; if (c) { root().style.removeProperty('--kart'); clearTimeout(c.t); c.classList.add('bye'); setTimeout(() => c.remove(), 260); } };
  function ask2(ic, title, text, yes, onYes, no, onNo, ms) {
    dropCard(); const c = card = h('div.vx-card', { role: 'alertdialog', 'aria-label': title }, h('span.vx-ci', icon(ic, 22)), h('div.grow', h('b', title), h('p', text)), h('div.vx-cb', btn(yes, () => { dropCard(); onYes(); }, { cls: 'cyan sm' }), btn(no, () => { dropCard(); onNo?.(); }, { cls: 'ghost sm', sfx: 'back' }))); root().append(c); root().style.setProperty('--kart', c.offsetHeight + 10 + 'px'); /* sonuç ekranı kart kadar aşağı iner: başlığın üstü örtülmez */ c.t = setTimeout(() => card === c && dropCard(), ms);
  }
  let yakin = 0, ipucu = null;
  /** Oyun akarken kart açılmaz (üst kenardaki puanı ve düğmeleri örter): duraklatma, sonuç ya da menü beklenir. Uğultu varsa oyun başına bir kez küçük bir not düşülür. Ada duraklamaz, orada hemen sorulur. */
  const akiyor = () => runtime.active && !runtime.cur.hub && runtime.phase !== 'pause' && runtime.phase !== 'result';
  function near(why) { if (card || voice.room) return; if (akiyor()) { yakin = Date.now(); const d = runtime.cur; if (why === 'howl' && ipucu !== d.id) { ipucu = d.id; toast('Ses uğulduyor. Yan yanaysanız duraklatıp sesi kapatabilirsin', { ic: 'users', ms: 3400 }); } return; } yakin = 0; haptic(20); ask2('users', 'Yan yana mısınız?', 'Sesiniz yankılanıyor gibi. Aynı odadaysanız iki mikrofonu da kapatayım.', 'Yan yanayız', () => voice.setRoom(true), 'Hayır', () => local.set('nearNo', Date.now() + 12 * 36e5), 14000); card.yakin = true; }
  /** Yan yana kipinde yanlışlıkla dokununca iki telefon birden ötmesin */
  function apart() { if (!card) ask2('users', 'Ayrıldınız mı?', 'Aynı odadayken ses açılırsa telefonlar uğuldar.', 'Ayrıldık, sesi aç', () => voice.setRoom(false), 'Hâlâ yan yanayız', null, 9000); }

  // ---------- panel ----------
  async function panel() {
    const K = await import('../screens/lf-kit.js'); await K.css(); let off = []; sheet(() => {
      const st = h('div.vx-st'), who = h('div.vx-who'), act = h('div.vx-act'), rm = h('div'), au = h('div'); const line = (i, t, s, v, f) => { const b = K.toggle(v, f, t); return h('div.st-l', { onclick: () => b.click() }, icon(i, 22), h('span.grow', t, h('small', s)), b); };
      const d = () => { const q = voice.quality, s = voice.state, on = session.online, pw = voice.partnerWhy, po = on && voice.partnerOn; who.hidden = !on || s === 'room'; who.className = 'vx-who' + (po ? ' on' : ''); who.replaceChildren(icon(po ? 'volume-2' : 'volume-x', 19), h('span', po ? (voice.enabled ? 'Sen de onu duyuyorsun' : 'Sen onu duyuyorsun') : pw === 'mute' ? `${name()} mikrofonunu kapattı` : pw === 'denied' ? `${eki('in')} telefonunda mikrofon izni kapalı` : pw === 'ask' ? `${name()} daha mikrofon izni vermedi` : voice.partnerCall ? `${name()} telefonla görüşüyor, bitince açılır` : pw === 'bg' ? `${name()} uygulamadan çıktı, dönünce açılır` : `${eki('in')} mikrofonu şu an kapalı`));
        const k = s === 'ask' || s === 'denied' ? 'izin' : s === 'muted' ? 'aç' : ''; if (act._k !== k) { act._k = k; act.replaceChildren(...(k ? [btn(k === 'izin' ? 'İzin ver' : 'Aç', () => { if (k === 'izin') { topSheet()?.close(); s === 'denied' ? denied() : tap(); } else voice.toggle(true).catch(denied); }, { cls: 'primary sm', ic: 'mic' })] : [])); } st.className = 'vx-st ' + s; st.replaceChildren(h('span.vc-bars', [1, 2, 3, 4].map(i => h('i', { class: i <= q.bars ? 'on' : '' }))), h('div.grow', h('b', s === 'room' ? 'Yan yanasınız' : s === 'muted' ? 'Mikrofonun kapalı' : s === 'denied' ? 'Mikrofon izni kapalı' : s === 'ask' ? 'Mikrofon izni bekleniyor' : !on || s === 'off' ? `${name()} şu an burada değil` : voice.path ? `${name()} seni duyuyor` : 'Ses yolu aranıyor'),
        h('small', s === 'room' ? 'İki telefonun mikrofonu da kapalı.' : !on ? 'Gelince ses kendiliğinden açılır.' : s === 'muted' ? 'Sen açana kadar sesin gitmez.' : s === 'denied' || s === 'ask' ? `${name()} seni henüz duyamıyor.` : s === 'off' ? 'Dönünce ses kendiliğinden açılır.' : q.path === 'relay' ? 'Yedek hat: ses yarım saniye kadar geç gelebilir.' : q.path ? `${q.label}: telefonlarınız doğrudan konuşuyor.` : 'Bağlantı kurulunca kendiliğinden açılır.')), act); };
      const r = () => { if (rm._v === voice.room) return; rm._v = voice.room; rm.replaceChildren(line('users', 'Yan yanayız', 'Uğultu olmasın diye iki telefonu da susturur. 6 saat sürer.', voice.room, v => voice.setRoom(v))); }; au.append(line('mic', 'Ses kendiliğinden açılsın', 'İkiniz de buradayken mikrofonun açık gelir.', voice.auto, v => local.set('voiceAuto', v)));
      d(); r(); off = [voice.on('change', () => { d(); r(); }), voice.on('room', r)]; const vol = local.get('volVoice', 1), pc = h('em', '%' + Math.round(vol * 100));
      return [h('h3', 'Ses hattınız'), st, who, h('div.st-g.vx-g', rm, au, h('div.st-v', { style: { paddingBottom: '10px' } }, h('span.st-vi', icon('headphones', 22)), h('div.grow', h('div.row', h('b.grow', `${eki('in')} sesi`), pc), K.slider(vol, x => { voice.setVolume(x); pc.textContent = '%' + Math.round(x * 100); }, { label: 'Partnerin sesi', onEnd: x => local.set('volVoice', x) })))), btn('Tamam', () => topSheet()?.close(), { cls: 'cyan block' })];
    }, { cls: 'vx-pan', onClose: () => off.forEach(f => f()) });
  }

  // ---------- ne zaman sorulur ----------
  let paired = 0, calmAt = 0, hello = false; session.on('paired', () => { paired = performance.now(); });
  /** Oyunun ya da açık bir sayfanın üstüne atlama; eşleşme kutlaması bitsin */
  const idle = () => !topSheet() && document.body.dataset.screen !== 'game' && !runtime.active && !document.querySelector('.scan') && performance.now() - paired > 3200;
  setInterval(() => {
    draw(); if (yakin && !akiyor()) { const eski = Date.now() - yakin > 20 * 6e4; if (eski || voice.room || !session.online) yakin = 0; else if (!topSheet() && !document.hidden) near(); }
    if (voice.state !== 'ask' || asking || document.hidden || !idle()) { calmAt = 0; return; } calmAt ||= performance.now(); if (performance.now() - calmAt < 1200 || local.get('voiceSeen')) return; const a = local.get('voiceAsk'); if (a && (a.n >= 3 || Date.now() - a.at < 2 * 36e5)) return; ask().catch(() => {});
  }, 300);
  voice.on('change', draw); voice.on('near', near); runtime.on('phase', () => { if (card?.yakin && akiyor()) { dropCard(); yakin = Date.now(); } sig = ''; draw(); setTimeout(draw, 0); /* rayın yeni hâli bu olaydan sonra oturur */ }); addEventListener('resize', () => { sig = ''; draw(); });
  voice.on('state', (s, old) => { if (s === 'room') dropCard(); if (!hello && (s === 'live' || s === 'relay') && old === 'off') { hello = true; if (document.body.dataset.screen !== 'game') toast(`Ses açık. ${name()} seni duyabilir`, { ic: 'mic', ms: 2200 }); } });
  let pm = null, pmAt = 0; voice.on('change', () => { // partner bilerek susunca neden duyulmadığı belli olsun
    const v = !session.online ? null : voice.partnerOn ? 'on' : voice.partnerWhy === 'mute' ? 'mute' : voice.partnerWhy ? null : pm; if (v === pm) return; const was = pm; pm = v; if (!was || !v || document.body.dataset.screen === 'voice' || document.hidden || performance.now() - pmAt < 3000) return; pmAt = performance.now(); toast(v === 'mute' ? `${name()} mikrofonunu kapattı` : `${name()} mikrofonunu açtı`, { ic: v === 'mute' ? 'mic-off' : 'mic', ms: 1900 });
  });
  voice.on('call', on => { if (session.online && !document.hidden) toast(on ? `${name()} telefonla görüşüyor, bitince sesiniz döner` : `${name()} telefonu kapattı`, { ic: on ? 'mic-off' : 'mic', ms: 2600 }); });
  voice.on('room', on => { if (!asking) toast(on ? 'Yan yana modu: ses iki telefonda da kapalı' : 'Yan yana modu bitti, ses yeniden açık', { ic: on ? 'users' : 'mic', ms: 2600 }); });
  draw(); return { ask, panel, denied, near };
}
