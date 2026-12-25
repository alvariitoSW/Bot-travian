"""AQVILA · OB-P1v7 · Tira «escena ↔ referencia». python3 -I gobierno/maquetas/muro/tira-ref.py
Pone al lado de cada captura del choque de 30 s (OB-P1v7-<seg>-<fase>.jpg) un DIBUJO PROPIO de la postura clave que se toma de la vasija o del
texto antiguo (líneas de cabeza, tronco, piernas, brazo de la lanza, lanza de 2,5 m y aspis de 0,9 m a escala de un hombre de 1,75 m).
No es copia de ninguna imagen: las fotos de museo no entran al repositorio (plan OB-P1v7, punto 2). Sale OB-P1v7-ref-<seg>-<fase>.jpg."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
CAP = os.path.join(RAIZ, 'gobierno', 'capturas-tarea')
# postura de perfil, mirando a la derecha; metros (x adelante, y arriba). c: cabeza, cu: cuello, ca: cadera, rd/ri: rodillas, pd/pi: pies,
# co/ma: codo y mano de la lanza, lz: [ángulo de la lanza en grados (0 = horizontal, + punta arriba), fracción de lanza por delante de la mano],
# es: centro del aspis, al: ángulo del aspis visto de canto (0 = de frente al rival)
POSES = {
  'acercan': dict(fuente='Olpe Chigi, c. 640 a.C. (Villa Giulia, Roma, 22679) · Tucídides 5.70: al paso, despacio',
    c=(0.05, 1.62), cu=(0.03, 1.50), ca=(0.0, 0.95), rd=(0.18, 0.52), ri=(-0.12, 0.50), pd=(0.25, 0.02), pi=(-0.22, 0.02),
    co=(-0.12, 1.30), ma=(0.02, 1.62), lz=(62, 0.62), es=(0.22, 1.12), al=0),
  'bajan': dict(fuente='Olpe Chigi (Villa Giulia 22679): lanzas por encima del hombro, escudos solapados',
    c=(0.08, 1.60), cu=(0.05, 1.48), ca=(0.0, 0.93), rd=(0.20, 0.50), ri=(-0.14, 0.48), pd=(0.28, 0.02), pi=(-0.26, 0.02),
    co=(-0.20, 1.45), ma=(0.02, 1.58), lz=(-4, 0.68), es=(0.26, 1.10), al=0),
  'choque': dict(fuente='Tirteo fr. 11 West: «escudo contra escudo, cimera con cimera» · Heródoto 6.112',
    c=(0.18, 1.52), cu=(0.13, 1.41), ca=(0.0, 0.88), rd=(0.28, 0.48), ri=(-0.22, 0.42), pd=(0.36, 0.02), pi=(-0.48, 0.02),
    co=(-0.16, 1.42), ma=(0.05, 1.56), lz=(-10, 0.70), es=(0.34, 1.05), al=0),
  'empuje': dict(fuente='Exequias, ánfora B210 (British Museum 1836,0224.127): estocada por encima del hombro',
    c=(0.26, 1.45), cu=(0.20, 1.35), ca=(0.0, 0.85), rd=(0.32, 0.46), ri=(-0.28, 0.38), pd=(0.40, 0.02), pi=(-0.62, 0.02),
    co=(0.02, 1.55), ma=(0.28, 1.58), lz=(-14, 0.72), es=(0.40, 1.02), al=0),
  'caidos': dict(fuente='Pintor de Brygos, copa G152 (Louvre): el caído bajo su escudo',
    c=(0.75, 0.16), cu=(0.62, 0.17), ca=(0.05, 0.14), rd=(-0.32, 0.30), ri=(-0.38, 0.10), pd=(-0.80, 0.06), pi=(-0.85, 0.04),
    co=(0.42, 0.42), ma=(0.62, 0.55), lz=(8, 0.5), es=(0.35, 0.30), al=60),
  'cede': dict(fuente='Tucídides 5.71: la línea se arrima a la derecha y cede por el ala',
    c=(-0.04, 1.55), cu=(-0.02, 1.44), ca=(0.0, 0.90), rd=(0.15, 0.48), ri=(-0.20, 0.47), pd=(0.22, 0.02), pi=(-0.40, 0.02),
    co=(-0.22, 1.20), ma=(-0.02, 1.38), lz=(30, 0.62), es=(0.20, 1.12), al=0),
  'huida': dict(fuente='Arquíloco fr. 5 West: «el escudo lo dejé junto a un arbusto»',
    c=(-0.22, 1.58), cu=(-0.18, 1.47), ca=(0.0, 0.95), rd=(-0.38, 0.62), ri=(0.20, 0.45), pd=(-0.42, 0.18), pi=(0.30, 0.02),
    co=(-0.10, 1.12), ma=(-0.30, 1.00), lz=(150, 0.5), es=(0.30, 0.95), al=80),
}
def dibuja(p, W, H):
  im = Image.new('RGB', (W, H), (238, 228, 206)); d = ImageDraw.Draw(im)
  esc = H / 3.3; ox, oy = W * 0.5, H * 0.9
  P = lambda q: (ox + q[0] * esc, oy - q[1] * esc)
  d.line([(0, oy), (W, oy)], fill=(150, 130, 100), width=2)
  neg, gro = (28, 22, 18), max(3, int(esc * 0.05))
  # lanza (dory 2,5 m) por la mano
  import math
  a = math.radians(p['lz'][0]); f = p['lz'][1]; L = 2.5; mx, my = p['ma']
  pu = (mx + math.cos(a) * L * f, my + math.sin(a) * L * f); re = (mx - math.cos(a) * L * (1 - f), my - math.sin(a) * L * (1 - f))
  d.line([P(re), P(pu)], fill=(90, 60, 30), width=max(2, gro // 2))
  pt = (pu[0] + math.cos(a) * 0.12, pu[1] + math.sin(a) * 0.12); d.line([P(pu), P(pt)], fill=(170, 120, 50), width=gro)
  # cuerpo
  for a1, b1 in [('cu', 'ca'), ('ca', 'rd'), ('rd', 'pd'), ('ca', 'ri'), ('ri', 'pi'), ('cu', 'co'), ('co', 'ma')]:
    d.line([P(p[a1]), P(p[b1])], fill=neg, width=gro)
  r = 0.12 * esc; cx, cy = P(p['c']); d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=neg)
  # aspis (0,9 m), visto de canto: elipse según su ángulo
  R = 0.45 * esc; ex, ey = P(p['es']); k = max(0.18, abs(math.cos(math.radians(90 - p['al']))) if p['al'] else 0.22)
  d.ellipse([ex - R * k, ey - R, ex + R * k, ey + R], outline=(150, 100, 30), width=gro, fill=(196, 150, 70))
  return im
def fuente(t):
  for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
    if os.path.exists(f): return ImageFont.truetype(f, t)
  return ImageFont.load_default()
hechas = 0
for n in sorted(os.listdir(CAP)):
  if not n.startswith('OB-P1v7-') or not n.endswith('.jpg') or 'vertical' in n or '-ref-' in n or 'arriba' in n or 'silueta' in n: continue
  partes = n[:-4].split('-'); seg, fase = partes[2], partes[3]
  if fase not in POSES: continue
  esc = Image.open(os.path.join(CAP, n)).convert('RGB'); W0, H0 = esc.size
  esc = esc.crop((int(W0 * 0.2), int(H0 * 0.12), int(W0 * 0.8), H0)).resize((int(W0 * 0.6 * 1.14), int(H0 * 0.88 * 1.14)))   # el centro del choque, más cerca
  W, H = esc.size; rw = int(H * 0.62)
  ref = dibuja(POSES[fase], rw, H - 46)
  out = Image.new('RGB', (W + rw, H), (20, 16, 12)); out.paste(esc, (0, 0)); out.paste(ref, (W, 0))
  d = ImageDraw.Draw(out); f1, f2 = fuente(15), fuente(11)
  d.text((W + 8, H - 42), 'Referencia (dibujo propio)', fill=(240, 220, 170), font=f1)
  txt = POSES[fase]['fuente']; lineas = []; l = ''
  for w in txt.split(' '):
    if len(l) + len(w) > 34: lineas.append(l); l = w
    else: l = (l + ' ' + w).strip()
  lineas.append(l); d.rectangle([W, 0, W + rw, 14 * len(lineas) + 8], fill=(20, 16, 12))
  for i, t in enumerate(lineas): d.text((W + 6, 4 + 14 * i), t, fill=(240, 220, 170), font=f2)
  d.text((8, H - 22), f'Escena, segundo {int(seg)}', fill=(255, 255, 255), font=f1)
  o = os.path.join(CAP, f'OB-P1v7-ref-{seg}-{fase}.jpg'); out.save(o, quality=84); hechas += 1; print(os.path.basename(o))
print(hechas, 'tiras')
