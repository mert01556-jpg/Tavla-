// Ekran yönlendirici. Ekran modülü: js/screens/<ad>.js → export function mount(el, params, app) { …; return () => temizle; }
import { h } from './util.js';
import { closeSheets, topSheet, confirmBox } from './ui.js';
import { audio } from './audio.js';
import { exitApp } from './native.js';
import { runtime } from './runtime.js';

export const app = {
  cur: null, stack: [],
  /** go('home'), go('levels', {game:'race'}, {replace:true, root:true}) */
  async go(name, params = {}, { replace, root } = {}) {
    const token = this._tk = {}; closeSheets(); const mod = await import(`../screens/${name}.js`); if (this._tk !== token) return;
    const view = document.getElementById('view'), old = this.cur, el = h('div.screen.enter', { dataset: { screen: name } });
    if (root) this.stack = []; else if (old && !replace && old.name !== 'game') this.stack.push({ name: old.name, params: old.params });
    try { old?.un?.(); } catch (e) { console.error(e); } old?.el.remove(); view.append(el); const cur = this.cur = { name, params, el }; document.body.dataset.screen = name; const un = await mod.mount(el, params, this); if (this.cur !== cur) { try { un?.(); } catch (e) { console.error(e); } return; } cur.un = un || null;
  },
  /** Geri: açık sayfa → ekranın kendi onBack'i → yığın → çıkış */
  async back() {
    const s = topSheet(); if (s) { if (!s.lock) s.close(); return; }
    if (this.cur?.onBack && this.cur.onBack() !== false) return; const p = this.stack.pop();
    if (p) { const st = this.stack.slice(); await this.go(p.name, p.params, { replace: true }); this.stack = st; return; }
    if (this.cur?.name !== 'home') return this.go('home', {}, { root: true });
    if (await confirmBox('Çıkmak istiyor musunuz?', 'Partnerin seni bekliyor olabilir.', { yes: 'Çık', no: 'Kal' })) exitApp();
  },
};
globalThis.__back = () => { app.back(); return true; };
runtime.on('enter', () => app.go('game', {}, {}));
