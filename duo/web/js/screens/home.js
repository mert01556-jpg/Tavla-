import { h } from '../core/util.js'; import { btn } from '../core/ui.js'; import { GAMES } from '../games/registry.js'; import { runtime } from '../core/runtime.js';
export function mount(el) { el.append(h('div.topbar', h('h2', 'DUO')), h('div.scroll.grow.col', { style: { padding: '14px' } }, GAMES.map(g => btn(g.title, () => runtime.play(g.id, 1))))); }
