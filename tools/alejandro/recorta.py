"""AQVILA · campaña de Alejandro: del busto entero al medallón (cara centrada, un punto más de luz). Uso: python recorta.py <bustos> <assets/alejandro>"""
import glob, os, sys
from PIL import Image
CARA = dict(clito=(.36, .52), dario=(.43, .48), parmenion=(.35, .56), demostenes=(.51, .43), antipatro=(.50, .41), calistenes=(.39, .42), filipo=(.43, .40), filotas=(.42, .40), hefestion=(.41, .42), ptolomeo=(.42, .41), nearco=(.47, .36),
            alejandro=(.42, .38), alejandro_yelmo=(.42, .35), crateros=(.50, .33), bagoas=(.52, .36), beso=(.46, .38))
LADO = .66
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.webp'))):
    n = os.path.basename(f)[:-5]; im = Image.open(f).convert('RGB'); w = im.width; x, y = CARA.get(n, (.51, .37)); l = LADO * w
    a, b = min(max(0, x * w - l / 2), w - l), min(max(0, y * w - l / 2), w - l)
    im = im.crop([round(v) for v in (a, b, a + l, b + l)]).point([min(255, round(255 * (v / 255) ** .78 * 1.05)) for v in range(256)] * 3); im.save(os.path.join(sys.argv[2], 'cara-' + n + '.webp'), quality=88, method=6)
