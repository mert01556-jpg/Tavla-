// Çekirdek ikonları + bu oyunun birkaç ek çizimi (menü de kullanır)
import { icon as cIcon, btn as cBtn } from '../../core/ui.js';
const EK = {
  droplets: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  fingerprint: '<path d="M12 11v3a9 9 0 0 1-1 4.5"/><path d="M8.5 19a12 12 0 0 0 1-5v-3a2.5 2.5 0 0 1 5 0v2a16 16 0 0 1-1 6.5"/><path d="M5.5 16a9 9 0 0 0 .8-4v-1a5.7 5.7 0 0 1 11.4 0v2.5a18 18 0 0 1-.5 4.5"/><path d="M4 9.5a8.5 8.5 0 0 1 16.3 0"/>',
  flask: '<path d="M10 2v6L4.7 18.5A2.4 2.4 0 0 0 6.9 22h10.2a2.4 2.4 0 0 0 2.2-3.5L14 8V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  gavel: '<path d="m14 13-8.5 8.5a2.1 2.1 0 1 1-3-3L11 10"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>',
  siren: '<path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"/><path d="M21 12h1"/><path d="M18.5 4.5 18 5"/><path d="M2 12h1"/><path d="M12 2v1"/><path d="m4.9 4.9.7.7"/><path d="M12 12v6"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.500 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.500-1.200 6.200-2.700a1.200 1.200 0 0 1 1.600 0C14.500 3.800 17 5 19 5a1 1 0 0 1 1 1z"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9L9.6 3.9A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
};
export function icon(n, s) { const e = cIcon(EK[n] ? 'search' : n, s); if (EK[n]) e.innerHTML = EK[n]; return e; }
export function btn(t, f, o = {}) { const b = cBtn(t, f, { ...o, ic: undefined }); if (o.ic) b.prepend(icon(o.ic)); return b; }
