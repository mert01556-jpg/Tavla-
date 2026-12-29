// Yazma, ses kaydı ve tarih seçme katmanları. Hepsi oyunun kök öğesinin içinde açılır; klavye açılınca kalan alana sığar.
import { h, dayKey } from '../../core/util.js';
import { icon, btn } from '../../core/ui.js';
import { haptic } from '../../core/native.js';
import { audio } from '../../core/audio.js';
import { play, seal, voiceBtn, record, micError, mmss } from './kit.js';
import { addDays, dateTR } from './diary.js';

const drafts = { get(k) { try { return sessionStorage.getItem('sd:' + k) || ''; } catch { return ''; } }, set(k, v) { try { v ? sessionStorage.setItem('sd:' + k, v) : sessionStorage.removeItem('sd:' + k); } catch {} } };
/** Tek katman yöneticisi: aynı anda bir pencere */
export class Layer {
  constructor(root) { this.root = root; }
  open(cls, ...kids) { this.close(); this.el = h('div.sd-ly', { class: cls }, ...kids); this.root.append(this.el); return this.el; }
  close() { const e = this.el; this.el = null; this.onclose?.(); this.onclose = null; if (e) { e.classList.add('bye'); setTimeout(() => e.remove(), 200); } }
  get on() { return !!this.el; }

  /** Defter sayfasına yaz. o: {title, sub, role, key, max, ph, send, act(yazıyor mu)} */
  write(o) {
    const n = h('span.sd-n'), ta = h('textarea.sd-ta', { class: 'r' + o.role, maxLength: o.max || 240, placeholder: o.ph || 'İçinden geldiği gibi yaz…', 'aria-label': o.title, value: drafts.get(o.key), enterKeyHint: 'enter' }); let last = 0;
    const ok = btn(o.ok || 'Gönder', () => { const v = ta.value.replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); if (!v) return; drafts.set(o.key, ''); this.close(); o.send(v); }, { cls: 'sd-b red grow', ic: o.ic || 'send', sfx: 'page' });
    const upd = () => { n.textContent = `${ta.value.length}/${o.max || 240}`; ok.disabled = !ta.value.trim(); drafts.set(o.key, ta.value); };
    ta.addEventListener('input', () => { upd(); const t = performance.now(); o.act?.(true); if (t - last > 420) { last = t; play('pen', { vol: .5 }); } }); this.open('l-wr', h('div.sd-wq', o.sub && h('small', o.sub), h('p', o.title)), h('div.sd-pg', ta, n), h('div.sd-wb', btn('Vazgeç', () => this.close(), { cls: 'sd-b pap', sfx: 'back' }), ok)); this.onclose = () => o.act?.(false); upd(); setTimeout(() => ta.isConnected && ta.focus({ preventScroll: true }), 260); play('card', { vol: .5 });
  }
  /** Ses kaydı ≤30 sn → önizle → gönder */
  async voice(o) {
    const time = h('b.sd-rt', '0:00'), sub = h('p', 'Mikrofon hazırlanıyor…'), wave = h('div.sd-rw', Array.from({ length: 34 }, () => h('i'))), big = h('button.sd-rec', { 'aria-label': 'Kaydı bitir' }, seal('c', 116), h('i', icon('mic', 40))), foot = h('div.sd-wb'); const el = this.open('l-vc', h('div.sd-wq', o.sub && h('small', o.sub), h('p', o.title)), h('div.sd-pg.vo', time, wave, big, sub), foot); let rec, done, dead; const bars = [...wave.children]; let k = 0;
    this.onclose = () => { dead = true; o.act?.(false); if (rec && !done) rec.cancel(); }; const cancel = btn('Vazgeç', () => this.close(), { cls: 'sd-b pap', sfx: 'back' }); foot.append(cancel); o.act?.(true);
    const finish = async () => { if (done || !rec) return; done = true; big.classList.remove('on'); haptic.ok(); audio.sfx('pop'); const r = await rec.stop(); if (dead) return; if (!r || r.d < .6) { sub.textContent = 'Kayıt çok kısa oldu, yeniden dene.'; foot.replaceChildren(cancel, btn('Yeniden', () => this.voice(o), { cls: 'sd-b red grow', ic: 'rotate-ccw' })); return; } time.textContent = mmss(r.d); wave.replaceWith(voiceBtn({ url: r.url, d: r.d, w: r.w }, o.role)); big.hidden = true; sub.textContent = 'Göndermeden önce dinleyebilirsin.'; foot.replaceChildren(btn('Yeniden', () => this.voice(o), { cls: 'sd-b pap', ic: 'rotate-ccw' }), btn('Gönder', () => { this.close(); o.send(r); }, { cls: 'sd-b red grow', ic: 'send', sfx: 'page' })); };
    try { rec = await record((s, l) => { if (done) return; time.textContent = mmss(s); bars[k++ % bars.length].style.height = 10 + l * 88 + '%'; big.style.setProperty('--lv', l.toFixed(2)); }, finish); } catch (e) { if (!dead && this.el === el) { sub.textContent = micError(e); foot.replaceChildren(btn('Tamam', () => this.close(), { cls: 'sd-b pap grow' })); big.hidden = true; } return; }
    if (dead) { rec.cancel(); return; } big.classList.add('on'); haptic.tap(); sub.textContent = 'Dinliyorum. Bitince mühre dokun, en çok 30 saniye.'; big.onclick = finish; foot.append(btn('Bitir', finish, { cls: 'sd-b red grow', ic: 'check' }));
  }
  /** Kapsül tarihi */
  date(o) {
    const min = addDays(1), inp = h('input.sd-date-i', { type: 'date', min, max: addDays(3650), 'aria-label': 'Tarih seç' }), pick = d => { this.close(); o.send(d); }, own = btn('Bu tarihi seç', () => inp.value && inp.value >= min && pick(inp.value), { cls: 'sd-b red grow', disabled: true }); inp.addEventListener('input', () => { own.disabled = !(inp.value >= min); });
    this.open('l-dt', h('div.sd-wq', h('small', 'Zaman kapsülü'), h('p', 'Hangi gün açılsın?')), h('div.sd-pg.da', [[7, 'Bir hafta sonra'], [30, 'Bir ay sonra'], [182, 'Altı ay sonra'], [365, 'Bir yıl sonra'], [1826, 'Beş yıl sonra']].map(([n, t]) => h('button', { onclick: () => { audio.sfx('page'); haptic.tap(); pick(addDays(n)); } }, h('b', t), h('span', dateTR(addDays(n))))), h('label', h('b', 'Başka gün'), inp)), h('div.sd-wb', btn('Vazgeç', () => this.close(), { cls: 'sd-b pap', sfx: 'back' }), own)); void dayKey;
  }
  /** Soru sor: hazır devam soruları + kendi cümlesi */
  ask(o) { this.open('l-ak', h('div.sd-wq', h('small', 'Devamını sor'), h('p', o.title)), h('div.sd-pg.as', o.list.map(t => h('button', { onclick: () => { audio.sfx('page'); haptic.tap(); this.close(); o.send(t); } }, t))), h('div.sd-wb', btn('Vazgeç', () => this.close(), { cls: 'sd-b pap', sfx: 'back' }), btn('Kendim yazayım', () => this.write({ ...o, sub: 'Devamını sor', max: 80, ok: 'Sor' }), { cls: 'sd-b red grow', ic: 'pencil' }))); }
}
