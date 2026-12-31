// Kalıcı ada kaydı: hepsi 'ada/' altında, CRDT (core/store.js). Kurallar: docs/oyunlar/ada.md → “Kayıt”.
import { store } from '../../core/store.js';
const ON = 'ada/';
export function createKayit(ctx) {
  const onbellek = new Map(), D = new Set(), O = [];
  O.push(store.on('change', (k, v) => { if (k === '*') { onbellek.clear(); for (const d of D) d.f(d.yildiz ? null : store.get(ON + d.k, null), null); return; } if (k?.[0] === '#' || k?.[0] === '^') k = k.slice(1); /* karşıdan gelen sayaç '#ad', en çok değeri '^ad' diye bildirilir */ if (!k?.startsWith?.(ON)) return; const a = k.slice(ON.length); for (const p of onbellek.keys()) if (a.startsWith(p)) onbellek.delete(p); for (const d of D) if (d.yildiz ? a.startsWith(d.k) : a === d.k) d.f(v, a); }));
  ctx.onCleanup(() => O.forEach(f => f()));
  return {
    /** Son yazan kazanır */ al: (k, d) => store.get(ON + k, d), yaz: (k, v) => store.set(ON + k, v), sil: k => store.del(ON + k),
    /** [{id, v, t}] önekle liste; değişene kadar aynı dizi döner (her karede çağrılabilir) */ liste(on) { let l = onbellek.get(on); if (!l) onbellek.set(on, l = store.list(ON + on)); return l; },
    /** Kayıpsız sayaç: iki telefon ayrı ayrı artırsa da toplanır */ say: k => store.count(ON + k), artir: (k, n = 1) => store.inc(ON + k, n),
    /** En yüksek değer */ enCok: (k, d = 0) => store.getMax(ON + k, d), enCokYaz: (k, v) => store.max(ON + k, v),
    /** 'k' ya da 'onek*': fn(değer, anahtar). Karşı telefondan gelen değişiklikte de çağrılır */ dinle(k, f) { const d = { k: k.replace(/\*$/, ''), yildiz: k.endsWith('*'), f }; D.add(d); const kes = () => D.delete(d); return kes; },
    /** Saati ileri olan bir telefonun damgaları işi günlerce kilitlemesin: 'onek' altında şimdiden 10 dakikadan ileri zamanlar şimdiye çekilir. pay(id): o kayda tanınan ek süre */ onar(on, pay) { const n = ctx.now(), F = v => { const t = typeof v === 'number' ? v : v?.t; return t > 1e12 ? t : 0; }; let k = 0; for (const { id, v } of store.list(ON + on)) if (F(v) > n + 6e5 + (pay?.(id) || 0)) { this.yaz(on + id, typeof v === 'number' ? Math.round(n) : { ...v, t: Math.round(n) }); k++; } return k; },
    store,
  };
}
