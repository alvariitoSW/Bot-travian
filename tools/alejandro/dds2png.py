"""Pasa una textura .cached.dds de 0 A.D. a PNG. Uso: python -I dds2png.py <entrada> <salida>"""
import sys
from PIL import Image
Image.open(sys.argv[1]).convert('RGBA').save(sys.argv[2], compress_level=1)
