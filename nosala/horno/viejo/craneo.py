# 5.º paso y medio: redondea el cráneo (parte en dos las aristas largas de la coronilla, por la curva que marcan sus normales), pinta de negro el hueco de la boca
# y quita su fondo, que no se ve: lo que se gana arriba se paga dentro. Trabaja sobre m.* y guarda los de antes en m0.*: se puede repetir.
# Uso: $TALLER/blender/bin/python craneo.py <carpeta cruda>
import sys, os, shutil
import numpy as np
from scipy.spatial import cKDTree
import bpy; from mathutils.bvhtree import BVHTree
FO, LA, AL = 5, .021, 30   # desde qué hondura (mm) se quita la boca; qué arista es larga (m); desde qué altura sobre los ojos (mm)
S = sys.argv[1]+'/'; TI = dict(p=('f4', 3), n=('f4', 3), c=('f4', 3), u=('f4', 2), q=('f4', 4), si=('u1', 4), sw=('u1', 4), i=('u4', 3)); A = {}
for k, (t, n) in TI.items():
    if not os.path.exists(S+'m0.'+k): shutil.copy(S+'m.'+k, S+'m0.'+k)
    A[k] = np.fromfile(S+'m0.'+k, t).reshape(-1, n)
Q = np.load(S+'piezas.npz', allow_pickle=True); ot = 0; I = A.pop('i').astype(int)
for B in Q['PZ']:
    if B['nom'] == 'cuerpo': break
    ot += len(B['t'])
nt = len(B['t']); d, a = cKDTree(B['p']).query(A['p']); es = np.zeros(len(d), bool); es[I[ot:ot+nt].ravel()] = True; assert d[es].max() < 1e-5 and np.abs(A['p'][I[ot:ot+nt]]-B['p'][B['t']]).max() < 1e-5
q0 = (B['r']-Q['E0'])*1000; q, w = q0[a], B['w'][:, list(Q['HU']).index('cab')][a]; # por dentro de la boca está todo lo que tiene labio o mejilla delante
co = np.where((np.abs(q0[:, 0]) < 42)&(q0[:, 1] < -58)&(q0[:, 1] > -100)&(q0[:, 2] > -135))[0]; ar = BVHTree.FromPolygons(q0.tolist(), B['t'].tolist()); hon = np.zeros(len(q0)); hon[co] = [(lambda r: 0 if r[0] is None or r[3] > 118 else r[3]+.7)(ar.ray_cast((x, y, z+.7), (0, 0, 1))) for x, y, z in q0[co].tolist()]
hon = hon[a]*es; A['c'][hon > 0] = 0
fuera = np.zeros(len(I), bool); fuera[ot:ot+nt] = (hon[I[ot:ot+nt]] > FO).all(1); antes = len(I); I = I[~fuera]
T0 = len(I); zona = es&(w > .6)&(q[:, 1] > AL)&(q[:, 2] < 5)
for vez in range(2):
    P, N = A['p'], A['n']; cl = {}; nue = {k: [] for k in A}; J = []; cu = len(P); R = np.round(P, 5)
    def medio(a, b):
        global cu
        if not (zona[a] and zona[b]) or np.linalg.norm(P[a]-P[b]) < LA: return None
        k = (min(a, b), max(a, b))
        if k not in cl:
            d = P[b]-P[a]; m = (P[a]+P[b])/2-((d@N[a])*N[a]-(d@N[b])*N[b])/8; nn = N[a]+N[b]; cl[k] = cu; cu += 1
            for c in nue: nue[c].append(m if c == 'p' else nn/np.linalg.norm(nn) if c == 'n' else A[c][a] if c in ('si', 'sw') else (A[c][a]+A[c][b])/2)
        return cl[k]
    for a, b, c in I:
        ab, bc, ca = medio(a, b), medio(b, c), medio(c, a); k = [x is not None for x in (ab, bc, ca)]
        if sum(k) == 0: J.append((a, b, c))
        elif sum(k) == 3: J += [(a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca)]
        else:
            while not (k[0] and not k[2]): a, b, c, ab, bc, ca, k = b, c, a, bc, ca, ab, [k[1], k[2], k[0]]   # la primera se parte y la última no
            J += [(a, ab, c), (ab, bc, c), (ab, b, bc)] if k[1] else [(a, ab, c), (ab, b, c)]
    if nue['p']:
        for c in A: A[c] = np.concatenate([A[c], np.array(nue[c], A[c].dtype)])
        zona = np.concatenate([zona, np.ones(len(nue['p']), bool)])
    I = np.array(J)
for k in A: A[k].tofile(S+'m.'+k)
I.astype('u4').tofile(S+'m.i'); print('boca: fuera', antes-T0, '· cráneo: dentro', len(I)-T0, '· en total', len(I), 'triángulos', len(A['p']), 'puntos')
