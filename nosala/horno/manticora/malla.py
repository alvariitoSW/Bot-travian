# Monta la mantícora entera y la deja cruda en una carpeta.   $TALLER/blender/bin/python malla.py <carpeta cruda>
# Orden completo: malla.py → textura.py → anima.py → empaca.mjs → (mirar) retrata.mjs. Todo lo aleatorio lleva semilla fija.
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cabeza import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = sys.argv[1]; os.makedirs(SAL, exist_ok=True); CEL = json.load(open(AQUI+'/celdas.json')); Z = np.random.default_rng(7)
def cel(c, u, m=3): x, y, w, h_ = CEL[c]; u = np.asarray(u, float); return (np.array([x+m, y+m])+np.clip(u, 0, 1)*[w-2*m, h_-2*m])/1024
def tri(F): F = np.asarray(F); return F if F.shape[1] == 3 else np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
def norm(P, T):
    _, iv = np.unique(np.round(P*2e4).astype(np.int64), axis=0, return_inverse=True); iv = iv.ravel(); f = np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]]); N = np.zeros((iv.max()+1, 3))
    for k in range(3): np.add.at(N, iv[T[:, k]], f)
    return nor(N)[iv]
nb = len(ORDEN); uno = lambda n, h_: np.eye(nb)[np.full(n, IX[h_])]
C = cabeza(); H.update(C['esq']); PZ = []; q = C['P1']; C['scalp'] = (C['scalp']|((q[:, 1] > 1.616)&(q[:, 2] < .135))|((q[:, 1] > 1.578+.25*np.maximum(0, q[:, 2]-.04))&(q[:, 2] < .078)&(np.abs(q[:, 0]) > .05)))&~C['orejas']
def mete(nom, P, T, uv, W, col, q=(0, .8, 0, 0), N=None, meta=0, det=None):
    n = len(P); PZ.append(dict(nom=nom, p=P, t=tri(T), n=norm(P, tri(T)) if N is None else nor(N), u=uv, w=W, c=np.broadcast_to(np.asarray(col, float), (n, 3)).copy(), q=np.broadcast_to(np.asarray(q, float), (n, 4)).copy(), meta=meta, d=np.ones(n) if det is None else det))
# ---------- reparto de la piel ----------
def cadena(s, js, a):  # js: [(hueso, s de su articulación)]; el primero cubre todo lo de atrás
    W = np.zeros((len(s), nb)); c = [np.ones(len(s))]+[sm(j-a, j+a, s) for _, j in js[1:]]+[np.zeros(len(s))]
    for i, (h_, _) in enumerate(js): W[:, IX[h_]] = c[i]-c[i+1]
    return W
LOMO = [('pelvis', 0)]+[(k, H[k][2]) for k in ('lumbar1', 'lumbar2', 'torax1', 'torax2', 'cuello1')]
dn = nor(np.array([0, .58, .81])); CUE = [('torax2', 0)]+[(k, H[k]@dn) for k in ('cuello1', 'cuello2', 'cabeza')]
def reparte(p):
    _, D = campo(p, partes=True); D = D-D.min(0); s = np.exp(-np.minimum(D/.020, 50)); W = np.zeros((len(p), nb)); tz = cadena(p[:, 2], LOMO, .13); tc = cadena(p@dn, CUE, .10); iz = p[:, 0] >= 0
    W += s[0][:, None]*tz
    for a, (_, h_) in zip(s[1:], P_):
        if h_ == 'cuello': W += a[:, None]*tc
        elif h_ == 'cola': t = sm(-1.10, -1.22, p[:, 2]); W[:, IX['cola1']] += a*t; W[:, IX['pelvis']] += a*(1-t)
        elif h_ in IX: W += .6*a[:, None]*tz if h_ == 'torax2' else 0; W[:, IX[h_]] += a*(.4 if h_ == 'torax2' else 1)
        else: W[iz, IX[h_+'_L']] += a[iz]; W[~iz, IX[h_+'_R']] += a[~iz]
    return W/W.sum(1, keepdims=True)
def suaviza(W, T, n):
    m = len(W); A = coo_matrix((np.ones(6*len(T)), (np.r_[T[:, 0], T[:, 1], T[:, 2], T[:, 1], T[:, 2], T[:, 0]], np.r_[T[:, 1], T[:, 2], T[:, 0], T[:, 0], T[:, 1], T[:, 2]])), shape=(m, m)).tocsr(); g = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for _ in range(n): W = .5*W+.5*(A@W)/g[:, None]
    return W
# ---------- la melena manda sobre lo que hay debajo: lo que tapa del todo no se hace
PH = C['P']; PELO = open(AQUI+'/pelo.py').read().split('# ---------- el volumen ----------'); exec(PELO[0])
# ---------- cuerpo: media figura, aligerada, desplegada y reflejada ----------
P, Q = red([-.024, -.02, -1.34], [.33, 1.5, 1.16], .011); P = pega(P, 3); T = tri(Q); bb = BVHTree.FromPolygons(np.r_[P, P*[-1, 1, 1]].tolist(), np.r_[T, T[:, ::-1]+len(P)].tolist())   # (la mitad y su reflejo: superficie fina para apoyar el pelo)
me = bpy.data.meshes.new('b'); me.from_pydata(P.tolist(), [], T.tolist()); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.bisect_plane(bm, geom=list(bm.verts)+list(bm.edges)+list(bm.faces), dist=2e-3, plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
# fuera lo que queda dentro de la cabeza
bmesh.ops.delete(bm, geom=[v for v in bm.verts if ((v.co.x/.085)**2+((v.co.y-1.40)/.115)**2+((v.co.z-1.10)/.115)**2) < 1], context='VERTS'); cu_ = np.array([v.co[:] for v in bm.verts]); bmesh.ops.delete(bm, geom=[v for v, e in zip(list(bm.verts), (manto(cu_) < -.034)&(cu_@dn > 1.0)) if e], context='VERTS'); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me)
ob = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(ob); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
md = ob.modifiers.new('d', 'DECIMATE'); md.use_collapse_triangulate = True; md.ratio = 2250/len(me.polygons); bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=np.radians(68), island_margin=.004, area_weight=.6); bpy.ops.uv.pack_islands(margin=.004, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
X = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', X); X = X.reshape(-1, 3); T = np.array([f.vertices[:] for f in me.polygons]); U = np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2)[np.array([f.loop_indices[:] for f in me.polygons])]
X[np.abs(X[:, 0]) < .004, 0] = 0; X = np.where((X[:, :1] == 0), pega(X, 2)*[0, 1, 1], pega(X, 2)); k, iv = np.unique(np.c_[T.ravel(), np.round(U.reshape(-1, 2)*1e5)], axis=0, return_inverse=True); iv = iv.ravel(); vi = k[:, 0].astype(int)
print('despliegue', U.reshape(-1, 2).min(0), U.reshape(-1, 2).max(0), 'media figura', len(T))
W0 = suaviza(reparte(X), T, 3)
# junto a la línea del medio, izquierda y derecha pesan igual
esp = np.arange(nb); 
for n_, i in IX.items():
    if n_.endswith('_L'): esp[i] = IX[n_[:-2]+'_R']; esp[IX[n_[:-2]+'_R']] = i
kk = .5*sm(.05, 0, X[:, 0])[:, None]; W0 = W0*(1-kk)+W0[:, esp]*kk
UB = k[:, 1:]/1e5; UB = UB/UB.max(0); asp = CEL['cuerpo'][2]/CEL['cuerpo'][3]; UB = cel('cuerpo', UB, 2); P1 = X[vi]; T1 = iv.reshape(-1, 3); n1 = len(P1); m = np.array([-1, 1, 1]); G1 = grad(P1)
mete('cuerpo', np.r_[P1, P1*m], np.r_[T1, T1[:, ::-1]+n1], np.r_[UB, UB], np.r_[W0[vi], W0[vi][:, esp]], (1, 1, 1), (0, .90, 0, 0), np.r_[G1, G1*m]); PINTA = dict(uv=UB[T1], p=P1[T1], n=nor(G1)[T1])
# ---------- cara ----------
F, u = C['F'], C['uv'].copy(); F = F[~((naci(PH)[F] > .045).all(1)&~C['orejas'][F].any(1))]; _, iv = np.unique(np.round(u*1e5), axis=0, return_inverse=True); iv = iv.ravel(); G = coo_matrix((np.ones(len(F)*2), (np.r_[iv[F[:, 0]], iv[F[:, 1]]], np.r_[iv[F[:, 1]], iv[F[:, 2]]])), shape=(iv.max()+1,)*2); isla = connected_components(G, directed=False)[1][iv]
ks, cu = np.unique(isla, return_counts=True); cajas = [(k, u[isla == k].min(0), u[isla == k].max(0), c) for k, c in zip(ks, cu)]; cajas.sort(key=lambda c: -np.prod(c[2]-c[1])); print('islas', [(c[3], (c[2]-c[1]).round(3).tolist()) for c in cajas][:8])
def estantes(e):
    x = y = al = 0; o = {}
    for k, a, b, _ in cajas:
        w, h_ = (b-a)*e+.012
        if x+w > 1: x = 0; y += al; al = 0
        o[k] = (x, y); x += w; al = max(al, h_)
    return o, y+al
e = 9.
while True:
    o, alto = estantes(e)
    if alto <= 1 and max((c[2]-c[1])[0]*e for c in cajas) < .98: break
    e *= .985
    if e < .5: raise SystemExit('la cara no cabe')
uh = np.zeros_like(u)
for k, a, b, _ in cajas: uh[isla == k] = (u[isla == k]-a)*e+o[k]+.006
print('escala cara', e); uh = cel('cara', uh, 1); PH = C['P']; Wh = uno(len(PH), 'cabeza'); Wh = Wh*(1-C['wp'][:, None])+uno(len(PH), 'parpados')*C['wp'][:, None]; Wh = Wh*(1-C['wq'][:, None])+uno(len(PH), 'quijada')*C['wq'][:, None]; f = C['fun'][:, None]; tc = cadena(PH@dn, CUE, .10); Wh = Wh*(1-f)+tc*f; Nh = norm(PH, F); Nh = nor(Nh*(1-f)+nor(grad(PH))*f)
det = np.clip(.45+1.6*sm(1.13, 1.24, PH[:, 2])*(np.abs(PH[:, 0]) < .12)+.5*C['orejas'], .3, 2.); mete('cara', PH, F, uh, Wh, (1, 1, 1), (0, .58, .35, 0), Nh, 2480, det)
PINTAH = dict(uv=uh[F], p=PH[F], n=Nh[F], lab=C['labios'][F]*1., ore=C['orejas'][F]*1., sca=C['scalp'][F]*1., fun=C['fun'][F], q=C['P1'][F])
# ojos
for s, (c, r) in zip('LR', C['ojos']):
    nt, na = 6, 14; a, b = np.meshgrid(np.linspace(0, 2*np.pi, na+1), np.radians([0, 13, 27, 45, 68, 95])); d = np.stack([np.sin(b)*np.cos(a), np.sin(b)*np.sin(a), np.cos(b)], -1).reshape(-1, 3); P = d*r*1.0+c; P[:, 2] += r*.06*np.exp(-(b.ravel()/.4)**2)
    F = np.array([(i*(na+1)+j, (i+1)*(na+1)+j, (i+1)*(na+1)+j+1, i*(na+1)+j+1) for i in range(nt-1) for j in range(na)]); mete('ojo', P, F, cel('ojo', .5+.5*(b.ravel()/np.radians(97))[:, None]*np.stack([np.cos(a.ravel()), -np.sin(a.ravel())], 1)), uno(len(P), 'ojo_'+s), (1, 1, 1), (0, .12, 0, 1), d)
for z in C['piezas']:
    w = uno(len(z['P']), 'cabeza' if z['arr'] else 'quijada'); T_ = tri(z['F']); k = z['nom']; Nz = norm(z['P'], T_)
    if k == 'boca': Nz = nor(Nz)
    mete(k, z['P'], T_, cel(k, z['uv']), w, dict(boca=(1, 1, 1), lengua=(1, 1, 1), diente=(1, .97, .9))[k], (0, dict(boca=.35, lengua=.3, diente=.3)[k], .4, 0), Nz)
# ---------- cola de escorpión: anillos duros que se montan, bulbo, aguijón y púas ----------
NL = 10; an = np.linspace(0, 2*np.pi, NL+1); quilla = 1+.10*np.cos(an*5)*(np.sin(an) > -.3)+.05*np.sin(an)
def anillos(ej, N_, B_, R, qui=1.):  # tubo de secciones
    P = [c+r*(np.cos(an)[:, None]*b*q+np.sin(an)[:, None]*n*q) for c, r, n, b in zip(ej, R, N_, B_) for q in [np.asarray(quilla if qui else 1+0*an)[:, None]]]; n = NL+1; F = [(i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j) for i in range(len(ej)-1) for j in range(NL)]; return np.concatenate(P), np.array(F)
RC = np.interp(np.arange(NC), [0, 3, 7, 10], [.060, .074, .078, .068])
for i in range(NC):
    c0 = H[f'cola{i+1}']; L = LAR[i]; t = np.array([-.10, .04, .30, .70, .93, 1.05]); rr = np.array([.70, .93, 1., 1.04, 1.13, .84])*RC[i]; ej = c0-np.outer(t*L, [0, 0, 1]); P, F = anillos(ej, [[0, 1, 0]]*6, [[1, 0, 0]]*6, rr); u, v = np.meshgrid(an/2/np.pi, np.linspace(0, 1, 6)); W = uno(len(P), f'cola{i+1}')
    if i == 0: w = np.repeat(sm(-.1, .5, t), NL+1)[:, None]; W = W*w+uno(len(P), 'pelvis')*(1-w)
    mete('cola', P, F[:, ::-1], cel('cola', np.stack([u.ravel(), v.ravel()], 1)), W, np.interp(i, [0, 3, 10], [1.15, 1., .8])*np.array([1, 1, 1]), (0, .42, 0, 0))
a0 = H['aguijon']; t = np.array([-.03, .02, .07, .13, .18, .215]); P, F = anillos(a0-np.outer(t, [0, 0, 1])+np.outer([0, 0, -.004, -.004, .004, .008], [0, 1, 0]), [[0, 1, 0]]*6, [[1, 0, 0]]*6, [.045, .072, .094, .090, .062, .042], 0); u, v = np.meshgrid(an/2/np.pi, np.linspace(0, 1, 6)); mete('bulbo', P, F[:, ::-1], cel('cola', np.stack([u.ravel(), v.ravel()], 1)), uno(len(P), 'aguijon'), (.75, .72, .72), (0, .36, 0, 0))
s = np.linspace(0, 1, 9); LA = .53; g_ = np.radians(-14+92*s**1.15); dz = np.stack([0*s, np.sin(g_), -np.cos(g_)], 1); ej = a0+[0, .008, -.21]+np.r_[[[0, 0, 0]], np.cumsum((dz[1:]+dz[:-1])/2*LA/8, 0)]; P, F = anillos(ej, np.stack([0*s, np.cos(g_), np.sin(g_)], 1), [[1, 0, 0]]*9, .040*(1-s)**.8+.0025, 0); u, v = np.meshgrid(an/2/np.pi, s); mete('aguijon', P, F[:, ::-1], cel('aguijon', np.stack([u.ravel(), v.ravel()], 1)), uno(len(P), 'aguijon'), (1, 1, 1), (0, .22, 0, 0)); print('punta', ej[-1], 'largo cola', a0[2]*-1-1.17+.21+LA)
def pua(c, d, L, r):  # púa: tres caras, dos tramos
    d = nor(d); x = nor(np.cross(d, [.3, .9, .2])); y = np.cross(d, x); P = np.array([c+r*k*(np.cos(q)*x+np.sin(q)*y)+d*L*t for t, k in ((0, .7), (.45, 1.)) for q in np.array([0, 2.094, 4.189])]+[c+d*L]); return P, np.array([(0, 1, 4), (0, 4, 3), (1, 2, 5), (1, 5, 4), (2, 0, 3), (2, 3, 5), (3, 4, 6), (4, 5, 6), (5, 3, 6)]), np.array([[0, 0], [.5, 0], [1, 0], [0, .45], [.5, .45], [1, .45], [.5, 1]])
np_ = 30
for i in range(np_):
    q = i*2.39996; t = .02+.13*((i*.618) % 1); r = np.interp(t, [.02, .07, .13, .18], [.070, .092, .088, .06]); ra = np.array([np.cos(q), np.sin(q), 0]); 
    if ra[1] > .80: continue
    P, F, u = pua(a0+ra*r*.93+[0, 0, -t], ra*(.55+.25*Z.random())+[0, 0, -1], .30*(.72+.38*Z.random()), .0062); mete('puas', P, F, cel('garra', u*[.5, 1]), uno(7, 'puas'), (1, 1, 1), (0, .4, 0, 0))
# ---------- uñas ----------
for ho, esc in (('dedos', 1.26), ('garra', 1.12)):
    for s, k in (('L', 1), ('R', -1)):
        for x, z in ((-.052, -.012), (-.018, .012), (.018, .012), (.052, -.012)):
            b = H[f'{ho}_{s}']+np.array([x*k*esc*1.05, -.014, .112*esc+z+.006]); ps = [(0, 0, .0085), (.021, -.004, .0065), (.036, -.019, .0008)]; P = np.concatenate([[b+[r, dy, dz], b+[0, dy+r*1.25, dz], b+[-r, dy, dz], b+[0, dy-r*1.25, dz]] for dz, dy, r in ps]); F = np.array([(i*4+j, i*4+(j+1) % 4, (i+1)*4+(j+1) % 4, (i+1)*4+j) for i in range(2) for j in range(4)]); u = np.array([[.5+.5*(j/3), i/2] for i in range(3) for j in range(4)]); mete('uña', P, F[:, ::-1] if np.linalg.det(np.eye(3)) < 0 else F, cel('garra', u), uno(12, f'{ho}_{s}'), (1, 1, 1), (0, .3, 0, 0))
exec(PELO[1])
# ---------- sombra propia (cuánto cielo ve cada punto) ----------
oc = BVHTree.FromPolygons(np.concatenate([z['p'] for z in PZ if z['nom'] in ('cuerpo', 'cara', 'manto')]).tolist(), (lambda L: np.concatenate([t+o for t, o in L]).tolist())(list(zip([z['t'] for z in PZ if z['nom'] in ('cuerpo', 'cara', 'manto')], np.r_[0, np.cumsum([len(z['p']) for z in PZ if z['nom'] in ('cuerpo', 'cara', 'manto')])])))); g = np.arange(40)+.5; ph = np.arccos(1-2*g/40); DD = np.stack([np.cos(g*2.39996*1.0)*np.sin(ph), np.cos(ph), np.sin(g*2.39996)*np.sin(ph)], 1)
for z in PZ:
    if z['nom'] in ('diente', 'boca', 'lengua', 'ojo'): z['c'] *= {'boca': .8, 'lengua': .9}.get(z['nom'], 1); continue
    a = np.zeros(len(z['p']))
    for i, (p, n_) in enumerate(zip(z['p'], z['n'])):
        k = DD@n_; o = Vector(p+n_*.004); t = s = 0
        for d, w in zip(DD[k > .1], k[k > .1]): w = w*(1.25 if d[1] > 0 else .75); t += w; s += w*(oc.ray_cast(o, Vector(d), .30)[0] is None)
        a[i] = s/max(t, 1e-6)
    if z['nom'] == 'cara': a = np.where(np.abs(PH[:, 0]) > .125, np.maximum(a, .55), a)   # en los pliegues de la oreja un punto negro se ve como una esquirla
    z['c'] *= (.34+.66*np.clip(a*1.12, 0, 1))[:, None]
# ---------- a disco ----------
idx = []
for i, z in enumerate(PZ):
    w = z['w']; o = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, o, 1); v[v < .02] = 0; v /= v.sum(1, keepdims=True); e = np.round(v*255).astype(int); e[:, 0] += 255-e.sum(1); o[e == 0] = 0
    for k, a in dict(p=z['p'].astype('f4'), n=z['n'].astype('f4'), u=z['u'].astype('f4'), c=z['c'].astype('f4'), q=z['q'].astype('f4'), si=o.astype('u1'), sw=e.astype('u1'), i=z['t'].astype('u4'), d=z['d'].astype('f4')).items(): a.tofile(f'{SAL}/z{i}.{k}')
    idx.append(dict(f=f'z{i}', nom=z['nom'], tri=z['meta']))
P, F, u = pua(np.zeros(3), np.array([0, 0, 1.]), .30, .0065); pn = norm(P, F)
for k, a in dict(p=P.astype('f4'), n=pn.astype('f4'), u=cel('garra', u*[.5, 1]).astype('f4'), c=np.ones((7, 3), 'f4'), q=np.tile([0, .4, 0, 0], (7, 1)).astype('f4'), i=F.astype('u4')).items(): a.tofile(f'{SAL}/pua.{k}')
json.dump(dict(huesos=ORDEN, padres=[PA[n] for n in ORDEN], junta=[H[n].tolist() for n in ORDEN], piezas=idx, punta=ej[-1].tolist()), open(SAL+'/meta.json', 'w')); np.savez(SAL+'/pinta.npz', **{'c_'+k: v for k, v in PINTA.items()}, **{'h_'+k: v for k, v in PINTAH.items()}, ojos=np.array([o[0] for o in C['ojos']]), lin=np.array(C['lin']), oj1=C['ojos'][0][1])
from collections import Counter; ct = Counter()
for z in PZ: ct[z['nom']] += len(z['t']) if not z['meta'] else z['meta']
print(dict(ct), sum(ct.values()), 'huesos', nb)
