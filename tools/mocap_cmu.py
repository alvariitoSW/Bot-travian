"""AQVILA · OB-P1 · Movimientos de captura real (base de Carnegie Mellon, CMU) pasados al esqueleto del hoplita.

  python3 tools/mocap_cmu.py --bvh <carpeta con los .bvh> [--tira <carpeta>] [--solo clip,clip] [--mira 76_04[,t0,t1]]

Fuente: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), en la conversión a BVH de B. Hahne (cgspeed.com, 2010).
Licencia de CMU: libre para cualquier uso, también en productos comerciales; no se puede revender la base tal cual. Ver assets/soldados/LICENSE.txt.
Los .bvh NO van en el repositorio: se bajan (lista en FUENTES) de raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/<sujeto>/<id>.bvh.

Qué hace: lee el BVH, lo pasa al esqueleto de MakeHuman del soldado (giros desde el reposo, como construir/anim.py), ata los tobillos a los
de la captura (los pies no patinan), pone el aspis en el brazo izquierdo y la lanza en la mano derecha (cinemática inversa sobre el cuerpo
capturado: cadera, tronco, peso y piernas son los del actor) y hornea las matrices de piel de 36 huesos (los dedos los pone la página).
Sale assets/soldados/movimientos_ob_36.bin (medias precisiones, 36 huesos × 3 × 4 por cuadro) y movimientos_ob.json (clips, zancadas, fuentes).
Solo numpy (y PIL para las tiras de palotes de --tira y --mira)."""
import sys, os, json, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
os.environ.setdefault('MH_DATOS', '/opt/aqvila-taller/mhdata')
sys.path.insert(0, os.path.join(RAIZ, 'gobierno/maquetas/soldado-rome2/construir'))
import warnings; warnings.simplefilter('ignore')
import mh, exportar as X, poses
from anim import eje, marco, rmin, orto, fk

# ------------------------------------------------------------------ BVH
def leer_bvh(ruta):
    t = open(ruta).read().split(); i = 0; nom, pad, off, can = [], [], [], []; pila = []
    while t[i] != 'MOTION':
        k = t[i]
        if k in ('ROOT', 'JOINT'): nom.append(t[i + 1]); pad.append(pila[-1] if pila else -1); off.append(None); can.append([]); i += 2
        elif k == 'End': nom.append('_fin'); pad.append(pila[-1]); off.append(None); can.append([]); i += 2
        elif k == '{': pila.append(len(nom) - 1); i += 1
        elif k == '}': pila.pop(); i += 1
        elif k == 'OFFSET': off[pila[-1]] = [float(x) for x in t[i + 1:i + 4]]; i += 4
        elif k == 'CHANNELS': n = int(t[i + 1]); can[pila[-1]] = t[i + 2:i + 2 + n]; i += 2 + n
        else: i += 1
    nf = int(t[i + 2]); dt = float(t[i + 5]); i += 6; nc = sum(len(c) for c in can)
    M = np.array(t[i:i + nf * nc], float).reshape(nf, nc)
    return dict(nom=nom, pad=pad, off=np.array(off), can=can, M=M, dt=dt)

def mundo(b, cuadros):
    """Giros (F, J, 3, 3) y posiciones (F, J, 3) de mundo en los cuadros pedidos."""
    M = b['M'][cuadros]; F = len(M); J = len(b['nom']); R = np.zeros((F, J, 3, 3)); P = np.zeros((F, J, 3)); c = 0
    for j in range(J):
        L = np.tile(np.eye(3), (F, 1, 1)); tr = np.tile(b['off'][j], (F, 1))
        for ch in b['can'][j]:
            v = M[:, c]; c += 1
            if ch.endswith('position'): tr[:, 'XYZ'.index(ch[0])] = v
            else:
                a = np.radians(v); co, si = np.cos(a), np.sin(a); E = np.tile(np.eye(3), (F, 1, 1)); k = 'XYZ'.index(ch[0]); p, q = (k + 1) % 3, (k + 2) % 3
                E[:, p, p] = co; E[:, p, q] = -si; E[:, q, p] = si; E[:, q, q] = co; L = L @ E
        p = b['pad'][j]
        if p < 0: R[:, j] = L; P[:, j] = tr
        else: R[:, j] = R[:, p] @ L; P[:, j] = P[:, p] + np.einsum('fij,fj->fi', R[:, p], tr)
    return R, P

# hueso de MakeHuman -> (articulación CMU, cómo se alinea)
def _lado(L):
    S = 'Left' if L == 'L' else 'Right'
    return {'clavicle.' + L: (S + 'Shoulder', 'upperarm01.' + L, S + 'Arm'), 'upperarm01.' + L: (S + 'Arm', 'lowerarm01.' + L, S + 'ForeArm'), 'lowerarm01.' + L: (S + 'ForeArm', 'wrist.' + L, S + 'Hand'),
            'wrist.' + L: (S + 'Hand', 'MANO', S + 'HandIndex1'), 'upperleg01.' + L: (S + 'UpLeg', 'lowerleg01.' + L, S + 'Leg'), 'lowerleg01.' + L: (S + 'Leg', 'foot.' + L, S + 'Foot'), 'foot.' + L: (S + 'Foot', 'PIE', S + 'ToeBase')}
MAPA = {'root': ('Hips', None, None), 'spine05': ('LowerBack', None, None), 'spine03': ('Spine', None, None), 'spine02': ('Spine1', None, None), 'neck01': ('Neck', None, None), 'neck03': ('Neck1', None, None), 'head': ('Head', None, None), **_lado('L'), **_lado('R')}

_MH = None
def cuerpo():
    global _MH
    if _MH is None:
        m = mh.construir(); util, _ = X.huesos_utiles(m, sin_dedos=True); m['util'] = util; m['ix'] = {b: i for i, b in enumerate(m['huesos'])}; _MH = m
    return _MH

def toma(ruta, t0=0.0, t1=None, fps=30, gira=None, ref=0):
    """Un trozo de un BVH (segundos t0..t1) pasado al soldado. Devuelve dict(D, libre, raiz, F, fps).
    Se endereza: en el primer cuadro mira a +Z y está sobre el origen. gira: grados extra alrededor de Y."""
    m = cuerpo(); b = leer_bvh(ruta); nf = len(b['M']); t1 = (nf - 1) * b['dt'] if t1 is None else min(t1, (nf - 1) * b['dt'])
    n = max(2, int(round((t1 - t0) * fps)) + 1); cu = np.clip(np.round((t0 + np.arange(n) / fps) / b['dt']).astype(int), 1, nf - 1)
    R, P = mundo(b, cu); J = {n_: i for i, n_ in enumerate(b['nom']) if n_ != '_fin'}; of = b['off']
    # suelo de la captura: lo más bajo que llega un tobillo en toda la toma (no solo en el trozo)
    todo = np.arange(1, nf, max(1, int(round(1 / (b['dt'] * 15))))); _, Pt = mundo(b, todo); suelo = min(np.percentile(Pt[:, J['LeftFoot'], 1], 3), np.percentile(Pt[:, J['RightFoot'], 1], 3))
    # enderezar: el frente de la cadera en el primer cuadro -> +Z
    fr = np.cross(P[ref, J['LeftUpLeg']] - P[ref, J['RightUpLeg']], [0, 1.0, 0]); yaw = np.arctan2(fr[0], fr[2]); G = eje([0, 1, 0], -yaw + np.radians(gira or 0)); o = P[ref, J['Hips']] * [1, 0, 1]   # ref: el cuadro que manda (0, o -1 si la toma se va a poner del revés)
    R = G @ R; P = (P - o) @ G.T
    cab = m['cab']; H = m['huesos']; ix = m['ix']; nb = len(H); D = np.tile(np.eye(3), (n, nb, 1, 1)); libre = np.zeros(nb, bool)
    for bn, (s, h, sh) in MAPA.items():
        if h is None: A = np.eye(3)
        elif h == 'MANO': L = bn[-1]; A = marco(of[J[sh]], np.array([0, 0, -1.0])) @ marco(cab['finger3-1.' + L] - cab[bn], cab['finger5-1.' + L] - cab['finger2-1.' + L]).T
        elif h == 'PIE': L = bn[-1]; A = marco(of[J[sh]], np.array([1.0, 0, 0])) @ marco(cab['toe3-1.' + L] - cab[bn], np.array([1.0, 0, 0])).T
        else: A = rmin(cab[h] - cab[bn], of[J[sh]])
        D[:, ix[bn]] = R[:, J[s]] @ A; libre[ix[bn]] = True
    # escala: largo de pierna
    pl = lambda a, c: np.linalg.norm(cab[c] - cab[a]); Lt = pl('upperleg01.L', 'lowerleg01.L') + pl('lowerleg01.L', 'foot.L'); Ls = np.linalg.norm(of[J['LeftLeg']]) + np.linalg.norm(of[J['LeftFoot']]); k = Lt / Ls
    # la cadera: el punto medio de las dos articulaciones del muslo, a la altura de la captura
    ys = lambda p: cab['foot.L'][1] + (p[:, 1] - suelo) * k
    mid_s = (P[:, J['LeftUpLeg']] + P[:, J['RightUpLeg']]) / 2; mid_t0 = (cab['upperleg01.L'] + cab['upperleg01.R']) / 2
    mid = np.stack([mid_s[:, 0] * k, ys(mid_s), mid_s[:, 2] * k], 1); raiz = mid - np.einsum('fij,j->fi', D[:, ix['root']], mid_t0 - cab['root'])
    T = dict(D=D, libre=libre, raiz=raiz, F=n, fps=fps, k=k)
    # tobillos de la captura (a escala), con el ancho de caderas del soldado
    lat = np.einsum('fij,j->fi', D[:, ix['root']], np.array([1.0, 0, 0])); extra = cab['upperleg01.L'][0] - np.linalg.norm(P[0, J['LeftUpLeg']] - P[0, J['RightUpLeg']]) * k / 2
    T['tob'] = {}
    for L, S, sg in (('L', 'Left', 1), ('R', 'Right', -1)):
        a = P[:, J[S + 'Foot']]; T['tob'][L] = np.stack([a[:, 0] * k, np.maximum(ys(a), cab['foot.L'][1]), a[:, 2] * k], 1) + lat * [1, 0, 1] * sg * extra * 0.6
    piernas(T); return T

def dos_huesos(s, w, polo, L1, L2):
    v = w - s; d = np.linalg.norm(v); d2 = min(d, (L1 + L2) * 0.995); v = v / max(d, 1e-9); a = (L1 * L1 - L2 * L2 + d2 * d2) / (2 * d2); r = np.sqrt(max(L1 * L1 - a * a, 1e-9))
    pp = polo - v * (polo @ v); pp = pp / max(np.linalg.norm(pp), 1e-9); return s + v * a + pp * r, s + v * d2

def piernas(T, lados='LR'):
    """Ata cada tobillo a su sitio (T['tob']): la rodilla dobla hacia donde doblaba en la captura."""
    m = cuerpo(); cab = m['cab']; ix = m['ix']; D = T['D']; P = fk(m, D, T['libre'], T['raiz'])
    for L in lados:
        iu, il, ifo = ix['upperleg01.' + L], ix['lowerleg01.' + L], ix['foot.' + L]; s0, e0, w0 = cab['upperleg01.' + L], cab['lowerleg01.' + L], cab['foot.' + L]
        L1 = np.linalg.norm(e0 - s0); L2 = np.linalg.norm(w0 - e0); Fu = marco(e0 - s0, w0 - e0); Ff = marco(w0 - e0, e0 - s0)
        for f in range(T['F']):
            s = P[f, iu]; rod = P[f, il] - s; pie = P[f, ifo] - s; polo = rod - pie * (rod @ pie) / max(pie @ pie, 1e-9)
            if np.linalg.norm(polo) < 0.02: polo = D[f, ix['root']] @ np.array([0, 0, 1.0])
            e, w = dos_huesos(s, T['tob'][L][f], polo, L1, L2); D[f, iu] = marco(e - s, w - e) @ Fu.T; D[f, il] = marco(w - e, e - s) @ Ff.T
    return T

# ------------------------------------------------------------------ operaciones sobre una toma
def mezR(A, B, w):
    """Mezcla de giros (…,3,3) con peso w (escalar o (F,))."""
    w = np.asarray(w, float); w = w.reshape(w.shape + (1,) * (A.ndim - w.ndim)) if w.ndim else w; M = A * (1 - w) + B * w
    U, _, Vt = np.linalg.svd(M); R = U @ Vt; d = np.linalg.det(R); U[..., :, 2] *= np.sign(d)[..., None]; return U @ Vt
def ss(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def corta(T, a, b):
    U = dict(T); U['D'] = T['D'][a:b].copy(); U['raiz'] = T['raiz'][a:b].copy(); U['tob'] = {L: v[a:b].copy() for L, v in T['tob'].items()}; U['F'] = len(U['D']); return U
def en_sitio(T, todo=False):
    """Quita el avance: la raíz se queda sobre el origen (sin la deriva lineal; con todo=True, sin nada de lo horizontal)."""
    n = T['F']; u = np.arange(n) / max(1, n - 1)
    for e in (0, 2):
        d = T['raiz'][:, e].copy() if todo else T['raiz'][0, e] + (T['raiz'][-1, e] - T['raiz'][0, e]) * u
        T['raiz'][:, e] -= d
        for L in 'LR': T['tob'][L][:, e] -= d
    return T
def bucle(T, nm=8):
    """Cierra el ciclo: reparte en los nm últimos cuadros lo que le falta al último para ser el primero."""
    n = T['F']; D = T['D']; r = T['raiz']; dD = D[0] @ np.swapaxes(D[-1], -1, -2); dr = r[0] - r[-1]; dt = {L: T['tob'][L][0] - T['tob'][L][-1] for L in 'LR'}
    for i in range(nm):
        w = ss((i + 1) / nm); f = n - nm + i; D[f] = mezR(D[f], dD @ D[f], w); r[f] = r[f] + dr * w
        for L in 'LR': T['tob'][L][f] = T['tob'][L][f] + dt[L] * w
    return T
def ciclo(T, per_min, per_max):
    """Busca el mejor ciclo (dos cuadros iguales separados per_min..per_max cuadros) y lo corta."""
    m = cuerpo(); ix = m['ix']; hs = [ix[k] for k in ('upperleg01.L', 'upperleg01.R', 'lowerleg01.L', 'lowerleg01.R', 'spine03', 'root')]; n = T['F']; mejor = (1e9, 0, 0)
    for a in range(0, n - per_min):
        for p in range(per_min, per_max + 1):
            if a + p >= n: break
            e = np.abs(T['D'][a, hs] - T['D'][a + p, hs]).sum() + 8 * abs(T['raiz'][a, 1] - T['raiz'][a + p, 1]) + 4 * np.abs(T['D'][min(a + 1, n - 1), hs] - T['D'][min(a + p + 1, n - 1), hs]).sum()
            if e < mejor[0]: mejor = (e, a, p)
    _, a, p = mejor; return corta(T, a, a + p + 1)
def recentra(T):
    """La raíz vuelve al origen al final (los golpes y paradas acaban donde empezaron): reparte la deriva con una curva suave."""
    n = T['F']; u = ss(np.arange(n) / max(1, n - 1))
    for e in (0, 2):
        d0 = T['raiz'][0, e]; d = d0 + (T['raiz'][-1, e] - d0) * u; T['raiz'][:, e] -= d
        for L in 'LR': T['tob'][L][:, e] -= d
    return T
def funde(T, G, n0=0, n1=0, fg0=0, fg1=None):
    """Funde el principio (n0 cuadros) y el final (n1) de T con la postura G (un cuadro de otra toma): todo golpe sale de la guardia y vuelve."""
    fg1 = fg0 if fg1 is None else fg1
    for n, f0, sg, fg in ((n0, 0, 1, fg0), (n1, T['F'] - 1, -1, fg1)):
        for i in range(n):
            w = 1 - ss(i / n); f = f0 + sg * i; T['D'][f] = mezR(T['D'][f], G['D'][fg], w); T['raiz'][f] = T['raiz'][f] * (1 - w) + G['raiz'][fg] * w
            for L in 'LR': T['tob'][L][f] = T['tob'][L][f] * (1 - w) + G['tob'][L][fg] * w
    return T
def remuestrea(T, fps):
    """Otra cadencia (menos cuadros): interpola."""
    if fps == T['fps']: return T
    n = T['F']; dur = (n - 1) / T['fps']; n2 = int(round(dur * fps)) + 1; x = np.linspace(0, n - 1, n2); a = np.floor(x).astype(int); b = np.minimum(a + 1, n - 1); w = x - a
    U = dict(T); U['D'] = mezR(T['D'][a], T['D'][b], w); U['raiz'] = T['raiz'][a] * (1 - w[:, None]) + T['raiz'][b] * w[:, None]
    U['tob'] = {L: v[a] * (1 - w[:, None]) + v[b] * w[:, None] for L, v in T['tob'].items()}; U['F'] = n2; U['fps'] = fps; return U
def ritmo(T, mapa):
    """Cambia el ritmo dentro de la toma: mapa = [(cuadro_salida, cuadro_fuente), …] a trozos lineales."""
    xs = [a for a, _ in mapa]; ys_ = [b for _, b in mapa]; n2 = xs[-1] + 1; x = np.interp(np.arange(n2), xs, ys_); n = T['F']; a = np.clip(np.floor(x).astype(int), 0, n - 1); b = np.minimum(a + 1, n - 1); w = x - a
    U = dict(T); U['D'] = mezR(T['D'][a], T['D'][b], w); U['raiz'] = T['raiz'][a] * (1 - w[:, None]) + T['raiz'][b] * w[:, None]
    U['tob'] = {L: v[a] * (1 - w[:, None]) + v[b] * w[:, None] for L, v in T['tob'].items()}; U['F'] = n2; return U
def suaviza(T, huesos, n=2):
    """Media móvil de los giros de unos huesos (quita el temblor de la captura en cabeza y manos)."""
    m = cuerpo(); D = T['D']
    for b in huesos:
        i = m['ix'][b]; A = D[:, i].copy()
        for _ in range(n): A[1:-1] = mezR(mezR(A[:-2], A[2:], 0.5), A[1:-1], 0.5)
        D[:, i] = A
    return T
def inclina(T, grados, hueso='spine05', eje_=(1, 0, 0)):
    """Añade un giro fijo (en el marco de la cadera, sin su cabeceo) a un hueso y a lo que cuelga de él."""
    m = cuerpo(); ix = m['ix']; H = m['huesos']; pad = m['padre']; hijos = [b for b in H if _desc(b, hueso, pad)]
    for f in range(T['F']):
        fw = T['D'][f, ix['root']] @ np.array([0, 0, 1.0]); Y = eje([0, 1, 0], np.arctan2(fw[0], fw[2])); R = Y @ eje(eje_, np.radians(grados if np.isscalar(grados) else grados[f])) @ Y.T
        for b in hijos: T['D'][f, ix[b]] = R @ T['D'][f, ix[b]]
    return T
def endereza(T, grados, hueso='spine05'):
    """Deja el tronco vencido hacia delante «grados» de media (el actor que empuja una caja se dobla mucho más que quien empuja con el escudo)."""
    m = cuerpo(); i = m['ix']['spine02']; a = []
    for f in range(T['F']):
        up = eje([0, 1, 0], -_guinada(T['D'][f, m['ix']['root']])) @ (T['D'][f, i] @ np.array([0, 1.0, 0])); a.append(np.degrees(np.arctan2(up[2], up[1])))
    return inclina(T, grados - float(np.mean(a)), hueso)
def vence(T, grados, hueso='spine05', vueltas=3):
    """Deja el cuerpo vencido hacia delante «grados» de media, medido donde se ve: la línea de la cadera a la base del cuello."""
    m = cuerpo(); ix = m['ix']
    for _ in range(vueltas):
        P = fk(m, T['D'], T['libre'], T['raiz']); a = []
        for f in range(T['F']): v = eje([0, 1, 0], -_guinada(T['D'][f, ix['root']])) @ (P[f, ix['neck01']] - P[f, ix['root']]); a.append(np.degrees(np.arctan2(v[2], v[1])))
        inclina(T, grados - float(np.mean(a)), hueso)
    return T
def _desc(b, a, pad):
    while b is not None:
        if b == a: return True
        b = pad[b]
    return False

# ------------------------------------------------------------------ armas: el aspis en el brazo izquierdo y la lanza en la mano derecha
_HOP = None
def hoplita():
    """Medidas del arma y el escudo en la malla en reposo (assets/soldados/hoplita.bin)."""
    global _HOP
    if _HOP is None:
        j = json.load(open(RAIZ + '/assets/soldados/hoplita.json')); b = open(RAIZ + '/assets/soldados/hoplita.bin', 'rb').read(); n = j['verts']; off = j['off']
        P = np.frombuffer(b, np.float32, n * 3, off['pos']).reshape(n, 3); I = np.frombuffer(b, np.uint16, j['tris'] * 3, off['idx']); t = 0; c = {}
        for nom, k in j['piezas'].items(): c[nom] = P[np.unique(I[t * 3:(t + k) * 3])]; t += k
        _HOP = dict(punta=c['lanza_punta'].mean(0), regaton=c['lanza_regaton'].mean(0), escudo=c['escudo_frenteb'].mean(0), canto=c['escudo_frenteb'], j=j)
    return _HOP

def _guinada(R):
    fw = R @ np.array([0, 0, 1.0]); return np.arctan2(fw[0], fw[2])
def brazo(T, L, objetivo, X_, N_, polo, peso=None, torso='spine02', sigue=0.0, fijo=0.0):
    """Mano L al punto «objetivo» (m, pegado al torso: +X izquierda, +Z delante) con el eje del agarre X_ y el dorso N_. Todo puede ir por cuadro (F, 3).
    sigue: cuánto acompaña el objetivo a la inclinación del tronco (0 = solo a su giro y sitio; 1 = del todo).
    fijo: cuánto se queda mirando al frente del hombre (la cadera) aunque el tronco gire (1 = del todo: el aspis no gira con los hombros)."""
    m = cuerpo(); n = T['F']; h = poses.mano(m, L); ix = m['ix']; c = m['cab'][torso]
    obj = np.broadcast_to(np.asarray(objetivo, float), (n, 3)).copy(); Xs = np.broadcast_to(np.asarray(X_, float), (n, 3)).copy(); Ns = np.broadcast_to(np.asarray(N_, float), (n, 3)).copy(); pol = np.broadcast_to(np.asarray(polo, float), (n, 3)).copy()
    for f in range(n):
        Dt = T['D'][f, ix[torso]]; yt = _guinada(Dt); Y = eje([0, 1, 0], yt)
        if sigue > 0: Rl = mezR(np.eye(3), Y.T @ Dt, sigue); obj[f] = c + Rl @ (obj[f] - c)
        if fijo > 0:
            d = (yt + np.pi) % (2 * np.pi) - np.pi; C = eje([0, 1, 0], -d * fijo); obj[f] = c + C @ (obj[f] - c); Xs[f] = C @ Xs[f]; Ns[f] = C @ Ns[f]; pol[f] = C @ pol[f]
    Rm = np.stack([poses.girar_mano(h['F'], Xs[f], Ns[f]) for f in range(n)])
    poses.brazo(m, T['D'], T['libre'], T['raiz'], L, obj, Rm, pol, peso=peso, torso=torso); return T

def reves(T):
    """La toma hacia atrás en el tiempo (levantarse del suelo, del revés, es desplomarse)."""
    U = dict(T); U['D'] = T['D'][::-1].copy(); U['raiz'] = T['raiz'][::-1].copy(); U['tob'] = {L: v[::-1].copy() for L, v in T['tob'].items()}; return U
def cabeza_escudo(A):
    """Cuánto se mete la cabeza de un hombre en su propio aspis (m; ≤ 0 = no se toca), el peor cuadro del clip."""
    m = cuerpo(); u = m['util']; h = hoplita(); ce = h['canto'].mean(0); ca = h['canto'] - ce; _, _, Vt = np.linalg.svd(ca, full_matrices=False); rr = np.abs(ca @ Vt[0]).max(); n = Vt[2]
    Mw = A[:, u.index('wrist.L')].reshape(-1, 3, 4); Mh = A[:, u.index('head')].reshape(-1, 3, 4); c = Mw[:, :, :3] @ ce + Mw[:, :, 3]; nn = Mw[:, :, :3] @ n; p = Mh[:, :, :3] @ (m['cab']['head'] + [0, 0.10, 0.03]) + Mh[:, :, 3]
    d = p - c; alto = np.abs((d * nn).sum(1)); rad = np.linalg.norm(d - nn * (d * nn).sum(1)[:, None], axis=1); pen = np.where(rad < rr, 0.11 - alto, -1.0); return float(pen.max())
def espejo(T):
    """La misma toma vista en un espejo (izquierda por derecha)."""
    m = cuerpo(); ix = m['ix']; S = np.diag([-1.0, 1, 1]); D = T['D']; D2 = D.copy()
    for b, i in ix.items():
        o = b[:-1] + ('R' if b[-1] == 'L' else 'L') if b[-2:] in ('.L', '.R') else b; D2[:, i] = S @ D[:, ix[o]] @ S
    U = dict(T); U['D'] = D2; U['raiz'] = T['raiz'] * [-1, 1, 1]; U['tob'] = {'L': T['tob']['R'] * [-1, 1, 1], 'R': T['tob']['L'] * [-1, 1, 1]}; return U

def planta(T, bajar=0.0, adel=0.0, atras=0.0, abre=0.0):
    """Postura de combate sobre una toma: baja la cadera, adelanta el pie izquierdo y atrasa el derecho (m). Las rodillas doblan solas."""
    T['raiz'][:, 1] -= bajar; T['tob']['L'][:, 2] += adel; T['tob']['R'][:, 2] -= atras; T['tob']['L'][:, 0] += abre; T['tob']['R'][:, 0] -= abre; return piernas(T)

def lanza_a(direccion, dorso):
    """Eje del agarre y dorso de la mano derecha para que la lanza apunte a «direccion» (la punta sale por el lado del pulgar)."""
    d = np.asarray(direccion, float); d = d / np.linalg.norm(d, axis=-1, keepdims=True); return -d, np.broadcast_to(np.asarray(dorso, float), d.shape)

# guardia del muro. Medidas a ojo sobre las tiras (licencia de vista). El aspis cubre de la barbilla a los muslos, algo a la izquierda
ESC = dict(obj=[0.06, 1.10, 0.35], X=[0.12, -0.99, 0.0], N=[-0.12, 0.04, 0.99], polo=[0.9, -0.55, -0.3])
def aspis(T, dx=0.0, dy=0.0, dz=0.0, gira=0.0, vuelca=0.0, peso=None, sigue=0.35, fijo=1.0):
    """Aspis al frente. dx, dy, dz (m) lo mueven; gira (rad) lo abre hacia la izquierda; vuelca (rad) lo echa hacia arriba. Admiten (F,)."""
    n = T['F']; z = np.zeros(n); dx, dy, dz, gira, vuelca = [np.asarray(v, float) + z for v in (dx, dy, dz, gira, vuelca)]
    obj = np.array(ESC['obj']) + np.stack([dx, dy, dz], 1); X_ = np.zeros((n, 3)); N_ = np.zeros((n, 3))
    for f in range(n): R = eje([0, 1, 0], gira[f]) @ eje([1, 0, 0], -vuelca[f]); X_[f] = R @ ESC['X']; N_[f] = R @ ESC['N']
    return brazo(T, 'L', obj, X_, N_, ESC['polo'], peso=peso, sigue=sigue, fijo=fijo)

def manos_de(T):
    """Dónde está cada puño (centro del agarre) respecto al torso (giro de spine02, sin inclinación), por cuadro: para leer el brazo de la captura."""
    m = cuerpo(); ix = m['ix']; P = fk(m, T['D'], T['libre'], T['raiz']); out = {}
    for L in 'LR':
        h = poses.mano(m, L); w = ix['wrist.' + L]; it = ix['spine02']; g = P[:, w] + np.einsum('fij,j->fi', T['D'][:, w], h['c'] - m['cab']['wrist.' + L]); r = np.zeros_like(g)
        for f in range(T['F']):
            fw = T['D'][f, it] @ np.array([0, 0, 1.0]); Y = eje([0, 1, 0], np.arctan2(fw[0], fw[2])); r[f] = m['cab']['spine02'] + Y.T @ (g[f] - P[f, it])
        out[L] = r
    return out

def hornea(T):
    m = cuerpo(); poses.punos(m, T['D'], T['libre']); P = fk(m, T['D'], T['libre'], T['raiz']); return X.hornear(T['D'], P, m, m['util'])

def zancada(A):
    """Metros que avanza el cuerpo en un ciclo (como js/gfx/soldado.js: lo que el pie apoyado va hacia atrás)."""
    m = cuerpo(); u = m['util']; d = 0.0; pies = []
    for L in 'LR': i = u.index('foot.' + L); p = np.append(m['cab']['foot.' + L] - [0, 0.06, 0], 1); pies.append(A[:, i].reshape(-1, 3, 4) @ p)
    for k in range(len(A) - 1):
        ap = 0 if pies[0][k, 1] <= pies[1][k, 1] else 1; d += max(0.0, pies[ap][k, 2] - pies[ap][k + 1, 2])
    return d

# ------------------------------------------------------------------ tiras de palotes (para elegir y ajustar; las de verdad las hace la página)
def tira(A, ruta, titulo='', cada=None, cols=14, vistas=((35, 'tres cuartos'), (90, 'de lado'))):
    from PIL import Image, ImageDraw
    m = cuerpo(); u = m['util']; pad = m['padre']; cab = m['cab']; h = hoplita(); n = len(A); cada = cada or max(1, n // cols); fs = list(range(0, n, cada))[:cols * 3]
    W, Hh = 118, 170; filas = (len(fs) + cols - 1) // cols; im = Image.new('RGB', (W * min(cols, len(fs)), Hh * filas * len(vistas) + 16), (246, 244, 238)); dr = ImageDraw.Draw(im); dr.text((4, 2), titulo, fill=(0, 0, 0))
    def padre_util(b):
        p = pad[b]
        while p is not None and p not in u: p = pad[p]
        return p
    ang = np.linspace(0, 2 * np.pi, 25); ce = h['escudo']; ca = h['canto'] - ce; U_, S_, Vt = np.linalg.svd(ca - ca.mean(0), full_matrices=False); rr = np.abs(ca @ Vt[0]).max(); aro = ce + np.outer(np.cos(ang), Vt[0]) * rr + np.outer(np.sin(ang), Vt[1]) * rr
    for vi, (yaw, _) in enumerate(vistas):
        Ry = eje([0, 1, 0], np.radians(yaw))
        for q, f in enumerate(fs):
            ox = (q % cols) * W + W // 2; oy = 16 + (vi * filas + q // cols) * Hh + Hh - 14; Mf = A[f].reshape(len(u), 3, 4)
            pt = lambda b, p=None: (Mf[u.index(b)] @ np.append(cab[b] if p is None else p, 1))
            pr = lambda p: (ox + (Ry @ p)[0] * 62, oy - p[1] * 62)
            dr.line([(ox - 50, oy), (ox + 50, oy)], fill=(190, 180, 160))
            dr.line([pr(pt('wrist.L', a)) for a in aro], fill=(150, 150, 205), width=1)
            for b in u:
                p = padre_util(b)
                if p is None: continue
                col = (200, 60, 50) if b.endswith('.R') else (40, 90, 200) if b.endswith('.L') else (40, 40, 40); dr.line([pr(pt(p)), pr(pt(b))], fill=col, width=2)
            for L in 'LR': dr.line([pr(pt('foot.' + L)), pr(pt('foot.' + L, cab['toe3-1.' + L]))], fill=(90, 90, 90), width=2)
            hd = pr(pt('head', cab['head'] + [0, 0.1, 0.02])); dr.ellipse([hd[0] - 6, hd[1] - 6, hd[0] + 6, hd[1] + 6], outline=(40, 40, 40))
            nz = pr(pt('head', cab['head'] + [0, 0.1, 0.16])); dr.line([hd, nz], fill=(40, 40, 40))
            dr.line([pr(pt('wrist.R', h['regaton'])), pr(pt('wrist.R', h['punta']))], fill=(120, 80, 30), width=1)
            dr.text((ox - 50, oy + 1), '%d' % f, fill=(110, 110, 110))
    im.save(ruta, quality=88)

if __name__ == '__main__':
    import mocap_clips
    mocap_clips.main(sys.argv[1:])
