"""El revelado de cada lámina: niebla por distancia, resplandor, color, viñeta y un poco de grano. Uso: revela.py <base> <salida.webp> <ajustes json>"""
import sys, json
import numpy as np
from PIL import Image, ImageFilter
base, sale, a = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
im = np.asarray(Image.open(base + '.png').convert('RGB'), np.float32) / 255; h, w, _ = im.shape
d = np.asarray(Image.open(base + '-d.png').convert('RGB'), np.float32)[..., :1] / 255
nb = np.array([c ** (1 / 2.2) for c in a['niebla']], np.float32); k = (1 - np.exp(-2.4 * d)) / (1 - np.exp(-2.4)) * a['denso']; im = im * (1 - k) + nb * k
p = Image.fromarray((np.clip(im - .62, 0, 1) * 255 / .38).clip(0, 255).astype(np.uint8)).resize((w // 4, h // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(w / 160))
im = 1 - (1 - np.clip(im, 0, 1)) * (1 - a['brillo'] * np.asarray(p.resize((w, h), Image.BICUBIC), np.float32) / 255)
l = im.mean(2, keepdims=True); som, luz = (np.array(t, np.float32) for t in a['tinte']); im = im * (som * (1 - l) + luz * l); im = im + (im - l) * .08
y, x = np.mgrid[0:h, 0:w].astype(np.float32); r = np.hypot((x / w - .5) * 1.05, (y / h - .5) * .95) / .72; im *= (1 - a['vineta'] * np.clip(r, 0, 1.2) ** 2.6)[..., None]
if a.get('lluvia'):   # agujas de lluvia, a tres distancias
    g = np.random.default_rng(5)
    for n, lar, f in ((2600, .018, .10), (900, .04, .13), (220, .08, .16)):
        c = Image.new('L', (w, h)); from PIL import ImageDraw; q = ImageDraw.Draw(c)
        for X, Y in zip(g.uniform(0, w, n), g.uniform(-.1 * h, h, n)): q.line((X, Y, X - lar * h * .22, Y + lar * h), fill=255, width=max(1, int(w / 1200 * (1 + lar * 12))))
        im += np.asarray(c.filter(ImageFilter.GaussianBlur(w / 1600)), np.float32)[..., None] / 255 * f
im += np.random.default_rng(3).normal(0, a['grano'], (h, w, 1)).astype(np.float32)
Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(sale, quality=84, method=6)
