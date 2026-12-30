# 6.º paso: cómo se mueve el viejo. Giros pequeños sobre la postura sentada, por posturas clave, y encima la respiración, el pulso de las manos y los ojos.
# Tres clips: sentado (respira y mira el fuego), cuenta (habla con las manos), se_va (se arropa, baja la barba y se duerme). Uso: python mueve.py <carpeta cruda>
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(AQUI, '../ciclope')]
from util import *
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as Ro
SAL = sys.argv[1]; M = json.load(open(SAL+'/malla.json')); HU, PAD, J = M['huesos'], M['padre'], np.array(M['junta']); NH = len(HU); I = {n: i for i, n in enumerate(HU)}; FPS = 8
ca = np.array(M['j']['cara']); LAD = nor(np.cross([0, 1, 0], ca)); ARR = np.cross(ca, LAD); jj = lambda k: J[I[k]]
def rx(v): return Ro.from_rotvec(np.radians(v))
class Clip:
    def __init__(s, dur, bucle): s.n = round(dur*FPS); s.dur = s.n/FPS; s.t = np.arange(s.n)/FPS; s.b = bucle; s.g = {}; s.sube = np.zeros((s.n, 3))
    def k(s, h, eje, *ks):  # grados alrededor de un eje, por claves (segundo, grados)
        t = np.array([q[0] for q in ks], float); v = np.array([q[1] for q in ks], float)
        if s.b: t = np.r_[t[-1]-s.dur, t, t[0]+s.dur]; v = np.r_[v[-1], v, v[0]]
        else: t = np.r_[-.5, t, max(t[-1], s.dur)+.5]; v = np.r_[v[0], v, v[-1]]
        return s.f(h, eje, PchipInterpolator(t, v)(s.t))
    def f(s, h, eje, v): s.g.setdefault(h, []).append((nor(np.array(eje, float)), np.asarray(v, float)*np.ones(s.n))); return s
    def onda(s, h, eje, a, c, f=0): return s.f(h, eje, a*np.sin(2*np.pi*(s.t*(round(c*s.dur)/s.dur if s.b else c)+f)))
    def haz(s):
        A = np.zeros((s.n, NH, 12)); R = [None]*NH; X = [None]*NH
        for i, h in enumerate(HU):
            L = Ro.identity(s.n)
            for e, v in s.g.get(h, []): L = L*Ro.from_rotvec(np.radians(v)[:, None]*e)
            L = L.as_matrix(); p = PAD[i]
            if p < 0: R[i] = L; X[i] = J[i]+s.sube
            else: R[i] = R[p]@L; X[i] = X[p]+np.einsum('fij,j->fi', R[p], J[i]-J[p])
            t = X[i]-np.einsum('fij,j->fi', R[i], J[i]); A[:, i] = np.concatenate([R[i], t[..., None]], -1).reshape(s.n, 12)
        return A.astype('f4')
AD = np.array([1., 0, 0])   # eje de lado a lado: positivo, hacia delante
ejes = {}
for s in 'LR':
    k = 1 if s == 'L' else -1; ab = nor(jj('ant'+s)-jj('bra'+s)); bc = nor(jj('mano'+s)-jj('ant'+s)); ejes['codo'+s] = nor(np.cross(ab, bc)); ejes['hom'+s] = AD; ejes['tw'+s] = bc; ejes['mu'+s] = nor(np.cross(bc, [0, 1, 0])); kn = nor(np.cross(jj('in1'+s)-jj('mano'+s), jj('an1'+s)-jj('mano'+s))); kn = kn*(1 if kn[1] > 0 else -1); ejes['do'+s] = kn; ejes['ded'+s] = nor(np.cross(jj('me2'+s)-jj('me1'+s), kn))
def mano(c, s, *ks):  # cierra (+) o abre (-) la mano: grados del primer nudillo
    for n, a in (('in', .75), ('me', .95), ('an', 1.1)): c.k(n+'1'+s, ejes['ded'+s], *[(t, -v*a) for t, v in ks]); c.k(n+'2'+s, ejes['ded'+s], *[(t, -v*a*.9) for t, v in ks])
    c.k('pu1'+s, ejes['do'+s], *[(t, v*.25*(1 if s == 'L' else -1)) for t, v in ks])
def vive(c, hon=1., c_=.22):  # respirar por la barriga y por los hombros; el peso que va y viene; pulso de viejo en los dedos
    c.onda('col2', AD, -.9*hon, c_); c.onda('col3', AD, -.8*hon, c_, .04); c.onda('cue1', AD, 1.3*hon, c_, .03)
    for s, k in (('L', 1), ('R', -1)): c.onda('cla'+s, [0, 0, 1], 1.5*hon*k, c_, .03); c.onda('bra'+s, [0, 0, 1], -1.1*hon*k, c_, .05); c.onda('mano'+s, ejes['mu'+s], .5, 1.6, .3*k); c.onda('in1'+s, ejes['ded'+s], .9, 2.2, .2*k); c.onda('me1'+s, ejes['ded'+s], .7, 1.8, .5)
    c.onda('col1', [0, 0, 1], .5, 1/c.dur, .1)
def ojos(c, *ks):  # mirada: (segundo, lado, alto) en grados; los párpados van con ella
    for s in 'LR':
        c.k('ojo'+s, ARR, *[(t, x) for t, x, y in ks]); c.k('ojo'+s, LAD, *[(t, -y) for t, x, y in ks]); c.k('pas'+s, LAD, *[(t, -y*.6) for t, x, y in ks]); c.k('pai'+s, LAD, *[(t, -y*.3) for t, x, y in ks])
def parpadea(c, *ts, cierra=26):
    for s in 'LR':
        v = np.zeros(c.n)
        for t in ts: v = np.maximum(v, np.exp(-((c.t-t)/.085)**2))
        c.f('pas'+s, LAD, v*cierra); c.f('pai'+s, LAD, -v*4)
clips = {}
# --- sentado: mira el fuego ---
c = clips['sentado'] = Clip(6., True); vive(c); c.k('cab', AD, (0, 6), (2.4, 7.5), (4.6, 5.)); c.k('cab', [0, 1, 0], (0, -7), (2.6, -5), (4.8, -9)); c.k('cab', ca, (0, 1.), (3, 2.4)); c.k('cue2', AD, (0, 2.), (3, 3.)); ojos(c, (0, 0, -9), (1.5, -2, -10), (1.9, 3, -8), (3.8, 1, -11), (4.2, -3, -8)); parpadea(c, 1.7, 4.1, 4.5)
for s in 'LR': c.f('pas'+s, LAD, 5.)
mano(c, 'L', (0, 2), (3, 5)); mano(c, 'R', (0, 0), (2, 4), (4, -2))
# --- cuenta: la mano derecha se levanta y dice; la izquierda acompaña sin dejar la rodilla ---
c = clips['cuenta'] = Clip(9., True); vive(c, 1.1, .33); s = 'R'
c.k('bra'+s, AD, (0, 0), (.9, -26), (1.8, -42), (2.7, -36), (3.5, -56), (4.4, -50), (5.2, -36), (6.1, -56), (7., -32), (8., -4)); c.k('bra'+s, [0, 0, 1], (0, 0), (1.2, -7), (3.5, -12), (5.2, 4), (6.3, -14), (8, 0))
c.k('ant'+s, ejes['codo'+s], (0, 0), (.9, 24), (1.8, 42), (2.5, 28), (3.5, 48), (4.1, 34), (5.2, 50), (6.1, 32), (7., 28), (8, 2)); c.k('ant2'+s, ejes['tw'+s], (0, 0), (1.2, -40), (2.6, -58), (3.6, -30), (5.2, -72), (6.2, -46), (7.4, -14), (8.2, 0)); c.k('mano'+s, ejes['mu'+s], (0, 0), (1., 10), (1.9, -10), (2.6, 8), (3.4, -14), (4.2, 10), (5.3, -6), (6.1, 12), (7.4, -4), (8.3, 0))
mano(c, 'R', (0, 0), (1.2, -10), (2., 4), (3.4, -14), (4.3, 16), (5.2, 26), (6.1, -14), (7.2, 0), (8.2, 2)); mano(c, 'L', (0, 2), (2.6, -8), (3.6, 6), (6.0, -10), (7.2, 5)); c.k('mano'+'L', ejes['muL'], (0, 0), (2.7, -10), (3.7, 4), (6., -12), (7.4, 0)); c.k('ant2L', ejes['twL'], (0, 0), (2.8, 14), (4., 0), (6., 18), (7.6, 0))
c.k('col2', AD, (0, 0), (1.8, -2.5), (3.6, 2.5), (5.4, -1), (6.2, 3), (8, 0)); c.k('col3', [0, 1, 0], (0, 0), (1.8, 4), (3.6, -3), (5.4, 5), (7., -2)); c.k('cab', AD, (0, 2), (.8, -4), (1.6, 3), (2.5, -3), (3.5, 5), (4.4, -2), (5.3, -5), (6.1, 4), (7., 0), (8, 5)); c.k('cab', [0, 1, 0], (0, -5), (1.2, -13), (2.6, -3), (3.6, -11), (5.1, -16), (6.2, -4), (7.6, -9)); c.k('cab', ca, (0, 1), (1.6, -4), (3.2, 4), (5.2, -5), (7, 3))
ojos(c, (0, 0, -7), (.6, -4, 1), (2.2, -3, 2), (2.7, 4, -7), (3.8, 1, -8), (4.3, -5, 2), (6., -4, 2), (6.5, 3, -6), (8.4, 1, -8)); parpadea(c, .55, 2.55, 4.2, 6.35, 8.1)
# la boca no va aquí: la mueve la voz (viejo.js, habla)
[c.f('cej'+s, LAD, np.interp(c.t, [0, .8, 1.6, 2.4, 3.4, 4.4, 5.2, 6.4, 7.4, 9], [0, -7, -1, 0, 3, -2, -8, -2, 1, 0])) for s in 'LR']
# --- se_va: se arropa, mira la noche una vez más, baja la barba y se duerme ---
c = clips['se_va'] = Clip(9., False); ap = sm(4.2, 7.6, c.t); vive(c, 1.35, .19); s = 'R'
c.k('braR', AD, (0, 0), (1.3, -30), (2.4, -38), (3.6, -24), (6, -20), (9, -20)); c.k('braR', [0, 1, 0], (0, 0), (1.3, 14), (2.4, 38), (3.6, 44), (9, 46)); c.k('antR', ejes['codoR'], (0, 0), (1.3, 40), (2.4, 66), (3.6, 62), (9, 60)); c.k('ant2R', ejes['twR'], (0, 0), (2, -30), (3.6, -44), (9, -44)); mano(c, 'R', (0, 0), (1.2, -10), (2.2, 28), (3.4, 34), (9, 26)); mano(c, 'L', (0, 2), (4, 6), (8, 12))
c.k('claL', [0, 0, 1], (0, 0), (2.3, 7), (4, 4), (9, 2)); c.k('claR', [0, 0, 1], (0, 0), (2.3, -8), (4, -5), (9, -3)); c.k('col1', AD, (0, 0), (2.4, -2), (5, 3), (8, 6)); c.k('col2', AD, (0, 0), (2.2, -2), (5, 3), (8, 7)); c.k('col3', AD, (0, 0), (5, 2), (8, 6)); c.k('cue1', AD, (0, 0), (2.6, -4), (5, 5), (7.2, 11), (8.4, 10)); c.k('cab', AD, (0, 5), (2.8, -5), (4.4, 6), (5.4, 12), (5.9, 8), (7.4, 20), (8.6, 19)); c.k('cab', [0, 1, 0], (0, -6), (2.2, 10), (3.4, 14), (5, -2), (8, -5)); c.k('cab', ca, (0, 1), (5, 3), (8, 9)); ojos(c, (0, 0, -8), (1.6, 2, -4), (2.4, 8, 2), (3.6, 9, 1), (4.6, 0, -9), (9, 0, -10)); parpadea(c, 1.2, 3.7)
for s_ in 'LR': c.f('pas'+s_, LAD, 5+20*np.clip(ap+.5*np.exp(-((c.t-5.2)/.35)**2), 0, 1)); c.f('pai'+s_, LAD, -4*ap); c.f('cej'+s_, LAD, 4*ap)
c.f('man', LAD, 3.5*ap)
for k in list(SAL and [f for f in os.listdir(SAL) if f.startswith('a_')]): os.remove(SAL+'/'+k)
json.dump({k: dict(n=c.n, fps=FPS, v=0, bucle=c.b) for k, c in clips.items()}, open(SAL+'/clips.json', 'w')); [c.haz().tofile(f'{SAL}/a_{k}.f4') for k, c in clips.items()]; print('clips', {k: c.n for k, c in clips.items()})
