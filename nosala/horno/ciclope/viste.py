# Lo que lleva encima el Ciego (lo llama baja.py). Cada cosa es una pieza: puntos, triángulos, sitio en el dibujo, pesos y color.
import json
CEL = json.load(open(AQUI+'/celdas.json')); EXT = {}; DN = np.array([0, -1., 0])
def uvc(c, a, b): x, y, w, h = CEL[c]; return np.stack([(x+3+np.clip(a, 0, 1)*(w-6))/1024, (y+3+np.clip(b, 0, 1)*(h-6))/1024], -1)
JU = {}
def mete(nom, p, t, uv, w, c=None): JU.setdefault(nom, []).append((np.array(p, float), np.array(t), np.array(uv, float), np.array(w, float), np.ones((len(p), 3)) if c is None else np.array(c, float)))
def pesa(*l):  # [(hueso, peso por punto)]
    n = len(l[0][1]); o = np.zeros((n, NH))
    for k, x in l: o[:, ih[k]] += x
    return o/np.maximum(o.sum(1, keepdims=True), 1e-9)
def tubo(cam, rad, lados, apl=1., ref=None, punta=True, gir=0., tapa=False):
    """tubo por un camino; rad por punto; apl = aplastado. Devuelve puntos, triángulos, (alrededor, a lo largo) por esquina y a lo largo por punto"""
    cam = np.array(cam, float); n = len(cam); tg = nor(np.gradient(cam, axis=0)); ref = np.array([.3, .2, 1.]) if ref is None else ref; a = nor(np.cross(tg, ref)); b = np.cross(tg, a); V = []; k = np.arange(lados)*2*np.pi/lados+gir
    for i in range(n): V.append(cam[i]+rad[i]*(np.cos(k)[:, None]*a[i]+np.sin(k)[:, None]*b[i]*apl))
    V = np.concatenate(V); T, Q = [], []
    for i in range(n-1):
        for j in range(lados):
            j2 = (j+1) % lados; p, q_, r, s = i*lados+j, i*lados+j2, (i+1)*lados+j2, (i+1)*lados+j; u0, u1, v0, v1 = j/lados, (j+1)/lados, i/(n-1), (i+1)/(n-1)
            if rad[i+1] > 1e-6: T.append((p, r, q_)); Q.append(((u0, v0), (u1, v1), (u1, v0)))
            if rad[i+1] > 1e-6: T.append((p, s, r)); Q.append(((u0, v0), (u0, v1), (u1, v1)))
            else: T.append((p, s, q_)); Q.append(((u0, v0), (u0, v1), (u1, v0)))
    if tapa:
        for e, sg in ((0, 1), (n-1, -1)):
            for j in range(1, lados-1): l = [e*lados, e*lados+j, e*lados+j+1]; T.append(l if sg > 0 else l[::-1]); Q.append(((.2, .97), (.5, .99), (.8, .97)))
    T, Q = np.array(T), np.array(Q); ce = cam[np.minimum(T[:, 0]//lados, n-1)]; f_ = np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]); T, Q = (T, Q) if (f_*(V[T].mean(1)-ce)).sum() > 0 else (T[:, ::-1], Q[:, ::-1])   # la cara, hacia fuera
    return V, T, Q, np.repeat(np.linspace(0, 1, n), lados)
baja_ = BVHTree.FromPolygons(v.tolist(), tri.tolist())
def piel(o, d): r = baja_.ray_cast(np.array(o).tolist(), np.array(d).tolist()); return (np.array(r[0]), np.array(r[1])) if r[0] else (None, None)
def fuera(p, m):  # aparta un punto de la piel, m metros
    q_, nn, _, d = baja_.find_nearest(p.tolist()); q_, nn = np.array(q_), np.array(nn); s = (p-q_)@nn
    return q_+nn*m if s < m and d < .6 else p
def mechon(p0, n0, largo, ancho, pes, nseg=5, gr=.55, lados=4, apl=.55, onda=.05, margen=.05, nom='pelo', tono=1., ref=None, guia=None):
    """un mechón apelmazado: nace en la piel, coge el peso y cae"""
    d = nor(np.array(n0, float)); p = np.array(p0, float)-d*.05; cam = [p]; fa = Z.uniform(0, 6.3); pa = largo/nseg
    for i in range(nseg):
        d = nor(d*(1-gr)+(DN if guia is None else nor(DN+guia*(1-i/nseg)))*gr); p = p+d*pa+np.array([np.sin(fa+i*1.7), 0, np.cos(fa*1.3+i*1.4)])*onda*pa*2; p = fuera(p, margen*(1-.5*i/nseg)+.01); cam.append(p); d = nor(cam[-1]-cam[-2])
    k = np.linspace(0, 1, nseg+1); rad = ancho*(np.interp(k, [0, .25, .7, 1], [.75, 1., .62, 0]) if nom != 'lana' else np.interp(k, [0, .25, .5, .75, 1], [.75, 1., .92, .60, 0])); V, T_, Q_, l = tubo(cam, rad, lados, apl, ref=ref if ref is not None else n0, gir=Z.uniform(0, 1.5)); a0 = Z.uniform(0, .72); uv = uvc(nom, a0+Q_[..., 0]*.26, Q_[..., 1]) if nom != 'lana' else uvc(nom, Z.uniform(0, .5)+Q_[..., 0]*.5, Z.uniform(0, .5)+Q_[..., 1]*.48); cc = (tono*Z.uniform(.78, 1.12))*(.55+.45*sm(0, .35, l)); mete(nom, V, T_, uv, pes(l, V), np.repeat(cc[:, None], 3, 1)); return np.array(cam), rad
# --- el tocón de olivo ---
o0 = de(0, YO, z0-.075); dt = nor(FR@np.array([.66, .06, 1.])); LT = .56; cam = [o0-dt*.05, o0+dt*.12, o0+dt*.25, o0+dt*.38, o0+dt*.49, o0+dt*LT]; V, T_, Q_, l = tubo(cam, [.088, .106, .098, .107, .098, .088], 10, ref=ey, tapa=True)
an = np.arange(len(V)) % 10; V = V+nor(V-(o0+np.outer((V-o0)@dt, dt)))*(.013*np.sin(an*2.4+l*5))[:, None]; V[-20:-10] += dt*(Z.uniform(-.02, .05, 10))[:, None]; V[-10:] += dt*(np.array([.02, .09, -.03, .05, -.05, .08, .0, -.04, .06, -.01])[:, None]); mete('palo', V, T_, uvc('palo', Q_[..., 0], Q_[..., 1]*.93), pesa(('cab', np.ones(len(V))))); EXT['toc'] = np.array([o0, dt])
xt = nor(np.cross(dt, ey)); yt = np.cross(dt, xt)   # la punta partida: astillas claras, de madera por dentro
for k, (an_, la, gr_) in enumerate(((.5, .09, .040), (1.7, .20, .036), (2.6, .07, .044), (3.5, .26, .034), (4.5, .12, .042), (5.6, .05, .040))):
    n_ = np.cos(an_)*xt+np.sin(an_)*yt; b_ = o0+dt*(LT-.06)+n_*.062; C_ = [b_, b_+dt*(.06+la*.45)+n_*.006, b_+dt*(.06+la)-n_*.012]; V, T_, Q_, l = tubo(C_, np.array([gr_, gr_*.72, 0]), 4, .55, ref=n_, gir=.4*k); mete('palo', V, T_, uvc('palo', .15*k+Q_[..., 0]*.2, .955+.04*Q_[..., 1]), pesa(('cab', np.ones(len(V)))), np.full((len(V), 3), 1.15))
# --- dientes: pocos, gastados y torcidos ---
def diente(x, y, arr, an_, al, hu):
    p, _ = piel(de(x*1.05, y+(.085 if arr else -.085), .6), -ez); z_ = (cara(p)[2] if p is not None else 0)-.038; s = -1 if arr else 1; R = FR@gy(x*230)@gz(Z.uniform(-7, 7)); b = np.array([[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [-.72, 1, -.6], [.72, 1, -.6], [.8, 1, .5], [-.8, 1, .5]])*[an_/2, al/2*s, .022]; V = np.array([x, y+s*al/2*.4, z_])+b; V = E+(V-np.array([x, y, z_]))@R.T+FR@np.array([x, y, z_]); T_ = np.array([(4, 6, 5), (4, 7, 6), (0, 1, 5), (0, 5, 4), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6), (3, 0, 4), (3, 4, 7)]); T_ = T_[:, ::-1] if not arr else T_
    mete('diente', V, T_, uvc('diente', np.tile(Z.uniform(.1, .6)+np.array([[0, .3, .2]]), (10, 1)), (V[T_]-V.min(0))@ey/(al+.001)*(-1 if arr else 1)+(1 if arr else 0)), pesa((hu, np.ones(8))))
MY = -.372
for x, a_, l_ in ((-.098, .036, .050), (-.058, .044, .058), (-.013, .046, .062), (.036, .044, .046), (.095, .038, .060)): diente(x, MY+.052, True, a_, l_, 'cab')
for x, a_, l_ in ((-.105, .046, .098), (-.066, .040, .046), (-.022, .042, .050), (.022, .040, .040), (.100, .048, .108)): diente(x, MY-.046, False, a_, l_, 'man')
# --- barba: nace en la quijada, de oreja a oreja, y cae sobre el pecho ---
def pb(lado): return lambda l, V: pesa(('man', 1-.92*sm(.05, .45, l)), ({'c': 'bar1', 'L': 'barL', 'R': 'barR'}[lado], .92*sm(.05, .45, l)*(1-(.8*sm(.45, .9, l) if lado == 'c' else 0))), ('bar2', .74*sm(.45, .9, l) if lado == 'c' else 0*l))
CAM = []
for i, x in enumerate(np.linspace(-.30, .30, 13)):
    for fi, (dy, la) in enumerate(((0, 1.), (-.075, .8), (-.12, .72))):
        if fi and i % 2 == fi-1: continue
        a = abs(x)/.30; x_ = x+Z.uniform(-.012, .012); y = -.49-.02*Z.uniform()+.24*a**2.6+dy*(1-.4*a); p, nn = piel(de(x_*(1-.12*fi), y, .8), -ez) if a < .8 else piel(de(np.sign(x)*.9, y, -.16-.22*(a-.8)*3-.05*fi), -ex*np.sign(x))
        if p is None: continue
        lado = 'c' if abs(x) < .16 else 'L' if x > 0 else 'R'; CAM.append((*mechon(p, nor(nn+[0, -.5, 0]), (1.12-.55*a)*la*Z.uniform(.8, 1.18), .098*Z.uniform(.8, 1.25), pb(lado), 6, .42, apl=.5, onda=.09, tono=1.05), lado))
for s in (1, -1):   # bigote
    for k in range(2): p, nn = piel(de(s*(.055+.055*k), -.288-.012*k, .8), -ez); CAM.append((*mechon(p, nor(nn*.12+FR@np.array([s*1.5, .10, -.25])), .52-.10*k, .048, lambda l, V, s=s: pesa(('cab', 1-.75*sm(.35, .9, l)), ('barL' if s > 0 else 'barR', .75*sm(.35, .9, l))), 6, .20, margen=.035, onda=.03, guia=FR@np.array([s*1.1, .1, -.8])), 'b'))   # hacia los lados: la boca queda a la vista
# --- melena: del cogote y las sienes; por delante deja la cara libre ---
def pm(p):
    x = cara(p)[0]; n = 'melL' if x > .12 else 'melR' if x < -.12 else 'melA'
    return lambda l, V: pesa(('cab', 1-.9*sm(.10, .55, l)), (n, .9*sm(.10, .55, l)))
for i in range(36):
    a = i*2.399963; r_ = np.sqrt((i+.5)/36); x, zz = r_*np.cos(a)*.33, -.40+r_*np.sin(a)*.40
    p, nn = piel(de(x, .9, zz-.02), -ey)
    if p is None or cara(p)[2] > z0-.17: continue
    q_ = cara(p); at = FR@np.array([np.sign(x)*.55*(abs(x) > .06), 0, -1.0]); mechon(p, nor(nn*.55+at), Z.uniform(.62, 1.05)*(1.1 if q_[2] < -.35 else .85), .108*Z.uniform(.8, 1.25), pm(p), 6, .30, apl=.5, onda=.08, margen=.055, tono=.95, guia=at*1.1)
for s in (1, -1):
    for k in range(4): p, nn = piel(de(s*.9, .20-.02*k, -.16-.085*k), -ex*s); mechon(p, nor(nn*.6+FR@np.array([0, .3, -.9])), Z.uniform(.7, 1.0), .085, pm(p), 5, .36, margen=.05, guia=FR@np.array([s*.5, 0, -.7]))
    for k in range(4): p, nn = piel(de(s*.9, .02-.08*k, -.60+.02*k), -ex*s); mechon(p, nor(nn*.7+FR@np.array([0, 0, -.8])), Z.uniform(.6, .9), .095, pm(p), 5, .4, margen=.05)
# por delante bajan unos pocos, a los lados de la frente, y las patillas tapan la sien hasta la barba
for x, yy, zz, la, s in ((.235, .9, .0, .74, 1), (.31, .9, -.07, .60, 1), (-.20, .9, .0, .66, -1), (-.27, .9, -.05, .80, -1)): p, nn = piel(de(x, yy, zz), -ey); mechon(p, nor(nn*.25+FR@np.array([s*.55, -.25, .25])), la, .066, pm(p), 6, .46, margen=.03, onda=.07, tono=1.05, guia=FR@np.array([s*.50, 0, .05]))
for s in (1, -1):
    for y, z_, la in ((.20, -.17, .50), (.06, -.15, .52), (-.08, -.15, .50), (-.20, -.13, .44)):
        p, nn = piel(de(s*.9, y+Z.uniform(-.02, .02), z_), -ex*s)
        if p is not None: mechon(p, nor(nn*.35+FR@np.array([0, -.75, -.30])), la*Z.uniform(.9, 1.15), .070, pm(p), 4, .5, margen=.03, onda=.06, tono=1.0)
# --- conchas y algas prendidas en la barba ---
def fan(p, n, r, w):
    a = nor(np.cross(n, [.3, 1, .2])); b = np.cross(n, a); k = np.arange(7)*2*np.pi/7; V = np.concatenate([p+r*(np.cos(k)[:, None]*a+np.sin(k)[:, None]*b*1.15), [p+n*r*.75+b*r*.25]]); T_ = [(i, (i+1) % 7, 7) for i in range(7)]; Q_ = [((.5+.48*np.cos(k[i]), .5+.48*np.sin(k[i])), (.5+.48*np.cos(k[(i+1) % 7]), .5+.48*np.sin(k[(i+1) % 7])), (.5, .62)) for i in range(7)]; Q_ = np.array(Q_); mete('concha', V, T_, uvc('concha', Q_[..., 0], Q_[..., 1]), np.tile(w, (8, 1)))
bb = [z_ for z_ in CAM if z_[2] in 'cLR']; wdeb = lambda lado, t_: pb(lado)(np.array([t_]), None)[0]
for i in Z.permutation(len(bb))[:15]: cam, rad, lado = bb[i]; k = Z.integers(2, 5); n_ = nor((cam[k]-de(0, -.45, -.35))*[1, .1, 1]+[0, .15, .1]); fan(cam[k]+n_*rad[k]*.75, n_, Z.uniform(.026, .044), wdeb(lado, k/(len(cam)-1)))
for i in Z.permutation(len(bb))[:6]:
    cam, rad, lado = bb[i]; k = 2; p = cam[k]+nor((cam[k]-de(0, -.45, -.35))*[1, 0, 1])*rad[k]*.9; la = Z.uniform(.5, .8); C_ = [p]
    for j in range(5): C_.append(C_[-1]+np.array([Z.uniform(-.03, .03), -la/5, .012+Z.uniform(-.02, .03)]))
    V, T_, Q_, l = tubo(C_, np.array([.012, .030, .036, .030, .022, 0]), 3, .35, ref=np.array([0, 0, 1.])); mete('alga', V, T_, uvc('alga', Z.uniform(0, .7)+Q_[..., 0]*.28, Q_[..., 1]), pb(lado)(np.clip(k/6+l*.6, 0, 1), V))
# --- taparrabos: vellones de carnero atados con una soga ---
cc_ = pt('root')*[0, 1, 1]; yc = cc_[1]+.36; NA, NY = 34, 5; th = np.arange(NA)*2*np.pi/NA; hem = .92+.13*np.sin(th*3+1)+.10*np.sin(th*7+2)-.10*np.abs(np.sin(th))+.16*np.exp(-((th-np.pi)/.5)**2)+.16*(np.exp(-(th/.42)**2)+np.exp(-((th-2*np.pi)/.42)**2)); sg = lambda a: np.array([np.sin(a), 0, np.cos(a)])
cap = lambda y, a: (lambda r: r if r is not None else None)(piel(cc_*[1, 0, 1]+[0, y, 0]+sg(a)*2.6, -sg(a))[0])
def radio(y, a):
    h_ = []
    for da in (-.12, 0, .12):
        r = piel(cc_*[1, 0, 1]+[0, y, 0]+sg(a+da)*1.25, -sg(a+da))[0]
        if r is not None: h_.append(np.linalg.norm((r-cc_)*[1, 0, 1]))
    return max(h_) if h_ else .3
R0 = np.array([[radio(yc-.05-hem[i]*k/(NY-1)*.8, th[i]) for i in range(NA)] for k in range(NY)]); R0 = np.minimum(R0, 1.12)
for k in range(1, NY): R0[k] = np.maximum(R0[k], R0[k-1]*.93)
R0 = (np.roll(R0, 1, 1)+R0*2+np.roll(R0, -1, 1))/4; V = []; t_ = []
for k in range(NY):
    for i in range(NA): a = th[i]; V.append(cc_*[1, 0, 1]+[0, yc-hem[i]*k/(NY-1), 0]+sg(a)*(R0[k, i]+.055+.035*np.sin(k*2.1+i*1.9)+.03*k/(NY-1))); t_.append(k/(NY-1))
V = np.array(V); t_ = np.array(t_); T_, Q_ = [], []
for k in range(NY-1):
    for i in range(NA): j = (i+1) % NA; a, b, c_, d = k*NA+i, k*NA+j, (k+1)*NA+j, (k+1)*NA+i; u0, u1 = (i % 8)/8, (i % 8+1)/8; v0, v1 = k/(NY-1)*.8, (k+1)/(NY-1)*.8; T_ += [(a, d, b), (b, d, c_)]; Q_ += [((u0, v0), (u0, v1), (u1, v0)), ((u1, v0), (u0, v1), (u1, v1))]
def pv(V, t):
    a = np.arctan2(V[:, 0]-cc_[0], V[:, 2]-cc_[2]); L_ = []; w = sm(.02, .75, t)*.92
    ks = {n: np.maximum(0, np.cos((a-b)))**6 for n, b in VEL.items()}; s = sum(ks.values()); L_ = [(n, w*x/s) for n, x in ks.items()]; return pesa(('cad', 1-w), *L_)
# el orden de los tres puntos mira hacia fuera
T_ = np.array(T_); Q_ = np.array(Q_); nn_ = np.cross(V[T_[0, 1]]-V[T_[0, 0]], V[T_[0, 2]]-V[T_[0, 0]]); T_, Q_ = (T_, Q_) if nn_@(V[T_[0, 0]]-cc_) > 0 else (T_[:, ::-1], Q_[:, ::-1]); mete('lana', V, T_, uvc('lana', Q_[..., 0], Q_[..., 1]), pv(V, t_), np.repeat((.62+.38*t_)[:, None], 3, 1))
bajo = lambda t0: (lambda l, V: pv(V, np.clip(t0+l*.5, 0, 1)))
for i in range(54):   # guedejas en tres hileras que se montan, como tejas
    fi = i % 3; n_ = 18; a = (i//3+fi*.33+Z.uniform(-.2, .2))*2*np.pi/n_; k = (.26, .60, .95)[fi]+Z.uniform(-.06, .05); j = int(a/(2*np.pi)*NA) % NA; r_ = np.interp(k, np.linspace(0, 1, NY), R0[:, j])+.085+.03*k; p = cc_*[1, 0, 1]+[0, yc-hem[j]*k, 0]+sg(a)*r_; mechon(p+[0, .10, 0], nor(sg(a)*.55+DN), Z.uniform(.28, .50), .125*Z.uniform(.7, 1.35), bajo(k*.8), 4, .40, 5, .50, .16, .04, 'lana', tono=1.0+.05*fi, ref=sg(a))
C_ = [cc_*[1, 0, 1]+[0, yc+.015*np.sin(a*3), 0]+sg(a)*(np.interp(a, np.r_[th, 2*np.pi], np.r_[R0[0], R0[0][:1]])+.085) for a in np.linspace(0, 2*np.pi, 25)]; V, Tt, Qt, l = tubo(C_, np.full(25, .040), 5, ref=np.array([0, 1., 0])); mete('alga', V, Tt, uvc('alga', Qt[..., 0]*.2+.78, (Qt[..., 1]*8) % 1.0001 if False else Qt[..., 1]), pesa(('cad', np.ones(len(V)))), np.tile([1.9, 1.5, 1.1], (len(V), 1)))
# el carnero: la piel conserva la cabeza y los cuernos, colgada de la cadera izquierda
aC = np.radians(50); cR = cc_*[1, 0, 1]+[0, yc-.20, 0]+sg(aC)*(np.interp(aC, th, R0[1])+.33); F_ = np.stack([np.cross([0, 1, 0], sg(aC)), [0, 1., 0], sg(aC)], 1)@gx(24); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1); V = np.array([x.co for x in bm.verts])[:, [0, 2, 1]]; T_ = np.array([(f_.verts[0].index, f_.verts[a].index, f_.verts[a+1].index) for f_ in bm.faces for a in range(1, len(f_.verts)-1)]); bm.free()
y = V[:, 1]; an_ = np.interp(y, [-1, -.75, -.3, .15, .5, 1], [.62, .46, .50, .98, 1., .8]); V = V*[.150, .36, .15]*np.stack([an_, np.ones_like(y), an_*(1+.25*np.exp(-((y+.15)/.4)**2))], 1); V[:, 1] -= .08; uvr = np.stack([.5+V[:, 0]/.35, .5-V[:, 1]/.80], -1)[T_]
os_ = np.maximum.reduce([np.exp(-((V[:, 0]-s*.105)/.050)**2-((V[:, 1]-.02)/.065)**2) for s in (1, -1)]+[np.exp(-((V[:, 0]-s*.03)/.03)**2-((V[:, 1]+.37)/.055)**2) for s in (1, -1)])*(V[:, 2] > 0); V[:, 2] -= .035*os_; V = cR+V@F_.T; nn_ = np.cross(V[T_[5, 1]]-V[T_[5, 0]], V[T_[5, 2]]-V[T_[5, 0]]); T_, uvr = (T_, uvr) if nn_@(V[T_[5, 0]]-cR) > 0 else (T_[:, ::-1], uvr[:, ::-1]); wr = np.tile(pesa(('velL', np.array([.55])), ('cad', np.array([.45])))[0], (len(V), 1)); mete('hueso', V, T_, uvc('hueso', uvr[..., 0], uvr[..., 1]), wr, np.repeat((1-.93*np.clip(os_*1.3, 0, 1))[:, None], 3, 1))   # calavera pelada: hueso claro y cuencas negras
for s in (1, -1):
    t = np.linspace(0, 1, 15); g_ = np.radians(155-305*t); rr = .205-.055*t; C_ = np.stack([s*(.275+.05*t+np.cos(g_)*rr), .07+np.sin(g_)*rr*1.08-.03*t, -.04+.05*np.sin(np.pi*t)+.17*t**1.8], 1); V, Tt, Qt, l = tubo(cR+C_@F_.T, .080*(1-t)**.75+.003, 6, ref=F_[:, 2]); V = V+nor(V-np.repeat(cR+C_@F_.T, 6, 0))*(.006*np.sin(l*62)*(1-l))[:, None]; mete('cuerno', V, Tt, uvc('cuerno', Qt[..., 0], Qt[..., 1]), wr[:1].repeat(len(V), 0))
for nom, L_ in JU.items():
    k = 0; T_ = []
    for x in L_: T_.append(x[1]+k); k += len(x[0])
    p_ = np.concatenate([x[0] for x in L_]); T_ = np.concatenate(T_); PZ.append(dict(nom=nom, p=p_, t=T_, uv=np.concatenate([x[2] for x in L_]), w=np.concatenate([x[3] for x in L_]), n=normales(p_, T_), c=np.concatenate([x[4] for x in L_]), ce=nom))
