# 4.º paso: cómo se mueve el Ciego. Tres capas: 1) actores de CMU (BVH) puestos sobre su postura encorvada y a paso de gigante; 2) la intención, por
# posturas clave (tanteo, oído, golpes), con manos y pies que van a su sitio; 3) el peso: respiración, barba, melena, orejas y vellones que llegan tarde.
# Uso: $TALLER/blender/bin/python mueve.py <carpeta cruda> <carpeta con los .bvh>     → a_*.f4 y clips.json
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(AQUI, '../cuerpo')]
from util import *
from lee import leer, mundo
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as Ro, Slerp
SAL, BVH = sys.argv[1:3]; M = json.load(open(SAL+'/malla.json')); HU, PAD, J = M['huesos'], M['padre'], np.array(M['junta']); NH = len(HU); I = {n: i for i, n in enumerate(HU)}; FPS = 24
SRC = dict(cad='Hips', col1='LowerBack', col2='Spine', col3='Spine1', cue1='Neck', cue2='Neck1', cab='Head', claL='LeftShoulder', braL='LeftArm', antL='LeftForeArm', manoL='LeftHand', claR='RightShoulder', braR='RightArm', antR='RightForeArm', manoR='RightHand')
R_ = lambda ax, a: Ro.from_rotvec(np.radians(np.asarray(a, float))[..., None]*np.array(ax, float)).as_matrix(); PYR = lambda e: R_([0, 1, 0], e[..., 1])@R_([0, 0, 1], e[..., 2])@R_([1, 0, 0], e[..., 0])   # cabeceo, giro, ladeo (grados)
def rmin(a, b):
    a, b = nor(a), nor(b); v = np.cross(a, b); c = (a*b).sum(-1); K = np.zeros(v.shape+(3,)); K[..., 0, 1], K[..., 0, 2], K[..., 1, 0], K[..., 1, 2], K[..., 2, 0], K[..., 2, 1] = -v[..., 2], v[..., 1], v[..., 2], -v[..., 0], -v[..., 1], v[..., 0]; return np.eye(3)+K+K@K/np.maximum(1+c, .02)[..., None, None]
mitad = lambda A, B, k: A@Ro.from_rotvec(Ro.from_matrix(np.swapaxes(A, -1, -2)@B).as_rotvec()*(k if np.ndim(k) == 0 else np.asarray(k)[:, None])).as_matrix()
def actor(f, a, b, F, bucle, gan=1., ref=None):
    """lo que hace el actor respecto a su postura media, hueso a hueso: giros propios (F×3×3) y vaivén de la cadera en alturas de cadera"""
    B = leer(f'{BVH}/{f}.bvh'); n = B['nom']; dt = B['dt']; cu = np.arange(int(a/dt), min(len(B['M']), int(b/dt))); cu = cu[::max(1, round(1/60/dt))]; R, P = mundo(B, cu); h = n.index('Hips'); l = R[:, h, :, 0]; ya = np.unwrap(np.arctan2(-l[:, 2], l[:, 0])); s = max(3, len(ya)//(1 if bucle else 2)); lin = np.polyval(np.polyfit(np.arange(len(ya)), ya, 1), np.arange(len(ya))); Y = R_([0, 1, 0], -np.degrees(lin)); R = Y[:, None]@R; r = P[:, h]; r = np.einsum('fij,fj->fi', Y, r-r[:1]); t = np.arange(len(r)); r = r-np.stack([np.polyval(np.polyfit(t, r[:, k], 1), t) for k in range(3)], 1); r /= np.median(P[:, h, 1]); G = {k: R[:, n.index(v)] for k, v in SRC.items()}; m = {k: Ro.from_matrix(g).mean().as_matrix() for k, g in G.items()}; D = {k: g@m[k].T for k, g in G.items()}; x = np.linspace(0, 1, len(cu)); y = np.arange(F)/F if bucle else np.linspace(0, 1, F); o = {}
    for k in SRC:
        p = HU[PAD[I[k]]] if PAD[I[k]] >= 0 else None; L = np.swapaxes(D[p], 1, 2)@D[k] if p in D else D[k]; v = Ro.from_matrix(L).as_rotvec()
        if bucle: v = v-(v[-1]-v[0])*(x-.5)[:, None]
        o[k] = Ro.from_rotvec(np.stack([np.interp(y, x, gauss(v[:, c], 2, bucle)) for c in range(3)], 1)*(gan.get(k, gan.get('*', 1.)) if isinstance(gan, dict) else gan)).as_matrix()
    if bucle: r = r-(r[-1]-r[0])*(x-.5)[:, None]
    return o, np.stack([np.interp(y, x, r[:, c]) for c in range(3)], 1), (G, R, P, n)
def gauss(v, s, b): k = np.exp(-.5*(np.arange(-8, 9)/s)**2); k /= k.sum(); return np.convolve(np.pad(v, 8, 'wrap' if b else 'edge'), k, 'valid')
def paso(f, a, b):   # dónde empieza y acaba un ciclo: pie izquierdo lo más adelantado
    B = leer(f'{BVH}/{f}.bvh'); dt = B['dt']; cu = np.arange(int(a/dt), min(len(B['M']), int(b/dt))); R, P = mundo(B, cu); n = B['nom']; l = R[:, n.index('Hips'), :, 0]; ad = np.cross(l, [0, 1, 0]); d = gauss(((P[:, n.index('LeftFoot')]-P[:, n.index('RightFoot')])*ad).sum(1), 4, False); k = [i for i in range(20, len(d)-20) if d[i] == d[max(0, i-30):i+31].max() and d[i] > .5*d.max()]; return [(a+x*dt, a+y*dt) for x, y in zip(k, k[1:])]
class Clip:
    def __init__(s, dur, bucle=False): s.F = round(dur*FPS); s.dur = s.F/FPS; s.t = np.arange(s.F)/FPS; s.b = bucle; s.p = {}; s.cap = None; s.vai = np.zeros((s.F, 3)); s.piso = {'L': [], 'R': []}; s.v = 0; s.golpe = None; s.mas = {}; s.sube = {}; s.tapa = None; s.asienta = None; s.libra = True; s.toca = {}; s.crudo = {}; s.rodilla = {}; s.codo = {}
    def k(s, nom, *ks):  # posturas clave (segundo, valor…)
        t = np.array([q[0] for q in ks], float); v = np.array([q[1:] for q in ks], float)
        if s.b: t = np.r_[t[-1]-s.dur, t, t[0]+s.dur]; v = np.concatenate([v[-1:], v, v[:1]])
        else: t = np.r_[t[0]-.15, t, t[-1]+.15]; v = np.concatenate([v[:1], v, v[-1:]])   # arranca y frena desde parado
        s.p[nom] = s.p.get(nom, 0)+(PchipInterpolator(t, v, extrapolate=False)(np.clip(s.t, t[0], t[-1])) if len(t) > 1 else np.tile(v, (s.F, 1))); return s
    def g(s, nom, n=3, d=0.): return s.p[nom] if nom in s.p else np.full((s.F, n), d)
# postura de estar: cargada a la derecha, brazos que pesan
N0 = dict(pel=(-.05, -.06, -.20), pelR=(0, -3, 1.5), tor=(1, 4, -2), cab=(0, -5, 3), braL=(3, 0, 1), braR=(5, 4, 1), antL=(-6, 0, 0), antR=(-3, 0, 0), punL=(.22,), punR=(.34,), boca=(.35,)); PIE0 = {'L': (0, .10, 5), 'R': (0, -.10, -4)}
DOR = {s: nor(np.cross(J[I['in1'+s]]-J[I['mano'+s]], J[I['an1'+s]]-J[I['mano'+s]]))*(1 if s == 'L' else -1) for s in 'LR'}
for s_, k_ in (('L', 1), ('R', -1)): DOR[s_] = DOR[s_] if DOR[s_]@np.array([k_, .3, .3]) > 0 else -DOR[s_]
def ik(P, D, a, b, c, meta, polo, F):
    """dos huesos: de a, por b, hasta meta; el codo o la rodilla mira a polo"""
    ab, bc = J[I[b]]-J[I[a]], J[I[c]]-J[I[b]]; L1, L2 = np.linalg.norm(ab), np.linalg.norm(bc); S = P(a); v = meta-S; d = np.linalg.norm(v, axis=1); e = np.clip(d, abs(L1-L2)+.05, (L1+L2)*.992); v = v/d[:, None]; q = nor(polo-v*(polo*v).sum(1, keepdims=True)); k = (L1*L1-L2*L2+e*e)/(2*e); m = S+v*k[:, None]+q*np.sqrt(np.maximum(L1*L1-k*k, 1e-6))[:, None]; f = S+v*e[:, None]
    D[a] = rmin(D[a]@ab, m-S)@D[a]; D[b] = rmin(D[b]@bc, f-m)@D[b]; return m, f, d/(L1+L2)
MA = np.load(SAL+'/malla.npz'); mp, msi, msw = MA['p'].astype(float), MA['si'].astype(int), MA['sw'].astype(float); mn = nor(np.fromfile(SAL+'/m.n', 'f4').reshape(-1, 3).astype(float)); es_piel = np.fromfile(SAL+'/m.q', 'f4').reshape(-1, 4)[:, 2] > .5; dom = np.array(HU)[msi[np.arange(len(msi)), msw.argmax(1)]]
from scipy.spatial import cKDTree
_, un = np.unique(np.round(mp*2000).astype(int), axis=0, return_index=True); unico = np.zeros(len(mp), bool); unico[un] = True
de_hueso = lambda *n: np.where(es_piel&unico&np.isin(dom, n))[0]
V_MANO = {s: de_hueso(*[k+s for k in ('ant2', 'mano', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')]) for s in 'LR'}; V_NUD = {s: de_hueso(*[k+s for k in ('mano', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')]) for s in 'LR'}; V_PIE = {s: de_hueso('pie'+s, 'ded'+s) for s in 'LR'}; V_PIER = de_hueso(*[k+s for s in 'LR' for k in ('mus', 'pan', 'pie', 'ded')]); V_MP = {s: de_hueso('mus'+s, 'pan'+s) for s in 'LR'}; V_BRA = {s: de_hueso('bra2'+s, 'ant'+s, 'ant2'+s) for s in 'LR'}; V_BLA = de_hueso('cad', 'col1', 'col2', 'col3'); V_CAB = de_hueso('cab', 'man'); V_TOC = np.where(~es_piel&unico&(dom == 'cab')&(np.fromfile(SAL+'/m.q', 'f4').reshape(-1, 4)[:, 3] == 0))[0]; V_TRON = de_hueso('cab', 'man', 'musL', 'musR', 'panL', 'panR')
def donde(D, X, idx, F, normal=False):   # F×puntos×3
    o = np.zeros((F, len(idx), 3))
    for b in np.unique(msi[idx][msw[idx] > 0]):
        k = HU[b]; w = (msw[idx]*(msi[idx] == b)).sum(1); m = w > 0; D_ = D.get(k, D['cad']); o[:, m] += (np.einsum('fij,vj->fvi', D_, mn[idx][m]) if normal else np.einsum('fij,vj->fvi', D_, mp[idx][m]-J[b])+X.get(k, X['cad'])[:, None])*w[m][None, :, None]
    return o
def resuelve(c):
    for vz in range(8 if c.asienta else 5 if c.toca else 1):
        A = resuelve1(c)
        for s, (w, al) in c.toca.items():   # la mano que apoya: su punto más bajo, clavado a la altura «al»; nadie se hunde y nadie flota
            y = c.crudo[s]; w = w if vz == 0 else np.where(w > .98, w, 0.) if not c.asienta else w; e = (al-y)*w; k = np.where(w > .5)[0]
            if c.b and len(k) < c.F: e = np.interp(np.arange(c.F), k, e[k], period=c.F)
            suma(c, 'man'+s, np.stack([0*y, e+np.maximum(-y, 0)*(1-w)*(not c.b), 0*y], 1))
        if c.asienta:   # el cuerpo caído descansa en el suelo: ni flota ni se hunde
            t0, t1 = c.asienta; ba = lambda v: np.sort(donde(c.D, c.X, v, c.F)[..., 1], 1)[:, 5]; y = np.minimum(ba(V_TRON), ba(V_BLA)+.11*sm(t0, t1, c.t)); w = sm(t0, t1, c.t); e = np.where((y < -.03)|(w > 0), -(y+.03), 0)*np.where(y < -.03, 1, w); e = gauss(e, 1.5, False); suma(c, 'pel', np.stack([0*e, e, 0*e], 1))
            for s in 'LR': y = donde(c.D, c.X, V_PIE[s], c.F)[..., 1].min(1); suma(c, 'pie'+s, np.stack([0*y, gauss(np.where((y < -.015)|(w > .5), -.01-y, 0), 1., False), 0*y], 1))   # el empeine, apoyado
            for s, w in c.rodilla.items(): y = donde(c.D, c.X, V_MP[s], c.F)[..., 1].min(1); suma(c, 'rod'+s, np.stack([0*y, gauss(-1.7*(y-.01)*w, 1.5, False), 0*y], 1))   # la pierna suelta, hasta que muslo y rodilla descansan
            for s, w in c.codo.items(): y = donde(c.D, c.X, V_BRA[s], c.F)[..., 1].min(1); suma(c, 'polo'+s, np.stack([0*y, gauss(-1.0*(y-.01)*w, 1.5, False), 0*y], 1))   # y el codo
    return A
def resuelve1(c):
    F = c.F; D, X = {}, {}; g = c.g; n0 = lambda k, n=3: np.array(N0.get(k, (0,)*n), float); cap = c.cap or {}; Lc = lambda k: cap.get(k, np.tile(np.eye(3), (F, 1, 1))); br = g('respira', 1)[:, 0]
    X['cad'] = J[0]+n0('pel')+g('pel')+c.vai; D['cad'] = PYR(n0('pelR')+g('pelR'))@Lc('cad'); hijo = lambda k, p: X[p]+np.einsum('fij,j->fi', D[p], J[I[k]]-J[I[p]])
    tor, cab = n0('tor')+g('tor'), n0('cab')+g('cab')
    for k, p, f in (('col1', 'cad', .25), ('col2', 'col1', .33), ('col3', 'col2', .42)): X[k] = hijo(k, p); D[k] = D[p]@PYR(tor*f+np.stack([-2.2*br, 0*br, 0*br], 1)*(k == 'col3'))@Lc(k)
    for k, p, f in (('cue1', 'col3', .28), ('cue2', 'cue1', .30), ('cab', 'cue2', .42)): X[k] = hijo(k, p); D[k] = D[p]@PYR(cab*f)@Lc(k)
    X['man'] = hijo('man', 'cab'); D['man'] = D['cab']@PYR(np.stack([(g('boca', 1)[:, 0]+N0['boca'][0]-.35)*40-4, g('quij', 1)[:, 0], 0*br], 1))
    for s, sg in (('L', 1), ('R', -1)):
        z = lambda k: k+s   # pierna: el pie manda
        X[z('mus')] = hijo(z('mus'), 'cad'); D[z('mus')] = D['cad'].copy(); D[z('pan')] = D['cad'].copy(); f = np.array([PIE0[s][0], 0, PIE0[s][1]])+g('pie'+s); gi = PIE0[s][2]+g('pieR'+s)[:, 1]; ca = g('pieR'+s)[:, 0]; Rp = R_([0, 1, 0], gi)@R_([1, 0, 0], ca)@R_([0, 0, 1], g('pieR'+s)[:, 2]); to, bo = J[I[z('pie')]], J[I[z('ded')]]*[1, 0, 1]+[0, .06, 0]; ta = to*[1, 0, 1]+np.array([0, 0, -.34]); pv = np.where((ca > 0)[:, None], bo, ta); Ry = R_([0, 1, 0], gi); an = np.einsum('fij,fj->fi', Ry, pv-to)+to+np.einsum('fij,fj->fi', Rp, to-pv)+f; po = np.einsum('fij,j->fi', Ry, np.array([sg*.42, .15, 1.]))+g('rod'+s); ro, X[z('pie')], es = ik(lambda k: X[k], D, z('mus'), z('pan'), z('pie'), an, po, F); X[z('pan')] = ro; D[z('pie')] = Rp; c.sube[s] = es.max(); X[z('ded')] = hijo(z('ded'), z('pie')); D[z('ded')] = D[z('pie')]@R_([1, 0, 0], -np.clip(ca, 0, 60)*.9)
    for s, sg in (('L', 1), ('R', -1)): X['ore'+s] = hijo('ore'+s, 'cab'); D['ore'+s] = D['cab']@PYR(g('ore'+s)*[1, sg, sg])
    def brazo(s, sg, cor=None):
        z = lambda k: k+s; X[z('cla')] = hijo(z('cla'), 'col3'); D[z('cla')] = D['col3']@PYR(n0(z('cla'))+g(z('cla'))+np.stack([0*br, 0*br, sg*2.0*br], 1))@Lc(z('cla')); X[z('bra')] = hijo(z('bra'), z('cla')); D[z('bra')] = D[z('cla')]@PYR(n0(z('bra'))+g(z('bra')))@Lc(z('bra')); X[z('ant')] = X[z('bra')]+np.einsum('fij,j->fi', D[z('bra')], J[I[z('ant')]]-J[I[z('bra')]]); D[z('ant')] = D[z('bra')]@PYR(n0(z('ant'))+g(z('ant')))@Lc(z('ant'))
        w = g('ik'+s, 1)[:, 0]
        if w.max() > 0:
            A, B = {k: D[k].copy() for k in (z('bra'), z('ant'))}, None; me = g('man'+s);
            if c.tapa is not None and s == c.tapa[0]:   # la palma, a la punta del tocón
                a_ = nor(g('ded'+s)); d_ = nor(g('dor'+s)); tp = X['cab']+np.einsum('fij,j->fi', D['cab'], TOC-np.array(M['j']['hacia'])*(c.tapa[2] if len(c.tapa) > 2 else 0)-J[I['cab']]); me = me+(tp-a_*.50+d_*.20-me)*c.tapa[1][:, None]
            po = g('polo'+s)+np.array([sg*.8, -.35, -.75]); D2 = dict(D); _, _, es = ik(lambda k: X[k], D2, z('bra'), z('ant'), z('mano'), me, po, F); c.sube['m'+s] = (es*(w > .5)).max()
            for k in A: D[k] = mitad(A[k], D2[k], w)
            X[z('ant')] = X[z('bra')]+np.einsum('fij,j->fi', D[z('bra')], J[I[z('ant')]]-J[I[z('bra')]])
        X[z('mano')] = hijo(z('mano'), z('ant')); D[z('mano')] = D[z('ant')]@PYR(g('mu'+s))@Lc(z('mano')); wo = g('palma'+s, 1)[:, 0]
        if wo.max() > 0:   # la mano, con los dedos hacia «ded» y el dorso hacia «dor»
            f0 = nor(J[I[z('me1')]]-J[I[z('mano')]]); d0 = nor(DOR[s]-f0*(DOR[s]@f0)); a = nor(g('ded'+s)); d = g('dor'+s); d = nor(d-a*(a*d).sum(1, keepdims=True)); ma = lambda a, d: np.stack([a, d, np.cross(a, d)], -1); D[z('mano')] = mitad(D[z('mano')], ma(a, d)@ma(f0, d0).T, wo)
        if cor is not None:
            meta = X[z('mano')]+cor; polo = nor(X[z('ant')]-(X[z('bra')]+X[z('mano')])/2+np.array([sg*.25, 0, -.12])); Dm = D[z('mano')]; ik(lambda k: X[k], D, z('bra'), z('ant'), z('mano'), meta, polo, F); X[z('ant')] = hijo(z('ant'), z('bra')); X[z('mano')] = hijo(z('mano'), z('ant')); D[z('mano')] = Dm
        X[z('bra2')] = hijo(z('bra2'), z('bra')); D[z('bra2')] = D[z('bra')]; X[z('ant2')] = hijo(z('ant2'), z('ant')); D[z('ant2')] = mitad(D[z('ant')], D[z('mano')], .45); pu = n0('pun'+s, 1)+g('pun'+s, 1); te = g('dedos'+s, 1)[:, 0]
        for j, (d1, d2) in enumerate((('pu1', 'pu2'), ('in1', 'in2'), ('me1', 'me2'), ('an1', 'an2'))):
            fi = nor(J[I[z(d2)]]-J[I[z(d1)]]); ej = nor(np.cross(fi, DOR[s])) if j else nor(np.cross(fi, DOR[s]*.4+np.array([sg*.2, 0, .8]))); ej = -ej; ej = ej if np.cross(ej, fi)@(-DOR[s]) > 0 or j == 0 else -ej; ang = pu[:, 0]*(78 if j else 38)+te*9*np.sin(c.t*2*np.pi*(2/c.dur*round(c.dur/1.3) if c.b else 1.5)/2+j*1.1)-(4 if j else -g('pul'+s, 1)[:, 0])   # pul: el pulgar, aparte (negativo lo aparta de la palma)
            for q, pa, m in ((d1, 'mano', 1.), (d2, d1, 1.05)): X[z(q)] = hijo(z(q), z(pa)); D[z(q)] = D[z(pa)]@R_(ej, ang*m)
    # topes: la mano no pasa del suelo ni entra en piernas ni cara. Se empuja la muñeca y el empujón se reparte en el tiempo para que no dé tirones
    if c.libra: OB = np.r_[V_PIER, V_CAB]; pO, nO = donde(D, X, OB, F), nor(donde(D, X, OB, F, True)); arbO = [cKDTree(q) for q in pO]; esC = np.arange(len(OB)) >= len(V_PIER)
    for s, sg in (('L', 1), ('R', -1)):
        brazo(s, sg)
        if c.toca: c.crudo[s] = donde(D, X, V_NUD[s], F)[..., 1].min(1)
        if not c.libra: continue
        vm = V_MANO[s][::2]; cor = np.zeros((F, 3)); mej = None
        for vuelta in range(14):
            pm = donde(D, X, vm, F); e = np.zeros((F, 3)); hon = 0
            for f in range(F):
                d, i_ = arbO[f].query(pm[f], 3); se = ((pm[f][:, None]-pO[f][i_])*nO[f][i_]).sum(2).max(1); fa = np.where(d[:, 0] < .30, np.where(esC[i_[:, 0]], .045, .085)-se, 0); fa = np.where(fa > .30, 0, fa); k_ = fa.argmax()
                if fa[k_] > 0: m = fa > fa[k_]*.6; n_ = nO[f][i_[m, 0]].mean(0); hon = max(hon, fa[k_]-.03); e[f] = nor(n_*[1, .3, 1]+([sg*.9, .1, .25] if not esC[i_[k_, 0]] else [0, .4, 0]))*fa[k_]
            e = np.stack([gauss(e[:, q], 2.2, c.b) for q in range(3)], 1)*1.35; ba = -np.minimum(pm[..., 1].min(1)-.005, 0); e[:, 1] += np.maximum(gauss(ba, 1., c.b), ba*(1. if vuelta > 9 else .7)); cor = cor+e; c.sube['roza'+s] = (round(float(hon), 2), round(float(ba.max()), 2))
            if hon <= 0 and ba.max() < .012: break
            brazo(s, sg, cor)
    # --- lo que cuelga llega tarde: péndulos con gravedad, freno y tope contra pecho y muslos ---
    CU = dict(bar1=('man', (0, -.6, .02), .10, .10), bar2=('bar1', (0, -.55, 0), .04, .09), barL=('man', (.05, -.6, 0), .10, .10), barR=('man', (-.05, -.6, 0), .10, .10), melL=('cab', (.25, -.5, -.45), .22, .20), melR=('cab', (-.25, -.5, -.45), .22, .20), melA=('cab', (0, -.35, -.65), .22, .22)); CU |= {k: ('cad', tuple(np.array([(J[I[k]]-J[0])[0]*.25, -.75, (J[I[k]]-J[0])[2]*.25])), .10, .12) for k in HU if k.startswith('vel')}; vu = 3 if c.b else 1; pre = 0 if c.b else 24; SUB = 5; h = 1/FPS/SUB
    for k, (p, d0, rig, fre) in CU.items():
        X[k] = hijo(k, p); d0 = np.array(d0); L = np.linalg.norm(d0); obj = nor(np.einsum('fij,j->fi', D[p], d0)); q = X[k][0]+obj[0]*L; ve = np.zeros(3); sa = np.zeros((F, 3)); seq = ([0]*pre+list(range(F))) if not c.b else list(range(F))*vu; an_ = seq[0]
        for n_, f in enumerate(seq):
            for u in range(SUB):
                w = (u+1)/SUB; Xk = X[k][an_]*(1-w)+X[k][f]*w; ob = Xk+(obj[an_]*(1-w)+obj[f]*w)*L; ve = ve*(1-fre*1.0)+h*(np.array([0, -9.8, 0])*1.0+(ob-q)*(60*rig+14)*(.5 if c.asienta else 1.)); q = q+ve*h
                if k.startswith('vel'):
                    for s in 'LR':
                        for z_ in (.45, .8): m = X['mus'+s][f]*(1-z_)+X['pan'+s][f]*z_; v = q-m; e = np.linalg.norm(v); q = m+v/e*max(e, .40-.08*z_)
                elif k.startswith('bar'): m = X['col3'][f]+D['col3'][f]@np.array([0, .10, .40]); v = q-m; e = np.linalg.norm(v); q = m+v/e*max(e, .66)
                if k.startswith('mel'):   # la melena pesa: se despega poco del cráneo; si la cabeza se agacha, cae por delante de la frente, no hacia el cielo
                    oj = obj[an_]*(1-w)+obj[f]*w; v = nor(q-Xk); top = np.radians(36 if v[1] > oj[1] else 58); a_ = np.arccos(np.clip(v@oj, -1, 1))
                    if a_ > top: v = nor(oj*np.sin(a_-top)+v*np.sin(top)); ve = ve*.6
                    if v[1] > max(.10, oj[1]): v[1] = max(.10, oj[1]); v = nor(v); ve[1] = min(ve[1], 0)
                    q = Xk+v*L
                q = Xk+nor(q-Xk)*L; ve = np.clip(ve, -9, 9)
                su = .06 if not c.asienta else (.42 if k.startswith('vel') else .34); q[1] = max(q[1], min(su, Xk[1]+L*.35)) if c.asienta else max(q[1], su)
            sa[f] = q; an_ = f
        dr = nor(sa-X[k]); lim = .05; D[k] = mitad(D[p], rmin(obj, dr)@D[p], 1-lim)
    A = np.zeros((F, NH, 3, 4))
    for k in HU:
        if k not in D: p = HU[PAD[I[k]]]; X[k] = hijo(k, p); D[k] = D[p]   # un hueso nuevo sin reglas propias va pegado a su padre
    for k, i in I.items():
        Rk = D[k]
        if k in ('col3', 'col2'): e = 1+br*(.030 if k == 'col3' else .040); S = np.zeros((F, 3, 3)); S[:, 0, 0] = e; S[:, 1, 1] = 1; S[:, 2, 2] = e; Rk = Rk@S
        A[:, i, :, :3] = Rk; A[:, i, :, 3] = X[k]-np.einsum('fij,j->fi', Rk, J[i])
    c.X, c.D = X, D; return A
TOC = np.array(M['j']['tocon'])+np.array(M['j']['hacia'])*.52
exec(open(AQUI+'/actos.py').read())
