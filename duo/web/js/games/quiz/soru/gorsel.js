// Görsel sorular: bayraklar ve resimli bulmacalar. Bütün çizimler bu dosyada, elle yazılmış SVG'dir.
// Kimlik satır sırasıdır: yeni soru yalnız listelerin sonuna eklenir.

const S = (ic, vb = '0 0 64 64') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${ic}</svg>`;
const yildiz = (cx, cy, r, renk, k = 5, ic = .4, a0 = -90) => {
  const p = [];
  for (let i = 0; i < k * 2; i++) { const a = (a0 + i * 180 / k) * Math.PI / 180, q = i % 2 ? r * ic : r; p.push((cx + Math.cos(a) * q).toFixed(1) + ',' + (cy + Math.sin(a) * q).toFixed(1)); }
  return `<polygon points="${p.join(' ')}" fill="${renk}"/>`;
};

/* ---------- Resimler ---------- */
const R = {
  ay: '<circle cx="32" cy="32" r="22" fill="#ffe08a"/><circle cx="42" cy="26" r="19" fill="#2c1d5e"/><circle cx="20" cy="38" r="3" fill="#f0c65c"/><circle cx="28" cy="48" r="2" fill="#f0c65c"/>',
  cicek: '<path d="M32 36v24" stroke="#3fae6a" stroke-width="4" stroke-linecap="round"/><path d="M32 54c8-1 13-5 14-11-8 0-13 4-14 11z" fill="#5fd08a"/><g fill="#ff8fc4"><circle cx="32" cy="13" r="8.5"/><circle cx="43" cy="21" r="8.5"/><circle cx="39" cy="33" r="8.5"/><circle cx="25" cy="33" r="8.5"/><circle cx="21" cy="21" r="8.5"/></g><circle cx="32" cy="24" r="7" fill="#ffd45e"/>',
  canak: '<path d="M6 28h52c0 16-10 26-26 26S6 44 6 28z" fill="#e07a4b"/><path d="M6 28h52l-1 6H7z" fill="#f7a174"/><path d="M22 54h20l2 5H20z" fill="#b85a33"/><path d="M12 40l5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4" stroke="#ffe3c2" stroke-width="2.4" fill="none"/>',
  kale: '<path d="M8 58V20h7v6h6v-6h7v6h8v-6h7v6h6v-6h7v38z" fill="#b9b3c9"/><path d="M8 32h48v4H8z" fill="#958ead"/><path d="M25 58V46a7 7 0 0 1 14 0v12z" fill="#4a3f66"/><path d="M32 20V6" stroke="#6a5e8a" stroke-width="2.4"/><path d="M32 6l13 4-13 5z" fill="#ff6b6b"/><rect x="13" y="40" width="5" height="9" rx="2.5" fill="#6a5e8a"/><rect x="46" y="40" width="5" height="9" rx="2.5" fill="#6a5e8a"/>',
  deniz: '<rect x="4" y="20" width="56" height="36" rx="8" fill="#2f8fd6"/><path d="M4 28q7-9 14 0t14 0 14 0 14 0v10H4z" fill="#5cc3f5"/><path d="M4 38q7-8 14 0t14 0 14 0 14 0" stroke="#d3f3ff" stroke-width="3" fill="none"/><path d="M4 48q7-8 14 0t14 0 14 0 14 0" stroke="#8fd9fb" stroke-width="3" fill="none"/>',
  yildiz: yildiz(32, 33, 27, '#ffc93f', 5, .46) + yildiz(32, 33, 16, '#ffe48f', 5, .46),
  at: '<path d="M18 60c0-14 4-20 6-26l-10 6c-4 2-9-1-8-5L20 16l-1-9 9 5c14 0 26 12 26 30v18z" fill="#a9683a"/><path d="M28 12c16 1 27 13 27 30v18h-7c2-22-4-38-20-48z" fill="#5e3318"/><circle cx="24" cy="22" r="2.6" fill="#2b1508"/><circle cx="10.500" cy="34.500" r="1.600" fill="#2b1508"/>',
  kar: '<g stroke="#a9e6ff" stroke-width="4" stroke-linecap="round" fill="none"><path d="M32 5v54M9 18.500l46 27M55 18.500l-46 27"/><path d="M24 9l8 8 8-8M24 55l8-8 8 8M8 28l11-3-3-11M56 28l-11-3 3-11M8 36l11 3-3 11M56 36l-11 3 3 11" stroke-width="3"/></g>',
  top: '<circle cx="32" cy="32" r="25" fill="#f5f6ff"/><path d="M32 20l11 8-4 13H25l-4-13z" fill="#2d2850"/><path d="M32 7l9 3-9 6-9-6zM56 25l1 10-7 5-2-10zM8 25l-1 10 7 5 2-10zM46 52l-8 5-2-8 8-5zM18 52l8 5 2-8-8-5z" fill="#2d2850"/><circle cx="32" cy="32" r="25" fill="none" stroke="#c9c9e6" stroke-width="2"/>',
  ates: '<path d="M33 4c3 12 19 18 19 36 0 12-9 20-20 20S12 52 12 40c0-9 5-14 8-20 2 4 4 6 6 7 1-9 2-16 7-23z" fill="#ff7a3c"/><path d="M33 26c2 8 10 11 10 20 0 7-5 12-11 12s-11-5-11-12c0-5 3-8 5-11 1 3 2 4 4 5 0-6 1-10 3-14z" fill="#ffd45e"/>',
  bocek: '<path d="M32 14v46" stroke="#1d1630" stroke-width="3"/><ellipse cx="32" cy="38" rx="22" ry="21" fill="#ee4545"/><path d="M32 17v42" stroke="#1d1630" stroke-width="3"/><path d="M16 20a18 14 0 0 1 32 0q-16 8-32 0z" fill="#1d1630"/><g fill="#1d1630"><circle cx="21" cy="33" r="4"/><circle cx="43" cy="33" r="4"/><circle cx="19" cy="46" r="3.600"/><circle cx="45" cy="46" r="3.600"/></g><path d="M25 10l-5-6M39 10l5-6" stroke="#1d1630" stroke-width="2.600" stroke-linecap="round"/><circle cx="26" cy="16" r="2" fill="#fff"/><circle cx="38" cy="16" r="2" fill="#fff"/>',
  kopek: '<path d="M14 12c-8 2-10 14-6 24 3 4 8 2 9-3z" fill="#7a4a27"/><path d="M50 12c8 2 10 14 6 24-3 4-8 2-9-3z" fill="#7a4a27"/><path d="M32 8c14 0 20 10 20 24S44 58 32 58 12 46 12 32 18 8 32 8z" fill="#d99a5b"/><ellipse cx="32" cy="44" rx="12" ry="11" fill="#f6dcb8"/><ellipse cx="32" cy="38" rx="5" ry="3.600" fill="#2b1a12"/><path d="M32 42v5m-6 1q6 5 12 0" stroke="#2b1a12" stroke-width="2.200" fill="none" stroke-linecap="round"/><circle cx="23" cy="28" r="3.200" fill="#2b1a12"/><circle cx="41" cy="28" r="3.200" fill="#2b1a12"/><path d="M29 50h6v5a3 3 0 0 1-6 0z" fill="#ff7f97"/>',
  balik: '<path d="M46 32l14-13c2 8 2 18 0 26z" fill="#ff8a3c"/><path d="M4 32c8-14 20-18 30-16s14 9 16 16c-2 7-6 14-16 16S12 46 4 32z" fill="#ffa94d"/><path d="M28 16c4-8 12-8 16-6-3 3-4 6-4 9zM30 48c3 6 9 7 13 5-3-2-4-4-4-7z" fill="#ff8a3c"/><path d="M22 20c5 7 5 17 0 24" stroke="#fff3df" stroke-width="3.400" fill="none"/><circle cx="14" cy="29" r="3.200" fill="#2b1a12"/><circle cx="13" cy="28" r="1" fill="#fff"/>',
  kilic: '<path d="M56 6L26 40l-5-5L52 8z" fill="#dfe8f5"/><path d="M56 6L26 40l-2.500-2.500z" fill="#a9b7d1"/><path d="M12 32l20 20-4 3-19-19z" fill="#ffc93f"/><path d="M20 40l5 5-12 14-7-7z" fill="#8a4f2b"/><circle cx="8" cy="57" r="4.500" fill="#ffc93f"/>',
  ayi: '<circle cx="14" cy="16" r="9" fill="#8a5a36"/><circle cx="50" cy="16" r="9" fill="#8a5a36"/><circle cx="14" cy="16" r="4.500" fill="#d9a878"/><circle cx="50" cy="16" r="4.500" fill="#d9a878"/><circle cx="32" cy="34" r="24" fill="#a06b42"/><ellipse cx="32" cy="43" rx="12" ry="9.500" fill="#e8c49a"/><ellipse cx="32" cy="38" rx="4.600" ry="3.400" fill="#2b1a12"/><path d="M32 41v4m-5 1q5 4 10 0" stroke="#2b1a12" stroke-width="2" fill="none"/><circle cx="22" cy="29" r="3" fill="#2b1a12"/><circle cx="42" cy="29" r="3" fill="#2b1a12"/>',
  dis: '<path d="M32 12c6-6 22-6 22 10 0 12-6 16-7 27-1 11-9 12-10 1-1-7-2-9-5-9s-4 2-5 9c-1 11-9 10-10-1-1-11-7-15-7-27 0-16 16-16 22-10z" fill="#fbfdff"/><path d="M47 49c1-11 7-15 7-27 0-8-4-12-9-13 4 14 0 26-3 37z" fill="#cfdcf0"/><path d="M18 20c1-4 4-5 7-5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>',
  firca: '<path d="M8 50l28-28 8 8-28 28c-6 5-13-2-8-8z" fill="#4ab7f0"/><path d="M36 22l6-6c8-8 18 2 10 10l-8 4z" fill="#2f8fd6"/><path d="M30 15l9-10 4 4-9 10zM37 9l5-6 4 4-5 6z" fill="#fff"/><path d="M27 18L43 2l4 4-16 16z" fill="#eafaff"/><path d="M30 17l12-12M33 20L45 8" stroke="#9fd8f5" stroke-width="1.600"/>',
  goz: '<path d="M3 32q29-34 58 0-29 34-58 0z" fill="#fff"/><path d="M3 32q29-34 58 0-29 34-58 0z" fill="none" stroke="#33285c" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="#3aa0e0"/><circle cx="32" cy="32" r="6.500" fill="#1a1236"/><circle cx="28" cy="28" r="3" fill="#fff"/>',
  damla: '<path d="M32 4c8 14 20 23 20 37a20 20 0 0 1-40 0C12 27 24 18 32 4z" fill="#46b6f2"/><path d="M20 40c0 7 4 12 10 13" stroke="#d6f3ff" stroke-width="4" stroke-linecap="round" fill="none"/>',
  kus: '<path d="M8 26l-7 4 8 4z" fill="#ffb03a"/><path d="M8 28C8 16 18 10 28 13c10 3 13 12 22 14l12-4c-1 14-12 30-30 30C16 53 8 42 8 28z" fill="#59b8f0"/><path d="M26 32c8-4 18-2 22 4-3 10-16 13-22 6z" fill="#2f86cc"/><path d="M12 38c4 9 12 13 20 13-6-2-13-7-14-15z" fill="#d9f2ff"/><circle cx="18" cy="24" r="3" fill="#16122b"/><path d="M28 53v7M35 53v7" stroke="#ffb03a" stroke-width="2.600"/>',
  ada: '<rect x="2" y="44" width="60" height="16" rx="8" fill="#3aa5e6"/><path d="M12 48q20-16 40 0z" fill="#f7d58b"/><path d="M32 44q4-14 0-26" stroke="#8a5a36" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M32 18c-8-8-18-4-20 4 8-3 14-3 20-4zM32 18c8-8 18-4 20 4-8-3-14-3-20-4zM32 18c-9-1-14 6-12 13 4-7 8-9 12-13zM32 18c9-1 14 6 12 13-4-7-8-9-12-13z" fill="#4cc27a"/><path d="M6 52q7-4 13 0t13 0 13 0 13 0" stroke="#c6efff" stroke-width="2.400" fill="none"/>',
  yonca: '<path d="M32 34q2 14 12 24" stroke="#2f8a4e" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#4cc27a"><path d="M32 32C18 34 8 24 14 16s16-2 18 16zM32 32c14 2 24-8 18-16s-16-2-18 16z" transform="translate(0 -4)"/><path d="M32 30C18 28 8 38 14 46s16 2 18-16zM32 30c14-2 24 8 18 16s-16 2-18-16z"/></g>',
  aslan: '<g fill="#c96f1e">' + Array.from({ length: 12 }, (_, i) => `<circle cx="${(32 + 21 * Math.cos(i * Math.PI / 6)).toFixed(1)}" cy="${(33 + 21 * Math.sin(i * Math.PI / 6)).toFixed(1)}" r="8.500"/>`).join('') + '</g><circle cx="32" cy="33" r="19" fill="#ffc25a"/><ellipse cx="32" cy="42" rx="9" ry="7" fill="#fff0cf"/><path d="M28 36h8l-4 5z" fill="#5a2c10"/><path d="M32 41v3m-5 1q5 4 10 0" stroke="#5a2c10" stroke-width="2" fill="none"/><circle cx="24" cy="29" r="2.800" fill="#2b1508"/><circle cx="40" cy="29" r="2.800" fill="#2b1508"/>',
  agiz: '<path d="M4 30c8-10 16-16 22-14 3 1 4 2 6 2s3-1 6-2c6-2 14 4 22 14-6 14-16 22-28 22S10 44 4 30z" fill="#ef4b63"/><path d="M12 30c8-4 32-4 40 0-6 9-12 13-20 13s-14-4-20-13z" fill="#5a1024"/><path d="M15 29.500c8-3 26-3 34 0l-2 4H17z" fill="#fff"/><path d="M22 40c4-4 16-4 20 0-6 4-14 4-20 0z" fill="#ff8ea0"/>',
  kaplumbaga: '<ellipse cx="55" cy="36" rx="8" ry="7" fill="#7ed08a"/><path d="M10 48h10v9H12zM38 48h10v9h-8z" fill="#7ed08a"/><path d="M4 48C4 28 14 16 28 16s24 12 24 32z" fill="#3f8f57"/><path d="M28 20l9 7-3 11H22l-3-11zM11 44l8-6 5 8M45 44l-8-6-5 8" fill="#6cc07e" stroke="#2c6b3f" stroke-width="2"/><rect x="2" y="44" width="52" height="7" rx="3.500" fill="#d9b45f"/><circle cx="58" cy="34" r="1.800" fill="#1b2b1f"/>',
  kalp: '<path d="M32 56C10 40 4 30 6 20 9 8 25 6 32 18 39 6 55 8 58 20c2 10-4 20-26 36z" fill="#ff5c7a"/><path d="M14 24c0-6 5-9 10-8" stroke="#ffc1cd" stroke-width="4" stroke-linecap="round" fill="none"/>',
  adam: '<path d="M8 60c0-14 10-21 24-21s24 7 24 21z" fill="#4c6fd8"/><path d="M26 34h12v10l-6 5-6-5z" fill="#e9b48c"/><circle cx="32" cy="22" r="14" fill="#f7c9a3"/><path d="M17 22C15 8 26 4 34 5c10 1 15 8 13 17-3-6-8-8-14-8-6 1-12 2-16 8z" fill="#4a2b18"/><circle cx="26" cy="24" r="2" fill="#2b1a12"/><circle cx="38" cy="24" r="2" fill="#2b1a12"/><path d="M27 30q5 4 10 0" stroke="#2b1a12" stroke-width="2" fill="none" stroke-linecap="round"/>',
  orumcek: '<g stroke="#2a2146" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M24 30L10 22 4 30M24 34L8 34 3 44M25 38L12 46 10 57M28 42l-7 10 3 8M40 30l14-8 6 8M40 34h16l5 10M39 38l13 8 2 11M36 42l7 10-3 8"/></g><circle cx="32" cy="24" r="9" fill="#4b3d7a"/><ellipse cx="32" cy="38" rx="12" ry="13" fill="#3a2d63"/><path d="M28 34h8l-3 5 3 5h-8l3-5z" fill="#ff5c5c"/><circle cx="28.500" cy="22" r="2.600" fill="#fff"/><circle cx="35.500" cy="22" r="2.600" fill="#fff"/>',
  yarasa: '<path d="M32 22l-4-8-3 7C18 12 8 12 2 18c6 2 7 8 6 14 5-3 9-1 11 4 4-3 8-1 13 8 5-9 9-11 13-8 2-5 6-7 11-4-1-6 0-12 6-14-6-6-16-6-23 3l-3-7z" fill="#5a4a92"/><circle cx="29" cy="25" r="1.900" fill="#ffe27a"/><circle cx="35" cy="25" r="1.900" fill="#ffe27a"/>',
  tac: '<path d="M6 48L4 18l14 12L32 8l14 22 14-12-2 30z" fill="#ffc93f"/><path d="M6 48h52v8H6z" fill="#e39b1d"/><circle cx="4" cy="17" r="4" fill="#ff6b8a"/><circle cx="32" cy="8" r="4.500" fill="#59c8f5"/><circle cx="60" cy="17" r="4" fill="#ff6b8a"/><circle cx="32" cy="40" r="5" fill="#ff5c7a"/><circle cx="17" cy="42" r="3" fill="#59c8f5"/><circle cx="47" cy="42" r="3" fill="#59c8f5"/>',
  gemi: '<path d="M14 24h34v14H14z" fill="#f4f6ff"/><path d="M18 10h7v14h-7zM29 10h7v14h-7zM40 10h7v14h-7z" fill="#ff9d3c"/><path d="M18 10h7v4h-7zM29 10h7v4h-7zM40 10h7v4h-7z" fill="#22203c"/><path d="M4 36h56l-8 18H12z" fill="#2b2f55"/><path d="M6 41h52l-2 4H8z" fill="#d94b4b"/><g fill="#7cc6ee"><circle cx="20" cy="31" r="2.200"/><circle cx="28" cy="31" r="2.200"/><circle cx="36" cy="31" r="2.200"/><circle cx="44" cy="31" r="2.200"/></g><path d="M2 56q7-6 15 0t15 0 15 0 15 0" stroke="#58bdf2" stroke-width="4" fill="none"/>',
  buzdagi: '<path d="M10 36L22 10l9 9 8-13 15 30z" fill="#e9f8ff"/><path d="M39 6l15 30H40l-6-12z" fill="#b5e0f5"/><path d="M4 36h56v4c-6 12-16 20-26 21C22 58 10 50 4 40z" fill="#4f9fd4" opacity=".75"/><path d="M2 37q7-5 15 0t15 0 15 0 15 0" stroke="#d6f4ff" stroke-width="3" fill="none"/>',
  ayakkabi: '<path d="M6 20c10 2 18 10 26 18 8 6 22 6 26 14 1 4-1 6-4 6H34c-8 0-12-10-20-16v18h-5C9 46 4 34 6 20z" fill="#9fe3ff"/><path d="M8 24c10 4 16 12 24 19 7 6 18 6 24 9" stroke="#fff" stroke-width="3" fill="none"/><path d="M30 38l4-6 5 5 6-2-2 8z" fill="#ff9ccb"/>',
  kabak: '<path d="M30 18c0-6 2-10 8-12l2 4c-4 2-5 4-5 9z" fill="#4b8a45"/><ellipse cx="16" cy="38" rx="12" ry="18" fill="#f08a24"/><ellipse cx="48" cy="38" rx="12" ry="18" fill="#f08a24"/><ellipse cx="24" cy="38" rx="12" ry="20" fill="#ff9f3a"/><ellipse cx="40" cy="38" rx="12" ry="20" fill="#ff9f3a"/><ellipse cx="32" cy="38" rx="10" ry="21" fill="#ffb55c"/>',
  elma: '<path d="M32 18c8-8 24-4 24 14 0 14-10 26-17 26-4 0-4-2-7-2s-3 2-7 2C18 58 8 46 8 32c0-18 16-22 24-14z" fill="#ee4545"/><path d="M32 18c0-6 1-9 4-13" stroke="#6b3d1f" stroke-width="3.400" stroke-linecap="round" fill="none"/><path d="M35 13c5-8 13-8 17-6-3 7-10 10-17 6z" fill="#5fc56f"/><path d="M15 32c0-6 3-9 7-10" stroke="#ffb3b3" stroke-width="4" stroke-linecap="round" fill="none"/>',
  gozluk: '<g fill="#d9f2ff" stroke="#2a2146" stroke-width="4"><circle cx="17" cy="34" r="12.500"/><circle cx="47" cy="34" r="12.500"/></g><path d="M29 32q3-4 6 0M5 30L2 22M59 30l3-8" stroke="#2a2146" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M11 31l6-6M41 31l6-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  simsek: '<path d="M37 3L12 36h16l-6 25 29-37H34z" fill="#ffd23f"/><path d="M37 3L12 36h5L34 10z" fill="#fff0a8"/>',
  yuzuk: '<circle cx="32" cy="38" r="19" fill="none" stroke="#ffc93f" stroke-width="8"/><path d="M17 27a19 19 0 0 1 14-8" stroke="#fff2b8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 46c4 6 14 9 23 4" stroke="#c67a14" stroke-width="2.500" fill="none" stroke-dasharray="3 2.500"/>',
  dag: '<path d="M2 58L24 18l8 6 8-6 22 40z" fill="#5a4a72"/><path d="M24 18l8 6 8-6 6 11-6 4-4-4-4 7-5-6-6 3z" fill="#ff7a3c"/><path d="M28 14c-6-4-2-10 4-10 7-1 12 5 7 10z" fill="#a99cc2"/>',
  bal: '<path d="M12 22h40v30c0 5-4 8-8 8H20c-4 0-8-3-8-8z" fill="#ffb42e"/><path d="M8 14h48v9H8z" fill="#8a5a36"/><path d="M12 24h40v5c-4 0-3 8-7 8s-3-6-7-6-3 12-8 12-3-10-7-10-3 5-6 5-2-8-5-8z" fill="#ffe08a"/><path d="M32 38l6 3.500v7L32 52l-6-3.500v-7z" fill="#8a5a36" opacity=".55"/>',
  saat: '<circle cx="32" cy="32" r="26" fill="#7a5cd6"/><circle cx="32" cy="32" r="21" fill="#fdf8ff"/><path d="M32 18v14l9 7" stroke="#33285c" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g fill="#7a5cd6"><circle cx="32" cy="14" r="1.800"/><circle cx="50" cy="32" r="1.800"/><circle cx="32" cy="50" r="1.800"/><circle cx="14" cy="32" r="1.800"/></g>',
  kule: '<path d="M22 58l3-34h14l3 34z" fill="#d9c7a6"/><path d="M32 58l0-34h7l3 34z" fill="#bca680"/><path d="M19 24h26v-6H19z" fill="#a88e66"/><path d="M32 2l12 16H20z" fill="#5272c9"/><path d="M29 58V48a3 3 0 0 1 6 0v10z" fill="#5b4a30"/><rect x="30" y="32" width="4.500" height="8" rx="2.200" fill="#5b4a30"/>',
  balina: '<path d="M4 38c0-14 12-20 24-20 14 0 20 9 24 9 3 0 3-7-2-12 6-1 9 3 10 6 1-3 1-5 2-7 3 9-1 18-5 23-5 9-14 17-28 17C12 54 4 48 4 38z" fill="#f4f7ff"/><path d="M4 42c6 6 20 8 34 6-4 4-10 6-15 6C12 54 5 49 4 42z" fill="#c3d2ea"/><circle cx="16" cy="36" r="2.600" fill="#22203c"/><path d="M22 15c0-6-5-7-9-6M23 15c0-6 5-7 9-6" stroke="#6fc9f5" stroke-width="3" fill="none" stroke-linecap="round"/>',
  tilki: '<path d="M6 8l16 10h20L58 8l-2 26-24 24L8 34z" fill="#f5832f"/><path d="M8 34l24 24 24-24-14 2-10 8-10-8z" fill="#fff4e6"/><path d="M10 13l9 7-8 7zM54 13l-9 7 8 7z" fill="#5a2c10"/><circle cx="22" cy="32" r="2.800" fill="#2b1508"/><circle cx="42" cy="32" r="2.800" fill="#2b1508"/><circle cx="32" cy="55" r="3.600" fill="#2b1508"/>',
  gul: '<path d="M32 34v26" stroke="#3a9a5a" stroke-width="4" stroke-linecap="round"/><path d="M32 52c-9 0-13-4-15-10 9-1 14 4 15 10z" fill="#5fc56f"/><circle cx="32" cy="22" r="18" fill="#e0344e"/><path d="M18 18c6-8 22-8 28 0-2 12-8 18-14 20-6-2-12-8-14-20z" fill="#ff5c73"/><path d="M25 18c3-5 11-5 14 0 0 6-3 9-7 10-4-1-7-4-7-10z" fill="#c8213c"/><path d="M29 19c1-2 5-2 6 0-1 3-2 4-3 4s-2-1-3-4z" fill="#ff8a9a"/>',
  degirmen: '<path d="M23 60l4-32h10l4 32z" fill="#f1e2c4"/><path d="M32 60V28h5l4 32z" fill="#d3bd93"/><path d="M25 28a7 7 0 0 1 14 0z" fill="#b5533c"/><g fill="#fff" stroke="#8a6a44" stroke-width="2"><path d="M32 26L14 4l-7 6 22 18zM32 26l22-18-6-7-18 22zM32 26l18 22 7-6-22-18zM32 26L10 44l6 7 18-22z"/></g><circle cx="32" cy="26" r="3.600" fill="#8a6a44"/><path d="M29 60V50a3 3 0 0 1 6 0v10z" fill="#6b4a2b"/>',
  buyutec: '<path d="M40 40l18 18" stroke="#8a4f2b" stroke-width="8" stroke-linecap="round"/><circle cx="26" cy="26" r="20" fill="#cdeffc" stroke="#ffc93f" stroke-width="5"/><path d="M15 24c1-6 5-10 11-10" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>',
  yatak: '<path d="M4 16h6v42H4zM54 30h6v28h-6z" fill="#8a5a36"/><path d="M8 40h48v12H8z" fill="#e8e6f7"/><path d="M22 30h30a6 6 0 0 1 6 6v10H22z" fill="#7a5cd6"/><path d="M22 36h36M34 30v16M46 30v16" stroke="#a58bff" stroke-width="2.400"/><rect x="9" y="30" width="16" height="10" rx="5" fill="#fff"/>',
  armut: '<path d="M32 14c8 0 8 8 10 15 3 7 10 9 10 18S42 60 32 60 12 56 12 47s7-11 10-18c2-7 2-15 10-15z" fill="#b8d24a"/><path d="M32 15c0-5 1-8 4-11" stroke="#6b3d1f" stroke-width="3.400" stroke-linecap="round" fill="none"/><path d="M35 11c4-6 11-6 14-4-3 6-9 8-14 4z" fill="#5fc56f"/><path d="M19 46c0-5 4-7 6-10" stroke="#eef7b0" stroke-width="4" stroke-linecap="round" fill="none"/>',
  duman: '<path d="M18 58c-10 0-14-12-6-16-6-8 4-18 12-13 0-12 18-14 20-3 10-2 14 10 7 15 6 5 2 17-8 17z" fill="#9d97b5"/><path d="M20 52c-6 0-7-6-2-9M30 28c0-6 8-8 11-2" stroke="#d7d3e6" stroke-width="3.400" fill="none" stroke-linecap="round"/>',
  tas: '<path d="M8 46l6-18 14-12 18 4 12 16-4 16-18 6-20-2z" fill="#8d8aa0"/><path d="M14 28l14-12 18 4-10 12z" fill="#b9b6cb"/><path d="M36 32l10-12 12 16-4 16z" fill="#6d6a82"/>',
  karpuz: '<path d="M4 22h56a28 28 0 0 1-56 0z" fill="#3a9a5a"/><path d="M8 22h48a24 24 0 0 1-48 0z" fill="#e6f7c8"/><path d="M11 22h42a21 21 0 0 1-42 0z" fill="#ff5566"/><g fill="#2b1508"><ellipse cx="22" cy="29" rx="1.700" ry="2.700"/><ellipse cx="32" cy="34" rx="1.700" ry="2.700"/><ellipse cx="42" cy="29" rx="1.700" ry="2.700"/><ellipse cx="32" cy="26" rx="1.700" ry="2.700"/></g>',
  koltuk: '<path d="M16 10h32a6 6 0 0 1 6 6v24H10V16a6 6 0 0 1 6-6z" fill="#d85a7a"/><path d="M4 30a6 6 0 0 1 12 0v12h32V30a6 6 0 0 1 12 0v18a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#b83f60"/><rect x="15" y="34" width="34" height="11" rx="4" fill="#f58aa4"/><path d="M12 54h6v6h-6zM46 54h6v6h-6z" fill="#6b3d1f"/>',
  yilan: '<path d="M12 54h32c12 0 12-15 0-15H24c-12 0-12-15 0-15h12" stroke="#3f9c57" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M12 54h32c12 0 12-15 0-15H24c-12 0-12-15 0-15h12" stroke="#9fe07e" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="4 7"/><path d="M34 16h12c8 0 10 5 10 8s-3 8-10 8H34z" fill="#3f9c57"/><circle cx="46" cy="21" r="2.600" fill="#fff36b"/><path d="M56 24h6m-2-2l3-2m-3 6l3 2" stroke="#ff5c5c" stroke-width="2" fill="none"/>',
  kitap: '<path d="M4 14c10-4 20-3 28 3v40c-8-6-18-7-28-3z" fill="#fff8e8"/><path d="M60 14c-10-4-20-3-28 3v40c8-6 18-7 28-3z" fill="#f0e2c2"/><path d="M4 54c10-4 20-3 28 3 8-6 18-7 28-3v5c-10-3-20-2-28 2-8-4-18-5-28-2z" fill="#b0503a"/><path d="M10 22c6-1 11 0 16 3M10 30c6-1 11 0 16 3M10 38c6-1 11 0 16 3M38 25c5-3 10-4 16-3M38 33c5-3 10-4 16-3M38 41c5-3 10-4 16-3" stroke="#b9a582" stroke-width="2.200" fill="none"/>',
  gunes: '<g stroke="#ffb52e" stroke-width="5" stroke-linecap="round">' + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${(32 + 22 * Math.cos(a)).toFixed(1)} ${(32 + 22 * Math.sin(a)).toFixed(1)}L${(32 + 28 * Math.cos(a)).toFixed(1)} ${(32 + 28 * Math.sin(a)).toFixed(1)}"/>`; }).join('') + '</g><circle cx="32" cy="32" r="16" fill="#ffd23f"/><circle cx="27" cy="27" r="5" fill="#fff2ab"/>',
  kapi: '<path d="M10 60V6h40v54z" fill="#6b3d1f"/><path d="M15 60V11h30v49z" fill="#b5713c"/><path d="M20 16h8v16h-8zM32 16h8v16h-8zM20 38h8v16h-8zM32 38h8v16h-8z" fill="#8a5026"/><circle cx="41" cy="36" r="2.800" fill="#ffd23f"/><path d="M4 58h52v4H4z" fill="#4a2b18"/>',
  agac: '<path d="M27 40h10v20H27z" fill="#8a5a36"/><circle cx="20" cy="30" r="14" fill="#3f9c57"/><circle cx="44" cy="30" r="14" fill="#3f9c57"/><circle cx="32" cy="18" r="15" fill="#5cc078"/><circle cx="32" cy="32" r="13" fill="#4cb068"/>',
  para: '<circle cx="32" cy="32" r="26" fill="#ffc93f"/><circle cx="32" cy="32" r="20" fill="none" stroke="#d98f17" stroke-width="3"/><path d="M27 18v28c10 0 15-5 15-13M21 32l17-9M21 39l17-9" stroke="#a8650b" stroke-width="4" fill="none" stroke-linecap="round"/>',
  kelebek: '<path d="M31 32C18 6 2 8 4 24c1 9 14 12 27 8zM33 32C46 6 62 8 60 24c-1 9-14 12-27 8z" fill="#ff9d3c"/><path d="M31 34C16 32 8 42 14 52c6 8 16-2 17-18zM33 34c15-2 23 8 17 18-6 8-16-2-17-18z" fill="#ff6f9c"/><circle cx="14" cy="22" r="4" fill="#fff0c9"/><circle cx="50" cy="22" r="4" fill="#fff0c9"/><path d="M32 22v26" stroke="#2a2146" stroke-width="5" stroke-linecap="round"/><path d="M32 22c-1-7-5-10-9-11M32 22c1-7 5-10 9-11" stroke="#2a2146" stroke-width="2.200" fill="none"/>',
  sehir: '<path d="M4 58V32h12v26zM18 58V16h14v42zM34 58V26h12v32zM48 58V38h12v20z" fill="#5272c9"/><path d="M25 16V6" stroke="#5272c9" stroke-width="3"/><g fill="#ffe27a"><path d="M7 37h3v4H7zM11 45h3v4h-3zM21 22h3v4h-3zM27 22h3v4h-3zM21 32h3v4h-3zM27 40h3v4h-3zM37 32h3v4h-3zM42 40h3v4h-3zM52 44h3v4h-3z"/></g>',
  bas: '<path d="M14 34C12 16 22 6 34 6c14 0 22 10 20 22-1 8-6 11-6 18v14H26v-8h-7c-3 0-4-2-3-5l1-5-5-2c-1-1 0-3 2-6z" fill="#f7c9a3"/><path d="M22 14c8-10 34-8 32 14-1 8-6 11-6 18-4-2-4-8-3-13-6-3-6-9-4-13-6 2-14 0-19-6z" fill="#4a2b18"/><circle cx="23" cy="29" r="2.200" fill="#2b1a12"/>',
};

const kutu = ad => `<i class="qz-rs">${S(R[ad])}</i>`;
const arti = '<b class="qz-arti">+</b>';

/* ---------- Bayraklar (90x60) ---------- */
const yatay = (...r) => r.map((c, i) => `<rect y="${(60 / r.length * i).toFixed(2)}" width="90" height="${(60 / r.length + .3).toFixed(2)}" fill="${c}"/>`).join('');
const dikey = (...r) => r.map((c, i) => `<rect x="${(90 / r.length * i).toFixed(2)}" width="${(90 / r.length + .3).toFixed(2)}" height="60" fill="${c}"/>`).join('');
const hac = (z, a, b) => `<rect width="90" height="60" fill="${z}"/><path d="M0 30h90M32 0v60" stroke="${a}" stroke-width="${b ? 15 : 11}"/>` + (b ? `<path d="M0 30h90M32 0v60" stroke="${b}" stroke-width="7.500"/>` : '');
const zemin = c => `<rect width="90" height="60" fill="${c}"/>`;
const B = {
  Japonya: zemin('#fff') + '<circle cx="45" cy="30" r="18" fill="#bc002d"/>',
  Fransa: dikey('#1f3f94', '#fff', '#e1303d'),
  İtalya: dikey('#0a8f45', '#fff', '#d02a35'),
  Almanya: yatay('#111', '#d90000', '#ffce00'),
  İsveç: hac('#0b69a8', '#fecc02'),
  Danimarka: hac('#c8102e', '#fff'),
  Finlandiya: hac('#fff', '#063a86'),
  Norveç: hac('#ba0c2f', '#fff', '#00205b'),
  İsviçre: zemin('#d8232a') + '<path d="M45 12v36M27 30h36" stroke="#fff" stroke-width="11"/>',
  Ukrayna: yatay('#0057b7', '#ffd700'),
  Azerbaycan: yatay('#00a3dd', '#e4002b', '#3f9c35') + '<circle cx="43" cy="30" r="8" fill="#fff"/><circle cx="45.500" cy="30" r="6.600" fill="#e4002b"/>' + yildiz(52, 30, 4.6, '#fff', 8, .5),
  Yunanistan: Array.from({ length: 9 }, (_, i) => `<rect y="${(i * 6.667).toFixed(2)}" width="90" height="6.800" fill="${i % 2 ? '#fff' : '#0d5eaf'}"/>`).join('') + '<rect width="33.300" height="33.300" fill="#0d5eaf"/><path d="M16.700 0v33.300M0 16.700h33.300" stroke="#fff" stroke-width="6.700"/>',
  Bangladeş: zemin('#006a4e') + '<circle cx="40" cy="30" r="17" fill="#f42a41"/>',
  Vietnam: zemin('#da251d') + yildiz(45, 31, 17, '#ffff00', 5, .382),
  Çin: zemin('#de2910') + yildiz(16, 16, 10, '#ffde00', 5, .382) + yildiz(31, 6, 3.4, '#ffde00', 5, .382) + yildiz(37, 13, 3.4, '#ffde00', 5, .382) + yildiz(37, 22, 3.4, '#ffde00', 5, .382) + yildiz(31, 29, 3.4, '#ffde00', 5, .382),
  Somali: zemin('#4189dd') + yildiz(45, 31, 14, '#fff', 5, .382),
  Fas: zemin('#c1272d') + '<path d="M45 14l9.600 29.600L29.300 25.300h31.400L35.400 43.600z" fill="none" stroke="#006233" stroke-width="3"/>',
  Pakistan: zemin('#01411c') + '<rect width="22.500" height="60" fill="#fff"/><circle cx="56" cy="30" r="16" fill="#fff"/><circle cx="61" cy="26" r="14" fill="#01411c"/>' + yildiz(66, 20, 5.5, '#fff', 5, .4, -50),
  Tunus: zemin('#e70013') + '<circle cx="45" cy="30" r="15" fill="#fff"/><circle cx="45" cy="30" r="11" fill="#e70013"/><circle cx="48.500" cy="30" r="8.800" fill="#fff"/>' + yildiz(50, 30, 6, '#e70013', 5, .4, -180),
  Türkiye: zemin('#e30a17') + '<circle cx="33" cy="30" r="15" fill="#fff"/><circle cx="37" cy="30" r="12" fill="#e30a17"/>' + yildiz(53, 30, 7.5, '#fff', 5, .382, -180),
  Estonya: yatay('#0072ce', '#111', '#fff'),
  Hollanda: yatay('#ae1c28', '#fff', '#21468b'),
  Bulgaristan: yatay('#fff', '#00966e', '#d62612'),
  Belçika: dikey('#111', '#fdda24', '#ef3340'),
  İrlanda: dikey('#169b62', '#fff', '#ff883e'),
  Çekya: yatay('#fff', '#d7141a') + '<path d="M0 0l45 30L0 60z" fill="#11457e"/>',
  Bahamalar: yatay('#00778b', '#ffc72c', '#00778b') + '<path d="M0 0l45 30L0 60z" fill="#111"/>',
  Jamaika: '<rect width="90" height="60" fill="#009b3a"/><path d="M0 0l45 30L0 60zM90 0L45 30l45 30z" fill="#111"/><path d="M0 0l90 60M90 0L0 60" stroke="#fed100" stroke-width="10"/>',
  Nijerya: dikey('#008751', '#fff', '#008751'),
  Peru: dikey('#d91023', '#fff', '#d91023'),
  Litvanya: yatay('#fdb913', '#006a44', '#c1272d'),
  Laos: '<rect width="90" height="60" fill="#002868"/><path d="M0 0h90v15H0zM0 45h90v15H0z" fill="#ce1126"/><circle cx="45" cy="30" r="12" fill="#fff"/>',
};

/* zorluk, ülke, üç yanlış */
const BAYRAK = [
  [1, 'Japonya', 'Güney Kore', 'Çin', 'Vietnam'], [1, 'Fransa', 'Hollanda', 'Rusya', 'Belçika'], [1, 'İtalya', 'İrlanda', 'Meksika', 'Macaristan'],
  [1, 'Almanya', 'Belçika', 'İspanya', 'Avusturya'], [1, 'İsveç', 'Finlandiya', 'Danimarka', 'Ukrayna'], [2, 'Danimarka', 'İsviçre', 'Norveç', 'Avusturya'],
  [2, 'Finlandiya', 'İsveç', 'İzlanda', 'Yunanistan'], [2, 'Norveç', 'İzlanda', 'Danimarka', 'İngiltere'], [1, 'İsviçre', 'Danimarka', 'Avusturya', 'Gürcistan'],
  [1, 'Ukrayna', 'İsveç', 'Romanya', 'Kazakistan'], [1, 'Azerbaycan', 'Özbekistan', 'Türkmenistan', 'Bulgaristan'], [1, 'Yunanistan', 'Finlandiya', 'Uruguay', 'İsrail'],
  [3, 'Bangladeş', 'Japonya', 'Portekiz', 'Pakistan'], [2, 'Vietnam', 'Çin', 'Fas', 'Kuzey Kore'], [1, 'Çin', 'Vietnam', 'Japonya', 'Kırgızistan'],
  [3, 'Somali', 'Kazakistan', 'Arjantin', 'Mikronezya'], [2, 'Fas', 'Tunus', 'Vietnam', 'Türkiye'], [2, 'Pakistan', 'Suudi Arabistan', 'Cezayir', 'Türkmenistan'],
  [2, 'Tunus', 'Türkiye', 'Fas', 'Azerbaycan'], [3, 'Estonya', 'Letonya', 'Litvanya', 'Finlandiya'], [2, 'Hollanda', 'Fransa', 'Rusya', 'Hırvatistan'],
  [2, 'Bulgaristan', 'Macaristan', 'İtalya', 'İran'], [2, 'Belçika', 'Almanya', 'Romanya', 'Fransa'], [2, 'İrlanda', 'İtalya', 'Hindistan', 'Portekiz'],
  [2, 'Çekya', 'Slovakya', 'Polonya', 'Slovenya'], [3, 'Bahamalar', 'Güney Afrika', 'Küba', 'Barbados'], [2, 'Jamaika', 'Güney Afrika', 'Etiyopya', 'Brezilya'],
  [3, 'Nijerya', 'İrlanda', 'Pakistan', 'Suudi Arabistan'], [2, 'Peru', 'Kanada', 'Avusturya', 'Danimarka'], [3, 'Litvanya', 'Letonya', 'Bolivya', 'Kolombiya'],
  [3, 'Laos', 'Tayland', 'Kamboçya', 'Japonya'],
];

/* zorluk, tür, resimler, doğru, üç yanlış, bilgi */
const BULMACA = [
  [1, 'Bu ne?', 'ay cicek', 'Ayçiçeği', 'Yıldız çiçeği', 'Gelincik', 'Gece kuşu'],
  [1, 'Hangi şehrimiz?', 'canak kale', 'Çanakkale', 'Kırıkkale', 'Çankırı', 'Kütahya'],
  [1, 'Bu ne?', 'deniz yildiz', 'Denizyıldızı', 'Kutup Yıldızı', 'Denizanası', 'Yıldız Savaşları'],
  [1, 'Bu ne?', 'deniz at', 'Denizatı', 'Su aygırı', 'Deniz aslanı', 'Yarış atı'],
  [1, 'Bu ne?', 'kar top', 'Kartopu', 'Kardan adam', 'Kar küresi', 'Buz hokeyi'],
  [1, 'Bu ne?', 'ates bocek', 'Ateş böceği', 'Uğur böceği', 'Ağustos böceği', 'Yer fıstığı'],
  [1, 'Bu ne?', 'kopek balik', 'Köpek balığı', 'Yunus', 'Kedi balığı', 'Ayı balığı'],
  [1, 'Bu ne?', 'kilic balik', 'Kılıç balığı', 'Testere balığı', 'Kılıç kını', 'Olta'],
  [2, 'Bu ne?', 'ayi balik', 'Ayı balığı', 'Köpek balığı', 'Kutup ayısı', 'Bal ayısı', 'Fokların halk arasındaki adıdır.'],
  [1, 'Bu ne?', 'dis firca', 'Diş fırçası', 'Saç fırçası', 'Diş macunu', 'Boya fırçası'],
  [1, 'Bu ne?', 'goz damla', 'Gözyaşı', 'Göz kırpma', 'Gözlük', 'Yağmur'],
  [2, 'Hangi tatil yeri?', 'kus ada', 'Kuşadası', 'Bozcaada', 'Büyükada', 'Ayvalık'],
  [2, 'Bu ne?', 'yonca bocek', 'Uğur böceği', 'Ateş böceği', 'Çim böceği', 'Yaprak biti'],
  [2, 'Hangi çiçek?', 'aslan agiz', 'Aslanağzı', 'Aslanpençesi', 'Kasımpatı', 'Papatya'],
  [1, 'Bu ne?', 'damla kaplumbaga', 'Su kaplumbağası', 'Kara kaplumbağası', 'Su samuru', 'Salyangoz'],
  [1, 'Hangi film?', 'yildiz kilic', 'Yıldız Savaşları', 'Yıldızlararası', 'Cesur Yürek', 'Son Samuray'],
  [1, 'Hangi kahraman?', 'orumcek adam', 'Örümcek Adam', 'Karınca Adam', 'Demir Adam', 'Süpermen'],
  [1, 'Hangi kahraman?', 'yarasa adam', 'Batman', 'Kara Panter', 'Örümcek Adam', 'Hulk'],
  [1, 'Hangi film?', 'aslan tac', 'Aslan Kral', 'Madagaskar', 'Tarzan', 'Buz Devri'],
  [1, 'Hangi film?', 'gemi buzdagi kalp', 'Titanik', 'Karayip Korsanları', 'Buz Devri', 'Moana'],
  [1, 'Hangi masal?', 'kabak ayakkabi saat', 'Külkedisi', 'Rapunzel', 'Uyuyan Güzel', 'Pamuk Prenses'],
  [1, 'Hangi kahraman?', 'gozluk simsek', 'Harry Potter', 'Thor', 'Sherlock Holmes', 'Flash'],
  [2, 'Hangi film?', 'yuzuk dag', 'Yüzüklerin Efendisi', 'Pompeii', 'Dune', 'Narnia Günlükleri', 'Yüzük, Hüküm Dağı’nın ateşinde yok edilir.'],
  [1, 'Bu ne?', 'bal ay', 'Balayı', 'Dolunay', 'Bal peteği', 'Bal kabağı'],
  [1, 'Bu ne?', 'bal kabak', 'Bal kabağı', 'Bal peteği', 'Kabak çekirdeği', 'Balayı'],
  [1, 'Bu ne?', 'saat kule', 'Saat kulesi', 'Kız Kulesi', 'Güneş saati', 'Galata Kulesi'],
  [3, 'Hangi roman?', 'balina gemi', 'Moby Dick', 'Robinson Crusoe', 'Define Adası', 'Yaşlı Adam ve Deniz'],
  [2, 'Hangi kitap?', 'tilki gul yildiz', 'Küçük Prens', 'Alice Harikalar Diyarında', 'Heidi', 'Küçük Kara Balık'],
  [2, 'Hangi roman?', 'degirmen at kilic', 'Don Kişot', 'Üç Silahşorlar', 'Robin Hood', 'İvanhoe'],
  [1, 'Hangi kahraman?', 'buyutec adam', 'Sherlock Holmes', 'James Bond', 'Zorro', 'Tenten'],
  [3, 'Hangi deyim?', 'bocek yatak ates', 'Pire için yorgan yakmak', 'Ateşle oynamak', 'Yan gelip yatmak', 'Ayağını yorganına göre uzatmak'],
  [2, 'Hangi söz?', 'armut ates agiz', 'Armut piş, ağzıma düş', 'Armudun iyisini ayılar yer', 'Can boğazdan gelir', 'Ağzı var dili yok'],
  [2, 'Hangi atasözü?', 'damla damla deniz', 'Damlaya damlaya göl olur', 'Su uyur, düşman uyumaz', 'Denize düşen yılana sarılır', 'Taşıma suyla değirmen dönmez'],
  [2, 'Hangi atasözü?', 'ates duman', 'Ateş olmayan yerden duman çıkmaz', 'Ateş düştüğü yeri yakar', 'Ateş almaya gelmek', 'Dumanlı havayı kurt sever'],
  [1, 'Hangi deyim?', 'tas kus kus', 'Bir taşla iki kuş vurmak', 'Taş üstüne taş koymak', 'Kuş kadar canı olmak', 'Kuş uçmaz kervan geçmez'],
  [2, 'Hangi atasözü?', 'karpuz karpuz koltuk', 'İki karpuz bir koltuğa sığmaz', 'Karpuz kabuğu düşürmek', 'Ak akçe kara gün içindir', 'Bir elin nesi var, iki elin sesi var'],
  [2, 'Hangi deyim?', 'yilan kitap', 'Yılan hikâyesi', 'Kitap kurdu', 'Yılan gibi soğuk', 'Kara kaplı defter', 'Bir türlü sonu gelmeyen işler için söylenir.'],
  [1, 'Bu ne?', 'gunes gozluk', 'Güneş gözlüğü', 'Güneş saati', 'Dürbün', 'Güneş kremi'],
  [2, 'Hangi saray?', 'top kapi', 'Topkapı', 'Dolmabahçe', 'Beylerbeyi', 'Çırağan'],
  [2, 'Hangi söz?', 'para agac', 'Para ağaçta yetişmez', 'Ağaç yaşken eğilir', 'Parayı veren düdüğü çalar', 'Bugünün işini yarına bırakma'],
  [2, 'Bu ne?', 'bas sehir', 'Başkent', 'Hemşehri', 'Şehir efsanesi', 'Baş ağrısı'],
];

export const GORSEL = [
  ...BAYRAK.map(([z, d, ...y]) => ({ z, tur: 'bayrak', s: 'Bu hangi ülkenin bayrağı?', d, y, ciz: () => `<i class="qz-bayrak">${S(B[d], '0 0 90 60')}</i>` })),
  ...BULMACA.map(([z, t, r, d, a, b, c, bilgi]) => ({ z, tur: 'bulmaca', s: t, d, y: [a, b, c], bilgi, ciz: () => r.split(' ').map(kutu).join(arti) })),
];
export const resim = ad => S(R[ad]);
export const RESIMLER = R;
