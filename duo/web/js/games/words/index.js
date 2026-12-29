// Kelime Kapışması girişi: tahta oyunu ya da Hızlı Kelime.
import { h } from '../../core/util.js';
import { createTahta } from './tahta.js';
import { createHizli } from './hizli.js';
import { createBot } from './bot.js';

export default {
  create(ctx) { if (!document.querySelector('link[data-words]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { words: 1 } })); return ctx.params?.mod === 'hizli' ? createHizli(ctx) : createTahta(ctx); },
  createBot,
};
