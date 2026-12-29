// Sesli not: kayıt (MediaRecorder), dalga özeti, çalar.
import { h, clamp } from '../core/util.js';
import { voice } from '../core/voice.js';
import { blobs, local } from '../core/store.js';
import { icon, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';

export const MAX = 30;
export const mmss1 = s => { s = Math.max(0, Math.round(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
/** İzin hatasını okunur cümleye çevirir */
export const micError = e => e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'Mikrofon izni kapalı. Telefonun uygulama ayarlarından açabilirsin.' : e?.name === 'NotFoundError' ? 'Bu cihazda mikrofon bulunamadı.' : 'Mikrofon şu an kullanılamıyor.';
const OPT = { hold: true }; // kayıt sürprizdir: ses hattı açıkken bile partnere canlı gitmez
const MIME = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];

/** Kayda başlar. onTick(sn, seviye). Döner: {stop() → {url,d,w}|null, cancel()} */
export async function record(onTick, onMax) {
  const stream = await voice.openMic(OPT); audio.duck?.(.04); const type = MIME.find(t => globalThis.MediaRecorder?.isTypeSupported?.(t)); if (!globalThis.MediaRecorder) { audio.duck?.(false); voice.releaseMic(OPT); throw new Error('MediaRecorder yok'); }
  const mr = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 28000 }), chunks = [], lv = [], t0 = performance.now(), buf = new Float32Array(1024); let ended, t1 = 0; mr.ondataavailable = e => e.data.size && chunks.push(e.data); mr.start(500);
  const iv = setInterval(() => { const s = (performance.now() - t0) / 1000; let l = 0; if (voice.analyser) { voice.analyser.getFloatTimeDomainData(buf); for (const x of buf) l += x * x; l = clamp(Math.sqrt(l / buf.length) * 6); } lv.push(l); onTick?.(s, l); if (s >= MAX) { clearInterval(iv); onMax?.(); } }, 60);
  const end = () => new Promise(res => { if (ended) return res(null); ended = true; t1 = performance.now(); clearInterval(iv); audio.duck?.(false); mr.onstop = async () => { voice.releaseMic(OPT); const d = Math.min(MAX, (t1 - t0) / 1000), b = new Blob(chunks, { type: (mr.mimeType || type || 'audio/webm').split(';')[0] }), fr = new FileReader(); fr.onload = () => res({ url: fr.result, d, w: squeeze(lv, 30) }); fr.onerror = () => res(null); fr.readAsDataURL(b); }; try { mr.stop(); } catch { voice.releaseMic(OPT); res(null); } });
  return { stop: end, cancel: () => end().then(() => null) };
}
const squeeze = (a, n) => { const m = Math.max(.12, ...a), o = []; for (let i = 0; i < n; i++) { const s = a.slice(i * a.length / n | 0, Math.max(1 + (i * a.length / n | 0), (i + 1) * a.length / n | 0)); o.push(Math.round(Math.max(0, ...s) / m * 99)); } return o; };

let cur;
export const stopPlayers = () => cur?.stop();
/** Çalar: dalga çubukları + süre. id: blob kimliği */
export function player(id, d = 0, w, { missing = 'Partnerin bağlanınca inecek' } = {}) {
  const peaks = w?.length ? w : Array.from({ length: 30 }, (_, i) => 30 + 50 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6))), bars = peaks.map(p => h('i', { style: { height: 14 + p * .86 + '%' } })), time = h('span.vp-t', mmss1(d)), ic = h('span.vp-i', icon('play', 20)); let a, raf;
  const self = { stop() { a?.pause(); cancelAnimationFrame(raf); el.classList.remove('on'); ic.replaceChildren(icon('play', 20)); if (cur === self) { cur = null; audio.duck?.(false); } } };
  const step = () => { if (cur !== self) return; const D = isFinite(a.duration) && a.duration > 0 ? a.duration : d || 1, k = a.currentTime / D; bars.forEach((b, i) => b.classList.toggle('p', i / bars.length <= k)); time.textContent = mmss1(a.currentTime); raf = requestAnimationFrame(step); };
  const tap = async e => { e?.stopPropagation(); haptic.tap(); if (cur === self) return self.stop(); cur?.stop(); const url = await blobs.get(id); if (!url) return toast(missing, { ic: 'cloud' }); if (!a) { a = new Audio(url); a.onended = () => { self.stop(); bars.forEach(b => b.classList.remove('p')); time.textContent = mmss1(d); }; } a.volume = clamp(local.get('volSfx', .9) + .1); cur = self; el.classList.add('on'); ic.replaceChildren(icon('pause', 20)); audio.duck?.(true); try { await a.play(); step(); } catch { self.stop(); toast('Ses çalınamadı', { ic: 'volume-x' }); } };
  const el = h('button.vp', { onclick: tap, 'aria-label': 'Sesli notu çal' }, ic, h('span.vp-w', bars), time); el.play = tap; return el;
}
