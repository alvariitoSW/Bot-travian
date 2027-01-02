"""Sobre el pelo pintado. Escribe los dos niveles en JSON para cuece.mjs."""
from pathlib import Path
import json
import numpy as np
from scipy.spatial import cKDTree
from PIL import Image

datos = Path(__file__).resolve().parents[3] / 'datos'
b = (datos / 'nuevo.bin').read_bytes()
n = int.from_bytes(b[:4], 'little')
mi, es = np.frombuffer(b, '<f', 6, 16).reshape(2, 3)
p = np.frombuffer(b, '<u2', n*4, 40).reshape(n, 4)[:, :3]*es + mi
uv = np.frombuffer(b, '<u2', n*2, 40+n*12).reshape(n, 2)/65535
im = np.asarray(Image.open(datos / 'nuevo_c.webp').convert('RGB'))
r = im[(uv[:, 1]*(im.shape[0]-1)).astype(int), (uv[:, 0]*(im.shape[1]-1)).astype(int), 0]
# El límite sube por encima de orejas y cejas. Conservar el nacimiento de cada sien.
x, y, z = p.T
base = p[(r < 63) & (y > 1.536+.112*np.clip((z+.083)/.16, 0, 1)) &
         ((y > 1.617) | (z < -.045))]
centro = np.array([.028, 1.644, .003])
radio = np.array([.086, .111, .108])


def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


norm = unit((base-centro)/radio**2)
arbol = cKDTree(base)
# Separación de raíces por muestreo del punto más alejado.
raices = [np.argmax(base[:, 1])]
d = np.full(len(base), np.inf)
for _ in range(84):
    d = np.minimum(d, np.linalg.norm(base-base[raices[-1]], axis=1))
    raices.append(np.argmax(d * (1+.62*norm[:, 1]+.25*norm[:, 2])))


def haz(ligero):
    rng = np.random.default_rng(365)
    P, C, I = [], [], []
    for j, i in enumerate(raices):
        a, normal = base[i], norm[i]
        frente = a[2] > .072 and a[1] < 1.716
        if ligero and j >= 50 and not frente:
            continue
        u = unit(np.cross(normal, [0, 0, 1] if abs(normal[2]) < .84 else [0, 1, 0]))
        v = np.cross(normal, u)
        fase = rng.uniform(0, 6.28)
        sentido = rng.choice([-1, 1])
        alto = np.clip(normal[1]+.23, .16, 1)
        largo = (.008 + alto*.006) * rng.uniform(.77, 1.14)
        tono = np.array([.025, .012, .006])*rng.uniform(.52, 1.22)
        tramos, lados = (6, 4) if ligero else (8, 4)
        t = np.linspace(0, 1, tramos+1)
        ang = fase + sentido*t*rng.uniform(3.3, 5.35)
        q = a + largo*(np.cos(ang)[:, None]*u+.66*np.sin(ang)[:, None]*v)
        q += (t-.5)[:, None]*largo*u*sentido
        if frente:
            q[:, 1] -= t**2*rng.uniform(.007, .017)
        # Sobre el contorno local, sin llevar la punta al interior de la frente.
        _, ids = arbol.query(q, k=5)
        h = np.mean(np.sum((base[ids]-q[:, None])*normal, axis=2), axis=1)
        q += (h-.004 + (.005+alto*.005)*np.sin(2.5*t)**.8)[:, None]*normal
        E = unit(np.gradient(q, axis=0))
        U = unit(np.cross(normal, E))
        V = np.cross(E, U)
        inicio = len(P)
        for k, s in enumerate(t):
            ancho = (.0033+.0014*alto)*(.12+.88*np.sin(np.pi*s)**.64)*(1.20 if ligero else 1)
            for l in range(lados):
                g = 2*np.pi*l/lados
                P.append((q[k]+ancho*(np.cos(g)*U[k]+.55*np.sin(g)*V[k])).tolist())
                C.append((tono*(.64+.19*np.sin(g)+.14*s+.25*np.cos(2*g))).tolist())
                if k:
                    A = inicio+(k-1)*lados+l
                    B = inicio+(k-1)*lados+(l+1)%lados
                    I.extend([A, B, A+lados, B, B+lados, A+lados])
    return dict(P=P, C=C, I=I)


print(json.dumps([haz(False), haz(True)]))
