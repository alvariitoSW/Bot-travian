# RD7b: prueba de silueta y medidas de una captura. Uso: python3 -I mide.py captura.jpg silueta.jpg  (escribe JSON en la salida estándar)
import sys, json
from PIL import Image, ImageFilter, ImageStat
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); W, H = im.size
g = im.convert('L')
def media(box): return round(ImageStat.Stat(g.crop(box)).mean[0], 1)
q = im.resize((W // 4, H // 4)).quantize(6, method=Image.MEDIANCUT)
pal = q.getpalette(); cnt = sorted(q.getcolors(), reverse=True); tot = sum(c for c, _ in cnt)
paleta = ['#%02x%02x%02x (%d%%)' % (pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2], round(100 * c / tot)) for c, i in cnt]
sil = g.filter(ImageFilter.GaussianBlur(W / 25)); sil.save(dst, quality=88)
px = sil.load(); mx = max((px[x, y], x, y) for x in range(0, W, 3) for y in range(0, H, 3))
# horizonte: la fila donde el brillo cambia más en vertical en el centro (aprox.)
cielo = media((0, 0, W, H // 3))
lejana = media((0, int(H * 0.50), W, int(H * 0.58)))
cercana = media((0, int(H * 2 / 3), W, H))
print(json.dumps({'ancho': W, 'alto': H, 'claro_x': round(mx[1] / W, 2), 'claro_y': round(mx[2] / H, 2), 'claro_valor': mx[0],
                  'cielo_tercio_superior': cielo, 'agua_lejana': lejana, 'agua_cercana': cercana,
                  'lejana_sobre_cielo': round(lejana / max(cielo, 1), 2), 'paleta': paleta}, ensure_ascii=False))
