// Oyunun kendi çizimleri: kategori, joker ve biçim ikonları (SVG, iki tonlu; --k: ana renk).
const s = (ic, vb = 48) => `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true">${ic}</svg>`;
const st = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
const C = {
  kure: `<circle cx="24" cy="22" r="16" fill="var(--k)"/><path d="M24 6c-9 8-9 24 0 32 9-8 9-24 0-32zM8.500 18h31M8.500 27h31" ${st} stroke="#fff" stroke-opacity=".75" stroke-width="2.200"/><path d="M12 40h24" ${st} stroke="#fff" stroke-width="3.400"/>`,
  ayyildiz: `<circle cx="21" cy="24" r="16" fill="var(--k)"/><circle cx="19" cy="24" r="10" fill="#fff"/><circle cx="22.500" cy="24" r="8" fill="var(--k)"/><path d="M31 24l12-4.600-7.400 10.600V18L43 28.600z" fill="#fff" transform="translate(-3 0)"/>`,
  pusula: `<circle cx="24" cy="24" r="18" fill="var(--k)"/><circle cx="24" cy="24" r="13.500" fill="#10203f" opacity=".55"/><path d="M33 15l-5.500 12.500L15 33l5.500-12.500z" fill="#fff"/><path d="M33 15l-5.500 12.500-7-7z" fill="#ff6b6b"/><circle cx="24" cy="24" r="2" fill="#10203f"/>`,
  sutun: `<path d="M6 16L24 5l18 11v4H6z" fill="var(--k)"/><path d="M10 22h6v14h-6zM21 22h6v14h-6zM32 22h6v14h-6z" fill="#fff" opacity=".92"/><path d="M6 37h36v5H6z" fill="var(--k)"/><path d="M12 16h24L24 8.500z" fill="#fff" opacity=".35"/>`,
  atom: `<g ${st} stroke="var(--k)" stroke-width="3"><ellipse cx="24" cy="24" rx="19" ry="7.500"/><ellipse cx="24" cy="24" rx="19" ry="7.500" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="19" ry="7.500" transform="rotate(120 24 24)"/></g><circle cx="24" cy="24" r="4.600" fill="#fff"/><circle cx="42" cy="22" r="2.600" fill="#fff"/><circle cx="15" cy="9" r="2.600" fill="#fff"/><circle cx="15" cy="39" r="2.600" fill="#fff"/>`,
  klaket: `<path d="M6 20h36v18a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="var(--k)"/><path d="M5 13l34-8 1.800 7L6.800 20z" fill="#fff"/><path d="M12 11.500l5 5.600M21 9.300l5 5.600M30 7.200l5 5.600" ${st} stroke="#2a1b4e" stroke-width="4"/><path d="M21 26.500v9l8-4.500z" fill="#fff"/>`,
  nota: `<path d="M18 34V11l20-5v23" ${st} stroke="#fff" stroke-width="4"/><path d="M18 17l20-5V6l-20 5z" fill="#fff"/><ellipse cx="13" cy="35" rx="7" ry="5.600" fill="var(--k)" transform="rotate(-16 13 35)"/><ellipse cx="33" cy="30" rx="7" ry="5.600" fill="var(--k)" transform="rotate(-16 33 30)"/>`,
  kupa: `<path d="M13 7h22v13a11 11 0 0 1-22 0z" fill="var(--k)"/><path d="M13 11H6c0 8 3 12 8 13M35 11h7c0 8-3 12-8 13" ${st} stroke="var(--k)" stroke-width="3.400"/><path d="M22 30h4v6h-4z" fill="#fff"/><path d="M15 36h18v5H15z" fill="#fff"/><path d="M18 11v8c0 3 1 5 3 6.500" ${st} stroke="#fff" stroke-width="2.600" opacity=".7"/>`,
  tencere: `<path d="M7 20h34v14a7 7 0 0 1-7 7H14a7 7 0 0 1-7-7z" fill="var(--k)"/><path d="M3 23h4M41 23h4" ${st} stroke="var(--k)" stroke-width="4.500"/><path d="M8 19c2-5 8-7 16-7s14 2 16 7z" fill="#fff"/><circle cx="24" cy="10" r="2.800" fill="#fff"/><path d="M15 26v8" ${st} stroke="#fff" stroke-width="3" opacity=".6"/>`,
  yaprak: `<path d="M8 38C4 18 18 6 42 7c1 24-12 36-30 30z" fill="var(--k)"/><path d="M6 43c6-13 15-21 27-27M17 28l1-9M23 23l10 1M14 33l12 1" ${st} stroke="#fff" stroke-width="2.600" opacity=".9"/>`,
  cip: `<path d="M16 4v6M24 4v6M32 4v6M16 38v6M24 38v6M32 38v6M4 16h6M4 24h6M4 32h6M38 16h6M38 24h6M38 32h6" ${st} stroke="#fff" stroke-width="3"/><rect x="9" y="9" width="30" height="30" rx="6" fill="var(--k)"/><rect x="16" y="16" width="16" height="16" rx="3.500" fill="#fff"/><path d="M21 24h6M24 21v6" ${st} stroke="var(--k)" stroke-width="2.600"/>`,
  tuy: `<path d="M42 5C24 6 12 16 12 32l-2 5 5-2C31 35 41 24 42 5z" fill="var(--k)"/><path d="M6 43C14 28 22 19 35 12M20 24l-1-8M26 19l9 1M16 30h12" ${st} stroke="#fff" stroke-width="2.600" opacity=".9"/>`,
  ampul: `<path d="M24 4a14 14 0 0 1 8 25.500V34H16v-4.500A14 14 0 0 1 24 4z" fill="var(--k)"/><path d="M17 38h14M20 43h8" ${st} stroke="#fff" stroke-width="3.400"/><path d="M19 18l5 5 5-5M24 23v10" ${st} stroke="#fff" stroke-width="2.600"/>`,
  tac: `<path d="M5 14l10 9 9-15 9 15 10-9-4 22H9z" fill="var(--k)" stroke="#fff" stroke-width="2.400" stroke-linejoin="round"/><path d="M9 36h30v5H9z" fill="var(--k)" stroke="#fff" stroke-width="2.400" stroke-linejoin="round"/><circle cx="24" cy="28" r="3.200" fill="#fff"/><circle cx="15" cy="30" r="2.200" fill="#fff"/><circle cx="33" cy="30" r="2.200" fill="#fff"/>`,
  // biçimler
  terazi: `<path d="M24 6v34M14 41h20M8 13h32" ${st} stroke="#fff" stroke-width="3.200"/><path d="M2 28l6.500-14L15 28a6.500 6.500 0 0 1-13 0z" fill="#7fe0a6"/><path d="M33 28l6.500-14L46 28a6.500 6.500 0 0 1-13 0z" fill="#ff7d86"/>`,
  saat: `<circle cx="24" cy="25" r="17" fill="var(--k)"/><circle cx="24" cy="25" r="12.500" fill="#fff"/><path d="M24 17v8l5 4" ${st} stroke="#33285c" stroke-width="3"/><path d="M9 9l5-4M39 9l-5-4" ${st} stroke="#fff" stroke-width="3.400"/>`,
  basamak: `<path d="M5 34h9v8H5zM15 26h9v16h-9zM25 18h9v24h-9zM35 9h9v33h-9z" fill="var(--k)"/><path d="M6 24l10-8 8-2 12-10" ${st} stroke="#fff" stroke-width="3"/>`,
  hedef: `<circle cx="23" cy="25" r="18" fill="var(--k)"/><circle cx="23" cy="25" r="12" fill="#fff"/><circle cx="23" cy="25" r="6" fill="var(--k)"/><path d="M23 25L40 8M36 5v7h7" ${st} stroke="#ffd27a" stroke-width="3.400"/>`,
  goz: `<path d="M3 24q21-25 42 0-21 25-42 0z" fill="#fff"/><circle cx="24" cy="24" r="9.500" fill="var(--k)"/><circle cx="24" cy="24" r="4.500" fill="#1a1236"/><circle cx="21" cy="21" r="2" fill="#fff"/>`,
  simsek: `<path d="M28 3L9 27h12l-4 18 22-27H25z" fill="var(--k)"/>`,
  // jokerler
  buz: `<g ${st} stroke="var(--k)" stroke-width="3.600"><path d="M24 4v40M6.700 14l34.600 20M41.300 14L6.700 34"/><path d="M18 8l6 6 6-6M18 40l6-6 6 6M7 21l8-2-2-8M41 21l-8-2 2-8M7 27l8 2-2 8M41 27l-8 2 2 8" stroke-width="2.800" stroke="#fff"/></g>`,
  karistir: `<path d="M5 14h8c10 0 12 20 22 20h6" ${st} stroke="var(--k)" stroke-width="4.200"/><path d="M5 34h8c3.500 0 6-2.500 8-5.500M27 19c2-3 4.500-5 8-5h6" ${st} stroke="#fff" stroke-width="4.200"/><path d="M36 7l7 7-7 7M36 27l7 7-7 7" ${st} stroke="var(--k)" stroke-width="4"/>`,
  sis: `<path d="M14 28a8 8 0 1 1 2-15.800A11 11 0 0 1 37 15a7 7 0 0 1-1 13z" fill="var(--k)"/><path d="M8 34h26M14 41h28" ${st} stroke="#fff" stroke-width="3.800"/>`,
  cal: `<path d="M4 18c6-5 14-4 20-1 6-3 14-4 20 1-1 11-6 17-13 16-4-.500-6-4-7-4s-3 3.500-7 4C10 35 5 29 4 18z" fill="var(--k)"/><path d="M11 21c3-2 7-1 9 2-3 3-8 2-9-2zM37 21c-3-2-7-1-9 2 3 3 8 2 9-2z" fill="#fff"/><path d="M4 18L1 10M44 18l3-8" ${st} stroke="var(--k)" stroke-width="3"/>`,
  yari: `<circle cx="24" cy="24" r="19" fill="#fff" opacity=".22"/><path d="M24 5a19 19 0 0 1 0 38z" fill="var(--k)"/><path d="M24 5v38" ${st} stroke="#fff" stroke-width="2.600" stroke-dasharray="3 5"/><path d="M12 18l7 12M19 18l-7 12" ${st} stroke="#fff" stroke-width="3"/><path d="M29 25l3.500 4 6-9" ${st} stroke="#fff" stroke-width="3.200"/>`,
  kilit: `<path d="M15 22v-6a9 9 0 0 1 18 0v6" ${st} stroke="#fff" stroke-width="4"/><rect x="9" y="21" width="30" height="22" rx="6" fill="var(--k)"/><path d="M24 29v6" ${st} stroke="#fff" stroke-width="4"/>`,
  alev: `<path d="M25 3c2 9 14 14 14 27a15 15 0 0 1-30 0c0-7 4-10 6-15 2 3 3 5 5 5 0-7 1-12 5-17z" fill="#ff7a3c"/><path d="M25 20c1 6 7 8 7 14a8 8 0 0 1-16 0c0-4 2-6 4-8 1 2 1 3 3 3 0-4 0-6 2-9z" fill="#ffd45e"/>`,
};
export const ikon = (ad, renk, sinif = '') => { const t = document.createElement('i'); t.className = 'qz-ik' + (sinif ? ' ' + sinif : ''); if (renk) t.style.setProperty('--k', renk); t.innerHTML = s(C[ad] || C.kure); return t; };
/** Jokerler: ad, renk, kısa açıklama (basılı tutunca), rakibin gördüğü */
export const JOK = {
  buz: { ad: 'Dondur', r: '#7fd8ff', d: 'Rakibin ekranı 3 saniye buz tutar', o: 'Ekranın dondu! Dokunup kır' },
  karistir: { ad: 'Karıştır', r: '#c08bff', d: 'Rakibin seçenekleri yer değiştirir', o: 'Seçeneklerin yer değiştirdi!' },
  sis: { ad: 'Sis', r: '#b9c6e6', d: 'Rakibin seçeneklerini sis kaplar', o: 'Sis bastı! Parmağınla sil' },
  cal: { ad: 'Çal', r: '#ff8a5c', d: 'Rakip bilirse puanının yarısı senin', o: 'Bilirsen puanının yarısı gidecek!' },
  yari: { ad: 'Yarı yarıya', r: '#7fe0a6', d: 'Senin iki yanlış seçeneğin silinir', o: '' },
};
