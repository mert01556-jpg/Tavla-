import { acilis } from './screens/acilis.js'; // ilk sırada: sahne, geri kalanı yüklenirken akmaya başlar
import { app } from './core/app.js';
import { local, store } from './core/store.js';
import { session } from './core/session.js';
import { runtime } from './core/runtime.js';
import { audio } from './core/audio.js';
import './core/voice.js';
import './screens/sh-rulet.js'; // partnerin ruleti uygulama açılır açılmaz duyulsun

globalThis.__duo.app = app;
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointerdown', () => audio.unlock(), { capture: true });
addEventListener('keydown', e => { if (e.key === 'Escape') app.back(); });

const q = new URLSearchParams(location.search);
if (q.has('dev')) { // Geliştirme: ?dev&ns=a&side=A&room=x&game=race&level=1  |  &bot  |  &screen=home
  if (!local.get('name')) { const b = q.get('side') === 'B'; local.set('name', b ? 'Elif' : 'Can'); local.set('avatar', b ? 'elif' : 'can'); local.set('onboarded', true); }
  if (q.has('rich')) { store.d.c.hearts = { dev: 18600 }; store.d.c.plays = { dev: 64 }; store.set('since', '2026-01-21'); store.set('syncs', [96, 97, 95]); }
  if (q.has('unlock')) globalThis.__unlock = true;
  const params = q.get('params') ? JSON.parse(q.get('params')) : {}, level = q.has('level') ? +q.get('level') : 0, game = q.get('game');
  if (q.has('bot')) { await runtime.play(game, level, params, { solo: true, role: q.get('role') || 'A', seed: q.has('seed') ? +q.get('seed') : undefined }); auto(); }
  else if (q.has('room')) { local.set('pair', { secret: 'dev' + q.get('room'), side: q.get('side') || 'A', partner: local.get('pair')?.partner }); session.resume(); app.go(q.get('screen') || 'home', params);
    if (game) { auto(); const y = __duo.yarim; y.oto = !q.has('noauto'); /* ikisi birden yeniden açıldıysa testlerde de kaldığı yerden sürsün */ if (session.isHost) session.once('online', () => setTimeout(() => !runtime.active && !y.teklif && runtime.play(game, level, params, { seed: q.has('seed') ? +q.get('seed') : undefined }), performance.getEntriesByType('navigation')[0]?.type === 'reload' ? 3000 : 200)); } }
  else app.go(q.get('screen') || 'home', params);
  function auto() { if (q.has('noauto')) return; const go = () => runtime.phase === 'ready' && runtime.cur?.loaded.me && !runtime.cur.ready.me && runtime.setReady(); runtime.on('loaded', () => setTimeout(go, 50)); go(); }
  if (acilis.acik) acilis.yurut({ app, session, runtime, audio, ilk: false }); // ?dev&acilis: açılış ekranını dene
} else acilis.yurut({ app, session, runtime, audio, ilk: !local.get('onboarded') });
