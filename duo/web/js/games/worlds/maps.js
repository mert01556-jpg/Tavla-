// Boyutlar Arası: 40 el yapımı bölüm. A = Işık, B = Gölge; satır 0 kuzey (ekranın üstü).
// '.' boşluk · 0-9 zemin yüksekliği · s başlangıç · g geçit · * yıldız parçası · diğer harfler `o` tablosundaki öğeler (anlamı: logic.js)
// on: sinyal ifadesi (L, !L, P&Q, P|Q, D:2). par: 3. yıldız için hedef süre (sn). st: bölüm başındaki iki dize.
import { W1 } from './maps1.js'; import { W2 } from './maps2.js'; import { W3 } from './maps3.js'; import { W4 } from './maps4.js'; import { W5 } from './maps5.js';
export const MAPS = [...W1, ...W2, ...W3, ...W4, ...W5];
