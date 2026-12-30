// Dosya arşivi: rütbe, Terzi’nin izleri, bölüm bölüm kaydırılan dosyalar, dosya kapağı ve çiftin dosya notu.
import { h, fmt } from '../../core/util.js';
import { stars, toast, sheet } from '../../core/ui.js';
import { icon, btn } from './simge.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { store, local } from '../../core/store.js';
import { rutbe, KAYIT, soloKayit, RUTBE } from './rutbe.js';
const G = 'g/detective/', AS = './assets/games/detective/', T = new URL('./a/t/', import.meta.url).href;
const kucuk = (ad, tam) => h('img', { src: T + ad + '.webp', alt: '', loading: 'lazy', decoding: 'async', draggable: false, onerror: e => { const i = e.currentTarget; if (i.dataset.y) i.style.visibility = 'hidden'; else { i.dataset.y = 1; i.src = AS + tam; } } });
const yildiz = n => { const s = icon('star', n); s.classList.add('fillh'); return s; };
const css = () => { if (document.querySelector('link[data-dedektif]')) return null; const l = h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href }); l.dataset.dedektif = 1; const p = new Promise(r => { l.onload = l.onerror = r; }); document.head.append(l); return p; };

export function render(el, api, chapters, CASES) {
  const off = []; let dead = false; const wrap = h('div.dm', { style: { opacity: 0 } }); el.append(wrap); const yuk = css(); (yuk || Promise.resolve()).then(() => { if (!dead) wrap.style.opacity = ''; });
  const kayit = n => { const k = api.solo ? local.get(soloKayit(n)) : store.get(G + KAYIT(n)); return k?.v === 1 && k.d ? k : null; }, kapandi = n => api.stars(n) > 0;
  const sirada = () => CASES.find(c => kayit(c.n) && api.unlocked(c.n))?.n || CASES.find(c => !kapandi(c.n) && api.unlocked(c.n))?.n || 1;
  const rk = h('button.dm-r', { onclick: () => rutbeler() }), tab = h('div.dm-t', { role: 'tablist' }), cizgi = h('i.dm-c'), pag = h('div.dm-p'); wrap.append(rk, tab, pag); let sec = -1;
  const S = chapters.map((c, i) => h('section.dm-s.scroll', { style: { '--cc': c.color } })); pag.append(...S);
  const T_ = chapters.map((c, i) => h('button', { role: 'tab', 'aria-label': c.title, style: { '--cc': c.color }, onclick: () => { audio.sfx('page', { vol: .6 }); haptic.tap(); git(i, true); } })); tab.append(cizgi, ...T_);
  const isaret = i => { if (i === sec) return; sec = i; bolum(i); T_.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); }); cizgi.style.setProperty('--i', i); cizgi.style.setProperty('--cc', chapters[i].color); };
  const git = (i, yumusak) => { isaret(i); pag.scrollTo({ left: i * pag.clientWidth, behavior: yumusak ? 'smooth' : 'instant' }); };
  let st; pag.addEventListener('scroll', () => { const f = pag.scrollLeft / (pag.clientWidth || 1); for (const i of [Math.floor(f), Math.ceil(f)]) if (eski[i]) bolum(i); clearTimeout(st); st = setTimeout(() => { const i = Math.round(pag.scrollLeft / (pag.clientWidth || 1)); if (i !== sec && chapters[i]) isaret(i); }, 60); }, { passive: true });
  function ciz() {
    const Y = api.totalStars, r = rutbe(Y), son = sirada(), izler = CASES.filter(c => c.iz && kapandi(c.n)).length; rk.replaceChildren(h('span.dm-b', icon('shield', 26), h('i', r.i + 1)), h('span.dm-rm', h('small', 'Rütbeniz'), h('b', r.ad), h('span.dm-ro', h('i', { style: { width: r.oran * 100 + '%' } })), h('em', r.sonra ? `${r.sonra} için ${r.ust - Y} yıldız` : 'En tepedesiniz')), h('span.dm-iz', { role: 'button', onclick: e => { e.stopPropagation(); izAc(); } }, h('span.dm-dg', h('u')), h('small', `${izler} iz`)));
    T_.forEach((b, i) => { const kap = chapters[i].levels.filter((_, j) => kapandi(i * 10 + j + 1)).length, kl = chapters[i].needStars > Y && !globalThis.__unlock; b.replaceChildren(h('b', kl ? icon('lock', 16) : i + 1), h('small', `${kap}/10`)); });
    eski.fill(1); bolum(sec < 0 ? (son - 1) / 10 | 0 : sec); sira();
  }
  // Yalnız bakılan bölüm hemen çizilir; öbürleri boş anlarda birer birer (elli kartı tek işte kurmak açılışı takıyordu)
  const eski = chapters.map(() => 1), bosta = globalThis.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 700 }) : f => setTimeout(f, 50); let kuyruk = 0;
  function sira() { if (!kuyruk) kuyruk = bosta(() => { kuyruk = 0; if (dead) return; const n = eski.map((v, i) => v ? Math.abs(i - Math.max(0, sec)) : 99), i = n.indexOf(Math.min(...n)); if (!eski[i]) return; bolum(i); sira(); }); }
  function bolum(i) {
      if (!eski[i]) return; eski[i] = 0; const c = chapters[i], Y = api.totalStars, son = sirada(), kay = S[i].scrollTop;
      const kl = c.needStars > Y && !globalThis.__unlock; S[i].replaceChildren(h('div.dm-h', h('h3', c.title), h('p', c.sub)), kl ? h('p.dm-kl', icon('lock', 16), `Bu bölüm ${c.needStars} yıldızla açılır. ${c.needStars - Y} yıldız daha toplayın.`) : '', ...CASES.slice(i * 10, i * 10 + 10).map(k => {
        const ac = api.unlocked(k.n), y = api.stars(k.n), kv = kayit(k.n); return h('button.dm-k', { class: [ac ? '' : 'kl', y ? 'ok' : '', k.n === son && ac ? 'son' : ''].join(' '), dataset: { n: k.n }, 'aria-label': `Dosya ${k.n}: ${k.title}${ac ? '' : ', kilitli'}`, onclick: e => dokun(k, ac, e.currentTarget) },
          h('span.dm-g', k.sahne ? kucuk(k.sahne, `scenes/${k.sahne}.webp`) : '', ac ? '' : h('span.dm-lk', icon('lock', 20))), h('span.dm-m', h('small', `Dosya No ${k.n}`), h('b', k.title), h('i', k.tag), kv && ac ? h('span.dm-dv', h('i', { style: { width: kv.p / kv.n * 100 + '%' } })) : ''), h('span.dm-y', y ? stars(y, 3, 17) : kv && ac ? h('em', 'Sürüyor') : ac ? icon('chevron-right', 22) : ''), y ? h('span.dm-ka', 'Kapandı') : '');
      })); if (kay) S[i].scrollTop = kay;
  }
  function dokun(k, ac, node) {
    haptic.tap(); if (!ac) { audio.sfx('bad', { vol: .5 }); node.classList.remove('no'); void node.offsetWidth; node.classList.add('no'); const g = chapters[(k.n - 1) / 10 | 0].needStars, Y = api.totalStars; toast(g > Y ? `Bu bölüm için ${g - Y} yıldız daha gerekiyor` : `Önce ${k.n - 1}. dosyayı kapatın`, { ic: 'lock' }); return; } audio.sfx('page');
    if (!k.var) { toast('Rıfkı Bey bu dosyayı henüz raftan indirmedi', { ic: 'lock' }); return; }
    const y = api.stars(k.n), kv = kayit(k.n); sheet((s, kapat) => {
      s.classList.add('dm-sh'); const not = h('input.input', { maxLength: 80, value: store.get(G + 'not.' + k.n) || '', placeholder: 'Bu dosyadan aklınızda ne kaldı?', 'aria-label': 'Dosyaya notunuz', enterKeyHint: 'done', onchange: e => { store.set(G + 'not.' + k.n, e.target.value.trim().slice(0, 80)); audio.sfx('ok', { vol: .6 }); toast('Notunuz dosyaya iliştirildi', { ic: 'check' }); } });
      s.append(h('div.dm-kp', h('span.dm-kf', kucuk('p-' + k.kisi, `people/${k.kisi}-normal.webp`)), h('div', h('small', `Dosya No ${k.n}`), h('h2', k.title), h('p', k.yer), h('p.d', k.zaman))), h('div.dm-bl', h('span', icon('user', 17), k.kurban), h('span', icon('users', 17), `${k.sup} şüpheli`), h('span', icon('timer', 17), `${k.sure} dk`)),
        y ? h('div.dm-oz', stars(y, 3, 24), h('p', k.ozet), h('p.el', k.notu?.replace(/\{(A|B)(\.\w+)?\}/g, (_, r) => ad(r))), k.iz && h('p.iz', h('b', 'Terzi’nin izi: '), k.iz), h('label', h('small', 'Sizin notunuz'), not)) : kv ? h('p.dm-sr', `Bu dosyada ${kv.n} işten ${kv.p} tanesini bitirdiniz. Kaldığınız yer duruyor.`) : h('p.dm-sr', 'İki dedektif, bir dosya. Birinizin görmediğini öteki görür; konuşarak çözün.'),
        h('div.dm-dg2', btn(kv ? 'Devam et' : y ? 'Yeniden oyna' : 'Dosyayı aç', () => { kapat(); api.launch(k.n, kv ? {} : { yeni: 1 }); }, { cls: 'primary block big', ic: 'folder', sfx: 'go' }), kv ? btn('Baştan başla', () => { kapat(); api.launch(k.n, { yeni: 1 }); }, { cls: 'ghost block', ic: 'rotate-ccw' }) : ''));
    });
  }
  const ad = r => { const s = api.session, ben = s?.me || {}, o = s?.partner || {}; const n = (s?.role || 'A') === r ? ben.name : o.name; return n || (r === 'A' ? 'Biriniz' : 'öbürünüz'); };
  function rutbeler() { audio.sfx('tap'); const Y = api.totalStars, r = rutbe(Y); sheet(s => { s.classList.add('dm-sh'); s.append(h('h2', 'Rütbeler'), h('div.dm-rl.scroll', RUTBE.map(([y, a], i) => h('div', { class: i < r.i ? 'ok' : i === r.i ? 'on' : '' }, icon(i <= r.i ? 'badge-check' : 'shield', 22), h('b', a), h('span', fmt(y), yildiz(15)))))); }); }
  function izAc() { audio.sfx('page'); const L = CASES.filter(c => c.iz && kapandi(c.n)); sheet(s => { s.classList.add('dm-sh'); s.append(h('h2', 'Terzi’nin izleri'), L.length ? h('div.dm-il.scroll', L.map(c => h('div', h('span.dm-dg', h('u')), h('p', h('small', `Dosya ${c.n}: ${c.title}`), c.iz)))) : h('p.dm-sr', 'Henüz iz yok. Kapattığınız her dosyanın dibinde küçük bir şey kalır. İyi bakın.')); }); }
  ciz(); const ilk = () => { if (dead || !pag.clientWidth) return; const n = sirada(), i = (n - 1) / 10 | 0; git(i); const k = S[i].querySelector(`[data-n="${n}"]`); if (k && (n - 1) % 10 > 2) S[i].scrollTop = Math.max(0, k.offsetTop - S[i].clientHeight * .35); }; requestAnimationFrame(ilk); yuk?.then(() => requestAnimationFrame(ilk));
  let tm; off.push(store.on('change', () => { tm ||= setTimeout(() => { tm = 0; if (!dead) ciz(); }, 250); }), api.session?.on?.('status', () => !dead && ciz()));
  const ro = new ResizeObserver(() => { if (sec >= 0) pag.scrollLeft = sec * pag.clientWidth; }); ro.observe(pag);
  return () => { dead = true; clearTimeout(tm); clearTimeout(st); ro.disconnect(); off.forEach(f => f?.()); wrap.remove(); };
}
