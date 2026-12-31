// İddia modu ve “kim kimi daha iyi tanıyor” hesabı. Buradaki sayımlar saf: iki telefonda aynı sonucu verir.
// Ortak anahtarlar: bk {c:[3 kart],t} · bA / bB seçilen sıra · bet {i,kura,t}. Kalıcı kayıt: bil {A:[bilinen,sorulan],B} · borc [{id,ic,ad,x,w,at,ok}]
import { h, ek } from '../../core/util.js';
import { icon, avatar } from '../../core/ui.js';
import { iconUrl } from './bank.js';

const other = r => r === 'A' ? 'B' : 'A';
/** İddialar: çizim | kısa ad | kaybedenin borcu ({k} kaybeden, {w} kazanan; {k:in} ekli hâli) | u = uzaktan da ödenir */
export const IDDIA = `coffee|Sabah kahvesi|{k} yarın sabahın kahvesini hazırlar
popcorn|Film hakkı|Bu akşamki filmi {w} seçer, {k} itiraz edemez|u
hand|Omuz masajı|{k:den} {w:e} tam on dakika omuz masajı
utensils|Bulaşık nöbeti|Bu akşamın bulaşıkları {k:in}
message-circle|Üç güzel söz|{k}, {w:in} üç güzel huyunu gözünün içine bakarak sayar|u
mic-vocal|Mini konser|{k}, {w:in} seçtiği şarkının nakaratını söyler|u
camera|Komik poz|{k}, {w:in} istediği komik pozu verip fotoğrafını yollar|u
crown|Günün hükümdarı|{k} yarın akşama kadar {w:e} “hükümdarım” der|u
cake-slice|Son dilim|Bu hafta bütün son dilimler {w:in}
mail|Aşk mektubu|{k} akşama kadar en az beş cümlelik bir mektup yazar|u
bed|Yorgan hakkı|Bu gece yorganın büyük tarafı {w:in}
tv|Kumanda hâkimiyeti|Kumanda üç gün boyunca {w:de}
ice-cream-cone|Dondurma borcu|Sıradaki dondurmalar {k:den}
music|Şarkı listesi|{k}, {w:i} anlatan beş şarkılık bir liste hazırlar|u
broom|Ev görevi|{k}, {w:in} en sevmediği ev işini bir kez üstlenir
wallpaper|Duvar kâğıdı|{k} bir hafta boyunca {w:in} seçtiği duvar kâğıdını kullanır|u
alarm-clock|Uyandırma servisi|{k} yarın sabah {w:i} güzel bir sözle uyandırır|u
laugh|Kötü espri|{k} en kötü esprisini anlatır, {w} gülmemeye çalışır|u
footprints|Yürüyüş rotası|Sıradaki yürüyüşün rotası {w:den}, sızlanmak yok
gift|Küçük sürpriz|{k} bu hafta içinde {w:e} küçük bir sürpriz yapar|u
chef-hat|Şefin menüsü|{k}, {w:in} canının çektiği yemeği pişirir
person-arms-spread|Zafer dansı|{k} hemen şimdi on saniyelik bir dans eder|u
hand-heart|Uzun sarılma|{k}, {w} “tamam” diyene kadar sarılır
image|Eski fotoğraf|{k} çocukluğundan utandığı bir fotoğrafı gösterir|u
glass-water|Su servisi|{k} bugün {w:in} suyunu ayağına getirir
pen|İki dizelik şiir|{k}, {w:in} adının geçtiği iki dizelik bir şiir yazar|u
smartphone|İtiraf saati|{k}, {w:in} soracağı bir soruya kaçmadan cevap verir|u
sofa|Koltuğun iyi yeri|Koltuğun en rahat köşesi üç gün {w:in}
flower|Çiçek borcu|{k} bu hafta {w:e} tek dal da olsa bir çiçek verir
gamepad-2|Oyun seçimi|Sıradaki üç oyunu {w} seçer|u
mic|Sesli iltifat|{k} otuz saniyelik iltifat dolu bir ses kaydı yollar|u
shower-head|Banyo sırası|Bir hafta boyunca banyoya önce {w} girer
trophy|Sosyal ilan|{k} yakın bir arkadaşa “{w} beni benden iyi tanıyor” yazar|u
calendar-heart|Buluşma planı|Sıradaki buluşmayı baştan sona {k} planlar|u
zzz|Şekerleme izni|{w} yarın yarım saat fazla uyur, işleri {k} toplar
cookie|Tatlı servisi|{k} bu hafta bir akşam tatlıyı ayarlar
hat-glasses|Gizli görev|{w} bir görev fısıldar, {k} gün bitmeden yapar|u
heart|Alından öpücük|{k:den} {w:e} üç öpücük; uzaktaysa sesli yollar|u
washing-machine|Çamaşır kaderi|Sıradaki çamaşırı {k} asar
star|Beş yıldızlı yorum|{k}, {w} için beş yıldızlı bir “sevgili yorumu” yazar|u`.split('\n').map(l => { const [ic, ad, x, u] = l.split('|'); return { ic, ad, x, u: !!u }; });
const kisa = n => n.length > 11 && /\s/.test(n) ? n.split(/\s+/)[0] : n;
/** Borç cümlesi: {k} kaybeden, {w} kazanan */
export const borcYaz = (x, k, w, cins) => x.replace(/\{(k|w)(?::(\w+))?\}/g, (_, q, e) => { const n = kisa(q === 'k' ? k : w); return e ? cins ? ek(n, e).replace('’', '') : ek(n, e) : n; });

/** Üç kart: biri mutlaka uzaktan ödenebilir, yakında çıkanlar sona kalır; çiftin kendi iddiası varsa biri odur */
export function kartSec(ctx) {
  const r = ctx.rng('iddia'), son = ctx.progress.get('iddiaSon', []), kendi = ctx.progress.get('iddiam', []), taze = r.shuffle(IDDIA.map((_, i) => i).filter(i => !son.includes(i))), u = taze.find(i => IDDIA[i].u), c = [u, ...taze.filter(i => i !== u).slice(0, 2)];
  const out = r.shuffle(c.map(i => ({ i, ic: IDDIA[i].ic, ad: IDDIA[i].ad, x: IDDIA[i].x }))); if (kendi.length && r.chance(.75)) { const k = r.pick(kendi); out[r.int(0, 2)] = { i: -1, ic: 'sparkles', ad: 'Sizin iddianız', x: k.x }; }
  ctx.progress.set('iddiaSon', [...son, ...c].slice(-24)); return out;
}

/** Kim kimi bildi: {A:[bilinen, sorulan], B:[…]} — A satırı A'nın partnerini tanıması */
export function bilgi(plan, res) {
  const o = { A: [0, 0], B: [0, 0] }; plan.r.forEach((e, i) => { const x = res[i]; if (!x) return; if (e.k === 'k' || e.k === 'd') { const g = other(e.s); o[g][1]++; if (x.m === 1 || x.itz) o[g][0]++; } else if (e.k === 'c') for (const g of ['A', 'B']) { o[g][1]++; if (x['h' + g]) o[g][0]++; } }); return o;
}
/** İddia puanı: bilen 1 alır, altın turda 2; “Kalbim Emin” iki katı, ama yanılırsa puan partnere gider. İtirazda yakalanan (itz) puanı tahmin edene verir */
export function puanTur(e, x) {
  const o = { A: 0, B: 0 }; if (!x) return o; const alt = e.m.includes('x') ? 2 : 1; if (e.k === 'c') { o.A = x.hA * alt; o.B = x.hB * alt; return o; }
  if (!e.s) return o; const g = other(e.s); if (x.itz) o[g] = alt; else if (x.m === 1) o[g] = x.w; else if (x.w > alt) o[e.s] = alt; return o;
}
export function puan(plan, res) { const o = { A: 0, B: 0, son: 0 }; let on = null; plan.r.forEach((e, i) => { if (!res[i]) return; const p = puanTur(e, res[i]); o.A += p.A; o.B += p.B; const y = o.A > o.B ? 'A' : o.B > o.A ? 'B' : null; if (y && y !== on) { o.gecti = i === plan.r.findLastIndex((_, k) => res[k]) && on !== null; on = y; } else o.gecti = false; }); return o; }

// ---------- itiraz ----------
// Kendi cevabını çarpıtıp puan kaçırmak bedava olmasın: tahmin edenin oyun başına bir itiraz hakkı var. Cevabın sahibi yemin eder ya da yakalandığını kabul eder.
// Ortak anahtarlar: it<rol> {i,t} itiraz (tahmin eden) · iy<rol> {i,v} karar: 1 yakalandım, 0 yemin (cevap sahibi) · sonuç r<i>.itz / r<i>.itt (kurucu)
export const ITS = 14;
/** Bu turda açık (karara bağlanmamış) itiraz: {o: itiraz eden, t} */
export function itirazAcik(S, i) { if (S.get('r' + i)?.itz !== undefined) return null; for (const o of ['A', 'B']) { const x = S.get('it' + o); if (x?.i === i) return { o, t: x.t }; } return null; }
/** Hakkı duruyor mu: karara bağlanmış bir itirazı yoksa evet */
export const itirazHak = (S, r) => { const x = S.get('it' + r); return !x || S.get('r' + x.i)?.itz === undefined; };
/** Cevabın sahibinin önüne gelen soru */
export function yeminKart({ P, o, soru, cevap, kalan, karar }) {
  const cub = h('i'), el = h('div.tp-ym', h('div', h('div.tp-yb', avatar(P[o], 54), h('i', h('img', { src: iconUrl('gavel'), alt: '' }))), h('h3', 'İtiraz var!'), h('p', `${kisa(P[o].name)} bu cevaba inanmıyor:`), h('q', soru), h('b', cevap), h('div.tp-yd', h('button.y', { onclick: () => karar(0) }, icon('heart', 20), h('span', 'Yemin ederim', h('small', 'Gerçek cevabım bu'))), h('button.k', { onclick: () => karar(1) }, icon('laugh', 20), h('span', 'Yakalandım', h('small', `Puan ${ek(kisa(P[o].name), 'in')}`)))), h('div.tp-yk', cub)));
  cub.style.animationDuration = kalan + 's'; return el;
}

/** Kalıcı hesaba işle (yalnız kurucu) */
export function bilYaz(ctx, plan, res) { const b = bilgi(plan, res), e = ctx.progress.get('bil', {}), o = {}; if (!b.A[1] && !b.B[1]) return; for (const k of ['A', 'B']) o[k] = [(e[k]?.[0] || 0) + b[k][0], (e[k]?.[1] || 0) + b[k][1]]; ctx.progress.set('bil', o); }
export const yuzde = a => a?.[1] ? Math.round(a[0] / a[1] * 100) : null;
/** “Kim kimi daha iyi tanıyor” bandı (menü ve raporlarda) */
export function bilBant(P, b, baslik, alt) {
  const p = { A: yuzde(b.A), B: yuzde(b.B) }, t = (p.A || 0) + (p.B || 0), on = p.A == null || p.B == null || p.A === p.B ? null : p.A > p.B ? 'A' : 'B', yan = k => h('div.tpb-y.' + k, avatar(P[k], 40), h('div', h('b', p[k] == null ? '–' : '%' + p[k]), h('span', `${b[k]?.[0] || 0}/${b[k]?.[1] || 0} bildi`)), on === k ? h('i.tpb-t', icon('crown', 17)) : null);
  return h('div.tpb', h('h5', baslik), h('div.tpb-r', yan('A'), yan('B')), h('div.tpb-c', h('i', { style: { width: (t ? 8 + 84 * (p.A || 0) / t : 50) + '%' } })), h('p', alt ?? (on ? `${kisa(P[on].name)} şimdilik daha iyi tanıyor` : t ? 'Birbirinizi aynı ölçüde tanıyorsunuz' : 'İlk oyununuzdan sonra dolmaya başlar')));
}

/** İddia seçme ekranı */
export function iddiaSec({ P, me, ben, solo }) {
  const pa = other(me), box = h('div.tpi-ks'), alt = h('p.tpi-n'), cub = h('i'), el = h('div.tpi', h('small', 'İddiaya var mısın?'), h('h2', 'Kaybeden ne yapsın?'), box, alt, h('div.tpi-su', cub)); let ck = '';
  return { el,
    ciz(bk, sec, bet, kalan) {
      const k = JSON.stringify([bk, sec, bet]); cub.style.transform = `scaleX(${bet ? 0 : Math.max(0, Math.min(1, kalan))})`; if (k === ck) return; const ilk = !ck; ck = k; if (!bk) return;
      box.replaceChildren(...bk.c.map((c, i) => h('button.tpi-k', { class: (bet ? bet.i === i ? 'sec' : 'sol' : '') + (sec[me] === i ? ' ben' + me : '') + (ilk ? ' gir' : '') + (bet?.kura && bet.i === i ? ' kura' : ''), style: { '--i': i }, disabled: !!bet, onclick: () => ben(i) }, h('img', { src: iconUrl(c.ic), alt: '', draggable: false }), h('div', h('b', c.ad), h('span', borcYaz(c.x, 'kaybeden', 'kazanan', true).replace(/^k/, 'K'))), h('div.tpi-a', ['A', 'B'].filter(r => sec[r] === i && (r === me || bet || solo || sec[me] != null)).map(r => avatar(P[r], 30))))));
      alt.textContent = bet ? bet.kura ? 'Farklı kartlar! Kurayı kader çekti.' : bet.tek ? 'Süre doldu, seçim yapanın kartı geçerli.' : 'Aynı kartı seçtiniz. İddia kabul!' : sec[me] == null ? sec[pa] != null ? `${P[pa].name} seçti, sıra sende` : 'Birer kart seçin. Farklı seçerseniz kura çekilir.' : `${P[pa].name} bekleniyor…`;
    } };
}

/** Oyun sonu: puanlar ve borç senedi */
export function senet({ P, t, kart, b, me, done }) {
  const w = t.A === t.B ? null : t.A > t.B ? 'A' : 'B', l = w && other(w), nm = r => P[r].name; let bas = false;
  const go = h('button.btn.primary.block.tp-fin', { onclick: () => press() }, h('span', w === me ? 'Borcu yazdım' : w ? 'Borcum borç' : 'Anlaştık'), icon('arrow-right')), press = () => { if (bas) return; bas = true; done(); }, say = x => { go.querySelector('span').textContent = x; };
  const taraf = r => h('div.tps-p.' + r, { class: w === r ? 'w' : w ? 'l' : '' }, avatar(P[r], w === r ? 82 : 66), h('b', nm(r)), h('strong', t[r]));
  const kagit = h('div.tps-k', h('h3', w ? 'Borç senedi' : 'Ortak senet'), h('img', { src: iconUrl(kart.ic), alt: '' }), h('b', kart.ad), h('p', w ? borcYaz(kart.x, nm(l), nm(w)) : 'Berabere! Bu borç ikinizin: sırayla ikiniz de yapıyorsunuz.'), h('div.tps-i', h('span', 'İmza', h('em', kisa(nm(w ? l : 'A')))), h('i.tps-m', icon('heart', 30)), h('span', w ? 'Alacaklı' : 'İmza', h('em', kisa(nm(w || 'B'))))));
  const el = h('div.tp-rep.tps', h('div.scroll.tp-rs', h('small.tp-rk', 'İddia sonucu'), h('h2', w === me ? 'İddiayı kazandın!' : w ? `İddiayı ${kisa(nm(w))} aldı!` : 'Yenişemediniz!'), h('div.tps-s', taraf('A'), h('i', '–'), taraf('B')), kagit, bilBant(P, b, 'Bu oyunda kim ne kadar bildi?')), h('div.tp-rf', go));
  const ad = n => n.length > 11 ? 'Partnerin' : n; return { el, w, press, wait(n) { bas = true; go.disabled = true; say(n ? `${ad(n)} senedi okuyor…` : 'Bir saniye…'); }, nudge(n) { if (!bas) { say(`Devam et, ${n.length > 11 ? 'partnerin' : n} hazır`); go.classList.add('call'); } }, destroy() { el.remove(); } };
}
