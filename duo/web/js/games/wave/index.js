// Ortak Dalga: iki sesin tek dalgada buluştuğu mağara yolculuğu. Kural: sim.js · çizim: scene.js · arayüz: hud.js · belge: docs/oyunlar/wave.md
import { h, clamp, damp, lerp, ek } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { voice } from '../../core/voice.js';
import { local } from '../../core/store.js';
import { chapters } from './levels.js';
import { build, wind, zoneAt, drift } from './script.js';
import { Sim, freshState, result, syncPct, noteCount, NEAR } from './sim.js';
import { Scene, loadArt } from './scene.js';
import { Hud } from './hud.js';
import { Tones } from './tones.js';
import { AutoPlayer } from './auto.js';
import { detect, VoiceTracker } from './pitch.js';

const flat = chapters.flatMap(c => c.levels), css = () => new Promise(r => { const href = new URL('./style.css', import.meta.url).href; let l = [...document.styleSheets].find(s => s.href === href); if (l) return r(); l = h('link', { rel: 'stylesheet', href, onload: r, onerror: r }); document.head.append(l); });
const r3 = x => Math.round(x * 1000) / 1000;
/** Yalnız kurucunun yazdığı kalıcı durum */
const pack = S => ({ ...S, d: r3(S.d), L: r3(S.L), by: r3(S.by), v: r3(S.v), gt: r3(S.gt), ft: r3(S.ft), sp: r3(S.sp), sk: r3(S.sk), t: r3(S.t), st: { ...S.st, h: r3(S.st.h), w: r3(S.st.w), u: r3(S.st.u) } });

function create(ctx) {
  const L = build(ctx.level), my = ctx.role, ot = ctx.partnerRole, auth = ctx.isHost || ctx.solo, title = flat[L.n - 1].title, pn = ctx.partner.name, P = t => ek(pn, t);
  const me = { p: .5, a: .5 }, pr = { p: .5, a: .5, t: -1, m: false, got: false }, disp = { A: my === 'A' ? me : pr, B: my === 'B' ? me : pr }; let S = freshState(L), sim = null, art, scene, hud, tones, lastT = null, ready = false, auto = null, d = 0, saveT = 0, hint = null, sentHint = null, dead = false, ended = false, bestOff = 0, tipK = '', act = 0, actP = 0, micOn = false, micBusy = false, trk = null, tb = null, ptmp = {}, micT = 0, level = 0, muted = 0;
  const cv = h('canvas.wv-gl'); ctx.root.append(cv); hud = new Hud(ctx, L, title, me, { mic: () => micOn ? stopMic() : local.get('wave.range') ? startMic() : hud.openCal(cal), calib: () => hud.openCal(cal), hint: dd => { sentHint = { d: dd, m: .5, t: ctx.time() }; } });
  hud.grab('p', cv, () => Math.max(200, (scene ? scene.fy0 - scene.fy1 : 340))); // mağarada sürükleme: parmak ne kadar giderse dalga da o kadar gider
  if (L.n === 1) me.p = my === 'A' ? .22 : .8;
  const layout = () => { const probe = h('div', { style: { position: 'absolute', height: 'var(--st)', width: 'var(--sb)', visibility: 'hidden' } }); ctx.root.append(probe); const st = probe.offsetHeight, sb = probe.offsetWidth; probe.remove(); ctx.root.style.setProperty('--stp', st); ctx.root.style.setProperty('--sbp', sb); const H = ctx.root.clientHeight || 844; ctx.root.style.setProperty('--ch', clamp(H * .268, 168, 232) + sb + 'px'); scene?.resize(); };
  layout(); const ro = new ResizeObserver(layout); ro.observe(ctx.root); ctx.onCleanup(() => ro.disconnect());

  // ---------- ağ ----------
  ctx.onState('i', v => { if (!v) return; pr.tp = v.p; pr.ta = v.a; pr.t = v.t; pr.m = !!v.m; pr.at = performance.now(); if (!pr.got) { pr.got = true; pr.p = v.p; pr.a = v.a; } hint = v.h ? { ...v.h, at: performance.now() } : null; });
  const adopt = s => { if (auth || !s) return; if (s.si < S.si || (s.d < S.d - 12 && !s.end)) { /* kurucu geriye sardıysa onu izle */ } S = { ...S, ...s, st: { ...s.st } }; };
  ctx.shared.on('S', s => adopt(s));
  ctx.onState('w', w => { if (auth || !w || S.end) return; if (w.si >= S.si) { S.si = w.si; S.at = w.at; S.st = { ...S.st, ...w.st }; } S.d = w.d; S.v = w.v; S.L = w.L; S.sp = w.sp; S.sk = w.sk; S.g = w.g; S.gr = w.gr; S.gt = w.gt; S.ft = w.ft; S.t = w.t; });
  ctx.on('ev', list => { if (!auth) for (const e of list) fx(e); });
  const held = () => ctx.shared.get('A.hold') || ctx.shared.get('B.hold');

  // ---------- mikrofon ----------
  async function startMic(first) { if (micOn || micBusy) return micOn; micBusy = true; try { await voice.openMic(); } catch { micBusy = false; if (!hud.cal) ctx.toast('Mikrofon izni verilmedi. Kaydırıcılarla oynayabilirsin.', { ic: 'mic-off' }); return false; } micBusy = false; if (dead) { voice.releaseMic(); return false; } tuneMic(true); trk = new VoiceTracker(first ? null : local.get('wave.range'), local.get('wave.sens', .6)); micOn = true; return true; }
  function stopMic() { if (!micOn) return; micOn = false; saveRange(); tuneMic(false); voice.releaseMic(); trk = null; ctx.toast('Kaydırıcılarla devam', { ic: 'sliders-horizontal', ms: 1400 }); }
  /** Gürültü bastırma sabit mırıltıyı da kısar; oyun sürerken kapatılır (sohbet için sonra geri açılır) */
  function tuneMic(on) { try { voice.stream?.getAudioTracks()[0]?.applyConstraints({ echoCancellation: true, noiseSuppression: !on, autoGainControl: !on }).catch(() => {}); } catch {} }
  const saveRange = () => { if (trk?.known) local.set('wave.range', trk.range()); };
  const cal = { get on() { return micOn; }, start: async first => { if (micOn) { trk = new VoiceTracker(null, local.get('wave.sens', .6)); return true; } return startMic(first); }, tracker: () => trk, save: saveRange, sens: v => { local.set('wave.sens', v); if (trk) trk.sens = v; }, vol: v => { local.set('wave.vol', v); if (tones) tones.level = v * 1.5; }, hold: v => ctx.shared.set(my + '.hold', v) };
  function pollMic(dt) { micT += dt; if (!micOn || !trk || micT < 1 / 34) return; const an = voice.analyser; if (!an) return; if (!tb || tb.length !== an.fftSize) tb = new Float32Array(an.fftSize); an.getFloatTimeDomainData(tb); const m = detect(tb, an.context.sampleRate, ptmp); trk.push(m, micT); level = damp(level, trk.voiced ? .12 + trk.a * .88 : clamp(m.r / trk.ref) * .4, 12, micT); micT = 0; if (hud.cal) return; const n = performance.now() / 1000; if (trk.voiced && !hud.held('p') && n - hud.touch.p > 2.2) me.p = damp(me.p, trk.p, 16, 1 / 30); if (!hud.held('a') && n - hud.touch.a > 4) me.a = damp(me.a, trk.a, 9, 1 / 30); }

  // ---------- olaylar ----------
  function fx(e) {
    scene?.on(e, S); const s = e.i !== undefined && (e.k === 'open' || e.k === 'stop') ? L.stops[e.i] : null, H = ctx.haptic;
    if (e.k === 'note') { const n = L.notes[e.i]; tones?.bell(n.s + L.off, { vol: .34, dur: .5 }); H(9); hud.bumpNote(); if (e.c && e.c % 10 === 0) { ctx.toast(`${e.c} nota üst üste!`, { ic: 'sparkles', ms: 1300 }); audio.sfx('star', { vol: .5 }); } }
    else if (e.k === 'miss') { if (e.s) flashTip('Kaçtılar!', 'Gücünü azaltırsan yaklaşırlar', 'bad', 1500); }
    else if (e.k === 'hit') { audio.sfx('crystal', { vol: .8, pitch: .8 }); audio.sfx('thud', { vol: .7 }); H.bad(); }
    else if (e.k === 'sync') { audio.sfx('magic', { vol: .16, pitch: 1.2 }); H(6); }
    else if (e.k === 'open') { const base = [0, L.minor ? 3 : 4, 7, 12].map(x => x + L.off); tones?.chord(base, { vol: .26, dur: .7 }); if (s.k === 'reso' || s.k === 'heart') { audio.sfx('crystal', { vol: .9 }); H.big(); if (s.k === 'heart') flashTip(s.n + 1 >= L.boss ? 'Yankı sakinleşti!' : 'Kalbi yumuşuyor!', s.n + 1 >= L.boss ? 'Artık sizinle söylüyor' : `${L.boss - s.n - 1} titreşim kaldı`, 'gold', 2200); } else { audio.sfx('unlock', { vol: .55 }); H.ok(); } }
    else if (e.k === 'sing' || e.k === 'sung') { const sm = Math.round([0, 4, 7, 12, 16][e.l] * (L.minor && (e.l === 1 || e.l === 4) ? .8 : 1)); tones?.bell(sm + 1, { vol: e.k === 'sing' ? .3 : .36, dur: .55, pan: e.k === 'sing' ? .5 : e.who === 'A' ? -.3 : .3, oct: e.k === 'sing' ? 0 : 1 }); H(12); }
    else if (e.k === 'wrong') { audio.sfx('bad', { vol: .35 }); H(20); } else if (e.k === 'turn') { audio.sfx('pop', { vol: .5 }); }
    else if (e.k === 'spark') { audio.sfx('lose', { vol: .35 }); H.bad(); } else if (e.k === 'revive') { audio.sfx('magic', { vol: .8 }); H.big(); flashTip('Işık geri geldi!', 'Birlikte devam', 'gold', 1800); }
    else if (e.k === 'win') { const got = L.notes.filter((_, i) => S.n[i] !== '2').slice(0, 14); let w = .25; got.forEach((n, i) => { tones?.bell(n.s + L.off, { vol: .26, when: w, dur: .4, pan: Math.sin(i) * .3 }); w += .17 * Math.min(1.6, n.d); }); audio.sfx('magic', { vol: .6 }); H.big(); }
  }
  let okBit = 0; const lockOn = () => { const o = S.at && S.st.u & (my === 'A' ? 1 : 2) && L.stops[S.si]?.k !== 'echo' ? 1 : 0; if (o && !okBit) { ctx.haptic(14); audio.sfx('tick', { vol: .7, pitch: 1.3 }); } okBit = o; };
  let ft = null; const flashTip = (t, s, c, ms) => { ft = { t, s, c, end: performance.now() + ms }; };

  // ---------- görev metinleri ----------
  const seen = {}; const once = (k, sec, t) => { const now = ctx.time(); seen[k] ??= now; return now - seen[k] < sec && now >= seen[k] ? t : null; };
  function tip() {
    const now = performance.now(); if (S.end === 1) return ['Mağarayı aştınız!', `“${L.melody}” ezgisi tamamlandı`, 'gold']; if (S.end === 2) return ['Işık söndü', 'Bir nefes alın, yeniden deneyelim', 'bad'];
    const hd = ctx.shared.get(ot + '.hold'); if (hd) return [`${pn} sesini ayarlıyor`, 'Hazır olunca birlikte devam edeceksiniz']; if (!auth ? false : bestOff > 1.6 && !ctx.solo) return ['Bir saniye…', `${P('in')} dalgası geliyor`];
    if (S.sp > 0) return [`Son kıvılcım! ${Math.ceil(S.sp)}`, `${P('le')} aynı perdede buluş, ışık geri gelsin`, 'bad']; if (ft && now < ft.end) return [ft.t, ft.s, ft.c];
    const s = L.stops[S.si], st = S.st, mb = my === 'A' ? 1 : 2, u = st.u | 0;
    if (s && S.at) {
      if (s.k === 'gate') { const mine = u & mb, his = u & (3 - mb); if (mine && his) return ['Kapı açılıyor…', 'Böyle tutun!', 'gold']; if (s.cross) return hint && now - hint.at < 1600 && !mine ? [hint.d > 0 ? 'Yüksel!' : hint.d < 0 ? 'Alçal!' : 'Tam orada, tut!', `${pn} çizgini görüyor`, hint.d ? '' : 'gold'] : mine ? ['Buldun, böyle tut!', `Şimdi ${P('i')} yönlendir`] : [`${P('in')} çizgisi sende`, 'Ona yön göster; seninkini o görüyor']; if (mine) return ['Harika, böyle tut!', `${pn} kendi çizgisini arıyor`]; return s.iv ? [{ 3: 'Üçlü Uyum', 5: 'Beşli Uyum', 8: 'Oktav Kapısı' }[s.iv], his ? `${pn} yerini buldu, sıra sende` : 'Farklı notalar, tek uyum: kendi çizgine gel'] : ['Frekansları Eşitle!', `${P('le')} aynı perdede kal!`]; }
      if (s.k === 'reso' || s.k === 'heart') return u === 3 ? ['Titreşiyor…', 'İki saniye böyle tutun!', 'gold'] : [s.k === 'heart' ? 'Yankı’nın Kalbi' : 'Kristali Titreştir', u & mb ? `Böyle tut, ${pn} geliyor` : 'İkiniz de ışıklı çizgiye gelin'];
      if (s.k === 'pow') return u === 3 ? [s.loud ? 'İşte bu ses!' : 'Usulca…', 'Aynı perdede kalın', 'gold'] : s.loud ? ['Güçlü Söyleyin!', u & mb ? `Şimdi ${pn} güçlensin` : 'Güç kaydırıcını altın halkaya kadar aç'] : ['Fısıldayın…', u & mb ? `Şimdi ${pn} fısıldasın` : 'Güç kaydırıcını en aza indir'];
      if (s.k === 'echo') { const n = s.seq.length; if (!s.lead) return st.f === 0 ? ['Yankı söylüyor…', 'Notaların yüksekliğini aklınızda tutun'] : [`Birlikte Söyleyin ${Math.min(n, st.i + 1)}/${n}`, 'İkiniz de aynı basamağa gelin']; const lead = s.lead === my; if (st.f === 0) return lead ? [`Ezgiyi Sen Başlat ${Math.min(n, st.i + 1)}/${n}`, 'Parlayan yıldızın hizasına gel ve tut'] : ['Dinle…', `${pn} söylüyor, sırayı aklında tut`]; return lead ? [`${pn} tekrarlıyor ${Math.min(n, st.i + 1)}/${n}`, 'Takılırsa tarif et'] : [`Şimdi Sen! ${Math.min(n, st.i + 1)}/${n}`, 'Aynı ezgiyi sırayla tekrarla']; }
    }
    const z = q => zoneAt(L, q, S.d + 4); if (S.gr <= 0 && !S.g && S.d > 1) { const df = disp[my].e - disp[ot].e; if (Math.abs(df) > L.tol * 1.15) return ['Frekansları Eşitle!', df > 0 ? `${pn} daha aşağıda` : `${pn} daha yukarıda`]; }
    if (z('wind')) { const q = once('wind' + zoneAt(L, 'wind', S.d + 4).x0, 5, 1); if (q) return z('wind').cross ? ['Çapraz Rüzgâr', 'Biriniz yukarı, biriniz aşağı savruluyor'] : ['Rüzgâr!', 'Güç kaydırıcını aç, dalgan sağlam dursun']; } if (z('dark')) { const q = once('dark' + z('dark').x0, 5, 1); if (q) return ['Karanlık Bölge', 'Sesiniz güçlendikçe ışık büyür']; } if (z('shy')) { const q = once('shy' + z('shy').x0, 5.5, 1); if (q) return ['Ürkek Işıklar', 'Gücü azalt, fısıldarsan yaklaşırlar']; } if (z('boss')) { const q = once('boss', 4.5, 1); if (q) return ['Yankı Uyandı!', 'Ses dalgalarının arasından geçin', 'bad']; }
    if (L.n === 2 && S.d > 26 && S.d < 90 && once('pow', 6.5, 1)) return ['Güç Ne İşe Yarar?', 'Açtıkça yıldızları çeker ama ışık harcar']; const nn = L.notes.find((n, i) => n.x > S.d && S.n[i] === '0' && n.see); if (nn && nn.x - S.d < 14) { if (nn.see === my) { const q = once('own' + nn.i / 3 | 0, 99, 1); if (q) return ['Yol Sende', `Öne geç, ${pn} dalganı izlesin`]; } else return [`Yolu ${pn} görüyor`, 'Dalgasını takip et']; }
    if (S.d < 1.5 || (L.n > 1 && S.d < 9)) return L.n === 1 ? ['Parmağını yukarı aşağı kaydır', `Dalganı ${P('in')} dalgasıyla buluştur`] : [`Ezgi: ${L.melody}`, `Hedef: ${L.want} nota ve %${L.sync} uyum`]; if (L.n <= 2 && L.notes.length) { const q = once('n1', 6, 1); if (q && S.d > 3 && L.n === 1) return ['Notaları Toplayın', 'Parlayan yıldızlara birlikte uçun']; } const rk = L.rocks.find(r => r.x > S.d && r.x < S.d + 13); if (L.n === 3 && rk && once('rk', 5, 1)) return ['Sarkıtlara Dikkat!', 'Aradaki boşluktan süzülün']; return null;
  }

  // ---------- akış ----------
  const hist = []; // kendi girdim: [t,p,a]
  const at = t => { for (let i = hist.length - 1; i >= 0; i--) if (hist[i][0] <= t) { const a = hist[i], b = hist[i + 1]; if (!b) return { p: a[1], a: a[2] }; const k = clamp((t - a[0]) / Math.max(.001, b[0] - a[0])); return { p: lerp(a[1], b[1], k), a: lerp(a[2], b[2], k) }; } return hist[0] ? { p: hist[0][1], a: hist[0][2] } : { p: me.p, a: me.a }; };
  function tick(t, el, dt) {
    pollMic(dt); if (auto) { let q = el; while (q > 0) { const s = Math.min(.05, q); q -= s; const o = auto.update(s, t - q, { ...S, d: d || S.d }, { p: pr.p, a: pr.a }, hint && performance.now() - hint.at < 2500 ? hint : null, me); me.p = o.p; me.a = o.a; } sentHint = auto.hintFor(S, { p: disp[ot].e ?? pr.p }, t); if (sentHint) sentHint.t = t; hud.used = true; }
    const hs = sentHint && t - sentHint.t < 1.8 ? { d: sentHint.d, m: sentHint.m } : 0; ctx.state('i', { p: r3(me.p), a: r3(me.a), t: r3(t), m: micOn && !!trk?.voiced ? 2 : micOn ? 1 : 0, h: hs });
    if (pr.got) { pr.p = damp(pr.p, pr.tp, 18, el); pr.a = damp(pr.a, pr.ta, 14, el); }
    if (auth) {
      hist.push([t, me.p, me.a]); if (hist.length > 90) hist.shift(); bestOff = pr.t >= 0 ? t - pr.t : 0; const stale = !ctx.solo && bestOff > 1.6; if (!stale && !held()) { let q = Math.min(el, 1); const pa = tick.last || { p: pr.tp ?? .5, a: pr.ta ?? .5 }, pb = { p: pr.tp ?? .5, a: pr.ta ?? .5 }, n = Math.max(1, Math.ceil(q / .034)), s = q / n, lag = clamp(bestOff, 0, 1); for (let i = 1; i <= n; i++) { const tt = t - q + s * i, mine = at(tt - lag), his = { p: lerp(pa.p, pb.p, i / n), a: lerp(pa.a, pb.a, i / n) }; sim.step(s, tt, my === 'A' ? mine : his, my === 'A' ? his : mine); } tick.last = pb; }
      const ev = sim.ev; if (ev.length) { const out = ev.splice(0); for (const e of out) fx(e); if (!ctx.solo) ctx.send('ev', out); save(); } else if (t - saveT > .8 || t < saveT) save(t); if (!ctx.solo) ctx.state('w', { d: r3(S.d), v: r3(S.v), L: r3(S.L), si: S.si, at: S.at, g: S.g, gr: r3(S.gr), sp: r3(S.sp), sk: r3(S.sk), gt: r3(S.gt), ft: r3(S.ft), st: { h: r3(S.st.h), i: S.st.i, f: S.st.f, m: S.st.m, u: r3(S.st.u), q: r3(S.st.q || 0) }, t: r3(t) }); if (S.end && !ended) finishSoon(); d = S.d;
    } else { const tgt = S.d + (S.at || S.end ? 0 : S.v * clamp(t - (S.t || t), 0, .7)), lim = L.stops[S.si] ? L.stops[S.si].x - NEAR : L.goal; d += S.v * el * (S.at ? 0 : 1); d = Math.abs(tgt - d) > 8 ? tgt : damp(d, tgt, 5, el); d = Math.min(d, lim); if (S.end && !ended) ended = true; }
  }
  function save(t = ctx.time()) { saveT = t; if (!ctx.solo) ctx.shared.set('S', pack(S)); }
  function finishSoon() { ended = true; save(); const R = result(L, S), win = R.win; let snap; if (win && L.n === 40) ctx.after(650, () => { try { scene.draw(last); const k = cv.width / scene.W, y = (scene.fy1 - 34) * k, w = cv.width, hh = Math.min(cv.height - y, w * 1.12), c = h('canvas', { width: 720, height: Math.round(720 * hh / w) }); c.getContext('2d').drawImage(cv, 0, y, w, hh, 0, 0, c.width, c.height); snap = c.toDataURL('image/jpeg', .85); } catch (e) { console.warn(e); } }); ctx.after(win ? 2900 : 1500, () => { if (snap) ctx.memory({ key: 'final', title: 'Kalpten Kalbe', text: `${ctx.players.A.name} ve ${ctx.players.B.name} Gece Yarısı Kalbi’nde Yankı’yı yumuşattı.`, image: snap }); const m = S.hits; ctx.finish({ win, stars: R.stars, score: R.score, sync: R.sync, title: win ? undefined : 'Işık söndü', text: win ? `“${L.melody}” artık ikinizin ezgisi.` : S.d > L.goal * .75 ? 'Çıkışa çok az kalmıştı!' : 'Aynı perdede kaldıkça ışığınız büyür.', stats: [win ? { label: 'Çarpma', value: String(m) } : { label: 'Mesafe', value: `${Math.round(S.d)}/${L.goal} m` }, { label: 'Nota', value: `${R.notes}/${R.total}` }, { label: 'En uzun ezgi', value: String(S.mc) }] }); }); }

  let last = null, prevP = .5, prevO = .5; const frame = dt => { dt = Math.max(0, dt);
    if (!ready || dead) return; const run = ctx.running; if (run) scene.pace(performance.now()); else scene._pt = 0; const t = ctx.time(); if (run) { let el = lastT === null ? 0 : t - lastT; if (el < 0) { el = 0; tick.last = null; hist.length = 0; } lastT = t; tick(t, Math.min(1, el), dt); } const wA = wind(L, d, t, 'A', disp.A.a), wB = wind(L, d, t, 'B', disp.B.a); disp.A.e = clamp(disp.A.p + wA); disp.B.e = clamp(disp.B.p + wB); const diff = Math.abs(disp.A.e - disp.B.e), s = L.stops[S.si], together = !(S.at && s?.k === 'gate' && s.iv), g = together ? diff < L.tol * 1.08 : S.st.u === 3; muted = damp(muted, run ? 1 : 0, 8, dt);
    // sesin duyulurluğu: hareket ve durak anlarında öne çıkar
    act = damp(act, clamp(Math.abs(me.p - prevP) / Math.max(dt, .004) * 1.1 + (S.at ? .85 : 0) + (micOn && trk?.voiced ? .3 : 0), .16, 1), 5, dt); actP = damp(actP, clamp(Math.abs(pr.p - prevO) / Math.max(dt, .004) * 1.1 + (S.at ? .85 : 0), .14, 1), 5, dt); prevP = me.p; prevO = pr.p; const quietEcho = S.at && s?.k === 'echo' ? .55 : 1; tones.on = run && !S.end; const tA = S.at && s ? s.k === 'gate' ? s.a : s.y ?? null : null, tB = S.at && s ? s.k === 'gate' ? s.b : s.y ?? null : null; tones.update({ p: disp.A.e, a: disp.A.a }, { p: disp.B.e, a: disp.B.a }, (my === 'A' ? act : actP) * quietEcho, (my === 'B' ? act : actP) * quietEcho, tA, tB, micOn);
    last = { d, t, dt, v: run ? S.v : 0, run, A: { p: disp.A.e, a: disp.A.a }, B: { p: disp.B.e, a: disp.B.a }, S, wA, wB, g, hint: hint && performance.now() - hint.at < 1800 ? hint : null }; scene.draw(last);
    if (run) lockOn(); const tp = tip(); tp ? hud.tipSet(tp[0], tp[1], tp[2]) : hud.tipSet(null); hud.hints(!!(S.at && s?.cross && !S.end && !(S.sp > 0))); const talk = [micOn && trk?.voiced && ctx.me.name, pr.m === 2 && pn].filter(Boolean); hud.update({ S: { ...S, d }, me, pr, dt, sync: syncPct(S), notes: noteCount(S), mic: micOn, level, gold: scene.gold, wave: micOn ? voice.wave : null, voiced: trk?.voiced, teach: L.n === 1 && run && S.d < 14, status: talk.length === 2 ? 'Birlikte söylüyorsunuz' : talk.length ? `${talk[0]} söylüyor` : g && run ? 'Tek dalgasınız' : '' })
  };

  return {
    async preload() { const [a] = await Promise.all([loadArt(), css(), document.fonts?.load('800 84px "Baloo 2"').catch(() => {})]); if (dead) return; art = a; layout(); scene = new Scene(cv, L, my, art); tones = new Tones(audio, L, my); tones.level = local.get('wave.vol', .7) * 1.5; const s0 = ctx.shared.get('S'); if (s0) { S = { ...S, ...s0, st: { ...s0.st } }; d = S.d; } if (auth) sim = new Sim(L, S); ready = true; ctx.loop(frame, { always: true }); audio.loadBuffer(new URL(`../../../assets/music/${L.cave.music}.mp3`, import.meta.url).href).catch(() => {}); },
    start({ resumed } = {}) { const s0 = ctx.shared.get('S'); if (resumed && s0) { S = { ...S, ...s0, st: { ...s0.st } }; if (auth) sim = new Sim(L, S); d = S.d; } else if (auth) save(); ctx.shared.set(my + '.hold', false); lastT = null; audio.music(L.cave.music, { vol: .5, fade: 2 }); if (auth && S.end) { ended = false; finishSoon(); } },
    pause(why) { lastT = null; tones?.set(false); hud.release(); if (why === 'end') ctx.root.classList.add('wv-over'); if (why === 'end' && micOn) saveRange(); }, resume() { lastT = null; tick.last = null; hist.length = 0; },
    destroy() { dead = true; if (micOn) { saveRange(); tuneMic(false); voice.releaseMic(); micOn = false; } hud.closeCal(); tones?.destroy(); scene?.destroy(); },
    /** Bot ve testler için okuma */
    get S() { return S; }, L,
    test: { autoplay(on = true, skill = 1) { auto = on ? new AutoPlayer(L, my, { skill }) : null; }, set(p, a) { me.p = p; if (a !== undefined) me.a = a; hud.used = true; }, get state() { return { d: +d.toFixed(1), goal: L.goal, L: +S.L.toFixed(0), si: S.si, stops: L.stops.length, at: S.at, k: L.stops[S.si]?.k, st: S.st, n: noteCount(S), N: L.notes.length, hits: S.hits, end: S.end, sync: syncPct(S), me: { ...me }, pr: { p: pr.p, a: pr.a }, sp: S.sp, rv: S.rv }; }, mic: startMic, get tracker() { return trk; }, get scene() { return scene; }, jump(x) { if (auth) { S.d = x; while (L.stops[S.si] && L.stops[S.si].x - NEAR < x) S.si++; S.n = S.n.replace(/0/g, (c, i) => L.notes[i].x < x ? '1' : c); S.r = S.r.replace(/0/g, (c, i) => L.rocks[i].x < x ? '1' : c); } } },
  };
}

/** Tek başına oynarken partner: insansı otomatik oyuncu */
function createBot(ctx, view) {
  const L = view.L, ap = new AutoPlayer(L, ctx.role, { skill: .55 }); let hu = { p: .5, a: .5 }, hh = null, lastT = null, on = false; ctx.onState('i', v => { hu = v; hh = v.h || null; });
  ctx.loop(() => { if (!on) return; const t = ctx.time(); let el = lastT === null ? 0 : clamp(t - lastT, 0, 1); lastT = t; const S = view.S; if (S.end) return; while (el > 0) { const s = Math.min(.05, el); el -= s; ap.update(s, t - el, S, hu, hh); } const hint = ap.hintFor(S, hu, t); ctx.state('i', { p: ap.p, a: ap.a, t, m: 0, h: hint || 0 }); });
  return { start() { on = true; }, pause() { on = false; lastT = null; }, resume() { on = true; }, destroy() { on = false; } };
}
export default { create, createBot };

