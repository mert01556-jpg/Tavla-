// Çalma ayarları ve gecikme ölçümü (vuruşa dokun). Değerler yalnız bu telefonda saklanır.
import { h, clamp } from '../../core/util.js';
import { icon, btn, sheet } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { local } from '../../core/store.js';
import { graph, hitSound, outLatency, tapSoundOn } from './sound.js';
const T = .6;   // 100 BPM
export const SPEED_NAMES = ['Yavaş', 'Normal', 'Hızlı'];
const lat = () => local.get('beat.lat', 0), signed = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' ms';

export function settingsSheet(done) {
  sheet((el, close) => {
    el.classList.add('bs'); const box = h('div.col.scroll'); const draw = () => {
      const sp = local.get('beat.speed', 1), tap = tapSoundOn();
      box.replaceChildren(h('div.bs-row', h('div.grow', h('b', 'Nota hızı'), h('p.dim', 'Notalar ekranda ne kadar çabuk aksın')), h('div.bs-seg', SPEED_NAMES.map((n, i) => h('button', { class: i === sp ? 'on' : '', onclick: () => { local.set('beat.speed', i); audio.sfx('tap'); draw(); } }, n)))),
        h('div.bs-row.line', h('div.grow', h('b', 'Dokunuş sesi'), h('p.dim', 'Nota vurunca kısa bir tık')), h('button.bs-sw', { class: tap ? 'on' : '', role: 'switch', 'aria-checked': String(tap), 'aria-label': 'Dokunuş sesi', onclick: () => { local.set('beat.tap', !tap); audio.sfx('tap'); draw(); } }, h('i'))),
        h('div.bs-row.line', h('div.grow', h('b', 'Ritim ayarı'), h('p.dim', local.get('beat.lat') === undefined ? 'Şarkı çaldıkça kendiliğinden ayarlanır. Bluetooth kulaklıkta elle ölç.' : `Gecikme: ${signed(lat())}${local.get('beat.cal') === 'el' ? '' : ' (kendiliğinden)'}`)), btn('Ölç', () => { close(); calibrate(done); }, { cls: 'cyan sm' })));
    }; draw(); return [h('h3', 'Çalma ayarları'), box, h('p.bs-cr', 'Müzikler: Kevin MacLeod (incompetech.com), CC BY 4.0 lisansıyla. Bölümler kısaltıldı.'), btn('Tamam', () => close(), { cls: 'primary block' })];
  }, { onClose: () => done?.() });
}

/** Metronoma dokunarak ses gecikmesini ölç */
export function calibrate(done) {
  const was = audio.playing?.name; audio.stopMusic?.(.15); let raf, dead = false, next = 0, b0 = 0, k = 0, map = null, taps = [], val = lat();
  const dots = h('div.bc-dots', Array.from({ length: 12 }, () => h('i'))), msg = h('p.bc-msg', 'Tık sesini dinle, her tıkta dokun.'), num = h('b.bc-num', signed(val)), track = h('div.bc-track', h('u')), pad = h('button.bc-pad', { 'aria-label': 'Ritme dokun' }, h('span'), icon('heart', 58));
  const g = graph(); // ac saati ↔ performance saati: en küçük fark en doğru olandır
  const loop = () => { if (dead) return; raf = requestAnimationFrame(loop); if (!g || g.ac.state !== 'running') { g?.ac.resume?.().catch(() => {}); return; } const now = g.ac.currentTime, d = performance.now() / 1000 - now; map = map === null || d < map ? d : map + .00001; if (!b0) { b0 = now + .5; next = b0; }
    while (next < now + .25) { hitSound(k % 4 === 0 ? 'clickHi' : 'click', .9, next); k++; next = b0 + k * T; } const ph = ((now - b0) / T) % 1; if (ph >= 0) pad.style.setProperty('--p', Math.exp(-ph * 5).toFixed(3)); };
  const heard = i => b0 + i * T + map + outLatency(g.ac); // i. tıkın kulağa vardığı an (performance sn)
  const show = () => { num.textContent = signed(val); };
  const tap = e => { e.preventDefault(); if (map === null || !b0) return; const t = (e.timeStamp || performance.now()) / 1000, i = Math.round((t - heard(0)) / T - .18), off = t - heard(i); if (off < -.14 || off > .46) return; haptic(10); taps.push(off * 1000); const m = h('s', { style: { left: clamp((off * 1000 + 100) / 5, 0, 100) + '%' } }); track.append(m); if (track.children.length > 14) track.children[1].remove(); pad.animate([{ transform: 'scale(.93)' }, { transform: 'scale(1)' }], { duration: 180 });
    const n = Math.min(12, taps.length - 2); [...dots.children].forEach((d, j) => d.classList.toggle('on', j < n)); if (taps.length > 4) { const s = taps.slice(2).slice(-14).sort((a, b) => a - b), med = s[s.length >> 1], sp = s.length > 4 ? s[Math.floor(s.length * .8)] - s[Math.floor(s.length * .2)] : 99; val = Math.round(med / 5) * 5; show(); if (n >= 12) msg.textContent = sp < 70 ? 'Ölçüm tamam, çok düzenli bastın.' : 'Ölçüm tamam. Daha düzenli basarsan sonuç da netleşir.'; else msg.textContent = 'Güzel, devam et…'; } };
  sheet((el, close) => { el.classList.add('bc'); pad.addEventListener('pointerdown', tap); loop(); const bump = d => { val = clamp(val + d, -100, 400); show(); };
    return [h('h3', 'Ritim ayarı'), msg, pad, dots, track, h('div.bc-val', btn('', () => bump(-10), { cls: 'ghost bm-ic', ic: 'minus', aria: '10 ms azalt' }), h('div', num, h('small', 'gecikme')), btn('', () => bump(10), { cls: 'ghost bm-ic', ic: 'plus', aria: '10 ms artır' })), h('div.row', btn('Vazgeç', () => close(), { cls: 'ghost grow' }), btn('Kaydet', () => { local.set('beat.lat', val); local.set('beat.cal', 'el'); audio.sfx('ok'); close(); }, { cls: 'primary grow' }))]; },
  { onClose: () => { dead = true; cancelAnimationFrame(raf); if (was) audio.music(was); done?.(); } });
  return { tap, heard, get val() { return val; } };
}
