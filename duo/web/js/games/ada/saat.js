// Adanın saati: ekinler, fırın ve günlük ödüller GERÇEK zamanla yaşar. Uyuyan telefonun saatini artık core düzeltir (util.js mono); burada yalnız geriye kalan fark kapatılır:
// saatini elle değiştirmiş telefon ya da partnerin yanlış saati (90 sn'den küçükse dokunulmaz). Ada her yerde bu ctx.now'ı kullanır.
// İki telefon birlikteyken A'nın farkı geçerlidir (`zs` iletisi), böylece saat ortak kalır.
export function saatli(c) {
  const ctx = Object.create(c), A = c.role === 'A'; let kay = 0;
  const bak = () => { if (!A && c.partnerHere) return; const f = Date.now() - c.now(); kay = Math.abs(f) > 9e4 ? f : 0; if (A && c.partnerHere) c.send('zs', Math.round(kay)); };
  ctx.now = () => c.now() + kay; c.on('zs', v => { if (!A && Number.isFinite(v)) kay = v; }); c.on('#here', bak); c.listen(document, 'visibilitychange', () => { if (!document.hidden) bak(); }); bak();
  return ctx;
}
