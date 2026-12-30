# 4.º paso: de la figura fina a la de juego. Taparrabos, ojos, cejas y barba de mechones, manta con su orillo; aligera guardando cara y manos, quita lo que
# la manta tapa siempre, reparte el dibujo en 1024×1024 y guarda la sombra propia en el color. Deja piezas.npz y m.* (lo que lee empaca.mjs).
# Uso: $TALLER/blender/bin/python malla.py <carpeta cruda>
import bpy, sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(AQUI, '../ciclope')]
from util import *
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
SAL = sys.argv[1]; D = np.load(SAL+'/senta.npz', allow_pickle=True); v, v0, f, W = D['v'].astype(float), D['v0'].astype(float), D['f'], D['W'].astype(float); orden = list(D['orden']); pad = list(D['padre']); ib = {k: i for i, k in enumerate(orden)}; J, J0, JF, R = D['J'], D['J0'], D['JF'], D['R']; j = lambda k: J[ib[k]]; Z = np.random.default_rng(170); T3 = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
E0 = (J0[ib['eye.L']]+J0[ib['eye.R']])/2; q0 = (v0-E0)*1000; HR, Hc, H0 = R[ib['head']], j('head'), J0[ib['head']]; de = lambda p: Hc+(E0+np.asarray(p, float)/1000-H0)@HR.T   # de milímetros de cara (en reposo) al sitio de verdad
# --- huesos del juego ---
HU, PAD, JU, VA = [], [], [], {}
def hueso(n, pa, p, *vie): HU.append(n); PAD.append(HU.index(pa) if pa else -1); JU.append(np.array(p, float)); VA.update({k: n for k in vie})
hueso('cad', None, (j('upperleg01.L')+j('upperleg01.R'))/2, 'root', 'pelvis.L', 'pelvis.R'); hueso('col1', 'cad', j('spine05'), 'spine05', 'spine04'); hueso('col2', 'col1', j('spine03'), 'spine03', 'spine02'); hueso('col3', 'col2', j('spine01'), 'spine01', 'breast.L', 'breast.R'); hueso('cue1', 'col3', j('neck01'), 'neck01'); hueso('cue2', 'cue1', j('neck02'), 'neck02', 'neck03'); hueso('cab', 'cue2', j('head'), 'head'); hueso('man', 'cab', j('jaw'), 'jaw')
for s in 'LR':
    for n, pa, k, *m in (('cla', 'col3', 'clavicle', 'shoulder01'), ('bra', 'cla', 'upperarm01'), ('bra2', 'bra', 'upperarm02'), ('ant', 'bra2', 'lowerarm01'), ('ant2', 'ant', 'lowerarm02'), ('mano', 'ant2', 'wrist', 'metacarpal1', 'metacarpal2', 'metacarpal3', 'metacarpal4'), ('pu1', 'mano', 'finger1-1'), ('pu2', 'pu1', 'finger1-2', 'finger1-3'), ('in1', 'mano', 'finger2-1'), ('in2', 'in1', 'finger2-2', 'finger2-3'), ('me1', 'mano', 'finger3-1'), ('me2', 'me1', 'finger3-2', 'finger3-3'), ('an1', 'mano', 'finger4-1', 'finger5-1'), ('an2', 'an1', 'finger4-2', 'finger4-3', 'finger5-2', 'finger5-3'), ('mus', 'cad', 'upperleg01', 'upperleg02'), ('pan', 'mus', 'lowerleg01', 'lowerleg02'), ('pie', 'pan', 'foot')): hueso(n+s, pa+('' if pa in ('col3', 'cad') else s), j(k+'.'+s), *[x+'.'+s for x in (k, *m)])
    o = D['oj'+s]; hueso('ojo'+s, 'cab', o); hueso('pas'+s, 'cab', o, 'orbicularis03.'+s); hueso('pai'+s, 'cab', o, 'orbicularis04.'+s); hueso('cej'+s, 'cab', de([26*(1 if s == 'L' else -1), 14, 8]), 'oculi01.'+s, 'oculi02.'+s); hueso('com'+s, 'cab', de([26*(1 if s == 'L' else -1), -70, -4]))
NH = len(HU); ih = {n: i for i, n in enumerate(HU)}; JU = np.array(JU); print('huesos', NH)
def pasa(W):
    o = np.zeros((len(W), NH))
    for i, k in enumerate(orden):
        q = k
        while q and q not in VA: q = pad[ib[q]]
        o[:, ih[VA[q]]] += W[:, i]
    return o
Wj = pasa(W); cab_ = Wj[:, [ih[k] for k in ('cab', 'man')]].sum(1)
for s, k in (('L', 1), ('R', -1)):   # comisura y mejilla: para que la boca tire de la cara al hablar
    w = .5*np.exp(-(((q0[:, 0]*k-31)/12)**2+((q0[:, 1]+66)/15)**2))*(q0[:, 2] > -40)*(cab_ > .5)
    for n in ('cab', 'man'): Wj[:, ih['com'+s]] += Wj[:, ih[n]]*w; Wj[:, ih[n]] *= 1-w
PZ = []
def pieza(nom, p, t, uv, w, n=None, c=None, r=None, bl=None): PZ.append(dict(nom=nom, p=np.asarray(p, float), t=np.asarray(t, int), uv=np.asarray(uv, float), w=w, n=normales(np.asarray(p, float), np.asarray(t, int)) if n is None else n, c=np.ones((len(p), 3)) if c is None else c, r=r if r is not None else np.zeros((len(p), 3)), bl=bl if bl is not None else np.zeros(len(p))))
CEL = json.load(open(AQUI+'/celdas.json')); en = lambda k, u, w: np.stack([(CEL[k][0]+1.5+(CEL[k][2]-3)*np.asarray(u, float))/1024, (CEL[k][1]+1.5+(CEL[k][3]-3)*np.asarray(w, float))/1024], -1)
# --- manta: de la fina a una de cuadros grandes; los pliegues finos van al relieve ---
M = np.load(SAL+'/manta.npz'); NU, NV = int(M['NU']), int(M['NV']); mp = M['p'].astype(float).reshape(NV, NU, 3)
from scipy.interpolate import RectBivariateSpline as RB
def suave(U, V): return np.stack([RB(np.linspace(0, 1, NV), np.linspace(0, 1, NU), mp[..., k], s=.0016)(V, U) for k in range(3)], -1)
u0 = next(x for x in np.linspace(0, .5, 101) if (lambda q: q[(q[:, 1] > .10)&(q[:, 1] < .42), 2].max() < .045)(suave(np.array([x]), np.linspace(0, .9, 60))[:, 0]))   # se abre por la derecha: el brazo con el que habla queda por fuera
print('manta abierta desde', round(float(u0), 3)); nu, nv = 46, 20; gu, gv = np.linspace(u0, 1, nu), np.linspace(0, .9, nv); mg = suave(gu, gv); mg[..., 1] += .016*sm(.09, .02, mg[..., 1]); fi = suave(np.linspace(0, 1, 300), np.linspace(0, 1, 140)); np.save(SAL+'/manta_fina.npy', fi)
rej = lambda a, b: (lambda i: np.concatenate([np.stack([i, i+1, i+a+1], 1), np.stack([i, i+a+1, i+a], 1)]))(np.arange((b-1)*a).reshape(b-1, a)[:, :-1].ravel()); mt = rej(nu, nv); mP = mg.reshape(-1, 3); U_, V_ = np.meshgrid(gu, gv); arb = BVHTree.FromPolygons(v.tolist(), T3.tolist()); tronco = np.isin(np.arange(NH), [ih[k] for k in ('cad', 'col1', 'col2', 'col3', 'claL', 'claR', 'braL', 'bra2L', 'braR', 'bra2R', 'antL', 'antR')])
def pesos_de(p, solo=None, k=1, lim=9.):
    d, i = cKDTree(v if solo is None else v[solo]).query(p, k); i = i if solo is None else np.where(solo)[0][i]; return (Wj[i] if k == 1 else (Wj[i]/(d[..., None]+.004)).sum(1)/(1/(d+.004)).sum(1)[:, None]), (d if k == 1 else d[:, 0])
sol = Wj[:, tronco].sum(1) > .6; mw, md = pesos_de(mP, sol, 24); mw[:, ~tronco] = 0; mw /= mw.sum(1, keepdims=True)
# lo que cae al suelo se queda con la cadera; lo de arriba va con hombros y brazos, muy difuminado
su = sm(.34, .06, mP[:, 1])[:, None]; ca = np.zeros(NH); ca[ih['cad']] = 1; mw = mw*(1-su)+ca*su; mw = mw.reshape(nv, nu, NH)
for _ in range(14): m2 = mw.copy(); m2[1:-1, 1:-1] = (mw[2:, 1:-1]+mw[:-2, 1:-1]+mw[1:-1, 2:]+mw[1:-1, :-2]+2*mw[1:-1, 1:-1])/6; m2[:, 0], m2[:, -1] = m2[:, 1], m2[:, -2]; m2[0], m2[-1] = m2[1], m2[-2]; mw = m2
mw = mw.reshape(-1, NH); mb = sm(.10, .5, V_.ravel())*sm(.02, .12, mP[:, 1]); mN = normales(mP, mt); gir = mN[(nv//2)*nu+nu//2]@(mP[(nv//2)*nu+nu//2]-j('spine03')) < 0
if gir: mt = mt[:, ::-1]; mN = -mN
pieza('manta', mP, mt, en('manta', U_.ravel(), V_.ravel()), mw, mN, bl=mb)
bo = np.concatenate([np.arange(nu), np.arange(1, nv)*nu+nu-1, (nv-1)*nu+np.arange(nu-1)[::-1], np.arange(1, nv-1)[::-1]*nu]); nb_ = len(bo); tg = nor(np.roll(mP[bo], -1, 0)-np.roll(mP[bo], 1, 0)); fu = nor(np.cross(tg, mN[bo])); gr = .0062; o_p, o_n = [], []
for a in range(3): an = 2*np.pi*a/3+.5; d_ = np.cos(an)*fu+np.sin(an)*mN[bo]; o_p.append(mP[bo]+d_*gr*(1+.25*rv(np.arange(nb_)[:, None]*.7, a)[:, None])); o_n.append(d_)
i_ = np.arange(nb_); ot = np.concatenate([np.concatenate([np.stack([a*nb_+i_, ((a+1) % 3)*nb_+i_, a*nb_+(i_+1) % nb_], 1), np.stack([((a+1) % 3)*nb_+i_, ((a+1) % 3)*nb_+(i_+1) % nb_, a*nb_+(i_+1) % nb_], 1)]) for a in range(3)]); op = np.concatenate(o_p); ot = ot if (np.cross(op[ot[:, 1]]-op[ot[:, 0]], op[ot[:, 2]]-op[ot[:, 0]])*np.concatenate(o_n)[ot[:, 0]]).sum() > 0 else ot[:, ::-1]; ouv = en('orillo', np.tile(np.abs((i_/nb_*14) % 2-1), 3), np.repeat([.1, .5, .9], nb_)); pieza('orillo', op, ot, ouv, np.tile(mw[bo], (3, 1)), np.concatenate(o_n), bl=np.tile(mb[bo], 3))
# --- taparrabos: la piel de la cadera, un dedo por fuera, con su vuelta en la cintura ---
yr = v0[:, 1]; pel = Wj[:, [ih[k] for k in ('cad', 'col1', 'musL', 'musR')]].sum(1); cint = J0[ib['spine05']][1]+.022; ing = J0[ib['upperleg01.L']][1]; ren = ing-.115+.10*sm(.05, .19, np.abs(v0[:, 0])); dt = (pel > .85)&(yr < cint)&(yr > ren)
ta = T3[dt[T3].all(1)]; us = np.unique(ta); re = np.full(len(v), -1); re[us] = np.arange(len(us)); tp, tt = v[us].copy(), re[ta]; A = coo_matrix((np.ones(len(tt)*6), (np.r_[tt[:, 0], tt[:, 1], tt[:, 1], tt[:, 2], tt[:, 2], tt[:, 0]], np.r_[tt[:, 1], tt[:, 0], tt[:, 2], tt[:, 1], tt[:, 0], tt[:, 2]])), shape=(len(tp),)*2).tocsr(); A.data[:] = 1; L = diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1))@A; b0 = tp.copy()
for _ in range(60): tp = tp+(L@tp-tp)*.6
tn = normales(tp, tt); y_ = v0[us]; pl = np.abs(np.sin((y_[:, 1]*34+np.abs(y_[:, 0])*26+2.2*fb(y_, 9, 4, 2))*np.pi)); tp = b0*.45+tp*.55+tn*(.0085+.0045*pl+.010*np.exp(-((y_[:, 1]-cint+.014)/.012)**2))[:, None]; tp[:, 1] = np.maximum(tp[:, 1], .003)
me = bpy.data.meshes.new('t'); me.from_pydata(tp.tolist(), [], tt.tolist()); ob = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; mo = ob.modifiers.new('d', 'DECIMATE'); mo.ratio = 460/len(tt); mo.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); me = ob.data; tP = np.array([x.co for x in me.vertices]); tT = np.array([list(p.vertices) for p in me.polygons]); i = cKDTree(tp).query(tP)[1]; r_ = v0[us][i]; an = np.arctan2(r_[:, 0], r_[:, 2]); tw = Wj[us][i]; fT = r_[tT]; un = np.stack([an[tT]/np.pi*.5+.5, np.tile([0, 0, 0], (len(tT), 1))], -1)[..., 0]; un = np.where((un.max(1)-un.min(1) > .5)[:, None]&(un < .5), un+1, un)
pieza('tela', tP, tT, en('tela', np.abs((un*3) % 2-1), np.clip((r_[tT][..., 1]-ren.min())/(cint-ren.min()), 0, 1)), tw, tn[i])
# --- lo que tapa la manta o el taparrabos por todos lados no se dibuja nunca ---
tap = BVHTree.FromPolygons(np.concatenate([mP, tP]).tolist(), np.concatenate([mt, tT+len(mP)]).tolist()); N3 = normales(v, T3); n_ = 26; i = np.arange(n_)+.5; ph = i*2.399963; cz = 1-.92*i/n_; r = np.sqrt(1-cz**2); RA = np.stack([r*np.cos(ph), r*np.sin(ph), cz], 1); mu = np.arange(0, len(v), 9)
def ve_(p, n, arbs, lej): t = nor(np.cross(n, [.31, .9, .2])); b_ = np.cross(n, t); return np.mean([any(a.ray_cast((p+n*.002).tolist(), d.tolist(), lej)[0] for a in arbs) for d in RA@np.stack([t, b_, n])])
oc = np.array([ve_(v[k], N3[k], [tap], 1.2) if cab_[k] < .3 else 0. for k in mu]); oc = oc[cKDTree(v[mu]).query(v, 8)[1]].mean(1); ocu = (oc > .93)&(Wj[:, [i for i, n in enumerate(HU) if n[:-1] in ('mano', 'ant', 'ant2', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')]].sum(1) < .3); print('tapado', ocu.mean().round(2))
# --- aligerar ---
manos = Wj[:, [i for i, n in enumerate(HU) if n[:-1] in ('mano', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')]].sum(1) > .5; ros = (cab_+Wj[:, [i for i, n in enumerate(HU) if n[:3] in ('pas', 'pai', 'cej', 'com')]].sum(1) > .5); fren = ros&(q0[:, 2] > -46)&(q0[:, 1] > -108)&(q0[:, 1] < 62); fino = fren&(((np.abs(np.abs(q0[:, 0])-29) < 19)&(np.abs(q0[:, 1]) < 13))|((np.abs(q0[:, 0]) < 30)&(np.abs(q0[:, 1]+68) < 9)))
kt = T3[~ocu[T3].all(1)]; us = np.unique(kt); re = np.full(len(v), -1); re[us] = np.arange(len(us)); me = bpy.data.meshes.new('b'); me.from_pydata(v[us].tolist(), [], re[kt].tolist()); ob = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; bus = cKDTree(v)
def baja(zona, meta):
    me = ob.data; P = np.array([x.co for x in me.vertices]); q = bus.query(P)[1]; m = zona[q]; T = np.array([list(p.vertices) for p in me.polygons]); den = int(m[T].all(1).sum()); g = ob.vertex_groups.new(name='g'); g.add(np.where(m)[0].tolist(), 1., 'REPLACE'); mo = ob.modifiers.new('d', 'DECIMATE'); mo.ratio = (len(T)-den+meta)/len(T); mo.vertex_group = 'g'; mo.vertex_group_factor = 1000; mo.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); ob.vertex_groups.remove(ob.vertex_groups['g'])
resto = ~(manos|fren); baja(resto, 1990); baja(manos, 1650); baja(fren&~fino, 1750); baja(fino, 1050)
me = ob.data; P = np.array([x.co for x in me.vertices]); T = np.array([list(p.vertices) for p in me.polygons]); ii = bus.query(P)[1]; P0 = v0[ii]; Wb = Wj[ii]; print('cuerpo', len(T), 'triángulos; cara', int(fren[ii][T].all(1).sum()), 'manos', int(manos[ii][T].all(1).sum()))
# --- cortes del dibujo: cara de una pieza; lo demás, delante y detrás ---
FN = nor(np.cross(P0[T[:, 1]]-P0[T[:, 0]], P0[T[:, 2]]-P0[T[:, 0]])); C0 = P0[T].mean(1); wt = Wb[T].mean(1); qc = (C0-E0)*1000; gr_ = {'cab': ['cab', 'man', 'cue2'], 'tor': ['cad', 'col1', 'col2', 'col3', 'cue1', 'claL', 'claR']}
for s in 'LR': gr_['cab'] += [n+s for n in ('ojo', 'pas', 'pai', 'cej', 'com')]; gr_ |= {'bra'+s: [n+s for n in ('bra', 'bra2', 'ant', 'ant2')], 'man'+s: [n+s for n in ('mano', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')], 'pie'+s: ['mus'+s, 'pan'+s], 'plan'+s: ['pie'+s]}
par = list(gr_); zo = np.stack([wt[:, [ih[n] for n in gr_[k]]].sum(1) for k in par], 1).argmax(1); lab = zo*4
c0 = lambda k: J0[ib[k]]
for i, k in enumerate(par):
    m = zo == i; s = 1 if k[-1] == 'L' else -1; S_ = k[-1]
    if k == 'cab': lab[m] += (qc[m, 2] < -58)*1
    elif k == 'tor': lab[m] += (FN[m, 2] < -.05)*1
    elif k[:3] == 'bra': lab[m] += (FN[m]@nor(np.array([s*.2, .6, -.6])) > 0)*1
    elif k[:3] == 'man': d = np.cross(c0('finger2-1.'+S_)-c0('wrist.'+S_), c0('finger5-1.'+S_)-c0('wrist.'+S_)); d = nor(d*np.sign(d[1])); lab[m] += (FN[m]@d > 0)*1
    elif k[:3] == 'pie': lab[m] += (FN[m, 2] > 0)*1
    else: lab[m] += (FN[m, 1] < -.5)*1
# por dentro: boca y cuencas
dentro = (zo == 0)&(((np.abs(qc[:, 0]) < 27)&(np.abs(qc[:, 1]+70) < 17)&(FN[:, 2]*1. < .25)&(qc[:, 2] < BVHTree.FromPolygons(v0.tolist(), T3.tolist()).ray_cast(tuple(E0+[0, -.066, .3]), (0, 0, -1))[0][2]*1000-E0[2]*1000-7))); lab[dentro] = 2
ar = {}
for i, t in enumerate(T):
    for a, b_ in ((0, 1), (1, 2), (2, 0)): ar.setdefault((min(t[a], t[b_]), max(t[a], t[b_])), []).append(i)
ve = [[] for _ in T]
for l in ar.values():
    if len(l) == 2: ve[l[0]].append(l[1]); ve[l[1]].append(l[0])
for _ in range(10):
    n = lab.copy()
    for i, l in enumerate(ve): c_ = [lab[x] for x in l]+[lab[i]]; b_ = max(set(c_), key=c_.count); n[i] = b_ if c_.count(b_) > 1 else lab[i]
    lab = n
def trozos(lab):
    isl = np.full(len(T), -1); L_ = []
    for i0 in range(len(T)):
        if isl[i0] >= 0: continue
        c_ = [i0]; isl[i0] = len(L_)
        for x in c_:
            for y in ve[x]:
                if isl[y] < 0 and lab[y] == lab[x]: isl[y] = len(L_); c_.append(y)
        L_.append(c_)
    return isl, L_
for _ in range(3):
    isl, L_ = trozos(lab)
    for c_ in L_:
        if len(c_) < 45:
            b_ = [lab[y] for x in c_ for y in ve[x] if lab[y] != lab[c_[0]]]
            if b_: lab[c_] = max(set(b_), key=b_.count)
isl, L_ = trozos(lab); me.vertices.foreach_set('co', P0.ravel()); ek = {(min(e.vertices), max(e.vertices)): e for e in me.edges}   # se abre en reposo: sin dobleces
for k, l in ar.items(): ek[k].use_seam = bool(len(l) < 2 or lab[l[0]] != lab[l[1]])
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.003); bpy.ops.object.mode_set(mode='OBJECT'); U = np.array([x.uv for x in me.uv_layers.active.data]).reshape(-1, 3, 2)
A3 = np.linalg.norm(np.cross(P0[T[:, 1]]-P0[T[:, 0]], P0[T[:, 2]]-P0[T[:, 0]]), axis=1)/2; a2 = lambda U: ((U[:, 1, 0]-U[:, 0, 0])*(U[:, 2, 1]-U[:, 0, 1])-(U[:, 1, 1]-U[:, 0, 1])*(U[:, 2, 0]-U[:, 0, 0]))/2; ni = len(L_); ESC = {'cab': (4.3, 1.5, .5), 'tor': (.8, .62), 'bra': (.8, .8), 'man': (1.15, 1.55), 'pie': (.62, .62), 'pla': (.8, .5)}; fijo = {}
for k in range(ni):
    m = isl == k; r = a2(U[m]); mal = np.abs(r).sum() < 1e-9 or (np.sign(r) != np.sign(r.sum())).mean() > .15; p_ = par[int(lab[m][0])//4]; q_ = int(lab[m][0]) % 4
    if mal and p_[:3] in ('bra', 'pie'):   # un brazo que no se deja abrir: se desenrolla como un tubo
        S_ = p_[-1]; a_, b_ = (c0('upperarm01.'+S_), c0('wrist.'+S_)) if p_[:3] == 'bra' else (c0('upperleg01.'+S_), c0('foot.'+S_)); ej = nor(b_-a_); n__ = nor((FN[m]*A3[m, None]).sum(0)); n__ = nor(n__-ej*(n__@ej)); l__ = np.cross(ej, n__); x3 = P0[T[m]]-a_; al = x3@ej; ra_ = np.sqrt(np.maximum((x3**2).sum(-1)-al**2, 1e-9)); U[m] = np.stack([np.arctan2(x3@l__, x3@n__)*np.median(ra_), al], -1); r = a2(U[m])
        if r.sum() < 0: U[m] = U[m]*[-1, 1]; r = -r
    elif mal: n__ = nor((FN[m]*A3[m, None]).sum(0)); x_ = nor(np.cross([0, 1, .01], n__)); y_ = np.cross(n__, x_); U[m] = np.stack([P0[T[m]]@x_, P0[T[m]]@y_], -1); r = a2(U[m])
    U[m] *= np.sqrt(A3[m].sum()/np.abs(r).sum())*ESC[p_[:3]][min(q_, len(ESC[p_[:3]])-1)]
    if m.sum() > 60: print(' isla', p_, q_, int(m.sum()), 'plana' if mal else '')
    if p_ == 'cab' and q_ == 0 and m.sum() > 500:   # la cara, derecha en el dibujo
        u = U[m]; y3 = P0[T[m]][..., 1].ravel(); x3 = P0[T[m]][..., 0].ravel(); u_ = u.reshape(-1, 2)-u.reshape(-1, 2).mean(0); g = np.linalg.lstsq(u_, np.stack([x3-x3.mean(), -(y3-y3.mean())], 1), rcond=None)[0]; an = np.arctan2(g[0, 1]-g[1, 0], g[0, 0]+g[1, 1]); fijo[k] = an; esp = np.linalg.det(g) < 0; print('cara girada', np.degrees(an).round(), 'espejo', esp)
from scipy.signal import fftconvolve
from scipy.ndimage import binary_dilation
from PIL import Image, ImageDraw
RX, RY, q_ = 1024, CEL['alto'], 4; orden_i = sorted(range(ni), key=lambda k: -np.abs(a2(U[isl == k])).sum()*(9 if k in fijo else 1))
def dibuja(u): w, h = np.ceil(u.max((0, 1))/q_).astype(int)+2; im = Image.new('1', (int(w), int(h))); d = ImageDraw.Draw(im); [d.polygon([tuple(x) for x in t_/q_+1], fill=1, outline=1) for t_ in u]; return binary_dilation(np.array(im), iterations=1)
def coloca(es):
    oc = np.zeros((RY//q_, RX//q_)); sal_ = {}
    for k in orden_i:
        u = U[isl == k]*es; mej = None
        for an_ in ([fijo[k]] if k in fijo else np.radians(np.arange(0, 180, 15))):
            r_ = u@np.array([[np.cos(an_), -np.sin(an_)], [np.sin(an_), np.cos(an_)]]).T; r_ = r_-r_.min((0, 1)); w, h = r_.max((0, 1))
            if w > RX-12 or h > RY-12: continue
            b_ = dibuja(r_); H_, W_ = oc.shape
            if b_.shape[0] > H_ or b_.shape[1] > W_: continue
            ys, xs = np.where(fftconvolve(oc, b_[::-1, ::-1].astype(float), 'valid') < .5)
            if len(ys) == 0: continue
            co_ = xs*1.+b_.shape[1]*.5+(ys+b_.shape[0]*.5)*.25; j_ = co_.argmin()
            if mej is None or co_[j_] < mej[0]: mej = (co_[j_], r_, b_, ys[j_], xs[j_])
        if mej is None: return None
        _, r_, b_, y, x = mej; oc[y:y+b_.shape[0], x:x+b_.shape[1]] += b_; sal_[k] = r_+[(x+1)*q_, (y+1)*q_]
    return sal_
es = np.sqrt(RX*RY*.74/sum(np.abs(a2(U[isl == k])).sum() for k in range(ni)))
while (r_ := coloca(es)) is None: es *= .97
for k, u in r_.items(): U[isl == k] = u
print('dibujo ocupa', round(float(np.abs(a2(U)).sum()/(1024*RY)), 2), 'puntos por metro de cara', round(float(es*4.3))); pieza('cuerpo', P, T, U/1024, Wb, normales(v, T3)[ii]*.5+normales(P, T)*.5, r=P0); PZ[-1]['lab'] = lab
# --- ojos: dos bolas con la córnea abultada ---
for s, k in (('L', 1), ('R', -1)):
    c_ = D['oj'+s]; ra = .01385; an = [0, 9, 17, 23.5, 30, 42, 60, 82]; g = []; uv = []
    for a in an:
        for b_ in range(12): t_ = 2*np.pi*b_/12; d_ = np.array([np.sin(np.radians(a))*np.cos(t_), np.sin(np.radians(a))*np.sin(t_), np.cos(np.radians(a))]); g.append(d_*(ra+.0010*np.exp(-(a/17)**2))); rr = a/82*.5; uv.append([.5+rr*np.cos(t_), .5-rr*np.sin(t_)])
    g = np.array(g); t = [[a*12+b_, a*12+(b_+1) % 12, (a+1)*12+b_] for a in range(len(an)-1) for b_ in range(12)]+[[a*12+(b_+1) % 12, (a+1)*12+(b_+1) % 12, (a+1)*12+b_] for a in range(len(an)-1) for b_ in range(12)]; t = [x for x in t if not (x[0] < 12 and x[1] < 12)]; t = np.array(t)[:, ::-1]; w = np.zeros((len(g), NH)); w[:, ih['ojo'+s]] = 1; g = (g+[0, 0, .0004])@HR.T; pieza('ojo', c_+g, t, en('ojo', np.array(uv)[:, 0], np.array(uv)[:, 1]), w, nor(g))
# --- cejas y barba: mechones cortos, blancos, cada uno a su aire ---
arz = BVHTree.FromPolygons(v0.tolist(), T3.tolist()); tm = np.array([[0, 1, 3], [0, 3, 2], [2, 3, 4]]); mechP, mechT, mechU, mechW, mechN = [], [], [], [], []
def mechon(x, y, dx, dy, la, an, lev, ce=0):
    h = arz.ray_cast(tuple(E0+np.array([x, y, 200])/1000), (0, 0, -1))
    if h[0] is None: return
    p, n = np.array(h[0]), np.array(h[1]); d_ = np.array([dx, dy, 0.]); d_ = nor(d_-n*(d_@n)); l_ = np.cross(n, d_); k = len(mechP)*5; q = [p-n*.0006+l_*an/2, p-n*.0006-l_*an/2, p+d_*la*.55+n*lev*.8+l_*an*.42, p+d_*la*.55+n*lev*.8-l_*an*.42, p+d_*la+n*lev*.7]; mechP.append(np.array(q)); mechT.append(tm+k); u0 = Z.uniform(0, .86); mechU.append(np.array([[u0, 0], [u0+.14, 0], [u0, .55], [u0+.14, .55], [u0+.07, 1.]])); i = bus0.query(p)[1]; mechW.append(np.tile(Wj[i], (5, 1))); mechN.append(np.tile(nor(n+d_*.25), (5, 1)))
bus0 = cKDTree(v0)
for s in (1, -1):
    for _ in range(112): t = Z.beta(1.15, 1.05); x = 10+t*31; y = 13.5+5.5*np.sin(t*2.3)-t*4.5+Z.normal(0, 1.7); mechon(s*x, y, s*(.35+t*.9)+Z.normal(0, .25), .75-1.35*t+Z.normal(0, .25), Z.uniform(.0045, .0085)*(1-.3*t), Z.uniform(.0008, .0014), Z.uniform(.0006, .0019))
n_c = len(mechP)
for _ in range(5200):
    if len(mechP)-n_c >= 215: break
    x, y = Z.uniform(-62, 62), Z.uniform(-112, -44); ax = abs(x); men = np.exp(-(x/17)**2-((y+98)/12)**2)*1.5; big = np.exp(-((y+58)/4)**2)*(ax < 19)*(ax > 3)*.45; mej = (ax > 30)*sm(-52, -84, y+max(0, ax-44)*.4)*.42; lab_ = (abs(y+71) < 7)&(ax < 25)
    if lab_ or Z.uniform() > men+mej: continue
    mechon(x, y, x*.012+Z.normal(0, .28), -1., Z.uniform(.006, .012)*(1.5 if men > .5 else .6 if y > -64 else .85), Z.uniform(.0011, .0020), Z.uniform(.0005, .0019))
mp0 = np.concatenate(mechP); mw_ = np.concatenate(mechW); hw = pesa_ = None; mp1 = de((mp0-E0)*1000); mn1 = np.concatenate(mechN)@HR.T; print('mechones', len(mechP)); pieza('pelo', mp1, np.concatenate(mechT), en('pelo', np.concatenate(mechU)[:, 0], np.concatenate(mechU)[:, 1]), mw_, mn1)
# --- sombra propia y a guardar ---
cu = PZ[[z['nom'] for z in PZ].index('cuerpo')]; todo = [z for z in PZ if z['nom'] != 'pelo']; pt = np.concatenate([z['p'] for z in todo]+[np.array([[-2., 0, -2], [2, 0, -2], [2, 0, 2], [-2, 0, 2]])]); tt, k = [], 0
for z in todo: tt.append(z['t']+k); k += len(z['p'])
tt.append(np.array([[0, 2, 1], [0, 3, 2]])+k); arb2 = BVHTree.FromPolygons(pt.tolist(), np.concatenate(tt).tolist()); n_ = 36; i = np.arange(n_)+.5; ph = i*2.399963; cz = np.sqrt(1-i/n_); r = np.sqrt(1-cz**2); RB_ = np.stack([r*np.cos(ph), r*np.sin(ph), cz], 1); RUG = dict(cuerpo=.62, manta=.96, orillo=.96, tela=.92, ojo=.06, pelo=.7); O = {k: [] for k in ('p', 'n', 'u', 'c', 'q', 'w')}; I = []; k0 = 0
def sombra(p, n, lej=.35):
    o = np.zeros(len(p))
    for a, (x, m) in enumerate(zip(p, n)): t = nor(np.cross(m, [.31, .9, .2])); b_ = np.cross(m, t); s = 0; o[a] = 1-sum((1-(h[3]/lej)**.7) if (h := arb2.ray_cast((x+m*.004).tolist(), d.tolist(), lej))[0] else 0 for d in RB_@np.stack([t, b_, m]))/n_
    return o
for z in PZ:
    p, t, uv = z['p'], z['t'], z['uv']; uv = uv if uv.ndim == 3 else uv[t]; ll = np.concatenate([t.reshape(-1, 1), np.round(uv.reshape(-1, 2)*8192)], 1).astype(int); _, pri, inv = np.unique(ll, axis=0, return_index=True, return_inverse=True); vi = t.reshape(-1)[pri]; inv = inv.reshape(-1, 3); ao = np.clip(sombra(p, z['n']), 0, 1); ao = np.maximum(ao, .75) if z['nom'] == 'pelo' else np.maximum(ao, .5) if z['nom'] == 'ojo' else ao; so = np.stack([ao**.80, ao, ao**1.08], 1); so = .10+.90*so
    O['p'].append(p[vi]); O['n'].append(z['n'][vi]); O['u'].append(uv.reshape(-1, 2)[pri]); O['c'].append((z['c']*so)[vi]); O['w'].append(z['w'][vi]); m = len(vi); O['q'].append(np.stack([np.full(m, float(z['nom'] == 'ojo')), np.full(m, RUG[z['nom']]), np.full(m, float(z['nom'] == 'cuerpo')), z['bl'][vi]], 1)); I.append(inv+k0); k0 += m
O = {k: np.concatenate(x) for k, x in O.items()}; I = np.concatenate(I); w = O.pop('w'); o = np.argsort(-w, 1)[:, :4]; x = np.take_along_axis(w, o, 1); x /= x.sum(1, keepdims=True); e = np.floor(x*255).astype(int); e[:, 0] += 255-e.sum(1)
for k in O: O[k].astype('f4').tofile(f'{SAL}/m.{k}')
o.astype('u1').tofile(SAL+'/m.si'); e.astype('u1').tofile(SAL+'/m.sw'); I.astype('u4').tofile(SAL+'/m.i'); rd = lambda a: [round(float(x), 4) for x in a]; np.save(SAL+'/manta_u0.npy', u0); json.dump(dict(huesos=HU, padre=PAD, junta=[rd(x) for x in JU], j=dict(ojos=rd((D['ojL']+D['ojR'])/2), cara=rd(HR[:, 2]), que='aQ: x 1 si es ojo, y aspereza, z 1 si es piel, w cuánto la mueve el viento')), open(SAL+'/malla.json', 'w'))
np.savez_compressed(SAL+'/piezas.npz', PZ=np.array(PZ, object), HU=np.array(HU), PAD=np.array(PAD), J=JU, E0=E0, HR=HR); print('total', len(w), 'puntos', len(I), 'triángulos', {z['nom']: len(z['t']) for z in PZ})
