// Kabuk hareketi: yarıda kesilebilen yay. Konum kapalı formülden okunur, kareler WAAPI'ye örneklenir → ana iş parçacığı meşgulken de akar.
const RM = matchMedia('(prefers-reduced-motion:reduce)'); export const calm = () => !!document.getElementById('app')?.classList.contains('no-motion') || RM.matches;
/** Sakin döngü: fn(t) sonraki kareye dek beklenecek süreyi (ms) döndürür, 0 = ekranın hızında. Beklerken hiç kare istenmez: sahne yavaş akarken telefon gerçekten boş kalır.
 *  Döner: {uyan() hemen çiz, dur()} */
export function dongu(fn) {
  let raf = 0, tm = 0, dead = false; const step = t => { raf = 0; if (dead) return; const ara = fn(t); if (dead || ara == null) return; if (ara > 0) tm = setTimeout(() => { tm = 0; raf ||= requestAnimationFrame(step); }, ara); else raf ||= requestAnimationFrame(step); };
  raf = requestAnimationFrame(step); return { uyan() { if (dead) return; clearTimeout(tm); tm = 0; raf ||= requestAnimationFrame(step); }, dur() { dead = true; clearTimeout(tm); cancelAnimationFrame(raf); } };
}
export const wait = ms => new Promise(r => setTimeout(r, ms));

/** spring(from, to, {v: birim/sn, w: sertlik, z: sönüm}) → {at(sn), vel(sn), dur(sn), now(), to}. z=1 taşmaz, z<1 hafif taşar. */
export function spring(from, to, { v = 0, w = 14, z = 1 } = {}) {
  const d = from - to, eps = Math.max(1e-4, Math.abs(d) * .0025 + Math.abs(v) * 2e-4), t0 = performance.now(); let at;
  if (z >= 1) at = t => to + (d + (v + w * d) * t) * Math.exp(-w * t);
  else { const wd = w * Math.sqrt(1 - z * z), b = (v + z * w * d) / wd; at = t => to + Math.exp(-z * w * t) * (d * Math.cos(wd * t) + b * Math.sin(wd * t)); }
  let dur = .08; for (let t = .08; t < 1.6; t += .02) if (Math.abs(at(t) - to) > eps) dur = t + .02;
  const s = { from, to, at, dur, vel: t => (at(t + .004) - at(Math.max(0, t - .004))) / (t < .004 ? .004 + t : .008), time: () => (performance.now() - t0) / 1000, now: () => { const t = s.time(); return t >= dur ? to : at(t); }, speed: () => { const t = s.time(); return t >= dur ? 0 : s.vel(t); } }; return s;
}
/** Parmak izi: add(ms, konum) • speed(ms) → birim/ms. Kare düştüğünde hareketler tek olayda birleşir; ilk dokunuş da örnek sayılır ki kısa fiske kaybolmasın. */
export function trail(t, v = 0) { const s = [[t, v]]; return { add(t, v) { s.push([t, v]); if (s.length > 24) s.shift(); }, speed(now) { const [b, y] = s[s.length - 1]; if (now - b > 90) return 0; let i = s.length - 1; while (i > 0 && (b - s[i][0] < 1 || b - s[i - 1][0] <= 100)) i--; const [a, x] = s[i]; return b - a >= 1 ? (y - x) / (b - a) : 0; } }; }
export const still = x => ({ from: x, to: x, at: () => x, vel: () => 0, dur: 0, time: () => 1, now: () => x, speed: () => 0 });

/** Yayı bir öğeye uygula: pose(değer, hız) → {transform, opacity}. Bitince son poz satır içi kalır. */
export function play(el, sp, pose) {
  stop(el); const n = Math.max(2, Math.ceil(sp.dur * 45)), k = []; for (let i = 0; i <= n; i++) { const t = sp.dur * i / n; k.push(pose(i === n ? sp.to : sp.at(t), i === n ? 0 : sp.vel(t))); }
  Object.assign(el.style, k[n]); const a = el.animate(k, { duration: sp.dur * 1000, easing: 'linear' }); el._mv = a; return a.finished.then(() => el._mv === a, () => false);
}
export function stop(el) { el._mv?.cancel(); el._mv = null; }
/** Süren animasyonu bulunduğu yerde dondur (yarıda kesme) */
export function freeze(el) { const a = el._mv; if (!a) return; if (a.playState === 'running') { const c = getComputedStyle(el), s = { transform: c.transform, opacity: c.opacity }; Object.assign(el.style, s); } a.cancel(); el._mv = null; }
/** Tek seferlik geçiş; from boşsa şu anki hâlinden */
export function tween(el, to, { from, ms = 320, delay = 0, ease = 'cubic-bezier(.2,.8,.2,1)' } = {}) { freeze(el); const a = el.animate(from ? [from, to] : [to], { duration: ms, delay, easing: ease, fill: 'both' }); el._mv = a; return a.finished.then(() => { if (el._mv !== a) return false; Object.assign(el.style, to); a.cancel(); el._mv = null; return true; }, () => false); }
