// Otomatik oyuncu: yalnızca kendi rolünün eylemlerini kullanır. Hem bot partner hem iki telefonlu test bununla oynar.
import { Logic, other } from './logic.js';
import { addDays } from './diary.js';
const SAY = {
  d: ['Bunu düşününce ilk aklıma gelen sensin.', 'Galiba en çok sabah kahvesini birlikte içtiğimiz anlar.', 'Çok zor soru! Ama dürüst olayım: küçük şeyler beni mutlu ediyor.', 'Bunu yüz yüze anlatmak isterim, gözlerine bakarak.', 'Son zamanlarda bunu sık sık düşünüyorum. İçim ısınıyor.', 'Kimseye söylemedim ama sana söyleyebilirim: biraz heyecanlıyım.'],
  t: ['…senin sesini duymak.', '…hiç acele etmeden yan yana oturmak.', '…birlikte güldüğümüz o saçma an.', '…sıcacık bir “geldim” mesajı.'], a: ['O gün yağmur yağıyordu, ikimiz de şemsiyesizdik. Hâlâ gülümsüyorum.', 'Yolu kaybetmiştik ama en güzel manzarayı da orada bulduk.', 'Mutfakta un her yere saçılmıştı. Kek yandı, biz çok güldük.'],
  i: ['Gülüşün odanın ışığını açıyor sanki.', 'Dinlerken gözlerin öyle içten bakıyor ki insan kendini değerli hissediyor.', 'Sabrın bana her gün yeni bir şey öğretiyor.'], c: ['Yaptım! Biraz utandım ama değdi.', 'Tamamdır, alkış alabilir miyim?'],
  f: ['Çünkü yanında kendim gibiyim.', 'Bilmem, kalbim öyle söyledi.', 'O an yalnızca mutlu olduğumu fark ettim.'], s: ['Yanımda olduğun için kendimi güvende hissediyorum.', 'Bir gün deniz kenarında uyanalım istiyorum.', 'Seninle her yer eve benziyor.'], z: ['Umarım bu notu okurken yan yana gülüyoruzdur.', 'O gün de elini tutuyor olayım.'],
};
const FQ = ['Peki neden?', 'O an ne hissettin?', 'Biraz daha anlatır mısın?'];
export class Agent {
  /** o: {style: undefined|'cold', quick, tap()} */
  constructor(ctx, o) { this.ctx = ctx; this.o = o; this.L = new Logic(ctx); this.key = ''; this.at = 0; this.n = 0; this.off = ctx.every(120, () => this.tick()); }
  stop() { this.off(); }
  pick(k) { const a = SAY[k] || SAY.d; return a[(this.L.idx * 7 + this.ctx.seed + (this.ctx.role === 'A' ? 0 : 1)) % a.length]; }
  tick() {
    const L = this.L, st = L.stage(); if (st === 'wait' || st === 'end') return; const i = L.idx, me = L.rec(i, L.me), he = L.rec(i, L.pt), t = this.ctx.time(), c = L.card(i), key = [i, st, L.mine, me.sw, he.q, he.cy, (he.du || '').length, (me.du || '').length, me.rd != null, he.rd != null, L.mine ? 0 : he.zd].join();
    if (key !== this.key) { this.key = key; const q = this.o.quick; this.at = t + (q ? .45 + (i * 7 % 5) * .08 : st === 'answer' ? 3.6 : st === 'seal' || st === 'capsule' ? 4 : st === 'done' ? 14 : st === 'draw' ? 1.9 : st === 'ceza' ? (L.mine ? 6.5 : 2) : 2.4); }
    if (c?.duel === 'tap' && st === 'duel') { const s = L.duelStart(i); if (s != null) { const k = t - s; if (k > 0 && k < 10) { if (this.o.tap) this.o.tap(); else { this.n = this.i === i ? this.n + (this.n < k * 5.6 ? 1 : 0) : 0; this.i = i; this.ctx.state('tc', { n: this.n }); } } else if (k >= 10 && !this.o.tap && me.du == null) L.duel(this.n); return; } }
    if (t < this.at) return; const cold = this.o.style === 'cold';
    if (st === 'draw') { if (L.mine) L.draw((i + this.ctx.seed) % 3 ? 'D' : 'C'); }
    else if (st === 'answer') { if (!L.mine) { if (L.meydanOlur() && (i * 5 + this.ctx.seed) % 3 === 0) L.meydan(); return; } if (cold && L.passes()) return void L.pass(); if (i === 1 && L.swaps() === 2 && this.o.quick) return void L.swap(); L.answer(c.type === 'c' && i % 2 ? { m: 's' } : { m: 't', x: this.pick(c.type) }); }
    else if (st === 'ceza') { if (!L.cezaDurdu(i)) return; if (L.mine) L.cezaYap(); else if (he.cy || t > he.pt + 12) L.cezaOnay((i + this.ctx.seed) % 4 ? 1 : 2); }
    else if (st === 'follow') { if (L.mine) L.answer({ m: 't', x: this.pick('f') }); }
    else if (st === 'rate') { if (L.mine) return; if (!cold && i % 5 === 1 && !me.q) return void L.ask(FQ[i % 3]); this.keep(i, me); L.rate(cold ? 1 : i % 3 === 1 ? 2 : 3); }
    else if (st === 'rate2') { if (!me.rate) { this.keep(i, me); L.rate(cold ? 1 : 3); } }
    else if (st === 'choose') { if (me.ch == null) L.choose((i + this.ctx.seed + (cold ? (L.me === 'A') : 0)) % 2 | 0); }
    else if (st === 'seal') { if (me.sl == null) L.seal(this.pick('s')); } else if (st === 'break') { if (!me.brk) L.crack(); }
    else if (st === 'capsule') { if (L.mine && !me.zd) L.capDate(addDays(this.o.quick ? 30 : 7)); else if (me.zt == null && !me.zx) L.capNote(cold ? '' : this.pick('z')); }
    else if (st === 'duel') {
      if (me.rd == null) return void L.ready(); const s = L.duelStart(i); if (s == null || t < s + .5) return; if (c.duel === 'hold') { const g = L.holdTarget(i), err = ((i * 13 + (L.me === 'A' ? 5 : 11)) % 9 - 4) * .14; if (me.du == null && t > s + Math.min(g, this.o.quick ? 2.5 : g) + err) L.duel(+err.toFixed(2)); }
      else if (c.duel === 'rps') { const sc = L.rpsScore(i), my = (me.du || '').length; if (my === sc.n) L.duel((me.du || '') + 'tkm'[(my * (L.me === 'A' ? 1 : 2) + (L.me === 'A' ? 0 : 1) + this.ctx.seed) % 3]); } else if (me.du == null) { if (he.du != null || this.o.quick || t > s + 25) L.duel(he.du ?? (i % 2 ? 'A' : 'B')); }
    } else if (st === 'done') { if (!this.o.quick || this.ctx.solo || L.mineNext(i)) L.next(); }
  }
  keep(i, me) { if (this.o.quick && i % 3 === 0 && !me.fav) this.L.fav(true); }
}
void other;
