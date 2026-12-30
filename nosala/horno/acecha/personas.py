# Nosala — los tres que acechan de noche: dos pajes macedonios muertos y una nereida. Cuerpo de MPFB (datos CC0) en la postura del soldado;
# ropa, pelo y dibujo hechos por guion. Nada bajado de internet.
# Quién es cada uno y qué lleva: vestir.py. Qué trozo del dibujo es cada cosa: celdas.json.
# 1.º  $TALLER/blender/bin/python personas.py <carpeta cruda>     (el taller se monta con tools/taller/instala.sh + pip install pillow scipy)
# 2.º  $TALLER/blender/bin/python textura.py <carpeta cruda>      → datos/ace_c.webp y datos/ace_n.webp
# 3.º  TALLER=<taller> node empaca.mjs <carpeta cruda>             → datos/acecha.bin y datos/acecha.json
# Ejes del juego: x = izquierda del cuerpo, y arriba, z adelante, metros. Todo lo aleatorio lleva semilla fija.
import bpy, sys, os, json
import numpy as np
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree, ConvexHull
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
AQUI = os.path.dirname(os.path.abspath(__file__)); DAT = os.path.join(AQUI, '../../datos'); SAL = sys.argv[1]; os.makedirs(SAL, exist_ok=True)
SOLO = sys.argv[2].split(',') if len(sys.argv) > 2 else ['vigia', 'alto', 'rastrera']
MOV = json.load(open(DAT+'/mov.json')); HUE = json.load(open(DAT+'/indice.json'))['huesos']; SJ = np.array(MOV['juntas']); SU = MOV['suela']
ART = ['root','spine05','spine03','spine02','neck01','neck03','head','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','clavicle.R','upperarm01.R','lowerarm01.R','wrist.R','upperleg01.L','lowerleg01.L','foot.L','upperleg01.R','lowerleg01.R','foot.R']
# celdas del dibujo compartido, en puntos de 1024 (x, y, ancho, alto)
CEL = json.load(open(AQUI+'/celdas.json'))
def uv(c, a, b):  # a,b de 0 a 1 dentro de la celda, con un margen de 3 puntos
    x, y, w, h = CEL[c]; return np.stack([(x+3+np.clip(a, 0, 1)*(w-6))/1024, (y+3+np.clip(b, 0, 1)*(h-6))/1024], -1)
nor = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def giro(eje, a):
    x, y, z = nor(np.array(eje, float)); K = np.array([[0,-z,y],[z,0,-x],[-y,x,0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def marco(a, b):  # columnas: a, b hecho perpendicular, a×b
    a = nor(a); b = nor(b-a*(a@b)); return np.stack([a, b, np.cross(a, b)], 1)
def ruido(p, f, s=0):  # ruido suave en el espacio, de -1 a 1
    p = np.asarray(p)*f+s*17.3; i = np.floor(p).astype(int); t = p-i; t = t*t*(3-2*t); r = 0
    for k in range(8):
        d = np.array([k&1, k>>1&1, k>>2&1]); q = i+d; h = np.sin(q@np.array([127.1, 311.7, 74.7]))*43758.5453; r = r+(h-np.floor(h))*np.prod(np.where(d, t, 1-t), -1)
    return r*2-1
def normales(p, t, n=None):
    f = np.cross(p[t[:,1]]-p[t[:,0]], p[t[:,2]]-p[t[:,0]]); o = np.zeros((len(p) if n is None else n, 3))
    for k in range(3): np.add.at(o, t[:,k], f)
    return nor(o)

bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
TD = LS.get_mpfb_data('targets'); jue = lambda v: np.array([v[0], v[2], -v[1]])

def cuerpo(macro, formas, alto):
    """malla de MPFB sin posar, con sus huesos y pesos, ya a la altura pedida y con el suelo en 0"""
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    d = TS.get_default_macro_info_dict(); d.update(macro); o = HS.create_human(macro_detail_dict=d); bpy.context.view_layer.objects.active = o
    for r, p in formas.items():
        for r_ in ([r] if '/l-' not in r else [r, r.replace('/l-', '/r-')]): TS.load_target(o, os.path.join(TD, r_+'.target.gz'), weight=p)
    TS.bake_targets(o); rig = HS.add_builtin_rig(o, 'default'); m = o.data; n = len(m.vertices)
    P = np.empty(n*3); m.vertices.foreach_get('co', P); P = P.reshape(-1, 3)[:, [0, 2, 1]]*[1, 1, -1]
    B = {b.name: dict(c=jue(b.head_local), f=jue(b.tail_local), pa=b.parent.name if b.parent else None) for b in rig.data.bones}; nb = {g.index: g.name for g in o.vertex_groups}
    orden = [b.name for b in rig.data.bones]; ib = {b: i for i, b in enumerate(orden)}; W = np.zeros((n, len(orden))); gr = {}
    for v in m.vertices:
        for x in v.groups:
            k = nb[x.group]
            if k in ib: W[v.index, ib[k]] = x.weight
            elif x.weight > .5: gr.setdefault(k, []).append(v.index)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9); U = np.empty(len(m.loops)*2); m.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2); es = np.zeros(n, bool); es[gr['body']] = True
    T, TU = [], []
    for f in m.polygons:
        if es[f.vertices[0]]:
            v, l = f.vertices, f.loop_indices
            for a in range(1, len(v)-1): T.append((v[0], v[a], v[a+1])); TU.append((l[0], l[a], l[a+1]))
    T = np.array(T); TU = U[np.array(TU)]; TU[..., 1] = 1-TU[..., 1]; c = TU.mean(1); fuera = ((c[:,0] > .75)&(c[:,1] > .855))|((c[:,0] < .158)&(c[:,1] > .36)&(c[:,1] < .46)); T, TU = T[~fuera], TU[~fuera]
    y0 = P[es, 1].min(); s = alto/(P[es, 1].max()-y0); P = (P-[0, y0, 0])*s
    for b in B.values(): b['c'] = (b['c']-[0, y0, 0])*s; b['f'] = (b['f']-[0, y0, 0])*s
    # el reparto de MPFB es simétrico: se dobla por la mitad y así caben dos pieles, la de ellos y la de ella
    _, iu = np.unique(np.round(TU.reshape(-1, 2)*1e5), axis=0, return_inverse=True); iu = iu.reshape(-1, 3); g = coo_matrix((np.ones(len(iu)*2), (np.r_[iu[:, 0], iu[:, 1]], np.r_[iu[:, 1], iu[:, 2]])), shape=(iu.max()+1,)*2); isla = connected_components(g, directed=False)[1][iu[:, 0]]; cara = np.zeros(len(T), bool); TB = TU.copy()
    for k in np.unique(isla):
        m = isla == k; x = TU[m][..., 0]; a, b, y = x.min(), x.max(), TU[m][..., 1].min()
        if a > .6 and y < .5: cara[m] = True; continue
        eje, des = (.38, 0) if y < .5 else (.1965, 0) if b < .4 else (.5625, -.155); TB[m, :, 0] = (eje-np.abs(x-eje)+des)/.41
    return dict(P0=P, T=T, TU=TU, TB=TB, cara=cara, B=B, W=W, orden=orden, gr=gr, es=es)

# la mano del soldado: dedos adelante y abajo, dorso arriba y afuera (medido en su malla)
MANO_D, MANO_A = np.array([.14, -.64, .76]), np.array([.71, -.47, -.53])
def posa(C, encorva, dedos, pulgar=(18, 20)):
    """gira cada hueso hasta que los tramos miren igual que en el soldado. encorva: grados de cada hueso de la espalda"""
    B = C['B']; R = {}; sj = {a: SJ[i] for i, a in enumerate(ART)}; c = lambda n: B[n]['c']
    for n, g in encorva.items(): R[n] = giro([1, 0, 0], np.radians(g))
    for s, k in (('.L', 1), ('.R', -1)):
        d = lambda a, b, J=False: nor(sj[b+s]-sj[a+s]) if J else nor(c(b+s)-c(a+s))
        u0, f0, u1, f1 = d('upperarm01', 'lowerarm01'), d('lowerarm01', 'wrist'), d('upperarm01', 'lowerarm01', 1), d('lowerarm01', 'wrist', 1); h0, h1 = np.cross(u0, f0), np.cross(u1, f1)
        Ru = marco(u1, h1)@marco(u0, h0).T; Rf = marco(f1, h1)@marco(f0, h0).T
        R['upperarm01'+s] = R['upperarm02'+s] = Ru; R['lowerarm01'+s] = Rf
        esp = np.array([k, 1, 1]); a0 = nor(c('finger5-1'+s)-c('finger2-1'+s)); d0 = nor(c('finger3-1'+s)-c('wrist'+s)); Rm = marco(MANO_D*esp, MANO_A*esp)@marco(d0, a0).T; R['wrist'+s] = Rm
        # el retorcido que falta entre antebrazo y mano se reparte
        q = Rm@Rf.T; tw = np.arctan2(np.array([q[2,1]-q[1,2], q[0,2]-q[2,0], q[1,0]-q[0,1]])@f1, np.trace(q)-1); R['lowerarm02'+s] = giro(Rf@(c('wrist'+s)-c('lowerarm02'+s)), tw*.55)@Rf; R['lowerarm01'+s] = giro(Rf@(c('lowerarm02'+s)-c('lowerarm01'+s)), tw*.15)@Rf
        ag = dedos[s] if isinstance(dedos, dict) else dedos; ej = nor(MANO_A*esp); pal = -np.cross(MANO_D, MANO_A)*esp
        for i in range(2, 6):
            X = giro(np.cross(MANO_D*esp, ej), np.radians((3.6-i)*-4))@Rm
            for j in range(3): X = giro(ej, np.radians(ag[j]+(i-3.5)*[4, 3, 2][j])*k)@X; R[f'finger{i}-{j+1}'+s] = X
        X = Rm; t = nor(Rm@(B['finger1-3'+s]['f']-c('finger1-1'+s))); e = np.cross(t, nor(pal))
        for j, g in enumerate((pulgar[0]*.4, *pulgar)): X = giro(e, np.radians(g))@X; R[f'finger1-{j+1}'+s] = X
        th0, sh0, th1, sh1 = d('upperleg01', 'lowerleg01'), d('lowerleg01', 'foot'), d('upperleg01', 'lowerleg01', 1), d('lowerleg01', 'foot', 1)
        arco = lambda a, b: np.eye(3) if a@b > .999999 else giro(np.cross(a, b), np.arccos(np.clip(a@b, -1, 1)))
        S = np.array(SU[s[1]]); yaw1 = np.arctan2(*(S[2]-S[0])[[0, 2]]); p = C['P0'][C['es']]; q = p[(p[:,1] < .03*1.0)&(p[:,0]*k > 0)]; ta, pu = q[np.argmin(q[:,2])], q[np.argmax(q[:,2])]; yaw0 = np.arctan2(*(pu-ta)[[0, 2]]); C['yaw'+s] = (yaw0, yaw1)
        R['upperleg01'+s] = R['upperleg02'+s] = arco(th0, th1); R['lowerleg01'+s] = arco(sh0, sh1); Y = giro([0, 1, 0], yaw1-yaw0); R['foot'+s] = Y; Rp = arco(sh0, sh1); R['lowerleg02'+s] = giro(-(Rp@(c('foot'+s)-c('lowerleg02'+s))), (yaw1-yaw0)*.5)@Rp
    G, X = {}, {}
    for n in C['orden']:  # los hijos sin giro propio siguen al padre (salvo hombros y caderas, que van con el tronco)
        p = B[n]['pa']; G[n] = R.get(n, G[p] if p else np.eye(3)); X[n] = X[p]+G[p]@(B[n]['c']-B[p]['c']) if p else B[n]['c'].copy()
    P = np.zeros_like(C['P0']); 
    for i, n in enumerate(C['orden']):
        w = C['W'][:, i:i+1]; k = w[:, 0] > 0; P[k] += w[k]*((C['P0'][k]-B[n]['c'])@G[n].T+X[n])
    dy = P[C['es'], 1].min(); P[:, 1] -= dy
    for x in X.values(): x[1] -= dy
    C.update(P=P, G=G, X=X); ju = np.array([X[a] for a in ART]); ju[0] = (ju[15]+ju[18])/2+[0, .05*ju[15, 1]/.9, .004]; C['ju'] = ju
    # comprueba que los tramos de brazos y piernas miran igual que los del soldado
    for a, b in ((8, 9), (9, 10), (12, 13), (13, 14), (15, 16), (16, 17), (18, 19), (19, 20)): e = np.degrees(np.arccos(np.clip(nor(ju[b]-ju[a])@nor(SJ[b]-SJ[a]), -1, 1))); assert e < .1, (ART[a], e)
    C['suela'] = {}
    for s, k in (('L', 1), ('R', -1)):
        y = C['yaw.'+s][1]; f = np.array([np.sin(y), 0, np.cos(y)]); q = P[C['es']&(P[:,0]*k > 0)&(P[:,1] < .06)]; t = q@f; o = []
        for a in (.10, .68, .95): z = t.min()+(t.max()-t.min())*a; w = q[np.abs(t-z) < .02]; w = w[w[:,1] < w[:,1].min()+.006]; o.append([*np.round(w.mean(0)*[1, 0, 1]+[0, w[:,1].min(), 0], 4)])
        C['suela'][s] = [[float(v) for v in r] for r in o]
    # pesos en los 36 huesos del juego: lo de dedos, cara y pies sube al hueso que sí está
    W36 = np.zeros((len(P), 36))
    for i, n in enumerate(C['orden']):
        while n not in HUE: n = B[n]['pa']
        W36[:, HUE.index(n)] += C['W'][:, i]
    C['W36'] = W36; C['N'] = normales(P, C['T']); return C

def bulto(C, en, r, d, solo=None):
    """empuja la forma (P y P0) alrededor de un punto de la postura: d hacia dónde y cuánto"""
    w = np.clip(1-np.linalg.norm((C['P']-en)/r, axis=1), 0, 1); w = w*w*(3-2*w); C['P'] = C['P']+w[:, None]*np.array(d); C['P0'] = C['P0']+w[:, None]*np.array(d); C['N'] = normales(C['P'], C['T'])

# ---------- piezas ----------
class Obra:
    def __init__(s, C, yo): s.C = C; s.yo = yo; s.pz = []; k = C['es']; s.ix = np.where(k)[0]; s.bvh = BVHTree.FromPolygons(C['P'].tolist(), C['T'].tolist()); s.z = np.random.default_rng(sum(map(ord, yo)))
    def pon(s, nom, p, t, n, u, c, q, w, tri, det=1.):
        """tri: triángulos que le tocan; det: cuánto cuida el detalle al aligerar"""
        N = len(p); s.pz.append(dict(nom=nom, p=np.asarray(p, float), t=np.asarray(t, int).reshape(-1, 3), n=np.asarray(n, float), u=np.asarray(u, float), c=np.broadcast_to(np.asarray(c, float), (N, 3)).copy(), q=np.broadcast_to(np.asarray(q, float), (N, 4)).copy(), w=np.asarray(w, float), tri=tri, det=np.broadcast_to(np.asarray(det, float), (N,)).copy()))
    def pesos(s, p, menos=(), k=6, solo=None):
        """pesos copiados del cuerpo que queda debajo; menos = huesos que no cuentan"""
        W = s.C['W36']; ok = s.C['es'].copy()
        for h in menos: ok &= W[:, [i for i, n in enumerate(HUE) if n.startswith(h)]].sum(1) < .25
        ix = np.where(ok)[0]; d, i = cKDTree(s.C['P'][ix]).query(p, k); g = 1/(d+.012)**2; return (W[ix][i]*(g/g.sum(1, keepdims=True))[..., None]).sum(1)
    def fuera(s, p, h):
        """saca el punto del cuerpo hasta dejarlo a h de la piel"""
        q, n, _, d = s.bvh.find_nearest(p.tolist())
        q, n = np.array(q), np.array(n); a = (p-q)@n
        if a < 0 or d < h: p = q+n*h if a < 0 or d < 1e-6 else q+(p-q)/d*h
        return p, n
    def guia(s, p, d, largo, h, pasos, caida=.5, onda=0, fase=0, ds=None):
        """un hilo que sale de p hacia d, cae por su peso y resbala por encima del cuerpo"""
        o = [np.array(p, float)]; N = [np.array(d, float)]; ds = largo/(pasos*4); d = nor(np.array(d, float)); hh = h
        for i in range(pasos*4):
            t = i/(pasos*4); d = nor(d*(1-caida)+np.array([0, -1, 0])*caida); lat = nor(np.cross(d, N[-1])+1e-9); q = o[-1]+ds*nor(d+lat*np.sin(t*7+fase)*onda)
            q2, n = s.fuera(q, hh); d = nor(q2-o[-1]); o.append(q2); N.append(n)
        return np.array(o)[::4], np.array(N)[::4]
    def lamina(s, nom, Q, N, gr, cel, celd, c, cd, w, tri, ab, q=None, det=1., rot=0):
        """tela o piel con grosor desde una rejilla Q[col][fila]; ab = (u,v) de cada punto en su celda"""
        a, b = Q.shape[:2]; I = np.arange(a*b).reshape(a, b); T = []
        i, j = np.meshgrid(np.arange(a-1), np.arange(b-1), indexing='ij'); v0, v1, v2, v3 = I[i, j].ravel(), I[i+1, j].ravel(), I[i+1, j+1].ravel(), I[i, j+1].ravel()
        T = np.concatenate([np.stack([v0, v3, v1], 1), np.stack([v1, v3, v2], 1)]); p = Q.reshape(-1, 3); n = normales(p, T)
        if (n*N.reshape(-1, 3)).sum() < 0: T = T[:, ::-1]; n = -n
        den = p-n*gr; M = a*b; bor = [*I[:, 0], *I[-1, 1:], *I[::-1, -1][1:], *I[0, ::-1][1:-1]]; bor = np.array(bor); sig = np.roll(bor, -1); e = p[sig]-p[bor]; m = nor(np.cross(e, n[bor])); B1 = 2*M+np.arange(len(bor)); B2 = B1+len(bor)
        cen = p.mean(0); hac = 1 if ((p[bor]-cen)*m).sum() > 0 else -1; m = m*hac; r = np.stack([B1, B2, np.roll(B1, -1)], 1); r2 = np.stack([np.roll(B1, -1), B2, np.roll(B2, -1)], 1); R = np.concatenate([r, r2]); PP = np.concatenate([p, den, p[bor], den[bor]])
        f = np.cross(PP[R[0, 1]]-PP[R[0, 0]], PP[R[0, 2]]-PP[R[0, 0]]); 
        if f@m[0] < 0: R = R[:, ::-1]
        U = uv(cel, *np.moveaxis(ab.reshape(-1, 2), -1, 0)); U2 = uv(celd, *np.moveaxis(ab.reshape(-1, 2), -1, 0)); c = np.broadcast_to(c, (M, 3)); c2 = np.broadcast_to(cd, (M, 3)); q = np.zeros((M, 4)) if q is None else q
        s.pon(nom, PP, np.concatenate([T, T[:, ::-1]+M, R]), np.concatenate([n, -n, m, m]), np.concatenate([U, U2, U[bor], U2[bor]]), np.concatenate([c, c2, c[bor]*.8, c2[bor]]), np.concatenate([q, q, q[bor], q[bor]]), np.concatenate([w, w, w[bor], w[bor]]), tri, det); return PP[:M]
    def capa(s, nom, dentro, h, cel, c, ab, tri, arruga=0., q=None, det=1., tex=None):
        """ropa ceñida: un trozo del propio cuerpo separado h de la piel, con el borde vuelto hacia dentro"""
        C = s.C; T = C['T']; A = np.concatenate([C['P'], C['N'], C['P0'], C['W36'], np.zeros((len(C['P']), 4)) if q is None else q], 1); m = np.where(np.abs(dentro) < 1e-6, 1e-6, dentro); t = T[m[T].min(1) > 0].tolist(); nue, cor = [], {}
        def corte(a, b):
            k = (min(a, b), max(a, b))
            if k not in cor: f = np.clip(m[k[0]]/(m[k[0]]-m[k[1]]), .04, .96); cor[k] = len(A)+len(nue); nue.append(A[k[0]]*(1-f)+A[k[1]]*f)
            return cor[k]
        for a, b, c_ in T[(m[T].min(1) <= 0)&(m[T].max(1) > 0)]:  # triángulos a medias: se cortan
            v = [a, b, c_]; d = [m[x] > 0 for x in v]; k = d.index(sum(d) == 1); a, b, c_ = v[k:]+v[:k]
            if sum(d) == 1: t.append((a, corte(a, b), corte(a, c_)))
            else: x, y = corte(a, b), corte(a, c_); t += [(x, b, c_), (x, c_, y)]
        A = np.concatenate([A, np.array(nue).reshape(-1, A.shape[1])]); us, inv = np.unique(np.array(t), return_inverse=True); t = inv.reshape(-1, 3); A = A[us]; p0, n, z0, w0, q = A[:, :3], nor(A[:, 3:6]), A[:, 6:9], A[:, 9:45], A[:, 45:]
        for _ in range(4):  # normales alisadas: la tela no se mete en cada hueco
            o = np.zeros_like(n); np.add.at(o, t, n[t].sum(1, keepdims=True).repeat(3, 1)); n = nor(o)
        p = p0+n*(h*(1+.35*ruido(p0, 22)))[:, None]
        for _ in range(3): o = np.zeros_like(p); k = np.zeros(len(p)); np.add.at(o, t, p[t].sum(1, keepdims=True).repeat(3, 1)); np.add.at(k, t, 3); p = p*.5+o/k[:, None]*.5
        p = p+n*((arruga(p0) if callable(arruga) else arruga)*np.maximum(-.4, ruido(p0*[1, .30, 1], 42, 3)))[:, None]; p = np.where((((p-p0)*n).sum(1) < h*.55)[:, None], p0+n*h*.55, p)
        nn = normales(p, t); E = {}
        for a, b, c_ in t:
            for e in ((a, b), (b, c_), (c_, a)): E[e] = 1
        bo = np.array([e for e in E if (e[1], e[0]) not in E]); M = len(p); A = np.unique(bo); pos = {v: i for i, v in enumerate(A)}; K = len(A); den = p0[A]-n[A]*.003; r = np.array([[(M+pos[b]), (M+pos[a]), (M+K+pos[a])] for a, b in bo]+[[(M+pos[b]), (M+K+pos[a]), (M+K+pos[b])] for a, b in bo])
        PP = np.concatenate([p, p[A], den]); rn = normales(PP, r)[M:]; U = uv(cel, *ab(z0, p).T); c = np.broadcast_to(c, (M, 3)); w = w0; s.pon(nom, PP, np.concatenate([t, r]), np.concatenate([nn, rn]), np.concatenate([U, U[A], U[A]]), np.concatenate([c, c[A]*.7, c[A]*.35]), np.concatenate([q, q[A], q[A]]), np.concatenate([w, w[A], w[A]]), tri, det); return p
    def mechon(s, G, N, an, cel, u0, au, c, q0, w, punta=.12, gr=.45, v=(0, 1), torce=0.):
        """un mechón apelmazado: tira cerrada de tres caras que se afila; devuelve sus vértices"""
        k = len(G); t = np.linspace(0, 1, k); T = nor(np.gradient(G, axis=0)); S = nor(np.cross(T, N)); O = np.cross(S, T); a = torce*t; S, O = S*np.cos(a)[:, None]+O*np.sin(a)[:, None], O*np.cos(a)[:, None]-S*np.sin(a)[:, None]
        e = an*np.where(t < .25, .75+t, 1-(1-punta)*(np.maximum(t-.25, 0)/.75)**1.6)[:, None]; V = np.stack([G-S*e/2, G+O*e*gr, G+S*e/2], 1).reshape(-1, 3); n = np.stack([nor(-S+O*.5-T*0), O, nor(S+O*.5)], 1).reshape(-1, 3); I = []
        for i in range(k-1):
            for j in range(3): a_, b_ = i*3+j, i*3+(j+1)%3; I += [(a_, a_+3, b_), (b_, a_+3, b_+3)]
        I += [((k-1)*3, (k-1)*3+2, (k-1)*3+1)]; I = np.array(I); f = np.cross(V[I[0, 1]]-V[I[0, 0]], V[I[0, 2]]-V[I[0, 0]]); 
        if f@(n[0]+n[1]) < 0: I = I[:, ::-1]
        tt = np.repeat(t, 3); uu = u0+au*np.tile([0, .5, 1], k); cc = np.asarray(c); cc = np.repeat(cc if cc.ndim == 2 else np.broadcast_to(cc, (k, 3)), 3, 0); q = np.zeros((len(V), 4)); q[:, 2] = tt**1.5*q0; return V, I, n, uv(cel, uu, v[0]+(v[1]-v[0])*tt), cc, q, np.repeat(w, 3, 0)
    def junta(s, nom, L, tri=None, det=1.):
        if not L: return
        o = np.cumsum([0]+[len(x[0]) for x in L]); s.pon(nom, *[np.concatenate(z) for z in ([x[0] for x in L], [x[1]+o[i] for i, x in enumerate(L)], [x[2] for x in L], [x[3] for x in L], [x[4] for x in L], [x[5] for x in L], [x[6] for x in L])], tri, det)
    # --- cosas que llevan los tres ---
    def pelo(s, raices, dirs, largo, ancho, tono, pasos=5, h=.012, caida=.35, onda=.25, suelta=1., cab=.55, cola=.75, puntas=1.35, celda='pelo'):
        """mechones: cada uno cae, resbala por el cuerpo y pasa poco a poco de la cabeza a la espalda"""
        L = []; z = s.z
        for r, d in zip(raices, dirs):
            la = largo*z.uniform(.7, 1.15) if np.isscalar(largo) else z.uniform(*largo); G, N = s.guia(r, d, la, h+z.uniform(0, .010), pasos, caida, onda, z.uniform(0, 6)); w = s.pesos(G, ('upperarm', 'lowerarm', 'wrist')); hd = np.zeros(36); hd[HUE.index('head')] = 1; t = np.linspace(0, 1, len(G)); bajo = s.C['X']['head'][1]-.03; m = (sm(0, .22, bajo-G[:, 1])*cola)[:, None]; w = hd*(1-m)+w*m
            k = z.uniform(.7, 1.25); c = np.array(tono)*k*(np.linspace(.75, puntas, len(G))[:, None]); au = z.uniform(.16, .28); L.append(s.mechon(G, N, ancho*z.uniform(.7, 1.3), celda, z.uniform(0, 1-au), au, c, suelta, w, torce=z.uniform(-1.2, 1.2)))
        return L
    def ojos(s, cel='ojo', brillo=1., mira=(0, -.05, 1), tam=.96):
        C = s.C; L = []; c2 = []
        for l in 'lr':
            p = C['P'][C['gr'][f'helper-{l}-eye']]; c = (p.min(0)+p.max(0))/2; r = (p.max(0)-p.min(0))[0]/2*tam; c2.append(c); d = nor(np.array(mira, float)); M = marco(d, np.array([0, 1, 0.])); V, I, a, b = [c+d*r], [], [.5], [.5]; m = 10
            for i, g in enumerate((24, 50, 85)):
                for j in range(m): f = 2*np.pi*j/m; g_ = np.radians(g); V.append(c+r*(d*np.cos(g_)+np.sin(g_)*(M[:, 1]*np.cos(f)+M[:, 2]*np.sin(f)))); a.append(.5+.5*g/85*np.sin(f)); b.append(.5-.5*g/85*np.cos(f))
            for j in range(m):
                k = (j+1) % m; I.append((0, 1+j, 1+k))
                for i in range(2): x = 1+i*m; I += [(x+j, x+m+j, x+k), (x+k, x+m+j, x+m+k)]
            V = np.array(V); I = np.array(I); n = nor(V-c)
            if np.cross(V[I[0, 1]]-V[0], V[I[0, 2]]-V[0])@d < 0: I = I[:, ::-1]
            q = np.zeros((len(V), 4)); q[:, 0] = brillo; q[:, 3] = 1; w = np.zeros((len(V), 36)); w[:, HUE.index('head')] = 1; L.append((V, I, n, uv(cel, np.array(a), np.array(b)), np.ones((len(V), 3)), q, w))
        s.junta('ojos', L); s.ojo = np.mean(c2, 0); s.co = c2; s.ro = r
    def garras(s, largo=.026, c=(.5, .40, .25)):
        C = s.C; L = []
        for sd in ('.L', '.R'):
            for i in range(1, 6):
                n = f'finger{i}-3'+sd; G = C['G'][n]; b = C['B'][n]; d = nor(G@(b['f']-b['c'])); e = C['X'][n]+G@(b['f']-b['c'])*.86; k = 1 if sd == '.L' else -1; pal = nor(-np.cross(MANO_D, MANO_A)*[k, 1, 1])
                if i > 1: pal = nor(np.cross(d, nor(MANO_A*[k, 1, 1]))*-k)
                else: pal = nor(pal-d*(pal@d))
                dor = -pal; l = largo*s.z.uniform(.8, 1.2)*(1.05 if i < 4 else .85); P = np.array([e-d*.007+dor*.001, e+dor*.0032+d*l*.25, e+dor*.001+d*l*.66, e+d*l*.98-dor*l*.26]); w = np.zeros((4, 36)); w[:, HUE.index('wrist'+sd)] = 1; cc = np.array(c)*np.array([[1.5], [1.7], [1.5], [.9]]); L.append(s.mechon(P, np.array([dor]*4), .0115, 'cuero', .1, .3, cc, 0, w, punta=.12, gr=.5, v=(.1, .3)))
        s.junta('garras', L)
    def falda(s, nom, y0, y1, cel, tono, tri, jir=.05, vuelo=.03, h=.012, col=40, fil=7, dientes=9, rep=1., suelto=1., celd='cuero', yo=0., xo=0.):
        """piel o trapo ceñido a la cintura: rodea los dos muslos a la vez y acaba roto"""
        C = s.C; P = C['P']; Wm = C['W36'][:, [i for i, n in enumerate(HUE) if re_brazo(n)]].sum(1); ok = C['es']&(Wm < .2); th = np.linspace(-np.pi, np.pi, col+1); z = s.z; zc = C['ju'][15][2]-.01; Q = np.zeros((col+1, fil+1, 3)); die = np.interp(th, np.linspace(-np.pi, np.pi, dientes*2+1), np.append(d_ := z.uniform(0, 1, dientes*2)*np.tile([1, .25], dientes), d_[0])); fas = z.uniform(0, 6)
        for i, a in enumerate(th):
            bajo = y1+jir*(1-die[i])*1.4-.4*jir+yo*np.cos(a)+xo*np.sin(a)
            for j in range(fil+1):
                t = j/fil; y = y0+(bajo-y0)*t; q = P[ok&(np.abs(P[:, 1]-y) < .022)][:, [0, 2]]-[0, zc]; hu = q[ConvexHull(q).vertices]; dr = np.array([np.sin(a), np.cos(a)]); r = 0
                for k in range(len(hu)):  # corte del rayo con el contorno
                    p1, e = hu[k], hu[(k+1) % len(hu)]-hu[k]; de = dr[0]*e[1]-dr[1]*e[0]
                    if abs(de) > 1e-9:
                        m = (p1[0]*e[1]-p1[1]*e[0])/de; u_ = (p1[0]*dr[1]-p1[1]*dr[0])/de
                        if m > 0 and -1e-6 <= u_ <= 1+1e-6: r = max(r, m)
                r += h+vuelo*t**1.5+.010*t*np.sin(a*9+fas)+.006*t*np.sin(a*17+2*fas)+.004*ruido(np.array([a*3, y*20, 0]), 1.); Q[i, j] = (dr[0]*r, y, zc+dr[1]*r)
        Q[-1] = Q[0]; N = nor(np.stack([np.sin(th), th*0, np.cos(th)], 1))[:, None].repeat(fil+1, 1); w = s.pesos(Q.reshape(-1, 3), ('upperarm', 'lowerarm', 'wrist', 'clavicle', 'shoulder', 'lowerleg', 'foot')).reshape(col+1, fil+1, 36)
        for _ in range(5): v = (np.roll(w[:-1], 1, 0)+w[:-1]*2+np.roll(w[:-1], -1, 0))/4; w[:-1] = v; w[-1] = w[0]
        t = np.broadcast_to(np.linspace(0, 1, fil+1), (col+1, fil+1)); ab = np.stack([np.broadcast_to(np.abs(((th/np.pi*rep+1) % 2)-1)[:, None], t.shape), t], -1); q = np.zeros((*t.shape, 4)); q[..., 2] = t**2*suelto*.8; c = np.array(tono)*(1.05-.25*t[..., None]+.25*ruido(Q, 13)[..., None]); c = c*np.array([1, 1, 1]); cj = c.copy(); cj[:, -1] *= .7
        s.lamina(nom, Q, N, .006, cel, celd, cj.reshape(-1, 3), np.array([.30, .22, .16]), w.reshape(-1, 36), tri, ab, q.reshape(-1, 4)); return Q
    def manto(s, nom, angs, largo, cel, tono, tri, h=.014, fil=8, arr=.0, y=None, abre=.0, gr=.007, celd='cuero', dientes=.05, brillo=0., rep=1.5, caida=.42, suelto=.7, cuello=.012, hay=None):
        """capa corta: sale del cuello, pasa por encima de los hombros y cae. angs en grados (0 = pecho, 180 = espalda)"""
        C = s.C; z = s.z; A = np.radians(np.array(angs)); cn = C['X']['neck01'].copy(); y = cn[1]+(y or 0); Q, N = [], []
        for i, a in enumerate(A):
            d = np.array([np.sin(a), 0, np.cos(a)]); o = np.array([cn[0], y-.035*np.cos(a)+.01, cn[2]]); r = s.bvh.ray_cast((o+d*.0).tolist(), d.tolist()); p = (np.array(r[0]) if r[0] else o+d*.06)+d*cuello; la = largo(a) if callable(largo) else largo; la = la*(1-dientes*2*z.uniform(0, 1)*(i % 2)) ; G, n = s.guia(p, d+np.array([0, .1, 0]), la, h, fil, caida); Q.append(G); N.append(n)
        Q, N = np.array(Q), np.array(N); 
        for _ in range(2): Q[1:-1, 1:-1] = Q[1:-1, 1:-1]*.5+(Q[:-2, 1:-1]+Q[2:, 1:-1])*.25
        if arr: Q[:, 1:] += (N*(arr*ruido(Q*[1, .4, 1], 24, 5)*np.linspace(0, 1, fil+1)[None])[..., None])[:, 1:]
        for i in range(Q.shape[0]):
            for j in range(fil+1): Q[i, j] = s.fuera(Q[i, j], h*.8)[0]
        w = s.pesos(Q.reshape(-1, 3), ('lowerarm', 'wrist', 'upperleg', 'head')).reshape(*Q.shape[:2], 36)
        for _ in range(4): w[1:-1, 1:-1] = (w[1:-1, 1:-1]*2+w[:-2, 1:-1]+w[2:, 1:-1]+w[1:-1, :-2]+w[1:-1, 2:])/6
        for _ in range(3): w[1:-1, -1] = (w[1:-1, -1]*2+w[:-2, -1]+w[2:, -1])/4
        w = w/w.sum(-1, keepdims=True); t = np.broadcast_to(np.linspace(0, 1, fil+1), Q.shape[:2]); arco = np.linspace(0, 1, len(A))[:, None]*rep; ab = np.stack([np.broadcast_to(1-np.abs((arco % 2)-1), t.shape), t*.98+.01], -1); q = np.zeros((*t.shape, 4)); q[..., 2] = t**2*suelto; q[..., 3] = brillo; c = np.array(tono)*(1+.22*ruido(Q, 11)[..., None]-.1*t[..., None]); c = c.copy(); c[:, -1] *= .65
        s.lamina(nom, Q, N, gr, cel, celd, c.reshape(-1, 3), np.array([.34, .26, .19]), w.reshape(-1, 36), tri, ab, q.reshape(-1, 4)); return Q, w
    def flecos(s, nom, pts, dirs, nors, w, largo, ancho, cel, tono, seg=2, suelto=1.):
        """puntas de pelo o jirones que rompen el borde"""
        L = []
        for p, d, n, w_ in zip(pts, dirs, nors, w):
            l = largo*s.z.uniform(.6, 1.4); d = nor(d+s.z.normal(0, .25, 3)); G = np.array([p+d*l*k/seg+np.array([0, -1, 0])*l*.25*(k/seg)**2 for k in range(seg+1)]); a = s.z.uniform(.1, .2); L.append(s.mechon(G, np.array([n]*(seg+1)), ancho*s.z.uniform(.7, 1.3), cel, s.z.uniform(0, 1-a), a, np.array(tono)*s.z.uniform(.7, 1.3), suelto, np.array([w_]*(seg+1)), punta=.15, gr=.35))
        s.junta(nom, L)
    def piel(s, tono, ceniza, tri, cel='cuerpo_h', brillo=0.):
        """la piel que queda a la vista; lo tapado por la ropa se quita y así no puede asomar"""
        C = s.C; P, P0, T, N = C['P'], C['P0'], C['T'], C['N']; ropa = [z for z in s.pz if z['nom'].startswith(('ropa', 'capa', 'falda', 'faja'))]
        v = np.concatenate([z['p'] for z in ropa]); o = np.cumsum([0]+[len(z['p']) for z in ropa]); t = np.concatenate([z['t']+o[i] for i, z in enumerate(ropa)]); bv = BVHTree.FromPolygons(v.tolist(), t.tolist()); us = np.unique(T); tapa = np.zeros(len(P)); R = [np.array(x, float) for x in ((0, 0, 0), (.5, .35, 0), (-.5, .35, 0), (0, .35, .5), (0, .35, -.5), (0, -.75, 0), (.6, -.5, .3), (-.6, -.5, -.3))]
        vert = us[C['W36'][us][:, [HUE.index(h) for h in ('head', 'wrist.L', 'wrist.R', 'foot.L', 'foot.R')]].sum(1) < .5]
        for i in vert: tapa[i] = all(bv.ray_cast((P[i]-N[i]*.004).tolist(), nor(N[i]+r).tolist(), .13)[0] is not None for r in R)
        for _ in range(2): m = tapa[T].min(1) < .5; tapa[np.unique(T[m])] = 0   # deja dos anillos de margen
        m = tapa[T].min(1) < .5; T, TB, ca = T[m], C['TB'][m], C['cara'][m]
        # la cara tiene su propia celda, desenrollada como un cilindro
        k = C['es']&(C['W36'][:, HUE.index('head')] > .8); cz = (P0[k, 2].min()+P0[k, 2].max())/2-.01; y1 = P0[k, 1].max(); y0 = C['B']['neck01']['c'][1]-.045; th = np.arctan2(P0[T][..., 0], P0[T][..., 2]-cz); me = np.abs(th.max(1)-th.min(1)) > np.pi; ce = np.arctan2(P0[T].mean(1)[:, 0], P0[T].mean(1)[:, 2]-cz); th[me] = np.where(np.sign(th[me]) == np.sign(ce[me])[:, None], th[me], np.sign(ce[me])[:, None]*np.pi)
        L = np.radians(112); a = np.abs(th); fu = .5+np.sign(th)*np.where(a < L, a/L*.45, .45+(a-L)/(np.pi-L)*.05); fv = (y1-P0[T][..., 1])/(y1-y0); UU = np.where(ca[:, None, None], uv('cara_'+s.yo, fu, fv), uv(cel, TB[..., 0], TB[..., 1]))
        key = np.concatenate([T.reshape(-1, 1), np.round(UU.reshape(-1, 2)*8192)], 1); _, pr, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); iv = T.reshape(-1)[pr]; U = UU.reshape(-1, 2)[pr]; esc = ca.repeat(3)[pr]; W = C['W36'][iv]
        ce_ = np.where(esc, 1, ceniza(P0[iv], P[iv], W)); suc = 1-.30*W[:, [HUE.index('foot.L'), HUE.index('foot.R')]].sum(1)-.25*sm(.7, 1, W[:, [HUE.index('wrist.L'), HUE.index('wrist.R')]].sum(1)); c = np.array(tono)*(1+.12*ruido(P0[iv], 9)[:, None])*(1-ce_[:, None])+ce_[:, None]; c = np.where(esc[:, None], 1, c*suc[:, None]); q = np.zeros((len(iv), 4)); q[:, 1] = ce_; q[:, 3] = brillo
        det = 1+1.6*esc*sm(-.02, .06, P0[iv][:, 2]-cz)+.35*W[:, [HUE.index('wrist.L'), HUE.index('wrist.R')]].sum(1); s.pon('piel', P[iv], inv.reshape(-1, 3), N[iv], U, c, q, W, tri, det)
        # para pintar: el cuerpo entero (sin posar) y la cara con su sitio en el dibujo
        b = ~C['cara']; np.savez(SAL+f'/pinta_{s.yo}.npz', cel=cel, p=P0[C['T']][b], n=N[C['T']][b], uv=uv(cel, C['TB'][b][..., 0], C['TB'][b][..., 1]), h=np.argmax(C['W36'], 1)[C['T']][b], cp=P0[T][ca], cn=N[T][ca], cuv=UU[ca], cen=np.array([0, y0, cz]), y1=y1, ojos=np.array([C['P0'][C['gr'][f'helper-{l}-eye']].mean(0) for l in 'lr']), boca=C['P0'][C['gr']['lips']].mean(0), labios=np.isin(T[ca], C['gr']['lips']), ju=np.array([C['B'][a]['c'] for a in ART]))
    def sombra(s, k=44, alc=.32):
        """oclusión: cuánto cielo ve cada punto, en la postura de reposo"""
        v = np.concatenate([z['p'] for z in s.pz]); o = np.cumsum([0]+[len(z['p']) for z in s.pz]); t = np.concatenate([z['t']+o[i] for i, z in enumerate(s.pz)]); bv = BVHTree.FromPolygons(v.tolist(), t.tolist()); i = np.arange(k)+.5; f = np.pi*(1+5**.5)*i; ct = np.sqrt(1-i/k); D = np.stack([np.sqrt(1-ct*ct)*np.cos(f), np.sqrt(1-ct*ct)*np.sin(f), ct], 1)
        for z in s.pz:
            if z['nom'] == 'ojos': z['c'] *= .85; continue
            A = np.zeros(len(z['p']))
            for j, (p, n) in enumerate(zip(z['p'], z['n'])):
                a = np.array([1, 0, 0]) if abs(n[0]) < .8 else np.array([0, 1, 0]); x = nor(np.cross(a, n)); y = np.cross(n, x); q = (p+n*.004).tolist(); g = 0
                for d in (D[:, :1]*x+D[:, 1:2]*y+D[:, 2:]*n).tolist():
                    h = bv.ray_cast(q, d, alc)[3]; g += 1 if h is None else (h/alc)**.7
                A[j] = g/k
            z['ao'] = A; z['c'] *= (.18+.82*np.clip(A*1.12, 0, 1)**1.35)[:, None]
    def guarda(s):
        s.sombra(); M = []
        for i, z in enumerate(s.pz):
            w = z['w']; or_ = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, or_, 1); ww /= ww.sum(1, keepdims=True); en = np.floor(ww*255).astype(int); en[:, 0] += 255-en.sum(1); f = f"{s.yo}_{i}"
            for k, a in dict(p=z['p'].astype('f4'), n=z['n'].astype('f4'), u=z['u'].astype('f4'), c=z['c'].astype('f4'), q=z['q'].astype('f4'), si=or_.astype('u1'), sw=en.astype('u1'), i=z['t'].astype('u4'), d=z['det'].astype('f4')).items(): a.tofile(f'{SAL}/{f}.{k}')
            M.append(dict(nom=z['nom'], f=f, tri=z['tri'])); print(' ', z['nom'].ljust(14), len(z['p']), 'v', len(z['t']), 't →', z['tri'])
        C = s.C; ag = {}
        for sd, k in (('L', 1), ('R', -1)):  # por dónde pasa el palo en la mano
            e = np.array([1, 1, 1])*[k, 1, 1]; ag[sd] = dict(p=[round(float(x), 4) for x in np.mean([C['X'][f'finger{i}-{j}.{sd}'] for i in (2, 3, 4, 5) for j in (1, 3)], 0)-np.cross(MANO_D, MANO_A)*e*.008], eje=[round(float(x), 4) for x in -nor(MANO_A*e)])
        json.dump(dict(piezas=M, j=dict(juntas=[[round(float(x), 4) for x in r] for r in C['ju']], suela=C['suela'], ojos=[round(float(x), 4) for x in s.ojo], alto=round(float(C['P'][C['es'], 1].max()), 3), cadera=round(float(C['ju'][0][1]/SJ[0][1]), 4), mano=ag)), open(f'{SAL}/{s.yo}.json', 'w')); print(s.yo, 'alto', C['P'][C['es'], 1].max().round(3))
re_brazo = lambda n: n.startswith(('upperarm', 'lowerarm', 'wrist'))
exec(open(AQUI+'/vestir.py').read())
