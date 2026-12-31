// İki telefonda farklı sürüm varsa: oyunlar birlikte açılmaz, sebebi ve çözümü açıkça söylenir. Sohbet, sesli konuşma ve ortak kayıt sürer.
import { h, ek } from './util.js';
import { session } from './session.js';
import { btn, sheet, toast, topSheet } from './ui.js';
import { canShareApk, shareApk } from './native.js';

const kim = () => session.partner?.name || 'Partnerin'; let acik = null, soylendi = null;
export const HABER = 'DUO’nun yeni sürümü çıktı, ben kurdum. Birlikte oynayabilmemiz için sen de güncelle: oyunlar, puanlar ve sohbet yerinde kalıyor.';
/** Uyarıyı göster. Sürümler uyuşuyorsa hiçbir şey yapmaz, false döner. */
export function surumUyari() {
  if (session.uyumlu) return false; if (acik) return true; const eski = session.surumFarki < 0, k = kim();
  acik = sheet((el, close) => {
    const haber = btn('Mesajla haber ver', async () => { try { const { chat } = await import('../screens/lf-live.js'); chat.text(HABER); toast('Mesajın gitti', { ic: 'message-circle' }); haber.remove(); } catch (e) { console.warn(e); } }, { cls: 'cyan block', ic: 'message-circle' });
    return [h('h3', eski ? `${ek(k, 'de')}ki DUO eski kalmış` : 'Sendeki DUO eski kalmış'), h('p.dim', eski ? `Sende DUO’nun yeni sürümü var, ${ek(k, 'de')} hâlâ eskisi. Birlikte oynayabilmeniz için onun da güncellemesi gerekiyor.` : `${k} DUO’nun yeni sürümüne geçti. Birlikte oynayabilmeniz için senin de güncellemen gerekiyor.`),
      h('p.dim', { style: { marginTop: '10px' } }, 'Sohbetiniz, puanlarınız ve adanız yerinde duruyor; güncelleyince kaldığınız yerden sürer.'),
      h('div.col', { style: { gap: '10px', marginTop: '18px' } }, eski && canShareApk && btn('Yeni sürümü gönder', () => shareApk(), { cls: 'primary block', ic: 'share-2' }), eski && haber, btn('Tamam', () => close(), { cls: 'ghost block' }))];
  }, { mid: true, cls: 'surum', onClose: () => { acik = null; } }); return true;
}
// Bağlanınca bir kez kendiliğinden söyle; sayfa açıksa boşalmasını bekle
session.on('surum', () => { if (session.uyumlu) { soylendi = null; acik?.close(); return; } const a = session.partner?.device; if (soylendi === a) return; soylendi = a; let n = 0; const dene = () => { if (!session.online || session.uyumlu) { soylendi = null; return; } const e = document.body.dataset.screen; if (topSheet() || !e || e === 'game' || document.hidden) { if (n++ < 400) setTimeout(dene, 1500); return; } surumUyari(); }; setTimeout(dene, 1400); });
