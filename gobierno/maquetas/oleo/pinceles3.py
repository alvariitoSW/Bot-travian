# RD6c · Tres pinceles de verdad distintos sobre capturas fijas (estudio; no entra en el juego).
# Código nuestro; solo numpy y Pillow.
#   A «óleo grueso»: pinceladas largas y curvas que siguen la forma (campo de flujo suavizado), radios
#     grandes, paleta de pigmentos de época mezclada al 35 %, empaste fuerte y lienzo.
#   B «fresco»: pared romana pintada (tipo Pompeya): 5 valores, solo 12 pigmentos de tierra,
#     contorno oscuro, enlucido con manchas y grano, sin brillo.
#   C «lienzo suave» (Kuwahara): filtro que aplana en manchas conservando bordes; es el único que
#     cabe en el móvil en vivo (sombreador). Trama de lienzo, viñeta y borde irregular.
# Uso: python3 -I pinceles3.py A|B|C entrada salida [y0 y1 = franja a pintar]
import sys, math, time
import numpy as np
from PIL import Image, ImageFilter

rng = np.random.default_rng(11)
LUM = np.array([0.3, 0.59, 0.11], np.float32)

# Pigmentos de la época (aprox. sRGB): blanco de cal, ocre amarillo, ocre rojo, siena, sombra, tierra verde,
# azul egipcio, negro de humo, cinabrio, púrpura apagado, carne, cielo claro.
PIGMENTOS = np.array([
    [236, 228, 208], [204, 160, 82], [168, 82, 52], [140, 90, 50], [92, 70, 52], [112, 128, 92],
    [52, 104, 150], [38, 34, 32], [176, 52, 40], [110, 60, 78], [214, 170, 130], [150, 178, 196]],
    np.float32) / 255

def caja(a, r):
    """Media en ventana cuadrada (2r+1) con imagen integral."""
    pad = np.pad(a, ((r + 1, r), (r + 1, r)) + ((0, 0),) * (a.ndim - 2), mode='edge')
    c = pad.cumsum(0).cumsum(1)
    k = 2 * r + 1
    s = c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]
    return s / (k * k)

def desenfoque(img, r):
    return np.asarray(Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).filter(
        ImageFilter.GaussianBlur(r)), np.float32) / 255

def paleta(img, fuerza):
    d = ((img[..., None, :] - PIGMENTOS[None, None]) ** 2).sum(-1)
    cerca = PIGMENTOS[d.argmin(-1)]
    return img * (1 - fuerza) + cerca * fuerza

def lienzo(H, W, fuerza=1.0):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    trama = 0.5 + 0.25 * (np.sin(xx * 2.2) + np.sin(yy * 2.2))
    grano = rng.random((H, W)).astype(np.float32)
    return 1 + fuerza * (0.035 * (trama - 0.5) + 0.03 * (grano - 0.5))

def flujo(lum, sigma):
    """Dirección de trazo: perpendicular al gradiente, promediada (tensor de estructura)."""
    gy, gx = np.gradient(lum)
    t = np.stack([gx * gx, gx * gy, gy * gy], -1)
    t = np.stack([desenfoque_f(t[..., i], sigma) for i in range(3)], -1)
    ang = 0.5 * np.arctan2(2 * t[..., 1], t[..., 0] - t[..., 2]) + math.pi / 2
    coh = np.sqrt((t[..., 0] - t[..., 2]) ** 2 + 4 * t[..., 1] ** 2) / (t[..., 0] + t[..., 2] + 1e-6)
    return ang, coh

def desenfoque_f(a, s):
    """Desenfoque casi gaussiano de un mapa en coma flotante: tres medias de caja."""
    r = max(1, int(round(s * 0.87)))
    for _ in range(3):
        a = caja(a, r)
    return a

def disco(r):
    n = int(math.ceil(r)) + 1
    y, x = np.mgrid[-n:n + 1, -n:n + 1].astype(np.float32)
    d = np.sqrt(x * x + y * y) / r
    a = np.clip((1 - d) * 2.5, 0, 1)
    cer = 0.82 + 0.18 * np.sin(x * 2.1 + y * 0.7)
    return a, a * cer

# ---------- A: óleo grueso dirigido ----------
def pincel_A(img):
    H, W, _ = img.shape
    base = W / 780
    ang, coh = flujo(img @ LUM, 7 * base)
    canvas = paleta(desenfoque(img, 12 * base), 0.35)  # imprimación: la mancha de fondo
    alto = np.zeros((H, W), np.float32)
    for capa, r in enumerate([30 * base, 16 * base, 8 * base]):
        ref = paleta(desenfoque(img, r * 0.5), 0.35 - 0.1 * capa)
        err = np.abs(canvas - ref).sum(2)
        umbral = [0.0, 0.22, 0.30][capa]
        a_d, c_d = disco(r * 0.55)
        n = a_d.shape[0] // 2
        paso = max(2, int(r * 0.9))
        pts = [(y, x) for y in range(0, H, paso) for x in range(0, W, paso)]
        rng.shuffle(pts)
        largo = [12, 9, 6][capa]
        for y, x in pts:
            y = min(H - 1, y + int(rng.integers(0, paso))); x = min(W - 1, x + int(rng.integers(0, paso)))
            if err[y, x] < umbral:
                continue
            col = np.clip(ref[y, x] * (0.95 + 0.1 * rng.random()), 0, 1)
            sgn = 1 if rng.random() < 0.5 else -1
            py, px = float(y), float(x)
            for k in range(largo):  # trazo curvo que sigue el flujo
                iy, ix = int(py), int(px)
                if not (0 <= iy < H and 0 <= ix < W):
                    break
                if k and np.abs(ref[iy, ix] - col).sum() > 0.5:
                    break  # el trazo se para al cambiar de color (no cruza bordes)
                y0, x0 = iy - n, ix - n
                y0c, x0c, y1c, x1c = max(0, y0), max(0, x0), min(H, y0 + 2 * n + 1), min(W, x0 + 2 * n + 1)
                aa = a_d[y0c - y0:y1c - y0, x0c - x0:x1c - x0]; cc = c_d[y0c - y0:y1c - y0, x0c - x0:x1c - x0]
                m = (aa * 0.95)[..., None]
                sub = canvas[y0c:y1c, x0c:x1c]
                sub[:] = sub * (1 - m) + (col * (0.88 + 0.12 * cc[..., None])) * m
                alto[y0c:y1c, x0c:x1c] = alto[y0c:y1c, x0c:x1c] * (1 - aa * 0.6) + cc * (1.2 + 0.4 * capa)
                t = ang[iy, ix]
                if k == 0 and coh[iy, ix] < 0.15:
                    t += rng.normal(0, 0.4)
                px += sgn * math.cos(t) * r * 0.45; py += sgn * math.sin(t) * r * 0.45
        err = None
    gy, gx = np.gradient(desenfoque_f(alto, 1.0))
    luz = np.clip(1 + (-gx - gy) * 0.45, 0.8, 1.2)
    canvas = canvas * luz[..., None] * lienzo(H, W, 1.2)[..., None]
    canvas = np.clip((canvas - 0.5) * 1.08 + 0.5, 0, 1) * np.array([1.03, 1.0, 0.94])
    return np.clip(canvas, 0, 1)

# ---------- B: fresco ----------
def pincel_B(img):
    H, W, _ = img.shape
    base = W / 780
    sua = desenfoque(img, 3 * base)
    sua = np.asarray(Image.fromarray((sua * 255).astype(np.uint8)).filter(ImageFilter.ModeFilter(9)), np.float32) / 255
    l = sua @ LUM
    niveles = np.clip(np.round(l * 4.5) / 4.5, 0, 1)
    sua = sua * ((niveles + 0.08) / (l + 0.08))[..., None]
    sua = paleta(np.clip(sua, 0, 1), 0.6)
    sua = desenfoque(sua, 1.2 * base)
    # contorno: bordes de la imagen suavizada, oscuros y algo gruesos
    e = np.asarray(Image.fromarray((l * 255).astype(np.uint8)).filter(ImageFilter.FIND_EDGES), np.float32) / 255
    e = desenfoque(np.repeat(e[..., None], 3, 2), 0.8 * base)[..., 0]
    tinta = np.clip((e - 0.06) * 5, 0, 0.6)[..., None]
    sua = sua * (1 - tinta) + np.array([0.24, 0.16, 0.12]) * tinta
    # enlucido: manchas grandes, grano y algún desconchón claro
    man = desenfoque_f(rng.random((H // 8 + 1, W // 8 + 1)).astype(np.float32), 2).repeat(8, 0).repeat(8, 1)[:H, :W]
    man = desenfoque_f(man, 6)
    sua = sua * (0.9 + 0.2 * man)[..., None] * lienzo(H, W, 1.5)[..., None]
    sua = sua * 0.82 + np.array([0.86, 0.80, 0.70]) * 0.18  # mate, lechoso
    return np.clip(sua, 0, 1)

# ---------- C: Kuwahara + lienzo ----------
def kuwahara(img, r):
    """Kuwahara generalizado: 8 zonas alrededor del punto; manda la más uniforme, mezcla suave."""
    l = img @ LUM
    def suave(a):
        return desenfoque_f(a, r * 0.45)
    m_c = np.stack([suave(img[..., i]) for i in range(3)], -1)
    m_l = suave(l); var = suave(l * l) - m_l ** 2
    acc = np.zeros_like(img); pes = np.zeros(l.shape, np.float32)
    for k in range(8):
        t = k * math.pi / 4
        dy, dx = int(round(math.sin(t) * r * 0.6)), int(round(math.cos(t) * r * 0.6))
        v = np.roll(np.roll(var, dy, 0), dx, 1)
        c = np.roll(np.roll(m_c, dy, 0), dx, 1)
        w = 1 / (1 + (np.maximum(v, 0) * 4000) ** 4)
        acc += c * w[..., None]; pes += w
    return acc / pes[..., None]

def pincel_C(img):
    H, W, _ = img.shape
    base = W / 780
    o = kuwahara(img, int(round(8 * base)))
    o = kuwahara(o, int(round(4 * base)))
    o = paleta(o, 0.12)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    vin = 1 - 0.28 * (((xx / W - 0.5) * 2) ** 2 + ((yy / H - 0.5) * 2) ** 2) ** 1.5
    o = o * vin[..., None] * lienzo(H, W, 1.3)[..., None] * np.array([1.03, 1.0, 0.95])
    return np.clip(o, 0, 1)

def borde(img, ancho=10):
    """Borde irregular de lienzo (solo para láminas sueltas)."""
    H, W, _ = img.shape
    ruido = desenfoque_f(rng.random((H, W)).astype(np.float32), 3)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy)).astype(np.float32)
    a = np.clip((d - ancho * (0.6 + 0.8 * ruido)) / 3, 0, 1)[..., None]
    return img * a + np.array([0.93, 0.89, 0.80]) * (1 - a)

if __name__ == '__main__':
    v, ent, sal = sys.argv[1], sys.argv[2], sys.argv[3]
    im = np.asarray(Image.open(ent).convert('RGB'), np.float32) / 255
    f = {'A': pincel_A, 'B': pincel_B, 'C': pincel_C}[v]
    t = time.time()
    if len(sys.argv) > 5:
        y0, y1 = int(sys.argv[4]), int(sys.argv[5]); out = im.copy(); out[y0:y1] = f(im[y0:y1])
    else:
        out = f(im)
    print(f'{v} {ent.split("/")[-1]} {time.time() - t:.1f} s')
    Image.fromarray((out * 255).astype(np.uint8)).save(sal, quality=90)
