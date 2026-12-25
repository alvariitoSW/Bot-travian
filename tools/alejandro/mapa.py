"""AQVILA · campaña de Alejandro: pinta assets/alejandro/mapa.webp, del Adriático a la India, con el relieve real.
Datos: Terrain Tiles (Terrarium, nivel 6) de Mapzen/Tilezen en AWS Open Data. Uso: python mapa.py <caché> <salida.webp>
Marco: lon 17..79, lat 22..45,5, proyección Mercator (la misma que usa js/ui-alejandro.js para poner las ciudades)."""
import sys, os, math, io, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
cache, sale = sys.argv[1], sys.argv[2]; os.makedirs(cache, exist_ok=True)
X0, X1, Y0, Y1, Z, ANCHO = 17, 79, 22, 45.5, 6, 3840; n = 2 ** Z
tx = lambda l: (l + 180) / 360 * n
ty = lambda b: (1 - math.log(math.tan(math.radians(b)) + 1 / math.cos(math.radians(b))) / math.pi) / 2 * n
ax, bx, ay, by = tx(X0), tx(X1), ty(Y1), ty(Y0); XS = range(int(ax), int(bx) + 1); YS = range(int(ay), int(by) + 1); fu = set()
def una(t):
    f = os.path.join(cache, '%d_%d_%d.png' % (Z, *t))
    if not os.path.exists(f):
        with urllib.request.urlopen('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png' % (Z, *t), timeout=60) as r: open(f, 'wb').write(r.read()); open(f + '.txt', 'w').write(r.headers.get('x-amz-meta-x-imagery-sources', ''))
    fu.update(s.strip().split('/')[0] for s in open(f + '.txt').read().split(',') if s.strip()); a = np.asarray(Image.open(f).convert('RGB'), np.float32); return t, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
M = np.zeros((len(YS) * 256, len(XS) * 256), np.float32)
with ThreadPoolExecutor(16) as ex:
    for (x, y), a in ex.map(una, [(x, y) for x in XS for y in YS]): M[(y - YS[0]) * 256:(y - YS[0] + 1) * 256, (x - XS[0]) * 256:(x - XS[0] + 1) * 256] = a
M = M[int((ay - YS[0]) * 256):int((by - YS[0]) * 256), int((ax - XS[0]) * 256):int((bx - XS[0]) * 256)]
ALTO = round(ANCHO * (by - ay) / (bx - ax)); H = np.asarray(Image.fromarray(M).resize((ANCHO, ALTO), Image.BICUBIC)); print('tamaño', ANCHO, ALTO, 'fuentes', sorted(fu))
lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (ay + (np.arange(ALTO) + .5) / ALTO * (by - ay)) / n))))[:, None]; lon = (X0 + (np.arange(ANCHO) + .5) / ANCHO * (X1 - X0))[None, :]
caspio = (lon > 44) & (lon < 62) & (lat > 36.2); tierra = H > np.where(caspio, -27, 0)
lab, k = ndi.label(~tierra); tam = np.bincount(lab.ravel()); tierra |= (tam < 9000)[lab]   # hoyas bajo el nivel del mar (Qattara, Jordán, Turfán) no son lagos
tierra = ndi.binary_opening(tierra, iterations=1) | (tierra & (H > 60)); g = np.random.default_rng(7)
def ruido(e, o=4):
    r = np.zeros((ALTO, ANCHO), np.float32); a = 1
    for i in range(o): s = max(2, int(e / 2 ** i)); q = g.random((ALTO // s + 3, ANCHO // s + 3)).astype(np.float32); r += a * np.asarray(Image.fromarray(q).resize((ANCHO, ALTO), Image.BICUBIC)); a *= .55
    return (r - r.mean()) / r.std()
# lluvia: a ojo por regiones (licencia de dibujo): verde en Grecia, costas del norte y la India; seco en Egipto, Arabia, Irán y Gedrosia
gauss = lambda lo, la, slo, sla: np.exp(-((lon - lo) / slo) ** 2 - ((lat - la) / sla) ** 2)
v = .30 + .55 * gauss(22, 42, 8, 6) + .35 * gauss(33, 41, 9, 2.2) + .45 * gauss(50, 37, 7, 1.3) + .3 * gauss(42, 42, 4, 2) + .28 * gauss(35.6, 34.5, 1.2, 3) + .30 * gauss(44, 34, 3, 3) + .42 * gauss(74, 31.5, 4, 3.5) + .2 * gauss(69, 37, 4, 2) + .55 * gauss(31, 30.9, 1.3, .8) - .3 * gauss(30, 25, 16, 5) - .22 * gauss(45, 26, 9, 6) - .2 * gauss(57, 33, 6, 4) - .15 * gauss(62, 27, 8, 3) - .16 * gauss(60, 40, 7, 3)
nilo = np.interp(lat[:, 0], [22, 24, 25.7, 26.2, 27.2, 28.5, 30, 31.4], [31.6, 32.9, 32.6, 32.0, 31.2, 30.7, 31.2, 31.0])[:, None]; v += .7 * np.exp(-((lon - nilo) / .22) ** 2) * (lat < 31.5)
v += .06 * ruido(60); pal = np.array([[214, 184, 134], [203, 178, 122], [170, 160, 98], [122, 134, 74], [88, 112, 62]], np.float32); t = np.clip(v, 0, .999) * 4; i = t.astype(int); f = (t - i)[..., None]; C = pal[i] * (1 - f) + pal[np.minimum(i + 1, 4)] * f
hh = np.clip(H, 0, 6500); roca = np.array([150, 122, 92], np.float32); k = np.clip((hh - 900) / 2600, 0, 1)[..., None]; C = C * (1 - .55 * k) + roca * .55 * k; nv = np.clip((hh - 3900 + 45 * (lat - 33) * 3 + 180 * ruido(16, 3)) / 1500, 0, .93)[..., None]; C = C * (1 - nv) + np.array([240, 240, 238], np.float32) * nv
hs = ndi.gaussian_filter(np.where(tierra, H, 0), .8); gy, gx = np.gradient(hs); esc = .0052; nz = 1 / np.sqrt(1 + (gx * esc) ** 2 + (gy * esc) ** 2); sol = np.array([-.55, -.62, .56]); luz = (-gx * esc * nz * sol[0] - gy * esc * nz * sol[1] + nz * sol[2])
hb = ndi.gaussian_filter(np.where(tierra, H, 0), 7); gy, gx = np.gradient(hb); esc = .012; nz = 1 / np.sqrt(1 + (gx * esc) ** 2 + (gy * esc) ** 2); luz2 = (-gx * esc * nz * sol[0] - gy * esc * nz * sol[1] + nz * sol[2])
som = np.clip(.62 * luz + .38 * luz2, 0, 1.2) / .56; C = C * np.clip(.34 + .66 * som, .28, 1.5)[..., None] * np.array([1.02, .99, .93]); C *= (1 + .025 * ruido(5, 2))[..., None]
prof = np.clip(-ndi.gaussian_filter(H, 3), 0, 3500) / 3500; dist = ndi.distance_transform_edt(~tierra); a = np.array([84, 138, 142], np.float32); b = np.array([24, 62, 84], np.float32); q = np.clip(prof ** .5 * .8 + np.clip(dist / 90, 0, 1) * .3, 0, 1)[..., None]; A = a * (1 - q) + b * q
A *= (1 + .03 * ruido(40))[..., None]; on = np.exp(-((dist - 5) / 1.4) ** 2) * .22 + np.exp(-((dist - 11) / 1.6) ** 2) * .13 + np.exp(-((dist - 18) / 1.8) ** 2) * .07; A = A * (1 - on[..., None]) + np.array([222, 226, 200], np.float32) * on[..., None]
m = ndi.gaussian_filter(tierra.astype(np.float32), .7)[..., None]; R = A * (1 - m) + C * m; bor = np.exp(-(ndi.distance_transform_edt(tierra) / 1.3) ** 2) * tierra; R = R * (1 - .5 * bor[..., None]) + np.array([70, 48, 28], np.float32) * .5 * bor[..., None]
Image.fromarray(np.clip(R, 0, 255).astype(np.uint8)).save(sale, quality=80, method=6); print(os.path.getsize(sale) // 1024, 'KB')
