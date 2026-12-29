// Botun elleri: kendi ctx'iyle oynar; yalnız ortak kaydı ve kendi görebildiği bilgiyi kullanır.
import { kur, karsi, eldeki, sayi } from './motor.js';
import { yeniHafiza, dusun, karar, sure } from './zeka.js';

export function createBot(ctx, view) {
  const zor = ctx.params.bot || 'orta', ayar = { blof: ctx.params.tarz === 'hileli' }, r = ctx.role; let h = yeniHafiza(zor), plan = '', olu, eNo = -1; const ip = [];
  const no = () => ctx.shared.get('no', 0), oku = (n, i) => ctx.shared.get(`h/${n}/${i}`), bekle = (ms, f) => ip.push(ctx.after(ms, f));
  function bak() {
    if (olu || !ctx.running) return; const { s } = kur(ctx.seed, no(), oku, ayar); if (s.no !== eNo) { eNo = s.no; h = yeniHafiza(zor); }
    if (s.bitti) { const k = 'b' + s.no; if (plan !== k && view.hazir(s.no, s.n)) { plan = k; bekle(1400, () => ctx.shared.set(r + '.d', s.no + 1)); } return; }
    if (s.sira !== r) return; const k = s.no + ':' + s.n; if (plan === k || !view.hazir(s.no, s.n)) return; plan = k;
    const yaz = m => { const c = kur(ctx.seed, no(), oku, ayar).s; if (c.no === s.no && c.n === s.n) ctx.shared.set(`h/${s.no}/${s.n}`, m); };
    if (s.faz === 'karar') { const y = karar(s, r, h), t = 1500 + Math.random() * 2200; bekle(t * .45, () => ctx.state('kr', { y: Math.random() < .3 ? 1 - y : y })); bekle(t * .8, () => ctx.state('kr', { y })); bekle(t, () => { ctx.state('kr', { y: -1 }); yaz({ y }); }); return; }
    const m = dusun(s, r, h), t = sure(s, r, m, zor), yuvalar = [0, 1, 2, 3].filter(i => s.el[r][i] != null), y = s.el[r].indexOf(m.k); let a = 200;
    // elini karıştırır gibi: kararsızsa önce başka kartı kaldırır, sonra seçtiğini sürükleyip atar
    if (yuvalar.length > 1 && Math.random() < .55) { const b = yuvalar.filter(i => i !== y)[Math.random() * (yuvalar.length - 1) | 0]; bekle(a, () => ctx.state('el', { i: b, y: .12 + Math.random() * .1, x: 0 })); a += t * .3; if (Math.random() < .35) { bekle(a, () => ctx.state('el', { i: b, y: .3, x: .1 })); a += t * .2; } }
    bekle(a, () => ctx.state('el', { i: y, y: .14, x: 0 })); const x = (Math.random() - .5) * .5; for (let j = 1; j <= 4; j++) bekle(Math.max(a, t * .72) + j * 55, () => ctx.state('el', { i: y, y: .14 + j * .11, x: x * j / 4 }));
    const guc = sayi(m.k) === 10 || s.yer.length === 1 ? .6 + Math.random() * .4 : .15 + Math.random() * .55; bekle(Math.max(a, t * .72) + 280, () => yaz({ k: m.k, f: m.f, p: [+(Math.random() * .4 - .2).toFixed(2), +(Math.random() * .3 - .15).toFixed(2), +(Math.random() * .7 - .35).toFixed(2), +guc.toFixed(2)] }));
  }
  ctx.every(160, bak); return { start() {}, pause() {}, resume() {}, destroy() { olu = true; ip.forEach(f => f()); } };
}
