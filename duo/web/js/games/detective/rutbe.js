// Çiftin rütbesi: Dedektif oyunundaki toplam yıldıza göre. Kayıt anahtarları da burada (menü oyunu yüklemeden okur).
export const RUTBE = [[0, 'Stajyer'], [4, 'Memur'], [12, 'Dedektif'], [24, 'Kıdemli Dedektif'], [40, 'Komiser Yardımcısı'], [58, 'Komiser'], [78, 'Başkomiser'], [100, 'Emniyet Amiri'], [122, 'Masa Şefi'], [142, 'Efsane']];
export function rutbe(y) { let i = 0; while (i + 1 < RUTBE.length && y >= RUTBE[i + 1][0]) i++; const s = RUTBE[i + 1]; return { i, ad: RUTBE[i][1], alt: RUTBE[i][0], ust: s?.[0], sonra: s?.[1], oran: s ? (y - RUTBE[i][0]) / (s[0] - RUTBE[i][0]) : 1 }; }
export const KAYIT = n => 'dosya.' + n, soloKayit = n => 'dedektif.solo.' + n;
