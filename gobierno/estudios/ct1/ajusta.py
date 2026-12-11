# Ajusta N manchas elípticas (gaussianas) a una imagen, una a una, puntuando píxeles (CT1, obra propia de AQVILA).
import sys, json, numpy as np
from PIL import Image
src, out, N = sys.argv[1], sys.argv[2], int(sys.argv[3])
W, H = int(sys.argv[4]) if len(sys.argv)>4 else 144, int(sys.argv[5]) if len(sys.argv)>5 else 256
rng = np.random.default_rng(7)
T = np.asarray(Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS), np.float32) / 255
# Fondo: degradado vertical de 4 tramos (cielo → suelo), ajustado por filas
rows = T.mean(1)
ks = np.linspace(0, H - 1, 5).astype(int)
grad = [rows[max(0,k-8):k+8].mean(0).tolist() for k in ks]
yy = np.arange(H) / (H - 1)
bg = np.stack([np.interp(yy, np.linspace(0, 1, 5), [g[c] for g in grad]) for c in range(3)], 1)
C = np.repeat(bg[:, None, :], W, 1).copy()
X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5)
def splat(x, y, sx, sy, a):
    r = int(3 * max(sx, sy)) + 1
    x0, x1, y0, y1 = max(0, int(x - r)), min(W, int(x + r) + 1), max(0, int(y - r)), min(H, int(y + r) + 1)
    if x1 <= x0 or y1 <= y0: return None
    dx, dy = X[y0:y1, x0:x1] - x, Y[y0:y1, x0:x1] - y
    ca, sa = np.cos(a), np.sin(a)
    u, v = (ca * dx + sa * dy) / sx, (-sa * dx + ca * dy) / sy
    w = np.exp(-0.5 * (u * u + v * v)) * 0.92
    return (y0, y1, x0, x1), w
def score(p):
    s = splat(*p)
    if s is None: return 0, None, None
    (y0, y1, x0, x1), w = s
    t, c = T[y0:y1, x0:x1], C[y0:y1, x0:x1]
    ww = w[..., None]
    # color óptimo para esta forma (mínimos cuadrados ponderados)
    raw = ((ww * (t - c * (1 - ww))).sum((0, 1))) / ((ww * ww).sum((0, 1)) + 1e-6)
    if raw.min() < -0.02 or raw.max() > 1.02: return 0, None, None   # color imposible: se descarta (evita motas)
    col = np.clip(raw, 0, 1)
    new = c * (1 - ww) + ww * col
    gain = ((t - c) ** 2).sum() - ((t - new) ** 2).sum()
    return gain, col, s
sp = []
for k in range(N):
    err = ((T - C) ** 2).sum(2).ravel()
    pr = err / err.sum()
    big = 30 * W / 144 * (1 - k / N) ** 1.5 + 1.5
    best = (0, None, None, None)
    for _ in range(40):
        i = rng.choice(err.size, p=pr)
        p = [i % W + .5, i // W + .5, big * max(1.0, rng.uniform(.3, 1) * big), max(1.0, rng.uniform(.3, 1) * big), rng.uniform(0, np.pi)]
        g, col, s = score(p)
        if g > best[0]: best = (g, p, col, s)
    if best[1] is None: continue
    g, p, col, s = best
    for _ in range(30):  # escalada: pequeñas mutaciones
        q = list(p); j = rng.integers(5)
        q[j] *= rng.uniform(.8, 1.25) if j in (2, 3) else 1
        if j < 2: q[j] += rng.normal(0, 2)
        if j == 4: q[j] += rng.normal(0, .3)
        q[2], q[3] = max(q[2], 1.0), max(q[3], 1.0)
        g2, col2, s2 = score(q)
        if g2 > g: g, p, col, s = g2, q, col2, s2
    (y0, y1, x0, x1), w = s
    C[y0:y1, x0:x1] = C[y0:y1, x0:x1] * (1 - w[..., None]) + w[..., None] * col
    sp.append([round(p[0] / W, 4), round(p[1] / H, 4), round(p[2] / W, 4), round(p[3] / H, 4), round(p[4], 3)] + [round(float(x), 3) for x in col])
    if k % 100 == 0: print(k, round(float(((T - C) ** 2).mean()) ** .5, 4), flush=True)
rmse = float(((T - C) ** 2).mean()) ** .5
json.dump({'bg': [[round(x, 3) for x in g] for g in grad], 'sp': sp, 'rmse': round(rmse, 4)}, open(out, 'w'), separators=(',', ':'))
Image.fromarray((C * 255).astype(np.uint8)).resize((288, 512)).save(out.replace('.json', '-ajuste.png'))
print('rmse', rmse, 'manchas', len(sp))
