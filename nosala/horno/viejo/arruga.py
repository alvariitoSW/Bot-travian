# Esculpe sobre la malla fina en reposo (lo llama cuerpo.py). La cara se mide en milímetros desde el punto medio entre los ojos: x izquierda, y arriba.
from scipy.sparse import coo_matrix, diags
from scipy.spatial import cKDTree
E = (B['eye.L']['c']+B['eye.R']['c'])/2; T3 = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); N = normales(v, T3); Z = np.random.default_rng(70); hu = lambda k: B[k]['c']
e_ = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]); A_ = coo_matrix((np.ones(len(e_)*2), (np.r_[e_[:, 0], e_[:, 1]], np.r_[e_[:, 1], e_[:, 0]])), shape=(len(v),)*2).tocsr(); A_.data[:] = 1; L_ = diags(1/np.maximum(np.asarray(A_.sum(1)).ravel(), 1))@A_
pesa = lambda *k: Wv[:, [i for i, b in enumerate(orden) if b.startswith(k)]].sum(1)
w_mano, w_cab = pesa('finger', 'metac', 'wrist'), pesa('head', 'jaw', 'oris', 'levator', 'orbic', 'eye', 'special', 'tongue', 'risorius', 'temporalis', 'oculi')
Q_ = (v-E)*1000; fre = np.clip(w_cab*1.5, 0, 1)*sm(-.02, .35, N[:, 2])   # solo lo que mira adelante
def tira(d): global v, N; v = v+N*np.asarray(d)[:, None]; N = normales(v, T3)
def linea(P):  # curva suave por unos puntos
    P = np.array(P, float); t = np.linspace(0, len(P)-1, 60); i = np.clip(t.astype(int), 0, len(P)-2); u = (t-i)[:, None]; a, b = P[np.maximum(i-1, 0)], P[np.minimum(i+2, len(P)-1)]; p, q = P[i], P[i+1]; return .5*(2*p+(q-a)*u+(2*a-5*p+4*q-b)*u*u+(3*p-a-3*q+b)*u**3)
HZ = np.zeros(len(v))
def surco(P, an, ho, borde=.45, q=None, w=None, roto=.35, sem=0):
    """arruga: un valle de an mm de ancho y ho mm de hondo, con el labio hinchado a los lados; se afila en las puntas y se rompe un poco"""
    global HZ
    q = Q_[:, :2] if q is None else q; C = linea(P); d, i = cKDTree(C).query(q, distance_upper_bound=an*5+4); ok = np.isfinite(d); t = np.where(ok, i, 0)/59.; k = np.sin(np.pi*np.clip(t, .02, .98))**.6*(1-roto*(rv(np.stack([t*7+sem, t*0+sem*3.1], -1))))*(fre if w is None else w)*ok
    HZ = HZ+k*ho*(-np.exp(-(np.where(ok, d, 99)/an)**2)+borde*np.exp(-((np.where(ok, d, 99)-2.1*an)/(1.15*an))**2))
def dos(P, *a, **k):  # a los dos lados, sin que sean calcados
    for s in (1, -1): j = Z.normal(0, 1., (len(P), 2)); surco([(s*x+jx, y+jy) for (x, y), (jx, jy) in zip(P, j)], *a, sem=Z.uniform(0, 50), **k)
# frente: cinco surcos largos que bajan en medio y se parten
for y, an, ho in ((27, 1.3, .8), (35, 1.7, 1.25), (43.5, 1.7, 1.3), (52, 1.6, 1.1), (61, 1.5, .8), (70, 1.3, .45)): j = Z.normal(0, 1.1, 7); surco([(x, y+4.*np.cos(x/19.)*-1+3.5+jj-abs(x)*.05) for x, jj in zip((-50, -34, -17, 0, 17, 34, 50), j)], an, ho, sem=y, roto=.75)
dos([(6, 5), (6.6, 13), (5.4, 21), (7.5, 30)], 1.5, 1.35); dos([(11.5, 13), (12, 20), (14, 27)], 1.2, .7); surco([(-9, 5), (0, 3.2), (9, 5)], 1.3, 1.0); surco([(-7, -2), (0, -3), (7, -2)], 1.1, .5)
# patas de gallo, ojeras, párpado
for P, h in (([(42, 1), (52, 8), (63, 17)], .95), ([(43, -2), (54, 2), (67, 6)], 1.05), ([(43, -4), (54, -6), (67, -8)], 1.), ([(41, -7), (51, -14), (62, -22)], .9), ([(38, -11), (46, -21), (55, -33)], .7), ([(46, 5), (54, 14), (62, 26)], .5)): dos(P, 1.05, h)
dos([(13, -7), (20, -11.5), (29, -13), (38, -10.5), (43, -5)], 1.1, .75); dos([(12, -10), (20, -18), (30, -21), (41, -17)], 1.6, 1.15); dos([(20, -14), (30, -17), (39, -14)], .9, .45); dos([(15, 5.5), (22, 9), (31, 9.5), (40, 5)], 1.0, .8)
# de la nariz a la boca, mejilla y quijada
dos([(19, -36), (27, -47), (33, -61), (35, -75), (31, -86)], 2.0, 2.0, borde=.6); dos([(40, -36), (46, -52), (47, -68), (42, -84)], 1.7, 1.15); dos([(51, -30), (56, -48), (56, -66), (50, -84), (42, -96)], 1.5, .85); dos([(60, -34), (63, -52), (61, -70)], 1.3, .5); dos([(25.5, -73), (29, -82), (28, -92), (24, -99)], 1.6, 1.3)
surco([(-15, -86), (-7, -82.5), (0, -81.5), (7, -82.5), (15, -86)], 1.8, 1.1)
for x in (-17, -12.5, -8, -4.5, 4.5, 8.5, 13, 17.5): surco([(x*1.12+Z.normal(0, .5), -57), (x+Z.normal(0, .4), -62), (x*.94, -67)], .75, .42, sem=x)
for x in (-14, -7, 0, 6.5, 13): surco([(x, -76), (x*1.05+Z.normal(0, .5), -80)], .75, .28, sem=x+40)
for _ in range(26): x, y = Z.uniform(-44, 44), Z.uniform(-104, -88); surco([(x, y), (x+Z.normal(0, 2), y-6), (x+Z.normal(0, 3), y-12)], .8, .30, sem=_)   # barbilla de cáscara de naranja
# pellejo: rayas finas que siguen las de fuera, y poros grandes en nariz y mejillas
a_ = fb(Q_*[.35, 1.6, .35], .09, 3, 3); HZ += -.34*np.exp(-((np.abs(a_-.5)*2)/.10)**2)*w_cab*sm(-20, 30, Q_[:, 1]); mej = np.exp(-((np.abs(Q_[:, 0])-50)/22)**2-((Q_[:, 1]+45)/40)**2)*np.clip(w_cab*1.5, 0, 1); b_ = fb(np.stack([Q_[:, 0]*1.5+Q_[:, 1]*.55, Q_[:, 1]*.5, Q_[:, 2]*.9], -1), .10, 5, 3); HZ += -.50*np.exp(-((np.abs(b_-.5)*2)/.11)**2)*mej
HZ += .55*(fb(Q_, .16, 11, 3)-.5)*w_cab
tira(HZ*1e-3); HZ[:] = 0
# --- cuello: tendones que tiran de la piel, anillos y la nuca cuarteada del que ha remado al sol ---
cue = pesa('neck')*1.; q = (v-E)*1000; ye = q[:, 1]
for s in (1, -1):
    d = np.abs(q[:, 0]-s*(9+(-ye-105)*.05+1.5*np.sin(ye/14))); HZ += 2.4*np.exp(-(d/3.4)**2)*sm(-98, -112, ye)*(1-sm(-165, -185, ye))*sm(.1, .5, N[:, 2])*np.clip(cue*1.4+w_cab*.4, 0, 1)
for y in (-118, -129, -141, -154): HZ += -.85*np.exp(-((ye-y-3*np.sin(q[:, 0]/13+y))/1.5)**2)*np.clip(cue*1.3, 0, 1)*sm(-.2, .3, N[:, 2])
n1 = np.abs(np.sin((q[:, 0]*.55+ye+3*rv(q*.05, 2))*np.pi/9)); n2 = np.abs(np.sin((q[:, 0]*.55-ye+3*rv(q*.05, 8))*np.pi/9)); HZ += -.55*(np.exp(-(n1/.16)**2)+np.exp(-(n2/.16)**2))*sm(.45, .8, -N[:, 2])*sm(-150, -120, ye)*(1-sm(-60, -35, ye))*np.clip(cue+w_cab, 0, 1)
# --- tronco: costillas, esternón, clavículas, espinazo; antebrazos y manos: venas, tendones y nudillos ---
tor = pesa('spine', 'breast', 'clav', 'shoulder'); yv = v[:, 1]*1000
for s in (1, -1): HZ += -2.2*(.5-.5*np.cos((yv+.42*np.abs(v[:, 0])*1000)*2*np.pi/27))*sm(.03, .06, v[:, 0]*s)*sm(980, 1040, yv)*(1-sm(1230, 1290, yv))*tor*(.6+.4*sm(.2, .7, np.abs(N[:, 0])))
HZ += -1.6*np.exp(-(v[:, 0]*1000/5)**2)*sm(.3, .7, N[:, 2])*sm(1000, 1080, yv)*(1-sm(1290, 1330, yv))*tor
bra = np.clip(pesa('lowerarm', 'metac', 'wrist')+.55*pesa('upperarm02')+.35*pesa('lowerleg', 'foot'), 0, 1); ve = np.abs(fb(v*[1, .55, 1], 17, 21, 3)-.5)*2; HZ += 1.05*np.exp(-(ve/.055)**2)*bra*(1-pesa('finger'))*(1-.5*pesa('wrist'))
for s in 'LR':
    k_ = 1 if s == 'L' else -1; do = nor(np.cross(hu('finger2-1.'+s)-hu('wrist.'+s), hu('finger5-1.'+s)-hu('wrist.'+s))); do = do*np.sign((N[Wv[:, ib['metacarpal3.'+s]] > .5]@do*0).sum()+do[1])   # el dorso mira arriba
    lad = Wv[:, [i for i, b in enumerate(orden) if b.endswith('.'+s)]].sum(1)
    for d_ in '2345':
        a, b = hu('wrist.'+s), hu(f'finger{d_}-1.{s}'); x = v-a; ej = nor(b-a); u = x@ej/np.linalg.norm(b-a); r = np.linalg.norm(x-np.outer(x@ej, ej)-np.outer((x-np.outer(x@ej, ej))@do, do), axis=1)*1000; dor = sm(.3, .7, N@do)*lad
        HZ += 1.35*np.exp(-(r/2.3)**2)*sm(.05, .3, u)*(1-sm(.95, 1.1, u))*dor*w_mano; HZ += -.9*np.exp(-((r-7)/3.4)**2)*sm(.2, .5, u)*(1-sm(.9, 1., u))*dor*w_mano*.6; HZ += 1.3*np.exp(-(np.linalg.norm(v-b-do*.008, axis=1)*1000/7.5)**2)*dor
        for j in ('2', '3'):
            c_, g_ = hu(f'finger{d_}-{j}.{s}'), nor(hu(f'finger{d_}-{j}.{s}')-hu(f'finger{d_}-1.{s}')); x = (v-c_)*1000; al = x@g_; ce = np.exp(-(np.linalg.norm(x, axis=1)/14)**4)*lad*pesa('finger'); HZ += ce*(.9*np.exp(-(al/6)**2)*(1-.3*sm(.2, -.5, N@do))-.55*np.abs(np.cos(al*np.pi/2.6))**6*np.exp(-(al/6.5)**2)*dor)
for s in 'LR':  # rótulas
    x = (v-hu('lowerleg01.'+s)-[0, .005, .035])*1000; HZ += 3.2*np.exp(-(np.linalg.norm(x*[1, .85, 1], axis=1)/19)**4)*sm(.2, .7, N[:, 2])
HZ += 1.1*(fb(v, 22, 9, 3)-.5)*(1-w_cab)*(1-w_mano)
tira(HZ*1e-3); v0 = v.copy()
for _ in range(1): v = v+(L_@v-v)*.35
N = normales(v, T3)
