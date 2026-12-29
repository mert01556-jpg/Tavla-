// Eklenti kaydı: hayvanlar, balıkçılık, adalılar, görevler… gibi sistemler adaya buradan takılır. Sözleşme: docs/oyunlar/island.md → “Eklenti noktaları”.
const KAYIT = [];
/** p = {id, bolge?(o), kur?(api) → {olaylar}} — olaylar kayıtta ya da kur()'un döndürdüğü nesnede olabilir */
export const eklentiKaydet = p => { if (!KAYIT.some(q => q.id === p.id)) KAYIT.push(p); };
export function createEklenti() {
  let canli = [...KAYIT]; const dene = (h, ev, a) => { try { return h[ev]?.(...a); } catch (e) { console.error('ada eklentisi', h.id || '', ev, e); } };
  return { /** Dünya hazır olunca bir kez */ async basla(api) { for (const p of KAYIT) if (p.kur) { const h = await p.kur(api); if (h) canli.push({ id: p.id, ...h }); } }, /** Olay yay */ cagir(ev, ...a) { for (const h of canli) if (h[ev]) dene(h, ev, a); }, /** Olay yay, dönen listeleri birleştir */ topla(ev, ...a) { const o = []; for (const h of canli) if (h[ev]) { const r = dene(h, ev, a); if (r) o.push(...[].concat(r)); } return o; }, /** İlk dolu yanıt */ sor(ev, ...a) { for (const h of canli) if (h[ev]) { const r = dene(h, ev, a); if (r) return r; } return null; } };
}
