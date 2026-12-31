// Masa ölçüleri: fizik, çizim ve bot aynı sayıları kullanır. Metre; x sağa, y ekranda yukarı, z bakana doğru.
export const W = .495, L = .99, R = .0305;              // yarı en, yarı boy, top yarıçapı
export const BANT = .046, AHSAP = .078, H_BANT = .038;  // bant genişliği, ahşap genişliği, bant yüksekliği
export const EN = W + BANT + AHSAP, BOY = L + BANT + AHSAP;
const KM = .0935, KA = 7 * Math.PI / 180, KB = .064, YM = .0705, YA = 13 * Math.PI / 180, YB = .052; // köşe / yan cep ağzı, açısı, çene boyu
/** Cepler: 0 sol üst, 1 sağ üst, 2 sol orta, 3 sağ orta, 4 sol alt, 5 sağ alt */
export const CEPLER = [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]].map(([sx, sy], n) => sy
  ? { n, x: sx * (W + .0165), y: sy * (L + .0165), r: .0655, sx, sy, ax: sx * (W - KM / 2), ay: sy * (L - KM / 2), ad: `${sx < 0 ? 'sol' : 'sağ'} ${sy > 0 ? 'üst' : 'alt'}` }
  : { n, x: sx * (W + .0475), y: 0, r: .0565, sx, sy, ax: sx * W, ay: 0, ad: sx < 0 ? 'sol orta' : 'sağ orta' });
/** Bantlar: burun çizgisi + iki çene. Her biri [ax,ay,bx,by] ; içe bakan normal hesapla */
const r5 = v => Math.round(v * 1e6) / 1e6, S45 = Math.SQRT1_2;
function yon(dx, dy, a) { const c = Math.cos(a), s = Math.sin(a); return [dx * c - dy * s, dx * s + dy * c]; }
export const BANTLAR = [];
{ // dört uzun kenar parçası + iki kısa kenar; köşegen çeneler daralır
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { // uzun kenarın sy yarısı
    const A = [sx * W, sy * YM], B = [sx * W, sy * (L - KM)], ja = yon(sx, 0, -sx * sy * YA), jb = yon(sx * S45, sy * S45, sx * sy * KA);
    BANTLAR.push({ n: [-sx, 0], a: A, b: B, ja: [A[0] + ja[0] * YB, A[1] + ja[1] * YB], jb: [B[0] + jb[0] * KB, B[1] + jb[1] * KB] });
  }
  for (const sy of [-1, 1]) { const A = [-W + KM, sy * L], B = [W - KM, sy * L], ja = yon(-S45, sy * S45, sy * KA), jb = yon(S45, sy * S45, -sy * KA);
    BANTLAR.push({ n: [0, -sy], a: A, b: B, ja: [A[0] + ja[0] * KB, A[1] + ja[1] * KB], jb: [B[0] + jb[0] * KB, B[1] + jb[1] * KB] }); }
}
/** Fizik için düz parçalar: {x,y (başlangıç), tx,ty (yön), len, nx,ny (içe normal), burun} */
export const PARCALAR = [], KOSELER = [];
for (const b of BANTLAR) {
  const ekle = (p, q, burun, ref) => { const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.sqrt(dx * dx + dy * dy); let nx = -dy / len, ny = dx / len; if (nx * ref[0] + ny * ref[1] < 0) { nx = -nx; ny = -ny; } PARCALAR.push({ x: r5(p[0]), y: r5(p[1]), tx: dx / len, ty: dy / len, len: r5(len), nx, ny, burun }); };
  ekle(b.a, b.b, true, b.n); const o = [(b.a[0] + b.b[0]) / 2, (b.a[1] + b.b[1]) / 2];
  // çene normali bant gövdesinden dışarı bakar
  ekle(b.a, b.ja, false, [b.a[0] - o[0], b.a[1] - o[1]]); ekle(b.b, b.jb, false, [b.b[0] - o[0], b.b[1] - o[1]]);
  KOSELER.push([r5(b.a[0]), r5(b.a[1])], [r5(b.b[0]), r5(b.b[1])]);
}
export const AYAK = [0, L / 2], BAS_Y = -L / 2;        // diziliş noktası, başlangıç çizgisi
