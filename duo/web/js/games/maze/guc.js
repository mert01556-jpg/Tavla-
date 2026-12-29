// Harf Yarışı güçleri: ad, süre (sn), renk ve simge
import { h } from '../../core/util.js';

/** Güçler: süre (sn) */
export const POW = { buz: { ad: 'Buz', d: 2.4, ic: 'snowflake', c: '#8fe6ff' }, sis: { ad: 'Sis', d: 6, ic: 'cloud', c: '#d3b8ff' }, kanat: { ad: 'Kanat', d: 5, ic: 'feather', c: '#ffe08a' }, hirsiz: { ad: 'Hırsız', d: 1, ic: 'hand', c: '#ff9ab8' }, kapan: { ad: 'Kapan', d: 1.7, ic: 'magnet', c: '#8ff0b4' } };

const SV = (d, s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PIC = { buz: '<path d="M12 2v20M3.3 7l17.4 10M20.700 7 3.300 17M9.500 3.800 12 6.300l2.500-2.500M9.500 20.200 12 17.700l2.500 2.500M3.600 10.300 7 9.200 6.200 5.700M20.400 13.700 17 14.800l.8 3.500M20.400 10.300 17 9.200l.8-3.500M3.600 13.700 7 14.800l-.8 3.500"/>', sis: '<path d="M7 15.500a4 4 0 1 1 .7-7.900A5 5 0 0 1 17 9.100a3.300 3.300 0 0 1 .5 6.400zM4 19h11M8 22h12"/>', kanat: '<path d="M3 19c7 1 14-1 17.500-8.500C21.500 8 21 5 20 3c-2 4-6 4.500-10 5.500S4 12.500 3 19zM7 16c3 0 7-1.500 9.500-4.500M8.500 12c2.500 0 5-.8 7-2.700"/>', hirsiz: '<path d="M4 9c2-2.500 5-3.500 8-3.500S18 6.500 20 9c0 4-2 6.500-4.500 6.500-1.700 0-2.500-1.500-3.500-1.500s-1.800 1.500-3.500 1.500C6 15.500 4 13 4 9z"/><path d="M7.500 10.300c1-.8 2.200-.6 2.900.4M16.500 10.300c-1-.8-2.200-.6-2.900.4M9 20c2 1.200 4 1.200 6 0"/>', kapan: '<path d="M3 15a9 7.500 0 0 1 18 0M3 15l2.500 3 2.300-3 2.100 3 2.100-3 2.100 3 2.100-3 2.300 3 2.500-3M2 20.500h20"/><circle cx="12" cy="10.800" r="1.300"/>' };
export const powIcon = (k, s = 28) => h('i.yr-pi', { html: SV(PIC[k], s) });
