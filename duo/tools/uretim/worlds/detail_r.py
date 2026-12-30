# detail.webp'nin R kanalı: boyalı, yontulmuş kaya yüzeyi (tümüyle prosedürel, döşenebilir). G (döşeme) ve B (çimen) olduğu gibi kalır.
import sys, numpy as np
from PIL import Image
src, out = sys.argv[1:3]; N = 512; rng = np.random.default_rng(17)
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
Y, X = np.mgrid[0:N, 0:N].astype(np.float32) / N
def blur(a, s):
    f = np.fft.fftfreq(N); g = np.exp(-2 * (np.pi * s) ** 2 * (f[:, None] ** 2 + f[None] ** 2)); return np.real(np.fft.ifft2(np.fft.fft2(a) * g)).astype(np.float32)
def fbm(k0, o=4):
    t = np.zeros((N, N), np.float32); amp = 1.
    for i in range(o):
        n = blur(rng.standard_normal((N, N)), N / (k0 * 2 ** i) / 2.6); t += amp * n / n.std(); amp *= .5
    return t / t.std()
def facets(n, stretch, tilt, warp):
    w1, w2 = fbm(4, 3) * warp, fbm(4, 3) * warp; p = rng.random((n, 2)); v = rng.random(n); d = rng.standard_normal((n, 2)); d /= np.linalg.norm(d, axis=1)[:, None]
    f1 = np.full((N, N), 9., np.float32); f2 = f1.copy(); val = np.zeros((N, N), np.float32)
    for i in range(n):
        dx = (X + w1 - p[i, 0] + .5) % 1 - .5; dy = (Y + w2 - p[i, 1] + .5) % 1 - .5; r = np.hypot(dx * stretch, dy); m = r < f1
        f2 = np.where(m, f1, np.minimum(f2, r)); val = np.where(m, v[i] * .55 + (dx * d[i, 0] + dy * d[i, 1]) * tilt, val); f1 = np.where(m, r, f1)
    return val, f2 - f1
a, ea = facets(26, 1.35, 2.2, .012); b, eb = facets(110, 1.2, 4.2, .006)
def nz(q): return (q - q.mean()) / q.std()
h = nz(blur(a, 1.6)) * .52 + nz(blur(b, 1.1)) * .36 + fbm(3, 5) * .42
h -= 1.5 * blur(np.exp(-(ea / .010) ** 2), 1.2) + .55 * blur(np.exp(-(eb / .006) ** 2), .9)
# üst kenarları ışık almış fırça izi
h += 1.0 * np.clip(blur(a, 1.6) - np.roll(blur(a, 1.6), -5, 0), -.12, .12) / .12 * .35
r = np.argsort(np.argsort(h.ravel())).reshape(N, N) / (N * N) ; g = nz(h) * .17 + .5; R = np.clip(g * .75 + r * .25, .02, .98)
o = np.dstack([R, im[..., 1], im[..., 2]]); Image.fromarray((o * 255 + .5).astype(np.uint8)).save(out, quality=88, method=6)
print(R.mean(), R.std(), im[..., 0].mean(), im[..., 0].std())
