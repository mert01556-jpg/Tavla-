// Kayıt güvencesi. WebView localStorage'ı diske bir iki dakika gecikmeyle yazar; uygulama son kullanılanlardan atılınca aradaki her şey (sonuç, puan, eşleşme) kaybolur.
// Bu yüzden arkaya geçerken bütün kayıt kabuğa da verilir (yedek.json); açılışta diskteki kayıt yedekten eskiyse yedek geri konur. index.html'e MainActivity ekler.
(function () {
  var N = window.DuoNative, D = 'duo.damga'; if (!N || !N.yedekOku) return;
  try {
    var y = JSON.parse(N.yedekOku() || 'null');
    if (y && y.t > (+localStorage.getItem(D) || 0)) {
      for (var i = localStorage.length - 1; i >= 0; i--) { var e = localStorage.key(i); if (!(e in y.d)) localStorage.removeItem(e); }
      for (var k in y.d) localStorage.setItem(k, y.d[k]);
      localStorage.setItem(D, y.t);
    }
  } catch (x) { console.warn('yedek okunamadı', x); }
  function yaz() {
    try {
      var d = {}, t = (+localStorage.getItem(D) || 0) + 1;
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k !== D) d[k] = localStorage.getItem(k); }
      localStorage.setItem(D, t); N.yedekYaz(JSON.stringify({ t: t, d: d }));
    } catch (x) { console.warn('yedek yazılamadı', x); }
  }
  window.__duoYedek = yaz; // “Çık” denince kabuk çağırır: sayfa kapanmadan son kayıt da yazılsın
  document.addEventListener('visibilitychange', function () { if (document.hidden) setTimeout(yaz, 0); }); // 0: oyunun kendi son kaydı önce yazılsın
})();
