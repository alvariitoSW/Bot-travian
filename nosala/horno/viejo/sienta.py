# 2.º paso: lo sienta junto al fuego. Rodilla izquierda arriba, pierna derecha doblada en el suelo, antebrazos apoyados, espalda de remero cargada.
# Todo lo demás (tela, malla, dibujo y movimientos) parte de esta postura: así los gestos son giros pequeños y nada se aplasta. Deja senta.npz.
# Uso: $TALLER/blender/bin/python sienta.py <carpeta cruda> [ver]
import sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(AQUI, '../ciclope')]
from util import *
from scipy.spatial.transform import Rotation as Ro
from scipy.sparse import coo_matrix, diags
SAL = sys.argv[1]; D = np.load(SAL+'/base.npz', allow_pickle=True); v, f, W = D['v'], D['f'], D['W'].astype(float); orden = list(D['orden']); pad = list(D['padre']); ib = {k: i for i, k in enumerate(orden)}; C, T = D['c'], D['t']; c = lambda k: C[ib[k]]; hijos = lambda k: [q for q, p in zip(orden, pad) if p == k]
R = {k: None for k in orden}; X = {}
def marco(d, h): d = nor(np.array(d, float)); h = np.array(h, float); h = nor(h-d*(h@d)); return np.stack([d, h, np.cross(d, h)], 1)
def lleva(d0, h0, d1, h1): return marco(d1, h1)@marco(d0, h0).T
def donde(k): p = pad[ib[k]]; return c(k)*0 if not p else X[p]+R[p]@(c(k)-c(p))
def pon(k, G): R[k] = G; X[k] = donde(k) if pad[ib[k]] else X[k]
# tronco: pelvis hacia atrás, espalda redonda, cabeza que se levanta
CAD = np.array([0, .076, -.02]); X['root'] = np.zeros(3); R['root'] = gx(-17); X['root'] = CAD-R['root']@((c('upperleg01.L')+c('upperleg01.R'))/2-c('root')); G = R['root']
for k, a, b, l in (('spine05', 11, 1, 0), ('spine04', 13, 1, -1), ('spine03', 12, 2, -1), ('spine02', 10, 2, -1), ('spine01', 7, 2, 0), ('neck01', 3, 1, 1), ('neck02', -9, 1, 1), ('neck03', -12, 2, 1), ('head', -13, 4, 2)): G = G@gx(a)@gy(b)@gz(l); pon(k, G)
def rama(k):  # lo que cuelga de k y no se ha tocado va con su padre
    for q in hijos(k):
        if R[q] is None: pon(q, R[k])
        rama(q)
def dos_h(a, b, m, meta, polo, h0):
    """dos huesos: a (raíz), b (codo o rodilla), m (punta)"""
    L1, L2 = np.linalg.norm(c(b)-c(a)), np.linalg.norm(c(m)-c(b)); S = donde(a); w = meta-S; d = min(np.linalg.norm(w), (L1+L2)*.995); w = nor(w); q = nor(polo-w*(polo@w)); t = (L1*L1-L2*L2+d*d)/(2*d); J = S+w*t+q*np.sqrt(max(L1*L1-t*t, 0)); F_ = S+w*d; h = np.cross(J-S, F_-J)
    Ra = lleva(c(b)-c(a), h0, J-S, h); Rb = lleva(c(m)-c(b), h0, F_-J, h); return Ra, Rb, J, F_
def pierna(s, meta, polo, pie):
    for k in ('pelvis.'+s,):
        if k in ib: pon(k, R['root'])
    Ra, Rb, J, F_ = dos_h('upperleg01.'+s, 'lowerleg01.'+s, 'foot.'+s, np.array(meta), np.array(polo, float), np.array([1., 0, 0])); g = R['root'] ; m = Ro.from_matrix(g.T@Ra)
    pon('upperleg01.'+s, Ra); pon('upperleg02.'+s, Ra); pon('lowerleg01.'+s, Rb); pon('lowerleg02.'+s, Rb); pon('foot.'+s, pie(Rb)); print('rodilla', s, J.round(3), 'tobillo', F_.round(3)); return J
kL = pierna('L', (.115, .086, .36), (.16, 1, .55), lambda R_: gy(12)@gx(0)); kR = pierna('R', (.055, .066, .215), (-1, -.12, .9), lambda R_: R_@gx(28)@gz(8))
def brazo(s, meta, polo, mano, dorso, cl_, curva):
    k = 1 if s == 'L' else -1; pon('clavicle.'+s, R['spine01']@gz(cl_[0]*k)@gy(cl_[1]*k)); pon('shoulder01.'+s, R['clavicle.'+s]@gz(-14*k)) if 'shoulder01.'+s in ib else 0
    a, b, m = 'upperarm01.'+s, 'lowerarm01.'+s, 'wrist.'+s; h0 = np.cross(c(b)-c(a), [0, 0, 1]); Ra, Rb, J, F_ = dos_h(a, b, m, np.array(meta), np.array(polo, float), h0); do0 = np.cross(c('finger2-1.'+s)-c(m), c('finger5-1.'+s)-c(m)); do0 = do0*np.sign(do0[1]); Rm = lleva(c('finger3-1.'+s)-c(m), do0, mano, dorso)
    p = R['shoulder01.'+s] if 'shoulder01.'+s in ib else R['clavicle.'+s]; ej = nor(c(b)-c(a)); rel = Ro.from_matrix(Ra@p.T).as_rotvec(); e2 = nor(J-donde(a)); tw = rel@e2; R1 = Ro.from_rotvec(-e2*tw*.5).as_matrix()@Ra; pon(a, R1); pon('upperarm02.'+s, Ra); pon(b, Rb)
    e3 = nor(F_-J); rm = Ro.from_matrix(Rm@Rb.T).as_rotvec(); pon('lowerarm02.'+s, Ro.from_rotvec(e3*(rm@e3)*.55).as_matrix()@Rb); pon(m, Rm); print('codo', s, J.round(3), 'muñeca', F_.round(3), 'giro', np.degrees(rm@e3).round())
    for q in [q for q in orden if q.startswith('metacarpal') and q.endswith(s)]: pon(q, Rm)
    for d_ in '12345':
        G = Rm
        for j in '123':
            q = f'finger{d_}-{j}.{s}'; e = nor(T[ib[q]]-c(q)); h = nor(np.cross(e, do0)) if d_ != '1' else nor(np.cross(e, np.cross(e, nor(c('finger2-1.'+s)-c('finger1-1.'+s))))); a_ = curva[d_][int(j)-1]; ab = curva.get('abre', {}).get(d_, 0) if j == '1' else 0; G = G@Ro.from_rotvec(np.radians(-a_)*h).as_matrix()@Ro.from_rotvec(np.radians(ab)*nor(do0)*k).as_matrix(); pon(q, G)
    return J
# izquierda: el antebrazo descansa en la rodilla alta y la mano cuelga; derecha: la mano, sobre el muslo doblado
brazo('L', kL+np.array([-.035, .058, .115]), (.75, -.55, -.35), (-.30, -.62, .72), (.10, .75, .65), (4, -9), {'1': (6, 10, 8), '2': (18, 24, 14), '3': (26, 30, 18), '4': (32, 34, 20), '5': (36, 36, 22), 'abre': {'2': 3, '5': -5}})
brazo('R', kR+np.array([.115, .098, -.055]), (-.9, -.45, -.5), (.18, -.22, .95), (-.12, .97, .22), (4, -9), {'1': (4, 6, 8), '2': (12, 22, 12), '3': (15, 26, 14), '4': (18, 28, 15), '5': (20, 30, 16), 'abre': {'2': 6, '5': -9, '4': -3}})
rama('root'); M = np.stack([R[k] for k in orden]); XX = np.stack([X[k] for k in orden]); tr = XX-np.einsum('kij,kj->ki', M, C)
def dqs(p, w):  # mezcla de giros sin aplastar
    q = Ro.from_matrix(M).as_quat()[:, [3, 0, 1, 2]]; t = np.concatenate([np.zeros((len(tr), 1)), tr], 1)
    def mul(a, b): a0, a1, a2, a3 = np.moveaxis(a, -1, 0); b0, b1, b2, b3 = np.moveaxis(b, -1, 0); return np.stack([a0*b0-a1*b1-a2*b2-a3*b3, a0*b1+a1*b0+a2*b3-a3*b2, a0*b2-a1*b3+a2*b0+a3*b1, a0*b3+a1*b2-a2*b1+a3*b0], -1)
    pr = [ib['root']]  # signos coherentes de padre a hijo
    for i, k in enumerate(orden):
        if pad[i] and q[i]@q[ib[pad[i]]] < 0: q[i] = -q[i]
    d = .5*mul(t, q); a = w@q; b = w@d; n = np.linalg.norm(a, axis=1, keepdims=True); a /= n; b /= n; ro = lambda x: x+2*np.cross(a[:, 1:], np.cross(a[:, 1:], x)+a[:, :1]*x); co = a*[1, -1, -1, -1]; return ro(p)+2*mul(b, co)[:, 1:]
Q = dqs(v, W); T3 = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); A = coo_matrix((np.ones(len(e)*2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(len(v),)*2).tocsr(); A.data[:] = 1; L = diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1))@A; pesa = lambda *k: W[:, [i for i, b in enumerate(orden) if b.startswith(k)]].sum(1)
# donde se dobla mucho queda arruga de malla: se relaja solo ahí
mz = 4*(W*(1-W)).sum(1)/2; quieto = np.clip(pesa('head', 'jaw', 'oris', 'levator', 'orbic', 'eye', 'risorius', 'temporalis', 'oculi', 'special', 'tongue')+pesa('finger', 'metac', 'toe')*1.2, 0, 1); w = np.clip(mz*1.6, 0, 1)*(1-quieto); w = L@(L@w)
for _ in range(45): Q = Q+(L@Q-Q)*(w*.75)[:, None]
su = np.percentile(Q[pesa('root', 'pelvis', 'upperleg') > .5, 1], .35); print('suelo', su.round(4), 'pies', Q[pesa('foot', 'toe') > .5, 1].min().round(4)); y = Q[:, 1]-su; Q[:, 1] = np.maximum(y, .002); XX[:, 1] -= su   # lo que toca suelo se aplana
ojo = {s: X['head']+R['head']@(D['oj'+s].mean(0)*[1, 1, 1]-c('head'))-[0, su, 0] for s in 'LR'}
print('coronilla', Q[:, 1].max().round(3), 'ojos', ojo['L'].round(3), 'caderas', XX[ib['upperleg01.L']].round(3)); np.savez_compressed(SAL+'/senta.npz', v=Q.astype('f4'), v0=v.astype('f4'), f=f, W=W.astype('f4'), orden=orden, padre=pad, J=XX, J0=C, JF=np.einsum('kij,kj->ki', M, T)+tr-[0, su, 0], R=M, ojL=ojo['L'], ojR=ojo['R'], kL=kL, kR=kR)
if 'ver' in sys.argv: a = (ojo['L']+ojo['R'])/2; ver(SAL+'/v1.png', [(Q, T3, None)], [((0, .75, 6), (0, .42, .1), 1.06), ((5, 1.2, 1.5), (0, .42, .1), 1.06), ((-4, 1.6, 4), (0, .42, .1), 1.06), ((-2, 2.2, -4), (0, .42, .1), 1.06)], (480, 480), m=6)
