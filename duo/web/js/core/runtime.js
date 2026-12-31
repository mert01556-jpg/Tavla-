// Oyun çalıştırıcısı: davet → hazır → geri sayım → oyun → duraklatma/kopma → sonuç. İki telefonu aynı adımda tutar.
import { Emitter, h, rng, uid, hash, dayKey, clamp, ek, mono, uykudan, sustur } from './util.js';
import { session } from './session.js';
import { store, local, blobs } from './store.js';
import { audio } from './audio.js';
import { haptic, keepAwake } from './native.js';
import { gameById, keyOf } from '../games/registry.js';
import { toast, floatEmoji, closeSheets, confirmBox, topSheet } from './ui.js';
import { onGameResult, series } from './progress.js';
import { surumUyari } from './surum.js';
import { yon } from './yon.js';

const BOT = { kolay: 'Acemi Bot', orta: 'Usta Bot', zor: 'Canavar Bot' }, partnerAdi = () => session.partner?.name || 'Partnerin';
/** Henüz kaydedilmemiş bir şey var mı: açık sayfadaki yazı, yazılmakta olan alan, iğnelenmeyi bekleyen fotoğraf, süren ya da yeni biten ses kaydı */
const yaziyor = () => { const s = topSheet()?.el, a = document.activeElement, m = 'textarea,input:not([type=range],[type=checkbox],[type=radio],[type=file],[type=button])'; return !!s?.matches('.rec') || !!s?.querySelector('.ab-prev,.vp') || [...(s?.querySelectorAll(m) || []), ...(a?.matches?.(m) ? [a] : [])].some(e => e.value.trim()); };

/** Oyuna özel ortak sözlük (LWW, lamport saatli). İki telefonda da aynı içerik; kopma/yeniden açılmada geri yüklenir. */
class Shared extends Emitter {
  constructor(role, out) { super(); this.role = role; this.out = out; this.d = {}; this.c = 0; }
  get(k, def) { return k in this.d ? this.d[k][0] : def; }
  set(k, v) { const e = this.d[k] = [v, ++this.c, this.role]; this.out({ [k]: e }); this.emit(k, v, false); this.emit('*', k, v, false); return v; }
  /** Mevcut değerden yenisini üret (aynı anahtara iki taraf yazıyorsa son yazan kazanır) */
  update(k, fn, def) { return this.set(k, fn(this.get(k, def))); }
  all() { const o = {}; for (const k in this.d) o[k] = this.d[k][0]; return o; }
  merge(ops) { for (const k in ops || {}) { const n = ops[k], o = this.d[k]; if (!Array.isArray(n)) continue; this.c = Math.max(this.c, n[1]); if (!o || n[1] > o[1] || (n[1] === o[1] && n[2] > o[2])) { this.d[k] = n; this.emit(k, n[0], true); this.emit('*', k, n[0], true); } } }
}

/** Bir oyuncunun oyuna bakan ucu; ağ ya da yerel bot fark etmez. */
class Endpoint {
  constructor(role, tx) { this.role = role; this.tx = tx; this.em = new Emitter(); this.st = new Emitter(); this.last = {}; this.shared = new Shared(role, ops => tx('s', ops)); }
  rx(kind, a, b) { if (kind === 'm') this.em.emit(a, b); else if (kind === 's') this.shared.merge(a); else if (kind === 'e') { this.last[a] = b; this.st.emit(a, b); } }
}

export const runtime = new (class extends Emitter {
  constructor() { super(); this.cur = null; this.phase = 'idle'; this._left = new Set(); this._net(); }
  get active() { return !!this.cur; }

  // ---------- başlatma ----------
  /** Oyun başlat. params: oyuna özel düz JSON. {solo:true} botla; {role:'B'} soloda rol seçimi */
  async play(game, level, params = {}, { solo = !session.online, role = 'A', seed } = {}) {
    const adadan = this.cur?.hub && params?.ada; /* ada masasından gerçek maça (games/ada/kesif/masa.js) */ if (this.cur && this.phase !== 'result' && !adadan) return; if (adadan) session.send('g:hub', { game: this.cur.game, here: 0 }); if (gameById(game)?.hub && game !== '_test') return this._enter({ id: 'hub:' + game, game, level, params, seed: 1, solo: false, hub: true, role: session.side });
    if (!solo && surumUyari()) return; const d = { id: uid(6), game, level, params, seed: seed ?? hash(uid(8)), solo, role: solo ? role : session.side };
    if (!solo) session.send('g:invite', { id: d.id, game, level, params, seed: d.seed }); await this._enter(d);
  }
  /** İki telefon da kapanıp açıldıktan sonra yarım kalan karşılaşmaya dön (yarim.js). İki tarafta da çağrılır. */
  devam(d, resume) { return this._enter({ ...d, solo: false, role: session.side }, resume); }
  async _enter(d, resume) {
    this._teardown(); closeSheets(); this.cur = d; d.meta = gameById(d.game); d.ready = { me: false, peer: !!d.solo || !!d.hub }; d.loaded = { me: false, peer: !!d.solo || !!d.hub }; d.gt = resume?.gt || 0; d.resume = resume; this._ph('ready'); this.emit('enter', d);
    try { d.mod = (await import(`../games/${d.meta.kaynak || d.game}/index.js`)).default; if (this.cur !== d) return; this._mount(d, resume); if (d.view.preload) await d.view.preload(); } catch (e) { console.error(e); if (this.cur !== d) return; toast('Oyun açılamadı. Bir daha dener misin?', { ic: 'triangle-alert' }); this.leave(); return; }
    if (this.cur !== d) return; d.loaded.me = true; if (d.hub) this._hubHello(); else if (!d.solo) session.send('g:loaded', { id: d.id, resume: !!resume, yon: yon.donecek(d) }); this.emit('loaded', d); this._maybeStart();
  }
  _mount(d, resume) {
    const role = d.role; d.root = h('div.game.fill', { dataset: { game: d.game } }); yon.kur(d);
    const tx = (k, a, b) => { if (d.hub && !session.online) return; if (d.solo) setTimeout(() => this.cur === d && d.botEp?.rx(k, a, b), 40); else if (k === 's') session.send('g:s', [d.id, a]); else if (k === 'm') session.send('g:m', [d.id, a, b]); else session.state('g', [d.id, a, b]); };
    d.ep = new Endpoint(role, (k, a) => tx(k, a)); d.tx = tx; if (resume?.shared) d.ep.shared.merge(resume.shared); if (d.early) { for (const o of d.early) d.ep.shared.merge(o); d.early = null; }
    this.emit('mount', d); d.ctx = this._ctx(d, d.ep, false); d.view = d.mod.create(d.ctx) || {};
    if (d.solo) { d.botEp = new Endpoint(role === 'A' ? 'B' : 'A', (k, ops) => setTimeout(() => this.cur === d && d.ep.rx(k, ops), 40)); d.botCtx = this._ctx(d, d.botEp, true); d.bot = d.mod.createBot?.(d.botCtx, d.view) || {}; }
  }
  /** Oyunun gördüğü nesne — belgesi: docs/GAME_API.md */
  _ctx(d, ep, isBot) {
    const rt = this, role = ep.role, off = [], add = f => { off.push(f); return f; }, partnerRole = role === 'A' ? 'B' : 'A';
    const mine = { ...session.me, hue: d.role === 'A' ? 'cyan' : 'pink', role: d.role }, other = d.solo ? { name: BOT[d.params?.bot] || 'Bot', avatar: session.partner?.avatar || (session.me.avatar === 'elif' ? 'can' : 'elif'), hue: d.role === 'A' ? 'pink' : 'cyan', role: d.role === 'A' ? 'B' : 'A', bot: true } : { ...session.partner, role: d.role === 'A' ? 'B' : 'A' };
    const me = isBot ? other : mine, partner = isBot ? mine : other;
    const send = (type, data) => isBot ? setTimeout(() => rt.cur === d && d.ep.rx('m', type, data), 40) : d.tx('m', type, data);
    const state = (ch, o) => isBot ? setTimeout(() => rt.cur === d && d.ep.rx('e', ch, o), 40) : (d.solo ? d.tx('e', ch, o) : session.state('g:' + ch, [d.id, o]));
    if (!isBot && !d.solo) { const chans = new Map(); ep.hook = ch => { if (chans.has(ch)) return; const f = session.on('state:g:' + ch, v => v[0] === d.id && ep.rx('e', ch, v[1])); chans.set(ch, f); off.push(f); }; }
    const timers = new Set();
    const ctx = {
      root: isBot ? null : d.root, role, isHost: role === 'A', solo: d.solo, isBot, me, partner,
      get partnerHere() { return d.hub ? !!d.here : true; },
      players: { A: role === 'A' ? me : partner, B: role === 'A' ? partner : me }, partnerRole,
      game: d.game, level: d.level, params: d.params, seed: d.seed, resumed: !!d.resume,
      rng: salt => rng(d.seed + ':' + (salt ?? '')),
      send, on: (t, f) => add(ep.em.on(t, f)),
      state, onState: (ch, f) => { ep.hook?.(ch); return add(ep.st.on(ch, f)); }, lastState: ch => { ep.hook?.(ch); return ep.last[ch]; },
      shared: ep.shared,
      now: () => session.link && !d.solo ? session.now() : mono(),
      /** Yan ekran (docs/GAME_API.md): oyun şu an yan düzende mi; ölçü {w,h,yatay,st,sr,sb,sl}; ölçü ya da yön değişince fn(ölçü) */
      get yatay() { return !!d.yatay; }, get size() { return yon.boyut(d); }, onResize: fn => { if (isBot) return () => {}; d.boyutlar.add(fn); return add(() => d.boyutlar.delete(fn)); },
      time: () => rt.gameTime(), get running() { return rt.phase === 'play'; }, get rtt() { return d.solo ? 0 : session.rtt; },
      loop: (fn, { always } = {}) => { let id, last = performance.now(), dead; const step = t => { if (dead) return; id = requestAnimationFrame(step); const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t; if (rt.phase === 'result' ? always && t < rt._sonT : always || rt.phase === 'play') fn(dt, rt.gameTime()); }; id = requestAnimationFrame(step); return add(() => { dead = true; cancelAnimationFrame(id); }); },
      /** Oyun saatiyle çalışan (duraklatmaya uyan) zamanlayıcılar */
      after: (ms, fn) => { const t = { at: null, left: ms, fn }; timers.add(t); return () => timers.delete(t); },
      every: (ms, fn) => { const t = { left: ms, fn, ms }; timers.add(t); return () => timers.delete(t); },
      listen: (el, ev, fn, o) => { el.addEventListener(ev, fn, o); return add(() => el.removeEventListener(ev, fn, o)); },
      onCleanup: add, audio, haptic, toast: isBot ? () => {} : toast,
      react: e => { if (isBot) floatEmoji(e, 'right'); else rt.react(e); },
      /** Partnerin ağzından kısa balon */
      say: text => isBot ? rt.emit('say', text, me) : rt.say(text),
      progress: { stars: l => store.getMax(`s/${keyOf(d.game)}/${l}`), best: l => store.getMax(`b/${keyOf(d.game)}/${l}`), get: (k, v) => store.get(`g/${d.game}/${k}`, v), set: (k, v) => store.set(`g/${d.game}/${k}`, v) },
      /** Kapışmada bu oyundaki galibiyetler {A, B, draw} */
      get series() { return series(d.game); },
      /** Tepki yelpazesinde bu oyuna özel hazır sözler */
      phrases: isBot ? () => {} : list => { d.phrases = list; },
      memory: isBot ? async () => {} : m => rt.memory(d, m),
      finish: isBot ? () => {} : r => rt.finish(d, r), quit: () => rt.leave(), ek: t => ek(partner.name, t),
      _off: off, _timers: timers,
    };
    return ctx;
  }
  /** Sayfa takılsa da süreler gerçek zamanla ilerler (uyku gibi uzun boşlukta en çok 3 sn). Geç kalanlar vadesi sırasıyla çalışır; every() kaçırdığı turları en çok 400 ms geriye dek telafi eder. */
  _tickTimers(d, dtms) { for (const c of [d.ctx, d.botCtx]) if (c?._timers.size) { let due; for (const t of c._timers) if ((t.left -= dtms) <= 0) (due ||= []).push(t); if (!due) continue; if (due.length > 1) due.sort((a, b) => a.left - b.left); for (const t of due) { if (!c._timers.has(t)) continue; if (t.ms) t.left = Math.max(-400, t.left) + t.ms; else c._timers.delete(t); try { t.fn(); } catch (e) { console.error(e); } if (this.cur !== d) return; } } }

  // ---------- hazır / başlangıç ----------
  setReady(v = true) { const d = this.cur; if (!d || this.phase !== 'ready' || !d.loaded.me) return; d.ready.me = v; if (!d.solo) session.send('g:ready', { id: d.id, v, yon: yon.donecek(d) }); this.emit('ready', d); this._maybeStart(); }
  _maybeStart() {
    const d = this.cur; if (!d || !d.loaded.me || !d.loaded.peer) return;
    if (d.hub) { if (!d.started) this._start(d, d.ctx.now(), 0); return; }
    if (d.resume) { if (d.solo || session.isHost) this._go(d.resume.gt || 0, 3200); return; }
    if (this.phase !== 'ready' || !d.ready.me || !d.ready.peer) return; if (d.solo || session.isHost) this._go(0, 3600);
  }
  /** Kurucu: oyun saatini gt'den, `wait` ms sonra başlat. Telefonlardan biri yan dönecekse geri sayım örtü açılınca başlasın diye biraz daha bekler. */
  _go(gt, wait) { const d = this.cur; if (yon.donecek(d) || d.yonPeer) wait += 1900; d.yonPeer = false; const at = d.ctx.now() + wait; if (!d.solo) session.send('g:start', { id: d.id, at, gt }); this._start(d, at, gt); }
  _start(d, at, gt) {
    if (this.phase === 'count' && Math.abs((d.at || 0) - at) < 1) return; d.at = at; d.gt = gt; d.t0 = at - gt * 1000; this._ph('count'); this.emit('count', d, at); keepAwake(true); clearInterval(d.iv);
    d.iv = setInterval(() => { if (this.cur !== d) return clearInterval(d.iv); const n = d.ctx.now(); if (this.phase === 'count' && n >= at && d.loaded.me) { const first = !d.started; d.started = true; this._ph('play'); d.lastT = performance.now(); if (first) { d.view.start?.(d.resume ? { resumed: true } : {}); d.bot?.start?.(); } else { d.view.resume?.(); d.bot?.resume?.(); } } if (this.phase === 'play') { const t = performance.now(); this._tickTimers(d, Math.min(3000, t - d.lastT)); d.lastT = t; } }, 16);
  }
  gameTime() { const d = this.cur; if (!d) return 0; return this.phase === 'play' ? Math.max(0, (d.ctx.now() - d.t0) / 1000) : d.gt; }

  // ---------- duraklatma / kopma ----------
  _freeze(why) { const d = this.cur; if (!d || !['play', 'count'].includes(this.phase)) return false; d.gt = this.phase === 'play' ? Math.max(0, (d.ctx.now() - d.t0) / 1000) : d.gt; const was = this.phase; this._ph('pause', why); if (was === 'play' || d.started) { d.view.pause?.(why); d.bot?.pause?.(); } audio.pauseMusic?.(true); return true; }
  pause() { const d = this.cur; if (this._freeze('me') && !d.solo && !d.hub) session.send('g:pause', { id: d.id }); }
  resume() { const d = this.cur; if (!d || this.phase !== 'pause') return; if (!d.solo && !d.hub && !session.online) return; audio.pauseMusic?.(false); if (d.hub) return this._start(d, d.ctx.now(), d.gt); if (d.solo || session.isHost) this._go(d.gt, 3000); else session.send('g:resume', { id: d.id }); }
  leave(silent) { const d = this.cur; if (!d) return; if (d.hub) session.send('g:hub', { game: d.game, here: 0 }); else if (!d.solo) { this._left.add(d.id); if (!silent) session.send('g:quit', { id: d.id }); } this._teardown(); this.emit('leave', d); }
  _teardown() { const d = this.cur; if (!d) return; this.cur = null; clearInterval(d.iv); for (const c of [d.botCtx, d.ctx]) if (c) { c._timers.clear(); for (const f of c._off) try { f(); } catch {} } try { d.bot?.destroy?.(); d.view?.destroy?.(); } catch (e) { console.error(e); } if (d.root) { sustur(d.root); d.root.remove(); } keepAwake(false); audio.stopMusic?.(); this._ph('idle'); }

  // ---------- sonuç ----------
  /** r: {win, stars:0..3, score, sync:0..100, stats:[{label,value}], title?, text?} */
  finish(d, r) {
    if (this.cur !== d || d.done) return; r = { win: !!r.win, stars: clamp(r.stars | 0, 0, 3), score: Math.max(0, Math.round(r.score || 0)), sync: clamp(Math.round(r.sync ?? 80), 0, 100), stats: (r.stats || []).slice(0, 6), title: r.title, text: r.text, extra: r.extra, ...(r.vs || d.meta.vs ? { vs: true, winner: r.winner === 'A' || r.winner === 'B' ? r.winner : null, points: { A: Math.round(r.points?.A || 0), B: Math.round(r.points?.B || 0) }, rounds: r.rounds } : {}) };
    if (d.solo || session.isHost) { if (!d.solo) session.send('g:end', { id: d.id, r }); this._end(d, r); } else { d.pend = r; setTimeout(() => this.cur === d && !d.done && this._end(d, r), 3500); } // host sonucu esastır
  }
  _end(d, r) { if (d.done) return; d.done = true; if (r.vs) r = { ...r, win: r.winner === d.role, stars: 0 }; d.gt = this.gameTime(); this._sonT = performance.now() + 1600; /* sonuç ekranı oyunu tümüyle örter: sonrası boşuna çizilmesin */ this._ph('result'); try { d.view.pause?.('end'); d.bot?.pause?.(); } catch (e) { console.error(e); } keepAwake(false); d.reward = onGameResult(d, r); d.result = r; this.emit('result', d, r, d.reward); }
  _ph(p, why) { this.phase = p; this.why = why; this.emit('phase', p, this.cur, why); if (this.phase === p) yon.evre(p, this.cur); }

  // ---------- ortak küçük şeyler ----------
  react(e) { floatEmoji(e, 'left'); if (this.cur?.solo) { const d = this.cur; d.botEp?.rx('m', '#react', e); if (Math.random() < .5) setTimeout(() => this.cur === d && floatEmoji(['🥰', '😂', '❤️', '😘'][Math.random() * 4 | 0], 'right'), 900); } else session.send('react', e); }
  say(text) { if (this.cur?.solo) this.cur.botEp?.rx('m', '#say', text); else session.send('say', text); this.emit('said', text); }
  /** Anı albümüne ekle: {title, text, image(dataURL), kind} — aynı key ile bir kez */
  async memory(d, { title, text, image, kind = 'oyun', key }) { const id = d.game + '.' + (key || hash(d.id + '|' + title + '|' + (text || '')).toString(36)); if (store.get('album/' + id)) return; let photo; if (image) { photo = 'p' + id; await blobs.put(photo, image); } store.set('album/' + id, { title, text, photo, kind, game: d.game, day: dayKey(), at: Date.now() }); toast('Anı albüme eklendi', { ic: 'images' }); }

  // ---------- merkez (ada): davet/hazır/duraklatma yok; iki telefon bağımsız girip çıkar ----------
  _hubHello(reply) { const d = this.cur; if (d?.hub && d.ep && session.online && session.uyumlu) session.send('g:hub', { game: d.game, here: 1, reply: reply ? 1 : 0, shared: d.ep.shared.d }); }
  _hubHere(v) { const d = this.cur; if (!d?.hub || !!d.here === v) return; d.here = v; d.ep?.rx('m', v ? '#here' : '#left', null); this.emit('hub', v, d.game); }
  _rejoin(d) { session.send('g:rejoin', { id: d.id, game: d.game, level: d.level, params: d.params, seed: d.seed, gt: d.gt, shared: d.ep?.shared.d, side: session.side }); }
  /** Botla oynarken ya da bir şey yazarken partner çağırırsa önce sor */
  async _mayJoin(x, m) {
    const bot = this.cur?.solo && ['play', 'count', 'pause'].includes(this.phase), yazi = !bot && !this.cur && yaziyor(); if (!bot && !yazi) return true; this._askKapat(); if (bot && this.phase !== 'pause') this.pause(); this._ask = x.id;
    const soru = confirmBox(`${partnerAdi()} seni çağırıyor`, bot ? `${m.title} oynamak istiyor. Bu oyunu bırakıp katılmak ister misin?` : `${m.title} oynamak istiyor. Şimdi katılırsan buradaki işin yarım kalır.`, { yes: 'Katıl', no: 'Sonra' }); this._askS = topSheet(); const yes = await soru; if (this._ask !== x.id) return false; this._ask = null; if (!yes) { this._left.add(x.id); session.send('g:quit', { id: x.id }); } return yes;
  }
  /** Yalnız çağrı sorusunu kapat; altındaki sayfa (yazılan not) yerinde kalır */
  _askKapat() { this._ask = null; this._askS?.close(); this._askS = null; }
  _net() {
    session.on('surum', () => { if (session.uyumlu) this._hubHello(); else { this.partnerHub = null; this._hubHere(false); } });
    session.onMsg('g:hub', x => { if (!session.uyumlu) return; const d = this.cur; this.partnerHub = x?.here ? x.game : null; if (d?.hub && d.game === x.game && d.ep) { if (x.here) { d.ep.shared.merge(x.shared); this._hubHere(true); if (!x.reply) this._hubHello(true); } else this._hubHere(false); } else if (!x.reply) this.emit('hub', !!x.here, x.game); });
    const mine = f => (x, ...r) => { if (this.cur && x && this.cur.id === (Array.isArray(x) ? x[0] : x.id) && !this.cur.solo) f(x, this.cur, ...r); };
    session.onMsg('g:invite', async x => {
      const m = gameById(x?.game), c = this.cur; if (!m || (c && c.id === x.id) || this._ask === x.id) return; // aynı davet (yeniden bağlanma) → zaten içerideyiz
      if (surumUyari()) return session.send('g:quit', { id: x.id }); if (this._left.has(x.id)) return session.send('g:quit', { id: x.id }); // çıktığımız oyuna geri çekilme
      if (c && !c.solo && !c.hub && ['play', 'count', 'pause'].includes(this.phase)) return session.send('g:quit', { id: x.id });
      if (c && !c.solo && !c.hub && this.phase === 'ready' && c.id > x.id) return; // aynı anda davet: küçük kimlik kazanır
      if (!await this._mayJoin(x, m)) return;
      this.emit('invited', x); this._enter({ ...x, solo: false, role: session.side, invited: true }); });
    session.onMsg('g:loaded', mine((x, d) => { const ilk = !d.loaded.peer; d.loaded.peer = true; d.yonPeer = !!x.yon; this.emit('ready', d);
      // Davetli geç katıldıysa (yazdığı not ya da bot oyunu için soruldu) buradan giden ilk haberler boşa düşmüştür: yeniden ver
      if (ilk && this.phase === 'ready' && !d.invited && !d.resume) { const s = d.ep?.shared.d; if (s && Object.keys(s).length) session.send('g:s', [d.id, s]); if (d.loaded.me) session.send('g:loaded', { id: d.id, yon: yon.donecek(d) }); if (d.ready.me) session.send('g:ready', { id: d.id, v: true, yon: yon.donecek(d) }); }
      if (this.phase === 'pause' || d.started) { if (session.isHost && x.resume) this._go(d.gt, 3200); return; } this._maybeStart(); }));
    session.onMsg('g:ready', mine((x, d) => { d.ready.peer = !!x.v; d.loaded.peer = true; d.yonPeer = !!x.yon; this.emit('ready', d); this._maybeStart(); }));
    session.onMsg('g:start', mine((x, d) => { if (!d.loaded.me) { d.resume ||= {}; } audio.pauseMusic?.(false); this._start(d, x.at, x.gt); }));
    session.onMsg('g:pause', mine(() => this._freeze('partner')));
    session.onMsg('g:resume', mine((x, d) => { if (!session.isHost || d.done) return; if (x.shared) d.ep?.shared.merge(x.shared); this._freeze('partner'); if (this.phase === 'pause') { d.gt = Math.max(d.gt, x.gt || 0); audio.pauseMusic?.(false); this._go(d.gt, 3000); } }));
    session.onMsg('g:quit', x => { if (this._ask && this._ask === x?.id) this._askKapat(); }); session.onMsg('g:quit', mine((x, d) => { if (this.phase === 'result') { d.peerLeft = true; this.emit('ready', d); return; } const basladi = d.started || d.resume || this.phase !== 'ready'; toast(`${partnerAdi()} ${basladi ? 'oyundan çıktı' : d.invited ? 'davetini geri aldı' : 'şimdi gelemiyor, daveti sonraya bıraktı'}`, { ic: basladi ? 'log-out' : 'clock' }); this.leave(true); }));
    // Sonuç ekranındayken partnerin uygulaması kapanıp açıldıysa artık o ekranda değil: rövanş isteği boşa beklemesin
    session.on('peer-restart', () => { const d = this.cur; if (d && !d.solo && !d.hub && this.phase === 'result') { d.peerLeft = true; this.emit('ready', d); } });
    session.onMsg('g:end', mine((x, d) => this._end(d, x.r)));
    session.onMsg('g:s', mine((x, d) => d.ep ? d.ep.rx('s', x[1]) : (d.early ||= []).push(x[1])));
    session.onMsg('g:m', mine((x, d) => d.ep?.rx('m', x[1], x[2])));
    session.onMsg('react', e => { if (typeof e === 'string' && e.length < 12) { floatEmoji(e, 'right'); audio.sfx('react'); this.cur?.ep?.rx('m', '#react', e); } });
    session.onMsg('say', t => { if (typeof t === 'string') { this.emit('say', t.slice(0, 140), session.partner); this.cur?.ep?.rx('m', '#say', t.slice(0, 140)); } });
    session.on('offline', () => { const d = this.cur; this.partnerHub = null; if (d?.hub) this._hubHere(false); else if (d && !d.solo) { if (this.phase === 'ready') { d.ready.peer = d.loaded.peer = false; this.emit('ready', d); } else this._freeze('net'); this.emit('net', false); } });
    session.on('online', () => { const d = this.cur; if (!d || d.solo) return; if (d.hub) return this._hubHello(); this.emit('net', true);
      // Oyundayken yeniden bağlandık: partner uygulamayı yeniden açmış olabilir → durumu yolla
      if (this.phase === 'ready' && d.resume) { this._rejoin(d); if (d.loaded.me) session.send('g:loaded', { id: d.id, resume: true, yon: yon.donecek(d) }); }
      else if (this.phase === 'ready') { session.send('g:invite', { id: d.id, game: d.game, level: d.level, params: d.params, seed: d.seed }); if (d.loaded.me) session.send('g:loaded', { id: d.id, yon: yon.donecek(d) }); if (d.ready.me) session.send('g:ready', { id: d.id, v: true, yon: yon.donecek(d) }); }
      else if (['play', 'count', 'pause'].includes(this.phase)) { this._freeze('net'); this._rejoin(d); } });
    // Uygulama arkaya düşerse (telefon, ekran kapanması) oyun iki tarafta da dursun: partner boşluğa oynamasın
    // Telefon oyunun ortasında uyuyup uyandı (saat ileri alındı): oyun saati uykuyu saymasın. Partnerle oynarken birkaç saniyelik uyku sayılır (iki telefon aynı anda kalsın), uzunu oyunu durdurur
    uykudan(ms => { const d = this.cur; if (!d || d.t0 == null || !['play', 'count'].includes(this.phase) || !d.solo && !d.hub && ms < 8000) return; d.t0 += ms; d.at += ms; if (!d.solo && !d.hub) setTimeout(() => this.cur === d && this.pause(), 0); /* saat bir oyunun karesi içinde okunmuş olabilir */ });
    let arka; document.addEventListener('visibilitychange', () => { clearTimeout(arka); if (document.hidden) arka = setTimeout(() => { const d = this.cur; if (document.hidden && d && !d.hub && this.phase === 'play') this.pause(); }, 900); });
    // Tek mesaj kaybolursa oyun askıda kalmasın: kopma duraklaması sürdükçe yeniden iste
    setInterval(() => { const d = this.cur; if (d && !d.solo && !d.hub && !d.done && this.phase === 'pause' && this.why === 'net' && session.online) this._rejoin(d); }, 3000);
    session.onMsg('g:rejoin', async x => { const d = this.cur, m = gameById(x?.game); if (!m) return; if (d && d.id === x.id) { if (d.done) return session.send('g:end', { id: d.id, r: d.result }); d.ep?.shared.merge(x.shared); if (this.phase === 'ready') { d.gt = Math.max(d.gt, x.gt || 0); if (d.resume) d.resume.gt = d.gt; return; } d.loaded.peer = true; if (session.isHost) { d.gt = Math.max(d.gt, x.gt || 0); clearTimeout(d.rj); d.rj = setTimeout(() => { if (this.cur !== d || d.done || !session.online) return; this._freeze('net'); if (this.phase === 'pause') this._go(d.gt, 3000); }, 400); }
        else if (this._freeze('net')) session.send('g:resume', { id: d.id, gt: d.gt, shared: d.ep?.shared.d }); // kopmayı yalnızca kurucu fark etmiş
        return; }
      if (this._left.has(x.id) || surumUyari()) return session.send('g:quit', { id: x.id });
      if (d && !d.solo && !d.hub && this.phase !== 'result' && this.phase !== 'idle') return; if (this._ask === x.id || !await this._mayJoin(x, m)) return; this.emit('invited', x); this._enter({ ...x, solo: false, role: session.side }, { gt: x.gt, shared: x.shared }).then(() => { const c = this.cur; if (c?.id === x.id) { c.loaded.peer = true; this._maybeStart(); } }); });
  }
})();
globalThis.__duo = { session, runtime, store, local };
