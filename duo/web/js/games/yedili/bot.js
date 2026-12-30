// Botun elleri: kendi ctx'iyle oynar; yalnız ortak kaydı ve kendi görebildiği bilgiyi (motor.gorus) kullanır.
import { kur, gorus, kurallar, isi, sayi } from './motor.js';
import { dusun, sure, yakala } from './zeka.js';

export function createBot(ctx, view) {
  const zor = ctx.params.bot || 'orta', K = kurallar(ctx.params), r = ctx.role, ip = []; let plan = '', olu;
  const no = () => ctx.shared.get('no', 0), oku = (n, i) => ctx.shared.get(`h/${n}/${i}`), bekle = (ms, f) => ip.push(ctx.after(ms, f)), simdi = () => kur(ctx.seed, no(), oku, K).s;
  function bak() {
    if (olu || !ctx.running) return; const s = simdi(), an = s.no + ':' + s.n; if (plan === an || !view.hazir(s.no, s.n)) return;
    if (s.bitti) { plan = an; bekle(3800 + Math.random() * 1200, () => ctx.shared.set(r + '.d', s.no + 1)); return; }
    if (s.faz === 'tek') { // “Tek” demeyi unutan bensem: yarı yarıya aklıma gelir. Partner unuttuysa: fark edersem yakalarım
      plan = an; const benim = s.bek === r, t = benim ? (Math.random() < .6 ? 1000 + Math.random() * 1500 : 0) : yakala(zor); if (t) bekle(t, () => { const c = simdi(); if (c.no + ':' + c.n === an && c.faz === 'tek') ctx.shared.set(r + '.tk', { a: an, t: ctx.time() }); }); return;
    }
    if (s.sira !== r) return; plan = an; const g = gorus(s, r), m = dusun(g, zor), t = sure(g, m, zor), yaz = () => { const c = simdi(); ctx.state('el', { i: -1, y: 0 }); if (c.no === s.no && c.n === s.n) ctx.shared.set(`h/${s.no}/${s.n}`, m); };
    if (m.k == null) { bekle(t, yaz); return; }
    // insan gibi: önce bir karta uzanır, bazen vazgeçer, sonra seçtiğini çıkarır; Vale'de renk için duraksar
    const y = s.el[r].indexOf(m.k), n = s.el[r].length; let a = 250; if (n > 1 && Math.random() < .5) { bekle(a, () => ctx.state('el', { i: Math.random() * n | 0, y: .15 })); a += t * .32; } bekle(a, () => ctx.state('el', { i: y, y: .18 })); const vale = m.r != null && isi(sayi(m.k), K) === 'renk' && n > 1, son = Math.max(a, t * .75); for (let j = 1; j <= 3; j++) bekle(son + j * 50, () => ctx.state('el', { i: y, y: .18 + j * .13 }));
    if (vale) bekle(son + 200, () => ctx.state('rs', 1)); bekle(son + (vale ? 900 + Math.random() * 700 : 210), () => { if (vale) ctx.state('rs', 0); m.p = [Math.random() - .5, Math.random() - .5, Math.random() - .5, .25 + Math.random() * .6].map(v => +v.toFixed(2)); yaz(); });
  }
  ctx.every(150, bak); return { start() {}, pause() {}, resume() {}, destroy() { olu = true; ip.forEach(f => f()); } };
}
