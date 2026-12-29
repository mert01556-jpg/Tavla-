import { icon as core } from '../../core/ui.js';
const X = {
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.970 5.700a1.940 1.940 0 0 1-2.060 0L2 7"/>', 'scroll-text': '<path d="M15 12h-5M15 8h-5M19 17V5a2 2 0 0 0-2-2H4M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
  newspaper: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.100.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/>', file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  'mail-open': '<path d="M21.200 8.400c.5.380.8.970.8 1.600v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.600l8-6a2 2 0 0 1 2.400 0l8 6Z"/><path d="m22 10-8.970 5.700a1.940 1.940 0 0 1-2.060 0L2 10"/>', 'disc-3': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2"/><path d="M6 12c0-1.700.7-3.200 1.800-4.200M18 12c0 1.700-.7 3.200-1.800 4.200"/>', 'rotate-cw': '<path d="M21 12a9 9 0 1 1-9-9c2.520 0 4.930 1 6.740 2.740L21 8"/><path d="M21 3v5h-5"/>',
};
export function icon(n, s) { if (!X[n]) return core(n, s); const e = core('x', s); e.innerHTML = X[n]; return e; }
