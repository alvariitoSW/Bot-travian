"""AQVILA · CV1c — pinta la textura de la vela cuadrada de la nave griega (hecha a mano por código, sin fuentes externas).
Arriba, una tira de madera para la verga; debajo, lino con costuras horizontales, cabos de cargar verticales con sus anillas
(la cuadrícula que pintan los vasos griegos), relinga oscura y algo de sucio abajo.
Uso: python3 tools/nave_griega_vela.py [salida.webp]   (por defecto assets/static/nave_vela.webp)
Licencia: hecha para AQVILA; al ir unida a la trirreme de 0 A.D. se comparte también con CC BY-SA 3.0."""
import sys, random
from PIL import Image, ImageDraw, ImageFilter
S = 256
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/static/nave_vela.webp'
random.seed(7)
im = Image.new('RGB', (S, S), (226, 212, 180)); px = im.load()
# lino: grano fino y manchas suaves
for y in range(S):
    for x in range(S):
        n = random.randint(-9, 9) + (4 if (x // 2 + y) % 5 == 0 else 0)
        sucio = max(0, (y - 170)) * 0.18          # algo de sucio cerca del pujamen
        r, g, b = px[x, y]
        px[x, y] = (int(r + n - sucio), int(g + n - sucio * 1.1), int(b + n - sucio * 1.3))
im = im.filter(ImageFilter.GaussianBlur(0.6)); d = ImageDraw.Draw(im)
TOP = 20   # filas 0..15: madera de la verga
for y in range(0, 16):
    for x in range(S):
        v = 92 + random.randint(-8, 8) + (10 if (y + x // 37) % 6 == 0 else 0)
        im.putpixel((x, y), (v + 22, v - 4, v - 34))
d.line([(0, 15), (S, 15)], fill=(60, 40, 24), width=1)
# costuras horizontales (paños de lino cosidos)
for y in range(TOP + 18, S - 6, 26):
    d.line([(4, y), (S - 4, y)], fill=(184, 166, 132), width=1)
# cabos de cargar verticales con anillas
for x in range(18, S - 8, 28):
    d.line([(x, TOP), (x, S - 6)], fill=(150, 124, 90), width=2)
    for y in range(TOP + 18, S - 6, 26):
        d.ellipse([x - 3, y - 3, x + 3, y + 3], outline=(96, 74, 50), width=1)
# relinga (borde reforzado)
d.rectangle([1, TOP - 2, S - 2, S - 2], outline=(120, 98, 70), width=3)
im.save(out, 'WEBP', quality=86)
print('Vela:', out)
