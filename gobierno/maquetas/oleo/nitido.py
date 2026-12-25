# RD6b · Devuelve la interfaz nítida encima de la captura pintada (en el juego, la interfaz va encima del óleo).
# Uso: python3 -I nitido.py original pintada salida [x0,y0,x1,y1 ...] [--crema]
import sys
import numpy as np
from PIL import Image, ImageFilter
o = Image.open(sys.argv[1]).convert('RGB'); p = Image.open(sys.argv[2]).convert('RGB')
O = np.asarray(o).copy(); P = np.asarray(p).copy()
for r in sys.argv[4:]:
    if r == '--crema':  # cajas de nombre color pergamino: se vuelven nítidas
        f = O.astype(int)
        m = (f[..., 0] > 205) & (f[..., 1] > 190) & (f[..., 2] > 150) & (f.max(2) - f.min(2) < 70)
        mi = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(7))
        m = np.asarray(mi) > 128
        P[m] = O[m]
        continue
    x0, y0, x1, y1 = map(int, r.split(','))
    P[y0:y1, x0:x1] = O[y0:y1, x0:x1]
Image.fromarray(P).save(sys.argv[3], quality=88)
