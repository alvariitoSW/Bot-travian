# Nosala — el cíclope «el Ciego». 1.º paso: cuerpo de MPFB (datos CC0) con otras proporciones y otra postura, y encima barro: bultos que se funden
# (joroba, ceja, cuenca única) y relieve. Sale la figura fina (alta.npz) con sus huesos y pesos.
# Uso: $TALLER/blender/bin/python cuerpo.py <carpeta cruda> [ver]      Ejes: x = izquierda del cuerpo, y arriba, z adelante, metros.
import bpy, sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from util import *
from mathutils.bvhtree import BVHTree
SAL = sys.argv[1]; os.makedirs(SAL, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
TD = LS.get_mpfb_data('targets')
FORMAS = {'nose/nose-scale-horiz-incr': 1, 'nose/nose-volume-incr': .9, 'nose/nose-flaring-incr': 1, 'nose/nose-compression-compress': .5, 'mouth/mouth-scale-horiz-incr': 1, 'mouth/mouth-lowerlip-volume-incr': .8, 'chin/chin-width-incr': 1, 'chin/chin-prognathism-incr': .9, 'chin/chin-bones-incr': .8,
 'head/head-square': .7, 'head/head-back-scale-depth-decr': .5, 'forehead/forehead-scale-vert-decr': .8, 'forehead/forehead-trans-backward': .5, 'cheek/l-cheek-bones-incr': 1, 'ears/l-ear-scale-incr': 1, 'ears/l-ear-wing-incr': 1, 'ears/l-ear-lobe-incr': 1, 'hands/l-hand-fingers-diameter-incr': 1, 'torso/torso-muscle-dorsi-incr': .8, 'neck/neck-back-scale-depth-incr': 1,
 'stomach/stomach-tone-decr': .4, 'stomach/stomach-pregnant-incr': .35, 'head/head-fat-decr': .4}
d = TS.get_default_macro_info_dict(); d.update(gender=1., age=.72, muscle=.92, weight=.72, height=.5, proportions=.45); o = HS.create_human(macro_detail_dict=d); bpy.context.view_layer.objects.active = o
for r, p in FORMAS.items():
    for r_ in ([r] if '/l-' not in r else [r, r.replace('/l-', '/r-')]): TS.load_target(o, os.path.join(TD, r_+'.target.gz'), weight=p)
TS.bake_targets(o); rig = HS.add_builtin_rig(o, 'default'); m = o.data; n = len(m.vertices); jue = lambda v: np.array([v[0], v[2], -v[1]])
P = np.empty(n*3); m.vertices.foreach_get('co', P); P = P.reshape(-1, 3)[:, [0, 2, 1]]*[1, 1, -1]
B = {b.name: dict(c=jue(b.head_local), f=jue(b.tail_local), pa=b.parent.name if b.parent else None) for b in rig.data.bones}; nb = {g.index: g.name for g in o.vertex_groups}; orden = list(B); ib = {b: i for i, b in enumerate(orden)}; W = np.zeros((n, len(orden))); cu = np.zeros(n, bool)
for v in m.vertices:
    for x in v.groups:
        k = nb[x.group]
        if k in ib: W[v.index, ib[k]] = x.weight
        elif k == 'body' and x.weight > .5: cu[v.index] = True
W /= np.maximum(W.sum(1, keepdims=True), 1e-9); F = [list(f.vertices) for f in m.polygons if cu[f.vertices[0]]]
y0 = P[cu, 1].min(); K = 5.2/(P[cu, 1].max()-y0)*1.18; P = (P-[0, y0, 0])*K
for b in B.values(): b['c'] = (b['c']-[0, y0, 0])*K; b['f'] = (b['f']-[0, y0, 0])*K
if 'huesos' in sys.argv: [print(k, b['pa'], b['c'].round(2)) for k, b in B.items() if k.endswith(('.L', *'0123456789', 'jaw', 'head', 'root'))]
# --- proporciones y postura: cada hueso lleva giro (acumulado, en el mundo) y escala (a lo largo, a lo ancho) ---
def dato(k):
    """giro propio en el mundo respecto al padre, largo, ancho"""
    s = 1 if k.endswith('.L') else -1; b = k[:-2] if k[-2:] in ('.L', '.R') else k; R = np.eye(3); la, an = 1., (1., 1.)   # an = (de lado a lado, de delante atrás) para el tronco
    if b == 'root': an = (1.22, 1.2)
    elif b == 'spine05': R = gx(9); la, an = .98, (1.24, 1.22)
    elif b == 'spine04': R = gx(9); la, an = .98, (1.26, 1.24)
    elif b == 'spine03': R = gx(10); la, an = 1., (1.32, 1.28)
    elif b == 'spine02': R = gx(14); la, an = 1.05, (1.42, 1.34)
    elif b == 'spine01': R = gx(14); la, an = 1.0, (1.42, 1.34)
    elif b == 'neck01': R = gx(18); la, an = .72, (1.55, 1.5)
    elif b == 'neck02': R = gx(-12); la, an = .72, (1.5, 1.45)
    elif b == 'neck03': R = gx(-20); la, an = .8, (1.4, 1.35)
    elif b == 'head': R = gx(-20); la, an = 1.24, (1.34, 1.26)
    elif b == 'jaw': R = gx(11)
    elif b.startswith('pelvis'): an = (1.22, 1.2)
    elif b == 'clavicle': R = gz(-6*s)@gy(-16*s); la, an = 1.62, 1.4
    elif b == 'shoulder01': la, an = 1.2, 1.4
    elif b == 'upperarm01': R = gz(-17*s)@gx(-9); la, an = 1.24, 1.42
    elif b == 'upperarm02': la, an = 1.24, 1.36
    elif b == 'lowerarm01': R = gx(-20)@gz(-2*s); la, an = 1.30, 1.72
    elif b == 'lowerarm02': la, an = 1.30, 1.74
    elif b == 'wrist': R = gx(12); la, an = 1.85, 1.85
    elif b.startswith('metac'): la, an = 1.85, 1.9
    elif b.startswith('finger'): la, an = 1.66, 2.35
    elif b == 'upperleg01': R = gx(-27)@gz(6*s)@gy(13*s); la, an = .67, 1.40
    elif b == 'upperleg02': la, an = .67, 1.38
    elif b == 'lowerleg01': R = gx(40)@gz(-3*s); la, an = .67, 1.46
    elif b == 'lowerleg02': la, an = .67, 1.5
    elif b == 'foot': R = gx(-13); la, an = 1.52, 1.52
    elif b.startswith('toe'): la, an = 1.52, 1.52
    return R, la, an
CAR = {k for k in B}; X = {}
def pon(k):
    if k in X: return X[k]
    b = B[k]; R, la, an = dato(k); pa = b['pa']; cara = k in ('jaw',) or k.startswith(('eye', 'orbic', 'levator', 'oculi', 'special', 'tongue', 'oris', 'risorius', 'temporalis'))
    if pa is None: Rg, H = R, b['c'].copy()
    else: Q = pon(pa); Rg, H = R@Q['R'], Q['H']+Q['M']@(b['c']-B[pa]['c'])
    if cara: M = Rg@np.linalg.inv(pon(pa)['R'])@pon(pa)['M']  # la cara no cambia de tamaño por su cuenta
    elif isinstance(an, tuple): M = Rg@np.diag([an[0], la, an[1]])
    else: e = nor(b['f']-b['c']); M = Rg@(np.eye(3)*an+np.outer(e, e)*(la-an))
    X[k] = dict(R=Rg, H=H, M=M); return X[k]
for k in B: pon(k)
Q = sum(W[:, i:i+1]*(X[k]['H']+(P-B[k]['c'])@X[k]['M'].T) for i, k in enumerate(orden)); suelo = Q[cu, 1].min(); Q[:, 1] -= suelo
pt = lambda k, c='c': X[k]['H']+X[k]['M']@(B[k][c]-B[k]['c'])-[0, suelo, 0]
print('alto', Q[cu, 1].max().round(2), 'cadera', pt('upperleg01.L').round(2), 'hombro', pt('upperarm01.L').round(2), 'muñeca', pt('wrist.L').round(2), 'cabeza', pt('head').round(2), 'dedo', pt('finger3-3.L', 'f').round(2))
T0 = np.array([(f[0], f[a], f[a+1]) for f in F for a in range(1, len(f)-1)])
if 'ver1' in sys.argv: ver(SAL+'/v1.png', [(Q, T0, None)], [((0, 2.3, 9), (0, 2.3, 0), 5), ((9, 2.3, 0), (0, 2.3, 0), 5), ((-6, 2.8, 6), (0, 2.3, 0), 5)], (560, 640)); sys.exit()
exec(open(AQUI+'/barro.py').read())
