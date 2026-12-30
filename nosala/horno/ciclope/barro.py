# Barro sobre el cuerpo ya posado (lo llama cuerpo.py): añade bultos, lo funde todo en una sola piel y esculpe. Deja alta.npz.
E = (pt('eye.L')+pt('eye.R'))/2; FR = X['head']['R']; ex, ey, ez = FR.T; ju = lambda k: pt(k); eL = pt('eye.L')
cara = lambda p: (p-E)@FR                       # a coordenadas de la cara: izquierda, arriba, delante
de = lambda a, b, c: E+FR@np.array([a, b, c])   # y al revés
arb = BVHTree.FromPolygons(Q.tolist(), T0.tolist())
print('ojos', E.round(3), 'media distancia', round(float((eL-E)@ex), 3))
bul = []  # centro, radios, giro
def bulto(c, r, R=None): bul.append((np.array(c, float), np.ones(3)*r, np.eye(3) if R is None else R))
def en(p, d):  # punto de la piel más cercano, d metros hacia dentro (positivo) o fuera (negativo)
    q, nn, *_ = arb.find_nearest(p.tolist()); return np.array(q)-np.array(nn)*d
u = eL@ex-E@ex
z0 = max(cara(np.array(arb.ray_cast(de(0, .0, 1).tolist(), (-ez).tolist())[0]))[2], .05); print('frente de la cara', round(z0, 3))
# --- cara: se tapan los dos ojos de persona con barro; el resto son empujones suaves (centro, radios, hacia dónde, cuánto) ---
for s in (1, -1): bulto(de(s*u*.95, -.005, z0-.125), (.115, .085, .10), FR)
bulto(de(0, .03, z0-.105), (.13, .10, .09), FR)
c = lambda k: np.array(pt(k)); up = c('spine01'); lados = [(s, '.L' if s > 0 else '.R') for s in (1, -1)]; EMP = []
def empuja(c, r, d, k): EMP.append((np.array(c, float), np.ones(3)*r, np.array(d, float), k))
empuja(up+[-.18, .30, -.42], (.62, .60, .60), nor(np.array([-.12, .95, -.30])), .88); empuja(up+[.42, .15, -.2], (.46, .5, .5), (.2, .9, -.3), .22); empuja(up+[-.62, .1, -.15], (.42, .5, .5), (-.4, .85, -.2), .20)   # joroba, cargada a su derecha
empuja(c('spine05')+[0, .05, .75], (.55, .55, .5), (0, -.25, .97), .24)       # tripa
for s, sd in lados:
    h, co, mu, ro, to, ca = [c(k+sd) for k in ('upperarm01', 'lowerarm01', 'wrist', 'lowerleg01', 'foot', 'upperleg01')]
    empuja(h+[s*.30, .12, 0], .36, (s*.8, .6, 0), .17); empuja(h*.5+co*.5+[0, 0, .25], (.22, .34, .24), (0, 0, 1), .10); empuja(h*.5+co*.5+[0, 0, -.25], (.22, .36, .24), (0, 0, -1), .09); empuja(co*.72+mu*.28+[s*.2, 0, 0], (.24, .34, .28), (s, .1, 0), .13)
    empuja(co+[0, 0, -.22], .13, (s*.2, .1, -1), .10); empuja(ro+[0, .04, .3], (.17, .17, .17), (0, .1, 1), .08); empuja(c('spine03')+[s*.75, .05, .0], (.34, .46, .42), (s, 0, 0), .10); empuja(ca+[s*.35, -.35, 0], (.3, .5, .4), (s, 0, 0), .08)
    for k in (2, 3, 4, 5): empuja(np.array(en(c(f'finger{k}-1{sd}')+[s*.05, .06, .02], 0)), .07, nor(np.array([s*.6, .5, .35])), .035)      # nudillos
# --- orejas: grandes, rotas y por fuera del pelo. La de persona se aplasta contra la cabeza y encima nace una concha gruesa ---
OT, OR_ = .036, {}
def oreja(s):
    """concha maciza en el plano (hacia fuera, arriba), hueca por delante; devuelve puntos, triángulos y su marco"""
    ou, up_ = nor(np.array([s*.84, .16, -.52])), nor(np.array([-s*.10, 1., -.16])); nn = nor(np.cross(ou, up_)*s); nn = nn if nn[2] > 0 else -nn; up_ = np.cross(nn, ou)*s; up_ = up_ if up_[1] > 0 else -up_
    na, ro = 72, np.array([.001, .16, .32, .48, .62, .74, .84, .92, 1.]); th = np.arange(na)*2*np.pi/na; g = np.degrees((th+np.pi) % (2*np.pi)-np.pi); G_ = lambda c, w: np.exp(-((g-c)/w)**2)
    R = .185+.175*G_(58, 30)+.05*G_(-78, 26)-.02*G_(-20, 20)+.006*np.sin(th*9+s); z_ = np.random.default_rng(31+s)
    for c_, w_, h_ in ((22, 6.5, .34), (88, 5, .20), (-18, 5, .16), (44, 3.5, .10), (-50, 4, .10)) if s > 0 else ((34, 8, .42), (4, 5, .15), (70, 4, .16), (-34, 5, .20)): R = R*(1-h_*G_(c_, w_))
    V = []
    for lado in (0, 1):
        for r in ro:
            x, y = .135+R*np.cos(th)*r, .02+R*np.sin(th)*r; h = -.085*(1-r**2)+.026*np.exp(-((r-.90)/.10)**2)+.030*np.exp(-((r-.52)/.09)**2)*np.exp(-((g-40)/70)**2)-.03*np.exp(-((x-.06)/.05)**2-((y+.01)/.06)**2)
            V.append(np.stack([x, y, h-lado*(OT*(1.25-.45*r))], 1))
    V = np.concatenate(V); nr = len(ro); T = []
    for lado in (0, 1):
        for i in range(nr-1):
            for j in range(na): j2 = (j+1) % na; a, b, c, d = [lado*nr*na+k for k in (i*na+j, i*na+j2, (i+1)*na+j2, (i+1)*na+j)]; T += [(a, b, c), (a, c, d)] if lado else [(a, c, b), (a, d, c)]
    for j in range(na): j2 = (j+1) % na; a, b = (nr-1)*na+j, (nr-1)*na+j2; T += [(a, a+nr*na, b), (b, a+nr*na, b+nr*na)]
    M_ = np.stack([ou, up_, nn], 1); o_ = np.array([s*.318, -.03, -.30]); OR_[s] = (o_, M_); w_ = o_+V@M_.T; T = np.array(T); f_ = np.cross(w_[T[:, 1]]-w_[T[:, 0]], w_[T[:, 2]]-w_[T[:, 0]]); c_ = w_.mean(0); return E+w_@FR.T, (T if (f_*(w_[T].mean(1)-c_)).sum() > 0 else T[:, ::-1])
qQ = cara(Q); eo = sm(.30, .345, np.abs(qQ[:, 0]))*sm(-.62, -.54, qQ[:, 2])*(1-sm(-.12, -.05, qQ[:, 2]))*sm(-.36, -.28, qQ[:, 1])*(1-sm(.14, .22, qQ[:, 1]))*(W[:, [i for i, b in enumerate(orden) if b == 'head']].sum(1) > .5); qQ[:, 0] = np.sign(qQ[:, 0])*np.where(eo > .02, np.minimum(np.abs(qQ[:, 0]), .325), np.abs(qQ[:, 0])); Q2 = E+qQ@FR.T
def funde(tr, vox):
    me = bpy.data.meshes.new('b'); V = [v for v, _ in tr]; T = []; k = 0
    for v, t in tr: T.append(t+k); k += len(v)
    me.from_pydata(np.concatenate(V).tolist(), [], np.concatenate(T).tolist()); ob = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.fill_holes(sides=80); bpy.ops.object.mode_set(mode='OBJECT'); me.remesh_voxel_size = vox; me.remesh_voxel_adaptivity = 0; bpy.ops.object.voxel_remesh(); me = ob.data
    v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); f = np.empty(len(me.polygons)*4, int); me.polygons.foreach_get('vertices', f); bpy.data.objects.remove(ob); return v.reshape(-1, 3), f.reshape(-1, 4)
import bmesh
def bola(c, r, R):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); v = np.array([x.co for x in bm.verts]); t = np.array([[x.index for x in f.verts] for f in bm.faces]); bm.free(); return (v*r)@R.T+c, t
used = np.unique(T0); re = np.full(len(Q), -1); re[used] = np.arange(len(used)); tr = [(Q2[used], re[T0])]+[bola(*b) for b in bul]+[oreja(1), oreja(-1)]
VOX = float(os.environ.get('VOX', .0112)); KV = (.0145/VOX)**2; v, f = funde(tr, VOX)
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
def vecinos(f, n): e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); A = coo_matrix((np.ones(len(e)*2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr(); A.data[:] = 1; return A
A = vecinos(f, len(v)); l = connected_components(A, directed=False)[1]; g = np.bincount(l).argmax(); ok = l == g; r2 = np.cumsum(ok)-1; f = r2[f[ok[f[:, 0]]]]; v = v[ok]; A = vecinos(f, len(v)); L = diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1))@A
tri = lambda f: np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
def alisa(v, w, k):
    for _ in range(max(1, round(k*KV))): v = v+(L@v-v)*w[:, None]*.6; v = v-(L@v-v)*w[:, None]*.25
    return v
# pesos: los del cuerpo de debajo, del punto más cercano, y luego difuminados
def pesos(v):
    o = np.zeros((len(v), W.shape[1]))
    for i, p in enumerate(v):
        q, nn, t, _ = arb.find_nearest(p.tolist()); a, b, c_ = Q[T0[t]]; e0, e1, e2 = b-a, c_-a, np.array(q)-a; d00, d01, d11, d20, d21 = e0@e0, e0@e1, e1@e1, e2@e0, e2@e1; D = d00*d11-d01*d01+1e-12; y = (d11*d20-d01*d21)/D; z = (d00*d21-d01*d20)/D; o[i] = W[T0[t]].T@np.clip([1-y-z, y, z], 0, 1)
    return o
Wv = pesos(v)
for _ in range(round(14*KV)): Wv = Wv*.4+(L@Wv)*.6
Wv /= Wv.sum(1, keepdims=True); pesa = lambda *k: Wv[:, [i for i, b in enumerate(orden) if b.startswith(k)]].sum(1)
w_mano, w_pie, w_cab = pesa('finger', 'metac', 'wrist'), pesa('toe', 'foot'), pesa('head', 'jaw', 'oris', 'levator', 'orbic', 'eye', 'special', 'tongue', 'risorius', 'temporalis', 'oculi')
def ore_():  # cuánto es oreja cada punto (con signo: + izquierda)
    o = np.zeros(len(v)); q = cara(v)
    for s, (o_, M_) in OR_.items(): l = (q-o_)@M_; o += s*sm(.015, .10, l[:, 0])*(np.abs(l[:, 2]+.03) < .16)*(np.abs(l[:, 1]-.05) < .40)*(q[:, 0]*s > .30)*(w_cab > .5)
    return o
OREJA = ore_(); aO = np.abs(OREJA)
# donde se juntan los bultos queda costura: se alisa el cuerpo, menos la cara, las orejas y las manos
q = cara(v); ojos = np.exp(-(((np.abs(q[:, 0])-u*.6)/.16)**2+((q[:, 1]-.03)/.13)**2)**2)*(q[:, 2] > z0-.34)*w_cab
v = alisa(v, 1-.95*np.clip(w_cab+.70*w_mano+.6*w_pie, 0, 1), 24); v = alisa(v, np.clip(ojos*1.2, 0, 1), 60); q = cara(v); v = alisa(v, np.exp(-((q[:, 0]/.11)**2+((q[:, 1]+.10)/.085)**2)**2)*(q[:, 2] > z0-.25)*w_cab, 25); v = alisa(v, np.ones(len(v)), 2)
for c_, r_, d_, k_ in EMP: v = v+np.exp(-(((v-c_)/r_)**2).sum(1))[:, None]*d_*k_
def emp(a, b, r, d, k, w=1): global v; q = cara(v); v = v+(np.exp(-((q[:, 0]-a)/r[0])**2-((q[:, 1]-b)/r[1])**2)*sm(z0-.42, z0-.2, q[:, 2])*w_cab*k*w)[:, None]*(FR@np.array(d, float))
# frente: una cúpula redonda que se funde con las sienes; en medio irá la cuenca única (a la altura YO). Pómulos; mandíbula echada adelante
YO = .13; DC, DR = np.array([0, .09, -.30]), np.array([.39, .375, .485]); q = cara(v); l_ = np.linalg.norm((q-DC)/DR, axis=1); x_ = np.abs(q[:, 0])
w_ = (1-aO)*sm(-.20, .04, q[:, 1])*w_cab*(1-sm(.27, .35, x_)*(1-sm(-.34, -.16, q[:, 2])))*sm(-.72, -.48, q[:, 2]); q = DC+(q-DC)*(1+(1/np.maximum(l_, .3)-1)*w_)[:, None]; v = E+q@FR.T; v = alisa(v, (1-aO)*sm(-.14, 0, q[:, 1])*w_cab*sm(-.40, -.25, q[:, 2]), 30)
for s in (1, -1): emp(s*.215, -.125, (.075, .062), (s*.45, .1, 1), .058); emp(s*.30, -.36, (.10, .14), (s, 0, .1), .05); emp(s*.062, -.235, (.045, .035), (s*.8, 0, .4), .028)
emp(0, -.13, (.062, .085), (0, 0, 1), .045); emp(0, -.225, (.075, .05), (0, .1, 1), .032); emp(0, -.52, (.22, .11), (0, -.1, 1), .085); emp(0, -.415, (.15, .028), (0, 0, 1), .032)
q = cara(v); v = E+q@FR.T; v = alisa(v, w_cab*(1-aO)*sm(.24, .30, np.abs(q[:, 0]))*.8, 6); v = alisa(v, aO*.6, 2); N = normales(v, tri(f)); q = cara(v); fre = sm(.0, .35, N@ez)*sm(z0-.44, z0-.24, q[:, 2])*w_cab
def tira(d, w=1): global v, N; v = v+N*(d*w)[:, None]; N = normales(v, tri(f))
def hunde(d): global v, N; v = v-ez*d[:, None]; N = normales(v, tri(f))
# --- el ojo: cráter cerrado, párpados fundidos en pliegues que van hacia el tocón ---
r = np.hypot(q[:, 0]*.90, (q[:, 1]-YO)*1.06); a = np.arctan2(q[:, 1]-YO, q[:, 0]); hunde(fre*.19*(1-sm(.07, .18, r))); tira(.036*np.exp(-((r-.205)/.038)**2), fre)
ond = 1.7*np.abs(np.sin((a*9+7*fb(np.stack([np.cos(a), np.sin(a), r*3], -1), 1.9, 3)+r*11)/2))**.55-1.05; tira(.014*(.25+1.0*sm(.25, .75, fb(q, 7, 17)))*ond*sm(.05, .11, r)*(1-sm(.19, .29, r)), fre)
raja = np.exp(-(((q[:, 1]-YO+.006-.02*np.cos(q[:, 0]*17))/.013)**2))*(1-sm(.17, .22, np.abs(q[:, 0]))); hunde(fre*.026*raja)      # la raya donde se pegaron los párpados
# ceja: un arco grueso que abraza la cuenca por arriba sin taparla, y arrugas en arcos hasta el pelo, rotas; nariz ancha y chata, aletas; surcos de la boca
arb_ = sm(-.02, .12, q[:, 1]-YO); tira(.034*np.exp(-((r-.290)/.046)**2)*arb_*(.75+.5*fb(q, 6, 15)), fre); tira(-.015*np.exp(-((np.abs(np.sin((r+.03*(fb(q, 5, 16)-.5)-.345)*np.pi/.052)))/.30)**2)*sm(.33, .36, r)*(1-sm(.50, .60, r))*arb_, fre*(.35+.65*sm(.35, .6, fb(q, 6, 5))))
for s in (1, -1):
    x = q[:, 0]*s; t = np.clip((-.15-q[:, 1])/.26, 0, 1); tira(-.020*np.exp(-((x-.085-.085*t)/.016)**2)*sm(-.12, -.17, q[:, 1])*(1-sm(-.36, -.44, q[:, 1])), fre)   # surco de la nariz a la boca
    tira(-.012*np.exp(-((x-.20-.03*t)/.018)**2)*sm(-.10, -.2, q[:, 1])*(1-sm(-.38, -.46, q[:, 1])), fre)
# --- músculo: haces que nacen y mueren en su hueso, y entre haz y haz queda el surco. Luego se exagera todo lo que ya asoma ---
def haz(P_, r, h, pico=.5):
    """P_ = puntos de paso (se pegan a la piel), r = medio ancho, h = cuánto levanta, pico = dónde está lo más gordo"""
    global v
    P_ = np.array(P_, float); t = np.linspace(0, len(P_)-1, 48); i = np.minimum(t.astype(int), len(P_)-2); c_ = P_[i]+(P_[i+1]-P_[i])*(t-i)[:, None]; c_ = v[AK.query(c_)[1]]
    for _ in range(4): c_[1:-1] = (c_[:-2]+c_[1:-1]*2+c_[2:])/4
    d, k = cKDTree(c_).query(v, distance_upper_bound=r*2.6); m = np.isfinite(d); u_ = k[m]/47; u_ = np.where(u_ < pico, u_/pico*.5, .5+(u_-pico)/(1-pico)*.5); dn = d[m]/r; v[m] += N[m]*(h*np.sin(np.pi*np.clip(u_, .02, .98))**.75*(np.exp(-dn**2*1.1)-.42*np.exp(-((dn-1.25)/.42)**2)))[:, None]
from scipy.spatial import cKDTree
AK = cKDTree(v); por = lambda a, b, t, g, R, s: (lambda e: (lambda f0: a+(b-a)*t+R*(np.cos(np.radians(g))*f0+np.sin(np.radians(g))*s*np.cross(e, f0)*-1))(nor(np.array([0, 0, 1.])-e*e[2])))(nor(b-a))  # g = grados: 0 delante, 90 hacia fuera, 180 detrás
for s, sd in lados:
    h, co, mu, ca, ro, to = [c(k+sd) for k in ('upperarm01', 'lowerarm01', 'wrist', 'upperleg01', 'lowerleg01', 'foot')]; A_ = lambda t, g, R=.3: por(h, co, t, g, R, s); B_ = lambda t, g, R=.26: por(co, mu, t, g, R, s); C_ = lambda t, g, R=.36: por(ca, ro, t, g, R, s); D_ = lambda t, g, R=.26: por(ro, to, t, g, R, s)
    for g0, g1, h_ in ((25, 62, .050), (80, 88, .060), (140, 112, .055)): haz([A_(-.12, g0), A_(.18, g0*.8+g1*.2), A_(.52, g1)], .105, h_, .4)          # hombro en tres cabezas
    haz([A_(.05, 5), A_(.5, -12), A_(.98, -8)], .115, .062, .58); haz([A_(.35, 42), A_(.7, 40), A_(1., 48)], .060, .028)                               # bíceps y lo que hay debajo
    haz([A_(.05, 150), A_(.45, 142), A_(.85, 160)], .100, .055, .45); haz([A_(.1, 205), A_(.5, 210), A_(.88, 188)], .100, .050, .5); haz([A_(.80, 180), A_(1.02, 180)], .05, .022)   # tríceps y su tendón
    haz([A_(.74, 60), B_(.12, 52), B_(.62, 40)], .085, .052, .42); haz([B_(-.02, 100), B_(.3, 92), B_(.75, 80)], .070, .040, .35); haz([B_(-.02, 140), B_(.3, 135), B_(.8, 115)], .070, .042, .35); haz([B_(0, 185), B_(.35, 178), B_(.8, 165)], .070, .036, .35); haz([B_(-.04, -30), B_(.3, -38), B_(.8, -20)], .085, .044, .35); haz([B_(-.04, -80), B_(.3, -85), B_(.8, -70)], .080, .040, .35)
    for g in (100, 122, 144): haz([B_(.62, g), B_(.98, g)], .026, .013)                                                                                   # tendones de la muñeca
    for y_, k_ in ((3.28, .048), (3.08, .055), (2.90, .050)): haz([[s*.10, y_-.05, 1.1], [s*.48, y_, 1.05], h+[-s*.04, -.05, .22]], .105, k_, .45)     # pecho
    # la espalda, distinta a cada lado: pareja hacía una cara (dos cejas, dos ojos y el espinazo de nariz)
    if s > 0: haz([[.18, 2.46, -.5], [.56, 2.80, -.40], h+[-.02, -.30, -.22]], .200, .018, .55)
    else: haz([[-.20, 2.42, -.5], [-.60, 2.72, -.34], h+[.02, -.34, -.20]], .125, .017, .6); haz([[-.24, 3.10, -.5], [-.58, 2.98, -.34], [-.88, 2.74, -.02]], .085, .016, .5)  # dorsal y una costilla que baja hacia fuera
    haz([[s*.14, 3.66, .35], [s*.5, 3.62, .55], h+[0, .26, -.02]], .12, .058); haz([[s*.12, 3.40 if s > 0 else 3.52, -.35], [s*.46, 3.44, -.10], h+[0, .20, -.20]], .11, .044 if s > 0 else .024)
    if s > 0: haz([[.46, 2.92, -.42], [.60, 3.22, -.28], h+[-.06, .16, -.24]], .10, .040); haz([[.36, 2.80, -.5], [.40, 3.10, -.45], [.50, 3.42, -.3]], .045, .026)   # trapecio y paletilla: la izquierda asoma, la derecha está hundida
    else: haz([[-.50, 3.16, -.38], [-.70, 3.26, -.2], h+[.04, .06, -.24]], .12, .020)
    for k in range(4): haz([[s*(.42+.03*k), 2.95-.17*k, .72], [s*.80, 2.92-.17*k, .42]], .060, .022)                                                       # serratos
    for g, r_, h_, p_ in ((8, .115, .055, .5), (52, .105, .055, .6), (-42, .095, .050, .72), (150, .10, .045, .5), (205, .10, .045, .5)): haz([C_(.12, g), C_(.5, g), C_(.97, g*.8)], r_, h_, p_)
    haz([C_(.93, 0, .3), C_(1.06, 0, .3)], .085, .034); haz([D_(-.10, 150), D_(.28, 146), D_(.74, 168)], .120, .034, .42); haz([D_(-.10, 215), D_(.26, 212), D_(.70, 192)], .115, .032, .42); haz([D_(.08, 28), D_(.4, 24), D_(.85, 5)], .070, .022, .35); haz([D_(.6, 180), D_(.98, 180)], .036, .026); haz([D_(.08, -6), D_(.9, -14)], .045, .010)   # gemelos, tendón de Aquiles, espinilla
    N = normales(v, tri(f))
def exagera(it, k, tope, w):
    global v, N
    vs = v
    for _ in range(round(it*KV)): vs = vs+(L@vs-vs)*.7
    v = v+N*(np.clip(((v-vs)*N).sum(1)*k, -tope, tope)*w)[:, None]; N = normales(v, tri(f))
exagera(26, .55, .030, (1-w_cab)*(1-.5*w_mano)*(1-.6*w_pie)); exagera(8, .75, .014, np.clip(w_mano+w_pie, 0, 1)+.35*w_cab*(1-aO)*sm(.20, .34, np.hypot(cara(v)[:, 0], cara(v)[:, 1]-YO)))
# pellejo: rollos de tripa, cuello y flancos, y pliegues largos solo donde sobra piel
z = v*[1, 1, 1]; pl = np.abs(fb(z*[1, 2.4, 1], 1.5, 7, 2)-.5)*2; donde = sm(.46, .66, fb(v, 1.1, 31, 2)); tira(-.013*np.exp(-(pl/.09)**2)*donde*(1-w_cab)*(1-w_mano)*(1-w_pie)); tira(.022*(fb(v, 1.7, 9, 2)-.5)*(1-w_cab)*(1-w_mano))
v = alisa(v, (1-w_cab)*(1-w_mano), 1); N = normales(v, tri(f)); bar_ = sm(2.02, 2.25, v[:, 1])*(1-sm(2.75, 2.95, v[:, 1]))*sm(.15, .6, N[:, 2])*(1-sm(.55, .85, np.abs(v[:, 0])))*pesa('spine', 'root', 'pelvis'); yy_ = v[:, 1]+.16*v[:, 0]**2+.075*(fb(v, 1.9, 61, 2)-.5)*2
for y_, h_ in ((2.74, .014), (2.55, .030), (2.33, .020)): tira(-h_*np.exp(-((yy_-y_)/.024)**2)*bar_*sm(.34, .52, fb(v, 2.4, 63, 2))); tira(h_*.55*np.exp(-((yy_-y_-.065)/.045)**2)*bar_)
cu_ = pesa('neck')*(1-w_cab); tira(-.022*np.exp(-(np.abs(np.sin((v@nor(np.array([0, .25, 1.]))+.05*fb(v, 3, 62, 2))*np.pi/.11))/.32)**2)*cu_*sm(-.1, .4, -N[:, 1]+.5*np.abs(N[:, 0])))
p0 = c('spine05')+[0, .1, 0]; p1 = c('neck01'); esp = nor(p1-p0); tor = lambda t: .085*np.sin(t*4.1+.35)-.02   # espinazo torcido
v = v+(np.exp(-((v[:, 0]-tor((v-p0)@esp/np.linalg.norm(p1-p0)))/.085)**2)*sm(.1, .5, N@nor(np.array([0, .5, -.8])))*sm(2.2, 2.6, v[:, 1])*(1-w_cab)*.040)[:, None]*nor(np.array([0, .6, -.8])); N = normales(v, tri(f)); atr = nor(np.array([0, 1., 0])-esp*esp[1]); atr = atr if atr[2] < 0 else -atr  # espinazo que asoma en la joroba
for k in range(13):
    s_ = (k+.5)/13*np.linalg.norm(p1-p0)*1.02; d = v-p0; m_ = (np.abs(d[:, 0]-tor((k+.5)/13)) < .05)&(np.abs(d@esp-s_) < .05); i_ = np.where(m_, d@atr, -9).argmax(); d = v-v[i_]; tira((.050+.045*np.sin(np.pi*k/12))*(.9, .5, .8, .35, .7, .95, .3, .6, .85, .45, .9, .7, .8)[k]*np.exp(-(d[:, 0]/.075)**2-((d@esp)/.052)**2-((d@atr)/.2)**2))
AK = cKDTree(v); haz([[-.62, 3.62, -.15], [-.30, 3.36, -.55], [.06, 3.04, -.7], [.36, 2.72, -.6], [.66, 2.44, -.3]], .034, .024, .45); N = normales(v, tri(f))   # cicatriz larga que cruza el espinazo (la pinta textura.py)
for s in (1, -1):  # costillas
    d = np.abs(np.sin((v[:, 1]*1.0+.45*v[:, 2]*1.0)*np.pi/.135)); la = sm(.35, .75, N[:, 0]*s)*sm(1.9, 2.3, v[:, 1])*(1-sm(2.9, 3.3, v[:, 1]))*pesa('spine'); tira(-.018*np.exp(-(d/.4)**2)*la)
v = alisa(v, .5+.5*np.ones(len(v))*(1-w_cab), 1); N = normales(v, tri(f)); v[:, 1] -= v[:, 1].min()
quijada = lambda k: k == 'jaw' or (B[k]['pa'] is not None and quijada(B[k]['pa']))
# lo que pinta luego textura.py: cuánto sobresale cada punto a tres tamaños, y cuánto cielo ve
cur = []; vs = v; h0 = 0
for it in (3, 14, 60):
    for _ in range(round((it-h0)*KV)): vs = vs+(L@vs-vs)*.7
    h0 = it; cur.append(((v-vs)*N).sum(1))
cur = np.stack(cur, 1); ar_ = BVHTree.FromPolygons(v.tolist(), tri(f).tolist()); ai = np.random.default_rng(3).permutation(len(v))[:70000]; n_ = 24; i_ = np.arange(n_)+.5; ph = i_*2.399963; cz = np.sqrt(1-i_/n_*.97); r_ = np.sqrt(1-cz**2); RA = np.stack([r_*np.cos(ph), r_*np.sin(ph), cz], 1); ao = np.zeros(len(ai))
for a_, i in enumerate(ai):
    m = N[i]; t_ = nor(np.cross(m, [.31, .9, .2])); D_ = RA@np.stack([t_, np.cross(m, t_), m]); o_ = (v[i]+m*.012).tolist(); s_ = 0
    for d_ in D_.tolist():
        h_ = ar_.ray_cast(o_, d_, .6)[3]
        if h_ is not None: s_ += 1-h_/.6
    ao[a_] = 1-s_/n_
print('alta', len(v), 'puntos'); np.savez_compressed(SAL+'/alta.npz', cur=cur.astype('f4'), ai=ai, ao=ao.astype('f4'), ore=OREJA.astype('f4'), OM=np.array([np.concatenate([OR_[s][0][:, None], OR_[s][1]], 1) for s in (1, -1)]), v=v.astype('f4'), f=f, W=Wv.astype('f4'), orden=orden, bajo_quijada=[k for k in orden if quijada(k)], E=E, FR=FR, z0=z0, YO=YO, **{'H_'+k: pt(k) for k in B}, **{'F_'+k: pt(k, 'f') for k in B}, **{'R_'+k: X[k]['R'] for k in B})
if 'ver' in sys.argv: h = float(v[:, 1].max()); ver(SAL+'/v2.png', [(v, tri(f), None)], [((0, 2.2, 9), (0, 2.2, .5), 4.9), ((9, 2.2, .5), (0, 2.2, .5), 4.9), ((-5, 3.2, -6), (0, 2.2, .4), 4.9)], (560, 640)); ver(SAL+'/v3.png', [(v, tri(f), None)], [(tuple(de(0, 0, 3)), tuple(de(0, 0, 0)), 1.3), (tuple(de(2, .3, 2)), tuple(de(0, 0, 0)), 1.3), (tuple(de(3, 0, .2)), tuple(de(0, -.05, -.1)), 1.25)], (560, 560))
