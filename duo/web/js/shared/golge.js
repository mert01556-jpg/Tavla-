// Gölge için ayrı, seyrek üçgen aralığı: ağın dizin tamponunun sonunda duran seyrek dizinler yalnız gölge haritasına çizilir. Ek tampon, ek nesne, ek çizim yok.
/** mesh.geometry.drawRange ana aralığı gösterir; gölge geçişinde [bas, adet] çizilir. adet 0: gölge düşürmez */
export function shadowRange(mesh, bas, adet) {
  const r = mesh.geometry.drawRange; let a = 0, b = 0;
  mesh.onBeforeShadow = () => { a = r.start; b = r.count; r.start = bas; r.count = adet; }; mesh.onAfterShadow = () => { r.start = a; r.count = b; }; return mesh;
}
