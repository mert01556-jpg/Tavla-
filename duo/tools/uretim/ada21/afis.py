# Kapak: afis.mjs'in renk+maske çiftini uçan ada tabanına oturtur. python3 afis.py <ad-renk.png> <ad-maske.png> <taban.webp> <çıktı.png> [cx cy en]
import sys, numpy as np
from PIL import Image, ImageFilter, ImageEnhance
from scipy import ndimage as nd
rk, mk, tb, out = sys.argv[1:5]; N = 1800
R = Image.open(rk).convert('RGB'); M = np.asarray(Image.open(mk).convert('L')) > 127
L, n = nd.label(M); s = nd.sum(M, L, range(1, n + 1)); M = np.isin(L, [i + 1 for i in range(n) if s[i] > s.max() * .0004]); M = nd.binary_fill_holes(M)
ys, xs = np.where(M); row = [np.ptp(np.where(M[y])[0]) if M[y].any() else 0 for y in range(M.shape[0])]; yw = int(np.argmax(row)); x = np.where(M[yw])[0]; x0, x1 = x.min(), x.max(); yb = ys.max()
# alt kenar: elips içinde kalan delikleri kapat
yy, xx = np.mgrid[:M.shape[0], :M.shape[1]]; el = ((xx - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2 + ((yy - yw) / max(1, yb - yw)) ** 2 <= .985; M |= el & (yy > yw)
cx, cy, en = [float(v) for v in sys.argv[5:8]] if len(sys.argv) > 7 else (904, 1000, 1290)
k = en / (x1 - x0); W, H = round(R.width * k), round(R.height * k); A = Image.fromarray((M * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)).resize((W, H), Image.LANCZOS)
R = R.resize((W, H), Image.LANCZOS); R = ImageEnhance.Color(R).enhance(1.16); a = np.asarray(R).astype(float) / 255; a = np.clip(a * 1.13, 0, 1) ** .90; g = np.asarray(Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(26))).astype(float) / 255; a = 1 - (1 - a) * (1 - np.clip(g - .42, 0, 1) * .32); R = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))
T = Image.open(tb).convert('RGBA').resize((N, N), Image.LANCZOS); t = np.asarray(T).copy(); y, xq = np.mgrid[:N, :N]
# tabandan yalnız çim eteği ve kayalar: üst yarı silinir, etek yumuşak geçer
e = ((xq - 904) / 690) ** 2 + ((y - 1020) / 420) ** 2; ust = np.clip((y - 1010) / 60, 0, 1); t[..., 3] = (t[..., 3] * ust).astype('uint8'); C = Image.new('RGBA', (N, N)); C.alpha_composite(Image.fromarray(t))
ox, oy = round(cx - (x0 + x1) / 2 * k), round(cy - yw * k); S = Image.new('L', (N, N)); S.paste(A, (ox, oy)); I = Image.new('RGBA', (N, N)); J = Image.new('RGB', (N, N)); J.paste(R, (ox, oy)); I = J.convert('RGBA'); I.putalpha(S)
if len(sys.argv) > 8: # yalnız üst katman
    I.save(sys.argv[8])
from PIL import ImageDraw
rng = np.random.default_rng(7); ex, ey, ea, eb = cx, cy, (x1 - x0) / 2 * k, (x1 - x0) / 2 * k * .507; pi = np.asarray(J); pt = np.asarray(Image.fromarray(t)); cl = lambda c, f: tuple(int(min(255, max(0, v * f))) for v in c[:3]) + (255,)
def otlar(kat, on, n):
    big = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(big)
    for q in np.sort(rng.random(n)):
        a = np.pi * q; px, py = ex + np.cos(a) * ea * .997, ey + np.sin(a) * eb * (.99 if on else -.985); uc = abs(np.cos(a)); h = rng.uniform(12, 30) * (1.25 if on else 1); w = rng.uniform(2, 4.2); l = rng.uniform(-9, 9) + (np.cos(a) * 7 if not on else 0)
        if on: by = min(N - 1, int(py + 16 + rng.uniform(0, 14))); c = pt[by, int(px)]; f = rng.uniform(.9, 1.5); base = py + rng.uniform(2, 12)
        else: c = pi[min(N - 1, int(py + 9)), int(np.clip(px - np.cos(a) * 12, 0, N - 1))]; f = rng.uniform(.75, 1.25); base = py + 4
        if on and (c[3] < 200 or c[1] < c[0] * .95): c = (62, 104, 40)
        d.polygon([(px - w, base), (px + w, base), (px + l, base - h)], fill=cl(c, f))
    kat.alpha_composite(big.filter(ImageFilter.GaussianBlur(.6)))
otlar(C, False, 900); C.alpha_composite(I); otlar(C, True, 1500)
# pırıltılar ve ince ışık bulutu
P = Image.new('RGB', (N, N)); d = ImageDraw.Draw(P)
for _ in range(22):
    a = rng.uniform(0, 6.283); r = rng.uniform(.78, 1.12); px, py = ex + np.cos(a) * ea * r, ey - 180 - abs(np.sin(a)) * 620 * r + rng.uniform(0, 380); c = [(255, 205, 120), (255, 150, 200), (150, 210, 255)][rng.integers(3)]; q = rng.uniform(3, 7); d.ellipse([px - q, py - q, px + q, py + q], fill=c)
p1 = np.asarray(P).astype(float) + np.asarray(P.filter(ImageFilter.GaussianBlur(9))).astype(float) * 5; c0 = np.asarray(C).astype(float); al = np.clip(p1.max(2) / 255, 0, 1); a0 = c0[..., 3] / 255; na = np.maximum(a0, al); rgb = (c0[..., :3] * a0[..., None] + p1) / np.maximum(na, 1e-3)[..., None]; C = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), na * 255]).astype('uint8'))
# ortala, büyüt
b = C.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); u = 1.09; G = C.crop(b); G = G.resize((round(G.width * u), round(G.height * u)), Image.LANCZOS); Z = Image.new('RGBA', (N, N)); Z.alpha_composite(G, (max(0, (N - G.width) // 2), max(0, N - 40 - G.height)))
Z.save(out)
