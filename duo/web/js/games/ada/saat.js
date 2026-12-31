// Uyuyan telefonun saati. Android uykuda performance.now'ı durdurur: uygulama kapanmadan bir gece bekleyen telefonda ctx.now saatlerce geride kalır,
// ekinler "hiç büyümemiş" görünür. Burada gerçek saate göre fark bulunur (90 sn'den küçükse dokunulmaz) ve ada her yerde bu düzeltilmiş ctx.now'ı kullanır.
// İki telefon birlikteyken A'nın farkı geçerlidir (`zs` iletisi), böylece saat ortak kalır.
export function saatli(c) {
  const ctx = Object.create(c), A = c.role === 'A'; let kay = 0;
  const bak = () => { if (!A && c.partnerHere) return; const f = Date.now() - c.now(); kay = Math.abs(f) > 9e4 ? f : 0; if (A && c.partnerHere) c.send('zs', Math.round(kay)); };
  ctx.now = () => c.now() + kay; c.on('zs', v => { if (!A && Number.isFinite(v)) kay = v; }); c.on('#here', bak); c.listen(document, 'visibilitychange', () => { if (!document.hidden) bak(); }); bak();
  return ctx;
}
