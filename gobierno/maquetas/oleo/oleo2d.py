# RD6b · Pintor al óleo de taller sobre capturas fijas (estudio; no entra en el juego).
# Mismo método que el pintor de patch.gg (pinceladas orientadas, tres tonos, grandes primero),
# pero sobre una imagen ya hecha, no sobre la escena 3D. Código nuestro; numpy y Pillow.
# Uso: python3 -I oleo2d.py entrada salida [escala_pincel=1.0] [y0 y1 = franja a pintar]
import sys, math
import numpy as np
from PIL import Image, ImageFilter

rng = np.random.default_rng(7)

def sello(r, ang):
    """Pincelada: elipse alargada de borde suave con cerdas a lo largo."""
    L, W = 2.6 * r, 1.0 * r
    n = int(math.ceil(L)) + 2
    y, x = np.mgrid[-n:n + 1, -n:n + 1].astype(np.float32)
    c, s = math.cos(ang), math.sin(ang)
    u = x * c + y * s          # a lo largo
    v = -x * s + y * c         # a lo ancho
    d = (u / L) ** 2 + (v / W) ** 2
    a = np.clip((1.0 - d) * 3.0, 0, 1)
    # punta que se adelgaza y cerdas (rayas a lo largo)
    a *= np.clip(1.15 - np.abs(u / L) ** 3, 0, 1)
    cer = 0.85 + 0.15 * np.sin(v * (2.2 / max(W, 1)) * 3.1 + rng.random() * 6)
    return a.astype(np.float32), (a * cer).astype(np.float32)

SELLOS = {}
def sello_c(r, k):
    key = (r, k)
    if key not in SELLOS:
        SELLOS[key] = sello(r, k * math.pi / 16)
    return SELLOS[key]

def pintar(img, escala=1.0):
    H, W, _ = img.shape
    lum = img @ np.array([0.3, 0.59, 0.11], np.float32)
    canvas = np.zeros_like(img)
    peso = np.zeros((H, W), np.float32)
    alto = np.zeros((H, W), np.float32)
    base = max(W, H) / 844.0 * escala
    radios = [max(2, int(round(r * base))) for r in (7, 4, 2)]
    for capa, r in enumerate(radios):
        ref = np.asarray(Image.fromarray((img * 255).astype(np.uint8)).filter(
            ImageFilter.GaussianBlur(r * 0.6)), np.float32) / 255
        rl = ref @ np.array([0.3, 0.59, 0.11], np.float32)
        gy, gx = np.gradient(rl)
        paso = max(1, int(r * 1.1))
        pts = [(yy, xx) for yy in range(0, H, paso) for xx in range(0, W, paso)]
        rng.shuffle(pts)
        err = np.abs(canvas - ref).sum(2) if capa else None
        for yy, xx in pts:
            yy = min(H - 1, yy + int(rng.integers(0, paso)))
            xx = min(W - 1, xx + int(rng.integers(0, paso)))
            if capa and err[yy, xx] < 0.05 + 0.04 * (2 - capa) and peso[yy, xx] > 0.5:
                continue  # aquí ya está bien pintado: no se repasa
            g = math.atan2(gy[yy, xx], gx[yy, xx]) + math.pi / 2  # trazo a lo largo del borde
            if abs(gx[yy, xx]) + abs(gy[yy, xx]) < 0.004:
                g = 0.15 * (rng.random() - 0.5) + (0.0 if capa == 0 else math.pi / 2 * (rng.random() < 0.3))
            k = int(round((g % math.pi) / (math.pi / 16))) % 16
            a, ac = sello_c(r, k)
            n = a.shape[0] // 2
            y0, y1, x0, x1 = yy - n, yy + n + 1, xx - n, xx + n + 1
            sy0, sx0 = max(0, -y0), max(0, -x0)
            y0c, x0c, y1c, x1c = max(0, y0), max(0, x0), min(H, y1), min(W, x1)
            aa = a[sy0:sy0 + y1c - y0c, sx0:sx0 + x1c - x0c]
            cc = ac[sy0:sy0 + y1c - y0c, sx0:sx0 + x1c - x0c]
            col = ref[yy, xx].copy()
            # tres tonos: luz más cálida, sombra más fría y saturada (como el kit de patch)
            l = rl[yy, xx]
            if l > 0.62: col = col * np.array([1.04, 1.01, 0.94]) + 0.02
            elif l < 0.30: col = col * np.array([0.92, 0.95, 1.06])
            col = np.clip(col * (0.94 + 0.12 * rng.random()), 0, 1)
            sub = canvas[y0c:y1c, x0c:x1c]
            m = (aa * 0.92)[..., None]
            sub[:] = sub * (1 - m) + (col[None, None, :] * (0.86 + 0.14 * cc[..., None])) * m
            peso[y0c:y1c, x0c:x1c] = np.maximum(peso[y0c:y1c, x0c:x1c], aa)
            alto[y0c:y1c, x0c:x1c] = alto[y0c:y1c, x0c:x1c] * (1 - aa * 0.7) + cc * (1 + capa * 0.3)
    canvas = np.where(peso[..., None] > 0.05, canvas, img)
    # empaste: luz rasante sobre el relieve de las pinceladas
    gy, gx = np.gradient(alto)
    luz = np.clip(1.0 + (-gx * 0.7 - gy * 0.7) * 0.35, 0.85, 1.15)
    canvas = canvas * luz[..., None]
    # lienzo: trama fina
    yy, xx = np.mgrid[0:H, 0:W]
    trama = 1 + 0.010 * (np.sin(xx * 1.9) * np.sin(yy * 1.7)) + 0.02 * (rng.random((H, W)) - 0.5)
    canvas = canvas * trama[..., None]
    # barniz: un poco más de contraste y calor
    canvas = np.clip((canvas - 0.5) * 1.06 + 0.5, 0, 1) * np.array([1.02, 1.0, 0.96])
    return np.clip(canvas, 0, 1).astype(np.float32)

if __name__ == '__main__':
    ent, sal = sys.argv[1], sys.argv[2]
    esc = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
    im = np.asarray(Image.open(ent).convert('RGB'), np.float32) / 255
    if len(sys.argv) > 5:  # pintar solo una franja (la interfaz se queda nítida)
        y0, y1 = int(sys.argv[4]), int(sys.argv[5])
        out = im.copy(); out[y0:y1] = pintar(im[y0:y1], esc)
    else:
        out = pintar(im, esc)
    Image.fromarray((out * 255).astype(np.uint8)).save(sal, quality=88)
