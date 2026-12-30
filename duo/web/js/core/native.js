// Android kabuğu köprüsü (window.DuoNative). Tarayıcıda sessizce web karşılıklarına düşer.
import { local } from './store.js';
const N = globalThis.DuoNative;
export const isApp = !!N;
/** desen: ms sayısı ya da [titreşim, ara, titreşim…] */
export function haptic(p = 12) {
  if (local.get('haptics', true) === false) return;
  try { if (N?.vibrate) N.vibrate(JSON.stringify([].concat(p))); else if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(p); } catch {}
}
haptic.tap = () => haptic(10); haptic.ok = () => haptic([14, 40, 22]); haptic.bad = () => haptic([45, 30, 45]); haptic.big = () => haptic([20, 40, 30, 40, 70]);
let lock;
export async function keepAwake(on) { try { if (N?.keepAwake) return N.keepAwake(!!on); if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch {} }
export async function shareText(text) { try { if (N?.shareText) { N.shareText(text); return true; } if (navigator.share) { await navigator.share({ text }); return true; } await navigator.clipboard.writeText(text); return 'copied'; } catch { return false; } }
/** Uygulamanın APK dosyasını partnere gönderme menüsü (yalnızca Android) */
export const canShareApk = !!N?.shareApk;
export const shareApk = () => N?.shareApk?.();
export async function saveImage(dataUrl, name = 'duo.png') { try { if (N?.saveImage) return N.saveImage(dataUrl, name); const a = document.createElement('a'); a.href = dataUrl; a.download = name; a.click(); return true; } catch { return false; } }
export const appVersion = () => N?.version?.() || 'web';
export const exitApp = () => N?.exit?.();
/** Ekranı yan ya da dik çevir (Android; js/core/yon.js çağırır). renk: dönüş anında açıkta kalan zemin, siyah parlama olmasın. __yonKopru: sınamada telefonu taklit eder (tools/duo.mjs) */
export const donebilir = () => !!(N?.yon || globalThis.__yonKopru);
export function ekranYonu(yatay, renk = '#070b1e') { try { const y = yatay ? 'yatay' : 'dik'; if (N?.yon) N.yon(y, renk); else globalThis.__yonKopru?.(y, renk); } catch (e) { console.error(e); } }
