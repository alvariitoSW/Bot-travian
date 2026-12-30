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
def funde(tr, vox):
    me = bpy.data.meshes.new('b'); V = [v for v, _ in tr]; T = []; k = 0
    for v, t in tr: T.append(t+k); k += len(v)
    me.from_pydata(np.concatenate(V).tolist(), [], np.concatenate(T).tolist()); ob = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.fill_holes(sides=80); bpy.ops.object.mode_set(mode='OBJECT'); me.remesh_voxel_size = vox; me.remesh_voxel_adaptivity = 0; bpy.ops.object.voxel_remesh(); me = ob.data
    v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); f = np.empty(len(me.polygons)*4, int); me.polygons.foreach_get('vertices', f); bpy.data.objects.remove(ob); return v.reshape(-1, 3), f.reshape(-1, 4)
import bmesh
def bola(c, r, R):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); v = np.array([x.co for x in bm.verts]); t = np.array([[x.index for x in f.verts] for f in bm.faces]); bm.free(); return (v*r)@R.T+c, t
used = np.unique(T0); re = np.full(len(Q), -1); re[used] = np.arange(len(used)); tr = [(Q[used], re[T0])]+[bola(*b) for b in bul]
v, f = funde(tr, .0145)
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
def vecinos(f, n): e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); A = coo_matrix((np.ones(len(e)*2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr(); A.data[:] = 1; return A
A = vecinos(f, len(v)); l = connected_components(A, directed=False)[1]; g = np.bincount(l).argmax(); ok = l == g; r2 = np.cumsum(ok)-1; f = r2[f[ok[f[:, 0]]]]; v = v[ok]; A = vecinos(f, len(v)); L = diags(1/np.maximum(np.asarray(A.sum(1)).ravel(), 1))@A
tri = lambda f: np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
def alisa(v, w, k):
    for _ in range(k): v = v+(L@v-v)*w[:, None]*.6; v = v-(L@v-v)*w[:, None]*.25
    return v
# pesos: los del cuerpo de debajo, del punto más cercano, y luego difuminados
def pesos(v):
    o = np.zeros((len(v), W.shape[1]))
    for i, p in enumerate(v):
        q, nn, t, _ = arb.find_nearest(p.tolist()); a, b, c_ = Q[T0[t]]; e0, e1, e2 = b-a, c_-a, np.array(q)-a; d00, d01, d11, d20, d21 = e0@e0, e0@e1, e1@e1, e2@e0, e2@e1; D = d00*d11-d01*d01+1e-12; y = (d11*d20-d01*d21)/D; z = (d00*d21-d01*d20)/D; o[i] = W[T0[t]].T@np.clip([1-y-z, y, z], 0, 1)
    return o
Wv = pesos(v)
for _ in range(14): Wv = Wv*.4+(L@Wv)*.6
Wv /= Wv.sum(1, keepdims=True); pesa = lambda *k: Wv[:, [i for i, b in enumerate(orden) if b.startswith(k)]].sum(1)
w_mano, w_pie, w_cab = pesa('finger', 'metac', 'wrist'), pesa('toe', 'foot'), pesa('head', 'jaw', 'oris', 'levator', 'orbic', 'eye', 'special', 'tongue', 'risorius', 'temporalis', 'oculi')
# donde se juntan los bultos queda costura: se alisa el cuerpo, menos la cara, las orejas y las manos
q = cara(v); ojos = np.exp(-(((np.abs(q[:, 0])-u*.6)/.16)**2+((q[:, 1]-.03)/.13)**2)**2)*(q[:, 2] > z0-.34)*w_cab
v = alisa(v, 1-.95*np.clip(w_mano+w_pie+w_cab, 0, 1), 10); v = alisa(v, np.clip(ojos*1.2, 0, 1), 60); q = cara(v); v = alisa(v, np.exp(-((q[:, 0]/.11)**2+((q[:, 1]+.10)/.085)**2)**2)*(q[:, 2] > z0-.25)*w_cab, 25); v = alisa(v, np.ones(len(v)), 2)
for c_, r_, d_, k_ in EMP: v = v+np.exp(-(((v-c_)/r_)**2).sum(1))[:, None]*d_*k_
def emp(a, b, r, d, k, w=1): global v; q = cara(v); v = v+(np.exp(-((q[:, 0]-a)/r[0])**2-((q[:, 1]-b)/r[1])**2)*sm(z0-.42, z0-.2, q[:, 2])*w_cab*k*w)[:, None]*(FR@np.array(d, float))
# frente: una cúpula redonda que se funde con las sienes; en medio irá la cuenca única (a la altura YO). Pómulos; mandíbula echada adelante
YO = .13; DC, DR = np.array([0, .09, -.30]), np.array([.39, .375, .485]); q = cara(v); l_ = np.linalg.norm((q-DC)/DR, axis=1); x_ = np.abs(q[:, 0])
w_ = sm(-.20, .04, q[:, 1])*w_cab*(1-sm(.27, .35, x_)*(1-sm(-.34, -.16, q[:, 2])))*sm(-.72, -.48, q[:, 2]); q = DC+(q-DC)*(1+(1/np.maximum(l_, .3)-1)*w_)[:, None]; v = E+q@FR.T; v = alisa(v, sm(-.14, 0, q[:, 1])*w_cab*sm(-.40, -.25, q[:, 2]), 30)
for s in (1, -1): emp(s*.215, -.125, (.075, .062), (s*.45, .1, 1), .058); emp(s*.30, -.36, (.10, .14), (s, 0, .1), .05); emp(s*.062, -.235, (.045, .035), (s*.8, 0, .4), .028)
emp(0, -.13, (.062, .085), (0, 0, 1), .045); emp(0, -.225, (.075, .05), (0, .1, 1), .032); emp(0, -.52, (.22, .11), (0, -.1, 1), .085); emp(0, -.415, (.15, .028), (0, 0, 1), .032)
q = cara(v)
for s in (1, -1):
    k_ = sm(.335, .415, q[:, 0]*s)*sm(-.56, -.46, q[:, 2])*(1-sm(-.14, -.05, q[:, 2]))*sm(-.34, -.26, q[:, 1])*(1-sm(.14, .22, q[:, 1]))*w_cab; o_ = np.array([s*.345, -.06, -.27]); g_ = o_+((q-o_)*[1.75, 1.6, 1.45])@gy(-s*14).T+np.array([0, .03, -.03]); q = q+(g_-q)*k_[:, None]
v = E+q@FR.T; v = alisa(v, w_cab*sm(.24, .30, np.abs(q[:, 0]))*.8, 6); N = normales(v, tri(f)); q = cara(v); fre = sm(.0, .35, N@ez)*sm(z0-.44, z0-.24, q[:, 2])*w_cab
def tira(d, w=1): global v, N; v = v+N*(d*w)[:, None]; N = normales(v, tri(f))
def hunde(d): global v, N; v = v-ez*d[:, None]; N = normales(v, tri(f))
# --- el ojo: cráter cerrado, párpados fundidos en pliegues que van hacia el tocón ---
r = np.hypot(q[:, 0]*.90, (q[:, 1]-YO)*1.06); a = np.arctan2(q[:, 1]-YO, q[:, 0]); hunde(fre*.19*(1-sm(.07, .18, r))); tira(.036*np.exp(-((r-.205)/.038)**2), fre)
ond = np.sin(a*11+3*fb(np.stack([np.cos(a), np.sin(a), r*4], -1), 1.6, 3)+r*9); tira(.017*ond*sm(.05, .11, r)*(1-sm(.19, .29, r)), fre)
raja = np.exp(-(((q[:, 1]-YO+.006-.02*np.cos(q[:, 0]*17))/.013)**2))*(1-sm(.17, .22, np.abs(q[:, 0]))); hunde(fre*.026*raja)      # la raya donde se pegaron los párpados
# ceja: un arco grueso que abraza la cuenca por arriba sin taparla, y arrugas en arcos hasta el pelo, rotas; nariz ancha y chata, aletas; surcos de la boca
arb_ = sm(-.02, .12, q[:, 1]-YO); tira(.034*np.exp(-((r-.290)/.046)**2)*arb_*(.75+.5*fb(q, 6, 15)), fre); tira(-.015*np.exp(-((np.abs(np.sin((r+.03*(fb(q, 5, 16)-.5)-.345)*np.pi/.052)))/.30)**2)*sm(.33, .36, r)*(1-sm(.50, .60, r))*arb_, fre*(.35+.65*sm(.35, .6, fb(q, 6, 5))))
for s in (1, -1):
    x = q[:, 0]*s; t = np.clip((-.15-q[:, 1])/.26, 0, 1); tira(-.020*np.exp(-((x-.085-.085*t)/.016)**2)*sm(-.12, -.17, q[:, 1])*(1-sm(-.36, -.44, q[:, 1])), fre)   # surco de la nariz a la boca
    tira(-.012*np.exp(-((x-.20-.03*t)/.018)**2)*sm(-.10, -.2, q[:, 1])*(1-sm(-.38, -.46, q[:, 1])), fre)
# --- cuerpo: músculo viejo y pellejo. Pliegues finos que siguen el cuerpo, más hondos en axila, tripa, codos y rodillas ---
z = v*[1, 1, 1]; pl = np.abs(fb(z*[1, 2.4, 1], 1.5, 7, 2)-.5)*2; donde = sm(.42, .62, fb(v, 1.1, 31, 2)); tira(-.020*np.exp(-(pl/.09)**2)*donde*(1-w_cab)*(1-w_mano)*(1-w_pie)); tira(.030*(fb(v, 1.7, 9, 2)-.5)*(1-w_cab)*(1-w_mano))
ve = np.abs(fb(v*[1, .5, 1], 3.6, 21, 3)-.5)*2; bz = pesa('lowerarm', 'upperarm', 'metac', 'wrist')+.7*pesa('lowerleg'); tira(.016*np.exp(-(ve/.055)**2)*np.clip(bz, 0, 1)*(1-pesa('finger')))   # venas
v = v+(np.exp(-(v[:, 0]/.085)**2)*sm(.1, .5, N@nor(np.array([0, .5, -.8])))*sm(2.2, 2.6, v[:, 1])*(1-w_cab)*.055)[:, None]*nor(np.array([0, .6, -.8])); N = normales(v, tri(f)); p0 = c('spine05')+[0, .1, 0]; p1 = c('neck01'); esp = nor(p1-p0); atr = nor(np.array([0, 1., 0])-esp*esp[1]); atr = atr if atr[2] < 0 else -atr  # espinazo que asoma en la joroba
for k in range(13):
    s_ = (k+.5)/13*np.linalg.norm(p1-p0)*1.02; d = v-p0; m_ = (np.abs(d[:, 0]) < .05)&(np.abs(d@esp-s_) < .05); i_ = np.where(m_, d@atr, -9).argmax(); d = v-v[i_]; tira((.050+.045*np.sin(np.pi*k/12))*np.exp(-(d[:, 0]/.075)**2-((d@esp)/.052)**2-((d@atr)/.2)**2))
for s in (1, -1):  # costillas
    d = np.abs(np.sin((v[:, 1]*1.0+.45*v[:, 2]*1.0)*np.pi/.135)); la = sm(.35, .75, N[:, 0]*s)*sm(1.9, 2.3, v[:, 1])*(1-sm(2.9, 3.3, v[:, 1]))*pesa('spine'); tira(-.022*np.exp(-(d/.4)**2)*la)
v = alisa(v, .5+.5*np.ones(len(v))*(1-w_cab), 1); N = normales(v, tri(f)); v[:, 1] -= v[:, 1].min()
quijada = lambda k: k == 'jaw' or (B[k]['pa'] is not None and quijada(B[k]['pa']))
print('alta', len(v), 'puntos'); np.savez_compressed(SAL+'/alta.npz', v=v.astype('f4'), f=f, W=Wv.astype('f4'), orden=orden, bajo_quijada=[k for k in orden if quijada(k)], E=E, FR=FR, z0=z0, YO=YO, **{'H_'+k: pt(k) for k in B}, **{'F_'+k: pt(k, 'f') for k in B}, **{'R_'+k: X[k]['R'] for k in B})
if 'ver' in sys.argv: h = float(v[:, 1].max()); ver(SAL+'/v2.png', [(v, tri(f), None)], [((0, 2.2, 9), (0, 2.2, .5), 4.9), ((9, 2.2, .5), (0, 2.2, .5), 4.9), ((-5, 3.2, -6), (0, 2.2, .4), 4.9)], (560, 640)); ver(SAL+'/v3.png', [(v, tri(f), None)], [(tuple(de(0, 0, 3)), tuple(de(0, 0, 0)), 1.3), (tuple(de(2, .3, 2)), tuple(de(0, 0, 0)), 1.3), (tuple(de(3, 0, .2)), tuple(de(0, -.05, -.1)), 1.25)], (560, 560))
