// İlk açılış: sinematik logo → üç kaydırmalık tanıtım → ad ve avatar → birliktelik tarihi → bağlanma
import { h, clamp } from '../core/util.js';
import { icon, btn, ibtn, avatar } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { local, store } from '../core/store.js';
import { session } from '../core/session.js';
import { Sky, burst } from './sh-sky.js';
import { worldArt, pairThreads } from './sh-lib.js';
import { logo, heroArt } from './sh-logo.js';
import { GAMES } from '../games/registry.js';
import { avatarPicker, saveProfile, dateWheel, togetherText } from './sh-form.js';

export function mount(el, p, app) {
  const sky = new Sky(el, { c1: '#6fdcf5', c2: '#ff8fc4', sky: ['#0b1238', '#2a1650'] }), stage = h('div.wl'); el.append(stage); audio.music?.('menu', { vol: .7 });
  let touched = !!store.get('since'), step = 0, name = local.get('name', ''), av = local.get('avatar', 'can'), since = store.get('since'), dead; const steps = [hero, promise, profile, date];
  const go = i => { step = i; sky.scroll = i * .8; const old = stage.firstChild, nx = steps[i](); nx.classList.add('wl-p'); old?.classList.add('bye'); setTimeout(() => old?.remove(), 260); stage.append(nx); };
  const finish = () => { saveProfile(name, av); if (since) store.set('since', since); local.set('onboarded', true); session.resume(); app.go('connect', { first: true }, { root: true }); };

  function hero() {
    const l = logo(), e = h('div.wl-hero', l, h('p.wl-tl', 'Çiftlerin ortak oyun dünyası'), heroArt(), h('div.wl-foot', btn('Başlayalım', () => { audio.sfx('go'); go(1); }, { cls: 'primary block big' }), h('p.dim.center', `2 telefon, tek kalp, ${GAMES.length} oyun`)));
    setTimeout(() => { if (!dead && l.isConnected) { const r = l.getBoundingClientRect(), q = el.getBoundingClientRect(); burst(el, r.left - q.left + r.width / 2, r.top - q.top + r.height * .55, { n: 40, v: 230, g: 60 }); audio.sfx('magic'); } }, 1150); return e;
  }
  function promise() {
    const P = [
      [h('div.pr-a', h('div.pr-ph.l', h('i'), avatar({ avatar: 'can', hue: 'cyan' }, 84)), h('div.pr-ph.r', h('i'), avatar({ avatar: 'elif', hue: 'pink' }, 84)), pairThreads('join')), 'İki telefon, tek oyun', 'Kodu bir kez girin. Aynı koltukta ya da başka şehirlerde olun, telefonlarınız birbirini hep bulur.'],
      [h('div.pr-b', ['tavla', 'race', 'detective', 'hockey', 'okey'].map((g, i) => h('div', { class: 'o' + i }, worldArt(g, { small: true })))), `${GAMES.length} oyun, tek akşam`, 'Tavlada, okeyde, masa hokeyinde kapışın. Sonra barışıp birlikte dosya çözün, adanızı büyütün.'],
      [h('div.pr-c', worldArt('island'), icon('heart', 30), icon('star', 24), icon('images', 26)), 'Her oyun bir anı', 'Kazandığınız kalplerle adanızı kurun, tarlanızı ekin, evinizi döşeyin. En güzel anlarınız albümünüzde kalsın.'],
    ];
    const sc = h('div.pr-sc.scroll', P.map(([a, t, d]) => h('section', a, h('h2', t), h('p', d)))), dots = h('div.pr-d', P.map((_, i) => h('i', { class: i ? '' : 'on' }))); let i = 0;
    const b = btn('Devam', () => { if (i < 2) sc.scrollTo({ left: (i + 1) * sc.clientWidth, behavior: 'smooth' }); else go(2); }, { cls: 'primary block big' });
    sc.addEventListener('scroll', () => { const n = clamp(Math.round(sc.scrollLeft / sc.clientWidth), 0, 2); sky.scroll = .8 + sc.scrollLeft / sc.clientWidth * .3; if (n !== i) { i = n; [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i)); [...sc.children].forEach((s, j) => s.classList.toggle('on', j === i)); audio.sfx('tick'); } }, { passive: true }); sc.children[0].classList.add('on');
    return h('div.wl-pr', sc, h('div.wl-foot', dots, b));
  }
  function profile() {
    const big = h('div.pf-big'), draw = () => big.replaceChildren(avatar({ name: name || '?', avatar: av, hue: 'cyan' }, 104)); draw();
    const ok = btn('Devam', () => { if (!name.trim()) return; inp.blur(); go(3); }, { cls: 'primary block big', disabled: !name.trim() });
    const inp = h('input.input.center', { value: name, maxLength: 16, placeholder: 'Adın', autocomplete: 'off', autocapitalize: 'words', enterKeyHint: 'done', 'aria-label': 'Adın', oninput: () => { name = inp.value; ok.disabled = !name.trim(); }, onkeydown: e => e.key === 'Enter' && inp.blur() });
    return h('div.wl-form', back(1), h('div.scroll.grow.wl-body', h('h2', 'Seni nasıl çağıralım?'), h('p.dim', 'Partnerin oyunlarda bu adı görecek.'), big, inp, avatarPicker(av, a => { av = a; draw(); })), h('div.wl-foot', ok));
  }
  function date() {
    const t = h('p.since-t.gold'), w = dateWheel(since, v => { if (!touched) return; since = v; ok.disabled = false; t.textContent = togetherText(v); }), ok = btn('Hazırız', () => { since = w.value; haptic.ok(); audio.sfx('ok'); finish(); }, { cls: 'primary block big', disabled: !since }); for (const e of ['pointerdown', 'wheel', 'keydown']) w.el.addEventListener(e, () => { touched = true; }, { passive: true }); t.textContent = since ? togetherText(since) : 'Tekerleği çevirip ilk gününüzü seçin';
    return h('div.wl-form', back(2), h('div.scroll.grow.wl-body', h('div.dt-ic', icon('calendar-heart', 40)), h('h2', 'Ne zamandır birliktesiniz?'), h('p.dim', 'Birlikte geçen günleri sayar, yıl dönümünüzü unutmayız.'), w.el, t), h('div.wl-foot', ok, btn('Sonra eklerim', () => { since = store.get('since'); finish(); }, { cls: 'ghost block' })));
  }
  const back = i => h('div.topbar', ibtn('chevron-left', () => go(i), { aria: 'Geri', sfx: 'back' }));
  app.cur && (app.cur.onBack = () => { if (!step) return false; go(step - 1); });
  go(p.step | 0); return () => { dead = true; sky.destroy(); };
}
