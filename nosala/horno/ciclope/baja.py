# 2.º paso: de la figura fina a la de juego. Aligera, reparte el dibujo (cortes por partes del cuerpo) y le pone lo que lleva encima: tocón, dientes,
# barba y melena en mechones de sal, conchas, algas, vellones y el carnero de la cadera. Deja piezas.npz.
# Uso: $TALLER/blender/bin/python baja.py <carpeta cruda> [ver]
import bpy, bmesh, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from util import *
from mathutils.bvhtree import BVHTree
SAL = sys.argv[1]; D = np.load(SAL+'/alta.npz', allow_pickle=True); v, f, Wv = D['v'].astype(float), D['f'], D['W'].astype(float); orden = list(D['orden']); E, FR, z0 = D['E'], D['FR'], float(D['z0']); YO = float(D['YO']); pt = lambda k: D['H_'+k].astype(float); fin = lambda k: D['F_'+k].astype(float)
cara = lambda p: (p-E)@FR; de = lambda a, b, c: E+FR@np.array([a, b, c]); Z = np.random.default_rng(280); ex, ey, ez = FR.T
# --- huesos del juego ---
HU = ['cad', 'col1', 'col2', 'col3', 'cue1', 'cue2', 'cab', 'man']; PAD = [-1, 0, 1, 2, 3, 4, 5, 6]; J = [pt('root')*[0, 1, 1], pt('spine05'), pt('spine03'), pt('spine02'), pt('neck01'), pt('neck02'), pt('head'), pt('jaw')]
VIEJO = {'root': 'cad', 'pelvis': 'cad', 'spine05': 'col1', 'spine04': 'col1', 'spine03': 'col2', 'spine02': 'col3', 'spine01': 'col3', 'breast': 'col3', 'neck01': 'cue1', 'neck02': 'cue2', 'neck03': 'cue2', 'jaw': 'man'} | {k: 'man' for k in D['bajo_quijada']}
def hueso(n, pa, j): HU.append(n); PAD.append(HU.index(pa)); J.append(np.array(j, float))
for s in 'LR':
    for n, pa, k in (('cla', 'col3', 'clavicle'), ('bra', 'cla', 'upperarm01'), ('bra2', 'bra', 'upperarm02'), ('ant', 'bra2', 'lowerarm01'), ('ant2', 'ant', 'lowerarm02'), ('mano', 'ant2', 'wrist'), ('pu1', 'mano', 'finger1-1'), ('pu2', 'pu1', 'finger1-2'), ('in1', 'mano', 'finger2-1'), ('in2', 'in1', 'finger2-2'), ('me1', 'mano', 'finger3-1'), ('me2', 'me1', 'finger3-2'), ('an1', 'mano', 'finger4-1'), ('an2', 'an1', 'finger4-2')): hueso(n+s, pa+('' if pa == 'col3' else s), pt(k+'.'+s)); VIEJO[k+'.'+s] = n+s
    for n, pa, k in (('mus', 'cad', 'upperleg01'), ('pan', 'mus', 'lowerleg01'), ('pie', 'pan', 'foot'), ('ded', 'pie', 'toe2-1' if 'H_toe2-1.L' in D else 'toe1-1')): hueso(n+s, pa+('' if pa == 'cad' else s), pt(k+'.'+s)); VIEJO[k+'.'+s] = n+s
    VIEJO |= {f'shoulder01.{s}': 'cla'+s, f'finger1-3.{s}': 'pu2'+s, f'finger2-3.{s}': 'in2'+s, f'finger3-3.{s}': 'me2'+s, f'finger4-3.{s}': 'an2'+s, f'finger5-1.{s}': 'an1'+s, f'finger5-2.{s}': 'an2'+s, f'finger5-3.{s}': 'an2'+s, f'upperleg02.{s}': 'mus'+s, f'lowerleg02.{s}': 'pan'+s} | {f'metacarpal{k}.{s}': 'mano'+s for k in (1, 2, 3, 4)} | {f'pelvis.{s}': 'cad', f'breast.{s}': 'col3'}
for s, k in (('L', 1), ('R', -1)): hueso('ore'+s, 'cab', de(k*.30, -.05, -.36))
hueso('bar1', 'man', de(0, -.50, -.05)); hueso('bar2', 'bar1', de(0, -.95, -.02)+[0, 0, 0]); hueso('barL', 'man', de(.22, -.42, -.22)); hueso('barR', 'man', de(-.22, -.42, -.22)); hueso('melL', 'cab', de(.27, .12, -.35)); hueso('melR', 'cab', de(-.27, .12, -.35)); hueso('melA', 'cab', de(0, .1, -.75))
VEL = {}
for n, a in (('velA', 0), ('velL', 62), ('velLa', 122), ('velT', 180), ('velRa', 238), ('velR', 298)): VEL[n] = np.radians(a); hueso(n, 'cad', pt('root')*[0, 1, 1]+[np.sin(np.radians(a))*.62, .10, np.cos(np.radians(a))*.62])
J = np.array(J); NH = len(HU); ih = {n: i for i, n in enumerate(HU)}; print('huesos', NH); assert NH <= 60
def pasa(W):
    o = np.zeros((len(W), NH))
    for i, k in enumerate(orden):
        n = VIEJO.get(k) or VIEJO.get(k.split('.')[0]) or ('ded'+k[-1] if k.startswith('toe') else 'cab'); o[:, ih[n]] += W[:, i]
    return o
Wj = pasa(Wv); q = cara(v)   # las orejas se mueven: es lo que le queda para buscarte
for s, k in (('L', 1), ('R', -1)): w = np.clip(D['ore'].astype(float)*k, 0, 1)*(Wj[:, ih['cab']] > .3); Wj[:, ih['ore'+s]] += Wj[:, ih['cab']]*w; Wj[:, ih['cab']] *= 1-w
CUANTO = (8700, 3500, 4300)   # triángulos: cuerpo, manos, cara y orejas
# --- aligerar: la cara y las manos guardan más ---
tri = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); me = bpy.data.meshes.new('b'); me.from_pydata(v.tolist(), [], tri.tolist()); o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
qf = (q[:, 2] > z0-.40)&(np.abs(q[:, 0]) < .36)&(q[:, 1] > -.62)&(q[:, 1] < .44)&(Wj[:, [ih['cab'], ih['man']]].sum(1) > .5); wm = Wj[:, [i for i, n in enumerate(HU) if n[:-1] in ('mano', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')]].sum(1)
def aligera(quieto, meta):  # reduce todo menos lo quieto
    g = o.vertex_groups.new(name='g'); n = len(o.data.vertices); g.add(list(range(n)), 0., 'REPLACE'); g.add(np.where(quieto)[0].tolist(), 1., 'REPLACE'); mo = o.modifiers.new('d', 'DECIMATE'); mo.ratio = meta/len(o.data.polygons); mo.vertex_group = 'g'; mo.vertex_group_factor = .001; mo.invert_vertex_group = True; mo.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); o.vertex_groups.remove(o.vertex_groups['g']); return np.array([x.co for x in o.data.vertices]), np.array([list(p.vertices) for p in o.data.polygons])
qf &= q[:, 1] > -.56; qf |= np.abs(D['ore']) > .05; mano_ = wm > .35; ctri = lambda m, t: int(m[t].all(1).sum()); a1 = ctri(qf|mano_, tri); P1, T1 = aligera(qf|mano_, a1+CUANTO[0]); kd = __import__('scipy.spatial', fromlist=['x']).cKDTree(v); q1 = kd.query(P1)[1]
P1, T1 = aligera(~mano_[q1], len(T1)-ctri(mano_[q1], T1)+CUANTO[1]); q1 = kd.query(P1)[1]; P1, T1 = aligera(~qf[q1], len(T1)-ctri(qf[q1], T1)+CUANTO[2])
me = o.data; P = np.array([x.co for x in me.vertices]); T = np.array([list(p.vertices) for p in me.polygons]); Pz = P-0; print('cuerpo', len(T), 'triángulos; cara', int((np.isin(T, np.where((cara(P)[:, 2] > z0-.36)&(np.abs(cara(P)[:, 0]) < .33))[0]).all(1)).sum()))
arb = BVHTree.FromPolygons(v.tolist(), tri.tolist()); Wb = np.array([Wj[tri[arb.find_nearest(p.tolist())[2]]].mean(0) for p in P]); N = normales(P, T)
# --- cortes ---
FN = normales(P[T].reshape(-1, 3), np.arange(len(T)*3).reshape(-1, 3))[::3]; C = P[T].mean(1); wt = Wb[T].mean(1); gr = {'cab': ['cab', 'man', 'oreL', 'oreR', 'cue2'], 'tor': ['cad', 'col1', 'col2', 'col3', 'cue1', 'claL', 'claR']}
for s in 'LR': gr |= {'bra'+s: ['bra'+s, 'bra2'+s, 'ant'+s, 'ant2'+s], 'man'+s: [n+s for n in ('mano', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')], 'mus'+s: ['mus'+s, 'pan'+s], 'pie'+s: ['pie'+s, 'ded'+s]}
par = list(gr); zo = np.stack([wt[:, [ih[n] for n in gr[k]]].sum(1) for k in par], 1).argmax(1); lab = zo*4; qc = cara(C)
for i, k in enumerate(par):
    m = zo == i; s = 1 if k[-1] == 'L' else -1
    if k == 'cab':
        lab[m] += (qc[m, 2] < -.30)*1; om = D['OM'].astype(float)
        for h_, o_ in (('oreL', om[0]), ('oreR', om[1])): l_ = (qc-o_[:, 0])@o_[:, 1:]; e_ = m&(wt[:, ih[h_]] > .30); lab[e_] = 1; lab[e_&((FN@FR)@o_[:, 3] > .08)] = 3   # el hueco de la oreja, aparte
    elif k == 'tor': lab[m] += (FN[m]@nor(np.array([0, .45, -1.])) > 0)*1
    elif k[:3] == 'bra': lab[m] += (FN[m]@nor(np.array([s*.9, .1, -.5])) > 0)*1
    elif k[:3] == 'man': a, b, c = pt('wrist.'+k[-1]), pt('finger2-1.'+k[-1]), pt('finger5-1.'+k[-1]); d = np.cross(b-a, c-a)*s; lab[m] += (FN[m]@nor(d) > 0)*1
    elif k[:3] == 'mus': lab[m] += (FN[m]@nor(np.array([s*.8, 0, .5])) > 0)*1
    else: lab[m] += (FN[m, 1] < -.6)*1
ar = {}
for i, t in enumerate(T):
    for a, b in ((0, 1), (1, 2), (2, 0)): ar.setdefault((min(t[a], t[b]), max(t[a], t[b])), []).append(i)
ve = [[] for _ in T]
for l in ar.values():
    if len(l) == 2: ve[l[0]].append(l[1]); ve[l[1]].append(l[0])
boca = np.array([i for i in np.where(zo == 0)[0] if abs(qc[i, 0]) < .19 and -.52 < qc[i, 1] < -.24 and qc[i, 2] < z0-.05 and arb.ray_cast((C[i]+ez*.02).tolist(), ez.tolist())[0]], int); lab[boca] = 2
for _ in range(12):
    n = lab.copy()
    for i, l in enumerate(ve):
        c_ = [lab[j] for j in l]+[lab[i]]; b = max(set(c_), key=c_.count); n[i] = b if c_.count(b) > 1 else lab[i]
    lab = n
def une_sueltos(lab, mini):  # los trozos pequeños pasan al vecino
    vis = np.zeros(len(T), bool)
    for i in range(len(T)):
        if vis[i]: continue
        c_ = [i]; vis[i] = True
        for x in c_:
            for y in ve[x]:
                if not vis[y] and lab[y] == lab[i]: vis[y] = True; c_.append(y)
        if len(c_) < mini:
            b = [lab[y] for x in c_ for y in ve[x] if lab[y] != lab[i]]
            if b: lab[c_] = max(set(b), key=b.count)
    return lab
lab = une_sueltos(une_sueltos(lab, 40), 40)
ek = {(min(e.vertices), max(e.vertices)): e for e in me.edges}
for k, l in ar.items(): ek[k].use_seam = bool(len(l) < 2 or lab[l[0]] != lab[l[1]])
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.002); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
uvl = me.uv_layers.active.data; U = np.array([x.uv for x in uvl]).reshape(-1, 3, 2); li = np.array([p.loop_indices[0] for p in me.polygons]); esc = np.ones(len(T))
cab = lab//4 == 0; esc[cab & (lab % 4 == 0)] = 2.35; esc[cab & (lab % 4 == 1)] = .8; esc[cab & (lab % 4 == 2)] = .5; esc[cab & (lab % 4 == 3)] = 1.7
for i, k in enumerate(par): esc[(lab//4 == i)&(k[:3] == 'pie')&(lab % 4 == 1)] = .45; esc[(lab//4 == i)&(k[:3] == 'man')] = 1.75; esc[(lab//4 == i)&(k[:3] == 'bra')] = 1.12; esc[(lab//4 == i)&(k == 'tor')] = .88
# islas: el trozo que no se haya podido abrir se proyecta en plano; luego se colocan a mano (mapa de casillas, sin que se pisen) en 2048×1624
isl = np.full(len(T), -1); ni = 0
for i0 in range(len(T)):
    if isl[i0] >= 0: continue
    c_ = [i0]; isl[i0] = ni
    for x in c_:
        for y in ve[x]:
            if isl[y] < 0 and lab[y] == lab[x]: isl[y] = ni; c_.append(y)
    ni += 1
A3 = np.linalg.norm(np.cross(P[T[:, 1]]-P[T[:, 0]], P[T[:, 2]]-P[T[:, 0]]), axis=1)/2; a2 = lambda U: ((U[:, 1, 0]-U[:, 0, 0])*(U[:, 2, 1]-U[:, 0, 1])-(U[:, 1, 1]-U[:, 0, 1])*(U[:, 2, 0]-U[:, 0, 0]))/2
for k in range(ni):
    m = isl == k; r = a2(U[m]); mal = np.abs(r).sum() < 1e-9 or (np.sign(r) != np.sign(r.sum())).mean() > .12
    if mal:
        n_ = nor((FN[m]*A3[m, None]).sum(0)); x_ = nor(np.cross([0, 1, .01], n_)); y_ = np.cross(n_, x_); U[m] = np.stack([P[T[m]]@x_, P[T[m]]@y_], -1); r = a2(U[m]); print('isla plana', par[int(lab[m][0])//4], int(lab[m][0]) % 4, int(m.sum()))
    U[m] *= np.sqrt(A3[m].sum()/np.abs(r).sum())*esc[m].mean()
from scipy.signal import fftconvolve
from scipy.ndimage import binary_dilation
from PIL import Image, ImageDraw
RX, RY, q_ = 2048, 1624, 6; orden_i = sorted(range(ni), key=lambda k: -np.abs(a2(U[isl == k])).sum())
def dibuja(u): w, h = np.ceil(u.max((0, 1))/q_).astype(int)+2; im = Image.new('1', (int(w), int(h))); d = ImageDraw.Draw(im); [d.polygon([tuple(x) for x in t_/q_+1], fill=1, outline=1) for t_ in u]; return binary_dilation(np.array(im), iterations=1)
def coloca(es):
    oc = np.zeros((RY//q_, RX//q_)); sal_ = {}
    for k in orden_i:
        u = U[isl == k]*es; mej = None
        for an_ in np.radians(np.arange(0, 180, 15)):
            r_ = u@np.array([[np.cos(an_), -np.sin(an_)], [np.sin(an_), np.cos(an_)]]).T; r_ = r_-r_.min((0, 1)); w, h = r_.max((0, 1))
            if w > RX-18 or h > RY-18: continue
            b_ = dibuja(r_); H_, W_ = oc.shape
            if b_.shape[0] > H_ or b_.shape[1] > W_: continue
            cf = fftconvolve(oc, b_[::-1, ::-1].astype(float), 'valid') < .5; ys, xs = np.where(cf)
            if len(ys) == 0: continue
            j_ = (ys*1.0+b_.shape[0]*.5+xs*.35).argmin(); c_ = ys[j_]*1.0+b_.shape[0]*.5+xs[j_]*.35
            if mej is None or c_ < mej[0]: mej = (c_, r_, b_, ys[j_], xs[j_])
        if mej is None: return None
        _, r_, b_, y, x = mej; oc[y:y+b_.shape[0], x:x+b_.shape[1]] += b_; sal_[k] = r_+[(x+1)*q_, (y+1)*q_]
    return sal_
es = np.sqrt(RX*RY*.72/sum(np.abs(a2(U[isl == k])).sum() for k in range(ni)))
while (r_ := coloca(es)) is None: es *= .975
for k, u in r_.items(): U[isl == k] = u
U = U/2048; print('dibujo ocupa', round(float(np.abs(a2(U)).sum()/(1624/2048)), 2), 'puntos por metro', round(float(es)))
A_ = Wb.copy(); PZ = [dict(nom='cuerpo', p=P, t=T, uv=U, w=Wb, n=N, c=np.ones((len(P), 3)), ce='')]
exec(open(AQUI+'/viste.py').read())
np.savez_compressed(SAL+'/piezas.npz', PZ=np.array(PZ, object), HU=np.array(HU), PAD=np.array(PAD), J=J, lab=lab, E=E, FR=FR, z0=z0, YO=YO, **{'S_'+k: np.array(z_) for k, z_ in EXT.items()})
print('total', sum(len(p['t']) for p in PZ), {p['nom']: len(p['t']) for p in PZ})
if 'ver' in sys.argv:
    COL = dict(cuerpo=(.40, .36, .30), hebra=(.13, .11, .09), fleco=(.5, .46, .37), hueso=(.6, .55, .45), pelo=(.10, .085, .07), lana=(.55, .50, .40), palo=(.03, .03, .03), cuerno=(.35, .28, .18), concha=(.75, .7, .62), diente=(.6, .5, .3), alga=(.06, .09, .04)); L = [(p['p'], p['t'], np.tile(COL[p['nom']], (len(p['p']), 1))*p['c']) for p in PZ]
    ver(SAL+'/b2.png', L, [((0, 2.2, 9), (0, 2.2, .5), 4.9), ((9, 2.2, .5), (0, 2.2, .5), 4.9), ((-5, 3.2, -6), (0, 2.2, .4), 4.9)], (560, 640)); ver(SAL+'/b3.png', L, [(tuple(de(0, 0, 3)), tuple(de(0, -.25, 0)), 1.7), (tuple(de(2, .3, 2)), tuple(de(0, -.25, 0)), 1.7), (tuple(de(3, 0, .2)), tuple(de(0, -.25, -.1)), 1.7)], (560, 560))
    from PIL import Image
    a, b = Image.open(SAL+'/b2.png'), Image.open(SAL+'/b3.png'); im = Image.new('RGB', (1680, 1200)); im.paste(a, (0, 0)); im.paste(b, (0, 640)); im.save(SAL+'/b.png')
