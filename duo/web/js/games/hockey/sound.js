// Hokey sesleri: kendi vuruşlarımız (sentez) + gerçek kalabalık kayıtları. Döngüler (salon uğultusu, kayan disk) düzeye göre açılır.
const DIR = new URL('../../../assets/games/hockey/', import.meta.url).href, HEP = ['tok', 'smac', 'bant', 'direk', 'catlak', 'kirik', 'korna', 'guc', 'servis', 'kay', 'ooo', 'alkis', 'cosku', 'ugultu'];
export function createSound(audio) {
  const buf = {}, last = {}; let loops = null, dead = false, on = false;
  const load = async () => { await Promise.all(HEP.map(n => audio.loadBuffer(DIR + n + '.ogg').then(b => buf[n] = b, e => console.warn('ses', n, e)))); };
  const play = (n, { vol = 1, pitch = 1, pan = 0, gap = 25, when = 0 } = {}) => { const c = audio.ctx, b = buf[n]; if (!c || !b || c.state !== 'running' || dead) return; const t = c.currentTime; if (t - (last[n] ?? -9) < gap / 1000) return; last[n] = t; const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = pitch; g.gain.value = vol; p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(g).connect(p).connect(audio.sfxBus); s.onended = () => p.disconnect(); s.start(t + when); return g; };
  const mk = () => { const c = audio.ctx; if (!c || loops || dead || !buf.kay || !buf.ugultu || c.state !== 'running') return; loops = {}; for (const n of ['kay', 'ugultu']) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf[n]; s.loop = true; g.gain.value = 0; s.connect(g).connect(audio.sfxBus); s.start(); loops[n] = { s, g }; } };
  const to = (n, v, k = .12) => loops?.[n].g.gain.setTargetAtTime(v, audio.ctx.currentTime, k);
  return { load, play,
    start() { on = true; mk(); }, stop() { on = false; to('kay', 0, .05); to('ugultu', 0, .3); },
    /** v: disk hızı 0..1, heyecan 0..1 */
    update(v, h) { if (!on) return; mk(); if (!loops) return; to('kay', v * v * .3, .06); loops.kay.s.playbackRate.setTargetAtTime(.75 + v * .7, audio.ctx.currentTime, .08); to('ugultu', .05 + h * .2, .5); },
    destroy() { dead = true; on = false; if (loops) for (const n in loops) try { loops[n].g.gain.setTargetAtTime(0, audio.ctx.currentTime, .05); loops[n].s.stop(audio.ctx.currentTime + .3); } catch {} loops = null; } };
}
