// Ses motoru: tek AudioContext, müzik/efekt kanalları, dikişsiz döngüler, konuşurken kısma.
// Zincir:  müzik → musicBus → duck ┐
//          efekt → sfxBus ─────────┴→ master → sınırlayıcı → hoparlör      (tone/chime ayrıca küçük bir yankıya da gider)
import { clamp } from './util.js';
import { local } from './store.js';

const ROOT = new URL('../../assets/', import.meta.url).href;
const SFX = 'tap back pop ok bad star coin win lose count go whoosh react collect unlock door magic heart tick page key swoosh thud crystal'.split(' ');
/** Dosyalar [½ sn kuyruk][döngü][½ sn baş] düzeninde: kodlayıcı boşluğu ne olursa olsun loopStart/loopEnd periyodik bölgeye düşer. len: döngü (sn), from: ilk çalışta başlanacak yer (sn) */
const TRACKS = {
  menu: { len: 3326400 / 44100, from: 74.57 }, calm: { len: 75 }, mystery: { len: 2420352 / 44100 }, night: { len: 85.5 },
  adventure: { len: 3649881 / 44100 }, sky: { len: 3848741 / 44100 }, dream: { len: 4421970 / 44100 },
};
const LEAD = .25; // döngünün dosya içindeki başlangıcı (sn)
const VARY = { tap: .025, tick: .03, collect: 0, pop: .05, page: .08, key: .06, thud: .05, swoosh: .06, whoosh: .05 }; // tekrarlarda makineleşmesin
const BIG = 6e6, KEEP_BIG = 2; // bellekte en çok iki uzun parça

let ac = null, master, musicBus, sfxBus, duckNode, verb, readyRes, lastUnlock = 0, warned = new Set(), voices = [], cache = new Map(), last = {};
const readyP = new Promise(r => readyRes = r), vol = { m: clamp(+local.get('volMusic', .7)), s: clamp(+local.get('volSfx', .9)) };
const curve = v => v ** 1.5, hidden = () => document.visibilityState === 'hidden', running = () => ac?.state === 'running';
const glide = (p, v, tc = .04) => { const t = ac.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tc); };
/** Şu anki değerden v'ye d saniyede (tıklamasız) */
const ramp = (p, v, d) => { const t = ac.currentTime; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const c = p.value; p.cancelScheduledValues(t); p.setValueAtTime(c, t); } p.linearRampToValueAtTime(v, t + Math.max(.012, d)); };

function odaSesi(sr, sec = 1.3) { // yumuşak, tizi çabuk sönen oda
  const n = sr * sec | 0, b = [new Float32Array(n), new Float32Array(n)];
  const a = Math.exp(-3.2 / sr), z = Math.exp(-5.6 / sr); for (const d of b) { let lp = 0, k = .5, g = 1; for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * (k + .07); d[i] = lp * g * Math.min(1, i / sr / .006); k *= a; g *= z; } } // üstel sönüm çarpa çarpa: örnek başına iki exp yerine iki çarpma
  return b;
}
// Oda sesi açılışta, boş bir anda hesaplanır; ilk dokunuş beklemez
const bosta = (f, timeout = 2500) => globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout }) : setTimeout(f, 600);
let oda = null; bosta(() => { oda ||= odaSesi(48000); });
function impulse() { const sr = ac.sampleRate, d = sr === 48000 && oda || odaSesi(sr), b = ac.createBuffer(2, d[0].length, sr); d.forEach((x, i) => b.copyToChannel(x, i)); oda = null; return b; }
function build() {
  ac = new (globalThis.AudioContext || globalThis.webkitAudioContext)({ latencyHint: 'interactive' });
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 4; lim.ratio.value = 16; lim.attack.value = .002; lim.release.value = .14;
  const post = ac.createGain(); post.gain.value = .74; // Chrome'un kendiliğinden eklediği telafi kazancını geri al
  master = ac.createGain(); master.connect(lim).connect(post).connect(ac.destination);
  musicBus = ac.createGain(); duckNode = ac.createGain(); musicBus.connect(duckNode).connect(master); sfxBus = ac.createGain(); sfxBus.connect(master);
  verb = ac.createConvolver(); bosta(() => { verb.buffer = impulse(); }); /* yankının hazırlığı (~30 ms) dokunuşu bekletmesin; o ana dek yankısız çalar */ const wet = ac.createGain(); wet.gain.value = .9; verb.connect(wet).connect(sfxBus);
  duckNode.gain.value = ducked; musicBus.gain.value = curve(vol.m); sfxBus.gain.value = curve(vol.s);
  ac.onstatechange = () => { if (running()) { readyRes(ac); if (hidden()) ac.suspend(); } };
  if (running()) readyRes(ac);
  // Partner konuşurken müzik geri çekilir
  import('./voice.js').then(({ voice }) => { const f = () => { talk = voice.partnerTalking ? .38 : 1; duckApply(); }; voice.on('talk', f); voice.on('change', f); }).catch(() => {});
}

let held = 1, talk = 1, ducked = 1;
function duckApply() { const v = Math.min(held, talk); if (duckNode && v !== ducked) glide(duckNode.gain, v, v < ducked ? .09 : .35); ducked = v; }

// ---------- arabellekler ----------
let off; // kilit açılmadan da çözebilmek için
const decoder = () => ac || (off ||= new (globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext)(2, 1, 48000));
function trim() { const big = [...cache].filter(([k, e]) => e.big && e.buf && k !== cur?.url).sort((a, b) => b[1].t - a[1].t); for (const [k] of big.slice(KEEP_BIG - (cur ? 1 : 0))) cache.delete(k); }
function loadBuffer(url) {
  url = new URL(url, document.baseURI).href; let e = cache.get(url); if (e) { e.t = performance.now(); return e.p; }
  e = { t: performance.now(), big: false, buf: null }; cache.set(url, e);
  e.p = fetch(url).then(r => { if (!r.ok) throw new Error(`ses bulunamadı (${r.status}): ${url}`); return r.arrayBuffer(); }).then(a => decoder().decodeAudioData(a)).then(b => { e.buf = b; e.big = b.length * b.numberOfChannels * 4 > BIG; trim(); return b; });
  e.p.catch(() => cache.delete(url)); return e.p;
}
const sfxUrl = n => ROOT + 'sfx/' + n + '.ogg';
const bufOf = n => cache.get(sfxUrl(n))?.buf;
const preload = () => { for (const n of [...SFX, '_chime5', '_chime6']) loadBuffer(sfxUrl(n)).catch(e => console.warn(e)); };

// ---------- efektler ----------
function out(node, pan, g, rev = 0) { // node → kazanç → (pan) → sfxBus
  const G = ac.createGain(); G.gain.value = g; node.connect(G); let end = G;
  if (pan) { end = ac.createStereoPanner(); end.pan.value = clamp(pan, -1, 1); G.connect(end); }
  end.connect(sfxBus); if (rev) { const r = ac.createGain(); r.gain.value = rev; end.connect(r).connect(verb); node._r = r; }
  node._out = [G, end]; return G;
}
function track(src) { voices.push(src); src.onended = () => { const i = voices.indexOf(src); if (i >= 0) voices.splice(i, 1); for (const n of src._out) n.disconnect(); src._r?.disconnect(); }; if (voices.length > 32) try { voices[0].stop(); } catch {} }
function fire(buf, { vol: v = 1, pitch = 1, pan = 0, when = 0 } = {}, rev = 0) {
  const s = ac.createBufferSource(); s.buffer = buf; s.playbackRate.value = clamp(pitch, .25, 4); out(s, pan, clamp(v, 0, 2), rev); track(s); s.start(Math.max(when, ac.currentTime)); return s;
}
function sfx(name, o = {}) {
  if (!SFX.includes(name)) { if (!warned.has(name)) { warned.add(name); console.warn('bilinmeyen efekt:', name); } return; }
  if (vol.s === 0 || hidden()) return;
  if (!running()) { // ilk dokunuş: kilit açılınca hemen çal, geç kaldıysa hiç çalma
    const t = performance.now(); if (t - lastUnlock < 400) readyP.then(() => performance.now() - t < 350 && sfx(name, o)); return; }
  const t = ac.currentTime; if (!o.when && t - (last[name] ?? -1) < .022) return; last[name] = t;
  const b = bufOf(name), v = VARY[name], p = (o.pitch ?? 1) * (v ? 1 + (Math.random() * 2 - 1) * v : 1);
  if (b) return void fire(b, { ...o, pitch: p });
  const t0 = performance.now(); loadBuffer(sfxUrl(name)).then(b => running() && performance.now() - t0 < 160 && fire(b, { ...o, pitch: p }), () => {});
}
/** Sentez nota. type: sine|triangle|square|sawtooth ya da warm (yumuşak, iki kısmi ton). when: ctx.currentTime cinsinden mutlak an (yoksa hemen).
 *  freq → to: süre boyunca kayma. Dönen {stop(), freq(hz)} uzun notaları yönetir. */
function tone({ freq = 440, to, type = 'sine', dur = .25, vol: v = .3, attack = .006, release = .12, when = 0, pan = 0, reverb = .14 } = {}) {
  if (!running() || vol.s === 0) return { stop() {}, freq() {} };
  const t = Math.max(when || 0, ac.currentTime), o = ac.createOscillator(), env = ac.createGain(), hard = type === 'square' || type === 'sawtooth', end = t + Math.max(dur, attack) + release;
  if (type === 'warm') o.setPeriodicWave(warm()); else o.type = type;
  o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + dur);
  let head = o; if (hard) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(6500, freq * 6 + 400); f.Q.value = .4; o.connect(f); head = f; }
  const peak = v * (hard ? .5 : 1), g = env.gain; g.setValueAtTime(0, t); g.linearRampToValueAtTime(peak, t + attack); g.setTargetAtTime(peak * .72, t + attack, Math.max(.02, dur * .4)); g.setTargetAtTime(0, t + Math.max(dur, attack), Math.max(.004, release / 4.5));
  head.connect(env); const G = out(env, pan, 1, reverb); o._out = [env, ...env._out, head]; o._r = env._r; track(o); o.start(t); o.stop(end + .05);
  return { stop() { try { const n = ac.currentTime; ramp(G.gain, 0, .05); o.stop(n + .07); } catch {} }, freq(hz) { glide(o.frequency, hz, .015); } };
}
let _warm; const warm = () => _warm ||= ac.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, .32, .12, .07, .02, .012]));
const PENTA = [0, 2, 4, 7, 9];
/** Re majör pentatonikte i. basamak; üst sınırdan sonra son beş nota arasında döner, hiç tizleşip rahatsız etmez */
function chime(i = 0, { vol: v = 1, pan = 0, when = 0 } = {}) {
  if (!running() || vol.s === 0) return; i = Math.max(0, Math.round(i)); if (i > 12) i = 8 + (i - 13) % 5;
  const oct = i / 5 | 0, hi = oct > 0, b = bufOf(hi ? '_chime6' : '_chime5'); if (!b) return;
  fire(b, { vol: v * (1 - i * .025), pitch: 2 ** ((PENTA[i % 5] + (oct - (hi ? 1 : 0)) * 12) / 12), pan: pan || ((i % 3) - 1) * .22, when }, .08);
}

// ---------- müzik ----------
let cur = null, req = 0, want = null; // cur: {key,url,buf,src,g,vol,loop,ls,le,t0,pos,paused}
function play(c, fade) {
  const s = c.src = ac.createBufferSource(); s.buffer = c.buf; c.g = ac.createGain(); s.connect(c.g).connect(musicBus);
  if (c.loop) { s.loop = true; s.loopStart = c.ls; s.loopEnd = c.le; }
  const t = ac.currentTime; c.g.gain.setValueAtTime(0, t); c.g.gain.linearRampToValueAtTime(c.vol, t + Math.max(.02, fade)); c.t0 = t; s.start(t, c.pos); c.paused = false;
  s.onended = () => { if (cur === c && c.src === s && !c.paused) { cur = null; c.done?.(); } };
}
const where = c => { let p = c.pos + (c.paused ? 0 : ac.currentTime - c.t0); if (c.loop && p > c.le) p = c.ls + (p - c.ls) % (c.le - c.ls); return p; };
function drop(c, fade) { if (!c?.src) return; const s = c.src, g = c.g; c.src = null; s.onended = null; ramp(g.gain, 0, fade); try { s.stop(ac.currentTime + Math.max(.012, fade) + .03); } catch {} s.onended = () => g.disconnect(); }
/** Dışarıdan verilen dosyada mp3 başı/sonu sessizliğini döngüden çıkar */
function bounds(b) { const d = b.getChannelData(0), n = d.length, m = b.sampleRate * .09 | 0; let i = 0, j = n - 1; while (i < m && Math.abs(d[i]) < 8e-4) i++; while (j > n - m && Math.abs(d[j]) < 8e-4) j--; return [i / b.sampleRate, (j + 1) / b.sampleRate]; }
async function music(name, { vol: v = 1, fade = 1.4, loop = true, from, loopStart, loopEnd } = {}) {
  if (!name) return audio.stopMusic(fade);
  const T = TRACKS[name], url = T ? `${ROOT}music/${name}.mp3` : new URL(name, document.baseURI).href;
  if (cur?.url === url) { req++; want = null;  cur.vol = v; if (cur.paused) play(cur, Math.min(fade, .5)); else ramp(cur.g.gain, v, .4); return; }
  if (want?.url === url) { want.v = v; return; }
  const me = ++req, w = want = { url, v, paused: false };
  try {
    const p = loadBuffer(url); p.catch(() => {}); await readyP; const buf = await p; if (me !== req) return;
    let [ls, le] = T ? [LEAD, LEAD + T.len] : loop ? bounds(buf) : [0, buf.duration]; ls = loopStart ?? ls; le = Math.min(loopEnd ?? le, buf.duration);
    const old = cur, c = cur = { key: name, url, buf, vol: w.v, loop, ls, le, pos: from ?? (T ? LEAD + (T.from || 0) : loop ? ls : 0), paused: true }; want = null;
    drop(old, old?.paused ? 0 : Math.max(.3, fade)); if (!w.paused) play(c, old ? Math.max(.3, fade) : fade); trim();
  } catch (e) { if (me === req) want = null; console.warn('müzik çalınamadı:', name, e); }
}
function stopMusic(fade = .8) { req++; want = null; const c = cur; cur = null; if (c && ac) drop(c, fade); }
function pauseMusic(on = true) {
  if (want) want.paused = !!on; const c = cur; if (!c || !ac || c.paused === !!on) return;
  if (on) { c.pos = where(c); c.paused = true; drop(c, .22); } else play(c, .45);
}

// ---------- kilit ve görünürlük ----------
function unlock() {
  if (!ac) build();
  if (ac.state !== 'running' && ac.state !== 'closed' && !hidden()) { lastUnlock = performance.now(); ac.resume().catch(() => {}); }
}
// Android'de dokunuş izni parmak kalkınca verilir; pointerdown tek başına yetmeyebilir.
for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, () => running() || unlock(), { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!ac) return; if (hidden()) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
addEventListener('pageshow', () => ac && !hidden() && ac.resume().catch(() => {}));

function setVolumes(m, s) {
  if (m != null && isFinite(m)) vol.m = clamp(+m); if (s != null && isFinite(s)) vol.s = clamp(+s);
  if (ac) { glide(musicBus.gain, curve(vol.m)); glide(sfxBus.gain, curve(vol.s)); }
}
local.on('volMusic', v => setVolumes(v)); local.on('volSfx', v => setVolumes(undefined, v));

export const audio = {
  sfx, tone, chime, music, stopMusic, pauseMusic, loadBuffer, unlock, setVolumes,
  /** Kilit açılıp ses akmaya başlayınca AudioContext ile çözülür */
  ready: () => readyP,
  /** Müziği geçici kıs: 0..1 (1 = normal). true → ses kaydı dinlerkenki kısıklık, false → normal. Partnerin konuşması ayrıca kendiliğinden kısar. */
  duck(level = 1) { held = level === true ? .22 : level === false ? 1 : clamp(+level); duckApply(); },
  get ctx() { return ac; }, get musicBus() { return musicBus || null; }, get sfxBus() { return sfxBus || null; },
  /** Çalan parça: {name, time, paused} ya da null */
  get playing() { return cur && { name: cur.key, time: where(cur) - cur.ls, paused: cur.paused }; },
  tracks: TRACKS, names: { sfx: SFX, music: Object.keys(TRACKS) },
};
// Efektler menü açılırken arka planda çözülür → ilk dokunuşta bile gecikme yok.
(globalThis.requestIdleCallback || (f => setTimeout(f, 200)))(preload, { timeout: 800 });
