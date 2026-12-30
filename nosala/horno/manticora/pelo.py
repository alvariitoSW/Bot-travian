# La melena: un volumen macizo que nace del cráneo y cae por la nuca, los lados y la garganta (nunca se ve cielo por debajo), y encima mechones pegados a él.
# Se ejecuta desde malla.py, con todo lo suyo a la vista:  exec(open('pelo.py').read())
from manto import pelaje, naci, rv, fb
from manto import mez
from scipy.spatial import cKDTree
lin = lambda c: np.asarray(c, float)**2.2
FH = C['F']; sin = ~C['orejas'][FH].any(1); bh = BVHTree.FromPolygons(PH.tolist(), FH[sin].tolist()); OR = cKDTree(PH[C['orejas']])
def dcab(p):  # distancia a la cabeza (negativa dentro); lejos no hace falta exacta
    p = np.atleast_2d(p); o = np.maximum(np.linalg.norm((p-[0, 1.44, 1.06])/[1., 1.35, 1.2], axis=1)-.15, .06); k = np.where((p[:, 1] > 1.22)&(p[:, 1] < 1.76)&(p[:, 2] > .78)&(np.abs(p[:, 0]) < .27))[0]
    for i in k: q = bh.find_nearest(Vector(p[i])); e = p[i]-np.array(q[0]); d = np.linalg.norm(e); o[i] = -d if e@np.array(q[1]) < 0 and d < .06 else d
    return o
n0_ = len(P_); K_ = 1  # primitivas propias de la melena, con las mismas funciones que los músculos
seg('m', (0, 1.44, .94), (0, 1.18, .56), [.148, .172, .165, .10], [.10, .13, .12, .06])            # nuca y cruz
seg('m', (0, 1.19, .55), (0, 1.155, .24), [.075, .035], [.05, .022])                             # crin que muere en el lomo
seg('m', (.118, 1.45, .955), (.150, .93, .76), [.040, .058, .066, .050], [.055, .10, .115, .06])   # caída por el lado
seg('m', (0, 1.215, 1.045), (0, .86, .83), [.066, .098, .108, .060], [.050, .078, .090, .05])       # garganta
MP = [f for f, _ in P_[n0_:]]; del P_[n0_:]
def manto(p):
    p = np.atleast_2d(np.array(p, float)); a = p.copy(); a[:, 0] = np.abs(a[:, 0]); h_ = naci(a); gr = np.interp(h_, [-.02, 0, .03, .10, .22], [-.012, .001, .014, .024, .034])
    D = np.stack([dcab(p)-gr]+[f(a) for f in MP]); m = D.min(0); k = .030; r = m-k*np.log(np.exp(-np.minimum((D-m)/k, 40)).sum(0))
    q = p*[1, .12, 1]; return np.maximum(r+.016*(fb(q, 15, 51, 2)-.5)*sm(.02, .10, h_)-.004, .024-OR.query(p, distance_upper_bound=.05)[0])   # hueco para la oreja
def gm(f, p, e=.004): p = np.atleast_2d(p); n = len(p); q = np.concatenate([p+s*d for d in np.eye(3)*e for s in (1, -1)]); v = f(q).reshape(3, 2, n); return ((v[:, 0]-v[:, 1])/(2*e)).T
fuera_ = lambda p: np.minimum(manto(p), campo(p))
def corre_(p):  # hacia dónde va el pelo
    p = np.asarray(p, float); s = np.sign(p[..., 0:1]+1e-6); y, z = p[..., 1:2], p[..., 2:3]; ar = sm(1.50, 1.60, y)*sm(.90, .99, z); nu = sm(.80, .66, z)*sm(1.0, 1.12, y); ga = sm(.94, 1.02, z)*sm(1.25, 1.15, y); la = 1-np.maximum.reduce([ar, nu, ga]); te = sm(1.40, 1.50, y)*sm(.98, 1.06, z)*(1-ar)
    return nor(ar*np.concatenate([s*.42, 0*y-.02, 0*y-1], -1)+nu*np.concatenate([s*.10, 0*y-.35, 0*y-1], -1)+ga*np.concatenate([s*.05, 0*y-1, 0*y-.30], -1)+la*np.concatenate([s*.10, 0*y-1, 0*y-.38-1.3*te], -1))
def pesos(p):
    """la melena va con el hueso que tiene debajo (cráneo o cuello) y solo la caída cuelga de los huesos de melena: al agachar la cabeza no se separa del cuello"""
    p = np.atleast_2d(np.asarray(p, float)); W = cadena(p@dn, CUE, .15); ca = np.maximum(sm(1.40, 1.50, p[:, 1])*sm(.86, .93, p[:, 2]), np.clip(naci(p)*-12+.2, 0, 1)*(p[:, 1] > 1.30))[:, None]; W = W*(1-ca)+uno(len(p), 'cabeza')*ca; ce = sm(.86, .72, p[:, 2])
    cu = (.80*sm(1.36, 1.02, p[:, 1])*(1-.75*ce*sm(1.0, 1.15, p[:, 1])))[:, None]; pu = sm(1.12, .86, p[:, 1])[:, None]; l = (sm(.045, .12, np.abs(p[:, 0]))*sm(1.04, .92, p[:, 2]))[:, None]; iz = (p[:, 0] > 0)[:, None]*1.; nu = (.38*sm(1.02, 1.15, p[:, 1])*sm(.84, .58, p[:, 2])*sm(.28, .46, p[:, 2]))[:, None]
    L_ = lambda n_: iz*uno(len(p), n_+'_L')+(1-iz)*uno(len(p), n_+'_R'); col_ = l*(L_('melena')*(1-pu)+L_('melena2')*pu)+(1-l)*(uno(len(p), 'melena_P')*(1-pu)+uno(len(p), 'melena2_P')*pu)
    at = sm(.50, .30, p[:, 2])[:, None]; W = W*(1-cu)+col_*cu; W = W*(1-nu)+uno(len(p), 'melena_C')*nu; return W*(1-at)+reparte(p)*at
OSCU, ROJI, CENI = lin([.235, .155, .135]), lin([.36, .165, .12]), lin([.31, .235, .195])   # raíz, bajo (se tiñe del rojo del cuerpo) y punta seca
def tinte(p, t=None, v=0.):
    p = np.atleast_2d(p); b = sm(1.12, .84, p[:, 1])*.7+.8*sm(.60, .36, p[:, 2]); c = mez(np.broadcast_to(OSCU, p.shape), ROJI, np.clip(b+v*.3, 0, 1)); return c if t is None else mez(c, c*.35+CENI*.65, np.clip(t**2*(.30+.35*max(v, 0)), 0, 1))
# ---------- el volumen ----------
mp, mq = red([-.27, .76, .16], [.27, 1.72, 1.24], .019, lambda g: manto(g.reshape(-1, 3)).reshape(g.shape[:-1])); mt = tri(mq); ce_ = mp[mt].mean(1); tapa = (campo(ce_) < -.012)|(dcab(ce_) < -.006)|((naci(ce_) < -.012)&(ce_[:, 1] > 1.30)); mt = mt[~tapa]
me = bpy.data.meshes.new('m'); u_, inv = np.unique(mt, return_inverse=True); me.from_pydata(mp[u_].tolist(), [], inv.reshape(-1, 3).tolist()); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
md = ob.modifiers.new('d', 'DECIMATE'); md.use_collapse_triangulate = True; md.ratio = 1000/len(me.polygons); bpy.ops.object.modifier_apply(modifier='d'); MV = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', MV); MV = MV.reshape(-1, 3); MT = np.array([f.vertices[:] for f in me.polygons]); cq = MV[MT].mean(1); MT = MT[~((np.abs(cq[:, 0]) > .13)&(cq[:, 2] > .998)&(cq[:, 1] > 1.29)&(cq[:, 1] < 1.51))]
# despliegue: vueltas alrededor del cuello (en espejo, tres por vuelta) y largo del pelo; los triángulos que cruzan un doblez se quedan en su lado
fi = np.arctan2(np.abs(MV[:, 0]), (MV@np.array([0, -.57, .82]))-(-.57*1.18+.82*.80))/np.pi*2.; la_ = np.clip((1.68-MV[:, 1]+.35*np.maximum(0, .98-MV[:, 2]))/1.05, 0, 1); f3 = fi[MT]; kf = np.floor(f3.mean(1))[:, None]; uu = np.clip(f3-kf, 0, 1); uu = np.where(kf % 2 == 1, 1-uu, uu); q = MV[MT].reshape(-1, 3); nm = nor(gm(manto, MV))[MT].reshape(-1, 3)
w_ = pesos(MV)[MT].reshape(-1, nb); hn = naci(q); mete('manto', q, np.arange(len(q)).reshape(-1, 3), cel('manto', np.stack([uu.ravel(), la_[MT].ravel()], 1)), w_, tinte(q)*(.62+.38*sm(.0, .05, hn))[:, None], (1, .60, .25, 0), nm); print('volumen de melena', len(MT))
# ---------- mechones ----------
def tira(P, N, w, hu, colr, nom, grueso=.30, br=.60, plano=False, horq=True, uv='pelo'):
    P, N = np.array(P), np.array(N); m = len(P); t = np.linspace(0, 1, m); ta = nor(np.gradient(P, axis=0)); la = nor(np.cross(ta, N)); n_ = np.cross(la, ta); ns = nor(n_*.45+N*.55); a = Z.uniform(0, .72); c = colr(P, t)
    if plano:
        Q = np.concatenate([np.stack([P[:-1]-la[:-1]*w[:-1, None], P[:-1]+la[:-1]*w[:-1, None]], 1).reshape(-1, 3), P[-1:]]); NN = np.concatenate([np.repeat(n_[:-1], 2, 0), n_[-1:]]); F = [f for i in range(m-2) for f in ((2*i, 2*i+2, 2*i+3), (2*i, 2*i+3, 2*i+1))]+[(2*m-4, 2*m-2, 2*m-3)]; ix = np.r_[np.repeat(np.arange(m-1), 2), m-1]; ux = np.r_[np.tile([a, a+.10], m-1), a+.05]
    else:  # caballete de dos caras; la punta se abre en dos
        Q = np.stack([P-la*w[:, None], P+n_*(w*grueso*2)[:, None], P+la*w[:, None]], 1)
        if horq: d = nor(P[-1]-P[-2])*np.linalg.norm(P[-1]-P[-2]); s = Z.uniform(-.45, .1); Q[-1] = np.stack([P[-1]-la[-1]*w[-2]*1.05+d*s, P[-1]-d*(.55+.2*Z.random()), P[-1]+la[-1]*w[-2]*.7])
        Q = Q.reshape(-1, 3); NN = np.stack([nor(ns-la*.45), ns, nor(ns+la*.45)], 1).reshape(-1, 3); F = [f for i in range(m-1) for j in range(2) for f in ((i*3+j, (i+1)*3+j, (i+1)*3+j+1), (i*3+j, (i+1)*3+j+1, i*3+j+1))]
        if horq: i = m-2; F = F[:-4]+[(i*3, i*3+3, i*3+1), (i*3+3, i*3+4, i*3+1), (i*3+1, i*3+4, i*3+5), (i*3+1, i*3+5, i*3+2)]
        ix = np.repeat(np.arange(m), 3); ux = np.tile([a, a+.13, a+.26], m)
    F = np.array(F); f = np.cross(Q[F[:, 1]]-Q[F[:, 0]], Q[F[:, 2]]-Q[F[:, 0]]).sum(0)@n_.sum(0); F = F if f > 0 else F[:, ::-1]; mete(nom, Q, F, cel(uv, np.stack([ux, t[ix]*.97+.01], 1)), hu(Q), c[ix], (1, br, .3, 0), NN)
def camina(p, largo, n, alza, fl, suelta=.0):
    """baja pegado a la melena y al cuerpo; al final puede soltarse un poco"""
    p = np.array(p, float); g = nor(gm(fuera_, p))[0]; p = p-g*(fuera_(p)[0]); P, N = [p-g*.006], [g]; d = fl(p); d = nor(d-g*(d@g)); st = largo/n
    for i in range(n):
        q = fl(P[-1]); d = nor(.5*d+.7*nor(q)); x = P[-1]+d*st; cl = alza if i < n-1 else alza*.5
        for _ in range(3):
            e = fuera_(x)[0]; g = gm(fuera_, x)[0]; l = np.linalg.norm(g); g = g/max(l, 1e-6); e = e/max(l, .3)
            if e < cl or (e > cl and i < n*(1-suelta)): x = x+g*np.clip(cl-e, -.05, .05)
        d = nor(x-P[-1]); P.append(P[-1]+d*st); N.append(nor(g*.8+N[-1]*.4))
    return np.array(P), np.array(N)
def libre(P, r): return OR.query(np.concatenate([P[:-1]*(1-u)+P[1:]*u for u in np.linspace(0, 1, 7)]))[0].min() > r
def reparto(P, n, sem=0):  # las más separadas entre sí
    e = [sem]; d = np.linalg.norm(P-P[sem], axis=1)
    while len(e) < n: i = int(np.argmax(d)); e.append(i); d = np.minimum(d, np.linalg.norm(P-P[i], axis=1))
    return e
co_ = lambda v: lambda P, t: tinte(P, t, v)*(.72+.42*t)[:, None]*(1+.35*v)
hq = naci(q); q3 = MV; hm = naci(q3); alto_ = q3[(hm > .008)&(q3[:, 1] > 1.30)&(q3[:, 2] > .80)]; bajo_ = q3[(q3[:, 1] < 1.36)&(q3[:, 1] > .90)&(hm > .01)&(q3[:, 2] > .30)]; ct_ = 0
for i in reparto(alto_, 80):
    p = alto_[i]; al = sm(1.40, 1.62, p[1]); P, N = camina(p, Z.uniform(.34, .50)+.16*al, 6, Z.uniform(.001, .006), corre_, .0)
    if libre(P, .020): v = Z.uniform(-.8, .9); w = Z.uniform(.018, .027)*(1-.36*sm(1.44, 1.58, p[1]))*np.array([.55, 1, 1.1, 1.05, .9, .6, .3]); tira(P, N, w, pesos, co_(v), 'pelo'); ct_ += 1
for i in reparto(bajo_, 83):
    p = bajo_[i]; at = sm(.62, .40, p[2]); P, N = camina(p, Z.uniform(.20, .32)*(1-.35*at), 4, Z.uniform(.002, .010), corre_, .3 if p[1] < 1.12 and p[2] > .55 else 0); v = Z.uniform(-.8, .9)
    if libre(P, .014): tira(P, N, Z.uniform(.018, .028)*(1-.25*at)*np.array([.6, 1.1, 1, .7, .3]), pesos, co_(v), 'pelo'); ct_ += 1
# el nacimiento: mechones finos y sueltos que rompen la línea en la frente, la sien y detrás de la oreja
bor = PH[sin_ := ~C['orejas']&(np.abs(naci(PH)) < .010)&(PH[:, 1] > 1.44)&(C['fun'] < .1)]; bor = np.r_[bor, bor*[-1, 1, 1]]
for i in reparto(bor, 64):
    p = bor[i]+[0, 0, Z.uniform(-.012, .010)]; d = nor(p-[0, 1.44, 1.0]); L_ = Z.uniform(.07, .15); m = 3; f = corre_; P, N = [p-d*.003], [d]; dd = nor(f(p)+np.array([0, 0, 0]))
    for j in range(m):
        x = P[-1]+nor(f(P[-1])*.8+dd*.5)*L_/m; b_ = bh.find_nearest(Vector(x)); e = min(manto(x)[0], (x-np.array(b_[0]))@np.array(b_[1])); g = nor(x-np.array([0, 1.44, 1.0])); x = x+g*(.0035+.002*j-e if e < .0035+.002*j else 0); P.append(x); N.append(g)
    P = np.array(P)
    if libre(P, .020): v = Z.uniform(-.6, .4); tira(P, N, Z.uniform(.0040, .0075)*np.array([.6, 1, .8, .2]), lambda Q: uno(len(Q), 'cabeza'), co_(v), 'pelo', plano=True)
# vello de la oreja: mechones finos que nacen en el borde y por detrás y caen hacia la melena
for s in (1, -1):
    e = np.where(C['orejas']&(PH[:, 0]*s > 0))[0]; q_ = PH[e]; ex = e[(np.abs(q_[:, 0]) > .155)&(Nh[e, 2] < -.25)]; ct2 = BVHTree.FromPolygons(PH.tolist(), FH.tolist()); ex = np.array([i for i in ex if ct2.ray_cast(Vector(PH[i]+Nh[i]*.003), Vector((s*.05, 0, -1)), .12)[0] is None])   # solo por fuera: los de dentro de la oreja se verían como esquirlas
    for i in reparto(PH[ex], 13):
        p = PH[ex[i]]; n_ = Nh[ex[i]]; p = p+n_*.004; L_ = Z.uniform(.045, .080); d0 = nor(np.array([s*.18, -.30, -.95])); P = np.array([p-n_*.003, p+d0*L_*.4+n_*.004, p+d0*L_*.75+n_*.003+[0, -.006, 0], p+d0*L_+[0, -.020, 0]]); tira(P, np.tile(nor(n_+[s*.4, .3, 0]), (4, 1)), Z.uniform(.0032, .0052)*np.array([1, 1, .7, .2]), lambda Q: uno(len(Q), 'cabeza'), lambda P, t: tinte(P)*(1+.6*t)[:, None], 'oreja', plano=True)
# pelusa roja que sube del cuello por la mandíbula: cose la cara al cuerpo
mj = (C['fun'] > .02)&(C['fun'] < .75)&(PH[:, 1] < 1.31)&(PH[:, 2] > 1.0); jw = PH[mj]; jn = Nh[mj]; jq = Wh[mj]
for i in reparto(jw, 46):
    p = jw[i]; n_ = jn[i]; f = nor(np.array([np.sign(p[0])*.25, -.75, -.65])); f = nor(f-n_*(f@n_)*.8); L_ = Z.uniform(.035, .070); P = np.array([p-n_*.003, p+f*L_*.5+n_*.007, p+f*L_+n_*.006]); c = lin(np.array([.40, .20, .15])*Z.uniform(.7, 1.15)); tira(P, np.tile(n_, (3, 1)), Z.uniform(.0055, .010)*np.array([.7, 1, .2]), lambda Q, w=jq[i]: np.tile(w, (len(Q), 1)), lambda P, t, c=c: c*(.8+.5*t)[:, None], 'pelusa', plano=True, br=.8)
print('mechones', ct_)
# ---------- flecos: tiras seguidas de pelo corto, peinadas hacia atrás, del color exacto de la piel de donde salen ----------
def franja(ps, dr, L, k=.45, hunde=.004, tono=1.):
    ps = pega(np.array(ps, float), 4); ng = nor(grad(ps)); n = len(ps); dr = np.broadcast_to(np.asarray(dr, float), (n, 3)); d = nor(dr-ng*np.minimum(0, (dr*ng).sum(1))[:, None]); l = L*Z.uniform(.5, 1.35, n)[:, None]; A = ps-ng*hunde; V = ps+d*l*k+ng*.004; X_ = ps+np.roll(d, 0, 0)*l+(np.roll(ps, -1, 0)-ps)*.5+ng*.002; X_[-1] = ps[-1]+d[-1]*l[-1]
    Q = np.r_[A, V, X_]; F = np.array([f for i in range(n-1) for f in ((i, i+1, n+i+1), (i, n+i+1, n+i), (n+i, n+i+1, 2*n+i))]); c = lin(np.clip(pelaje(ps, ng)[0], .02, 1))/.50*tono; la = np.cross(d, np.gradient(ps, axis=0)); NN = nor(la*np.sign((la*ng).sum(1))[:, None]+ng*.6*np.linalg.norm(la, axis=1)[:, None]); W_ = reparte(ps); u0 = Z.uniform(0, .3); u = (u0+np.arange(n)*.09) % .95
    f = np.cross(Q[F[:, 1]]-Q[F[:, 0]], Q[F[:, 2]]-Q[F[:, 0]]).sum(0)@NN.sum(0); mete('fleco', Q, F if f > 0 else F[:, ::-1], cel('pelo', np.r_[np.c_[u, 0*u+.02], np.c_[u, 0*u+.45], np.c_[np.minimum(u+.045, 1), 0*u+.97]]), np.r_[W_, W_, W_], np.r_[c*.8, c*.95, c*1.12], (1, .85, .3, 0), np.r_[NN, NN, NN])
ln = lambda a, b, n: np.linspace(0, 1, n)[:, None]*(np.array(b, float)-a)+a
for s in (1, -1):
    zz = np.linspace(-.54, .46, 30)
    for x, L_, dz in ((.046, .046, 0), (.016, .056, .017)): franja(np.c_[(x+Z.uniform(-.008, .008, 30))*s, fB(zz+dz)+.01, zz+dz], (s*.10, -.16, -1), L_, tono=.85)
    a = CO*[s, 1, 1]
    for o_, L_ in ((.0, .062), (.022, .050)): franja(ln(a+[s*o_, .16, -.135], a+[s*(o_-.004), -.05, -.055], 12), (s*.05, -.75, -.75), L_)
    for o_, L_ in ((.0, .070), (.028, .055)): franja(ln(np.array([(.105+o_)*s, .97, -1.05]), np.array([(.150+o_*.6)*s, .60, -.80]), 15), (s*.06, -.85, -.55), L_)
    b = H['pie_L']*[s, 1, 1]; franja(ln(b+[0, .16, -.02], b+[0, .0, -.05], 5), (0, -.9, -.5), .042)
zz = np.linspace(.30, -1.02, 20)
for s in (1, -1): franja(np.c_[0*zz+.010*s, fT(zz), zz], (s*.10, .16, -1), .062, .5)
for r_, z_, L_ in ((.074, -1.11, .12), (.066, -1.15, .10)): t_ = np.linspace(0, 2*np.pi, 11); franja(np.c_[r_*np.cos(t_), 1.04+r_*np.sin(t_), 0*t_+z_], (0, -.05, -1), L_)
