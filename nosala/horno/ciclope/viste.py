# Lo que lleva encima el Ciego (lo llama baja.py). Cada cosa es una pieza: puntos, triángulos, sitio en el dibujo, pesos y color.
import json
CEL = json.load(open(AQUI+'/celdas.json')); EXT = {}; DN = np.array([0, -1., 0])
def uvc(c, a, b): x, y, w, h = CEL[c]; return np.stack([(x+5+np.clip(a, 0, 1)*(w-10))/2048, (y+5+np.clip(b, 0, 1)*(h-10))/2048], -1)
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
def posa(a, b):  # ¿el pelo ha caído sobre el hombro o la joroba? Ahí se acaba: si siguiera, la punta se quedaría tiesa al mover la cabeza
    return b[1]-a[1] > .015 and np.linalg.norm(b-a) > .02 and cara(b)[1] < .05 and b[2] < 1.95
def reparte(cam, n):  # el mismo camino en n+1 puntos iguales
    cam = np.array(cam); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cam, axis=0), axis=1))]; return np.stack([np.interp(np.linspace(0, l[-1], n+1), l, cam[:, k]) for k in range(3)], 1)
def mechon(p0, n0, largo, ancho, pes, nseg=5, gr=.55, lados=4, apl=.55, onda=.05, margen=.05, nom='pelo', tono=1., ref=None, guia=None):
    """un mechón apelmazado: nace en la piel, coge el peso y cae"""
    d = nor(np.array(n0, float)); p = np.array(p0, float)-d*.05; cam = [p]; fa = Z.uniform(0, 6.3); pa = largo/nseg
    for i in range(nseg):
        d = nor(d*(1-gr)+(DN if guia is None else nor(DN+guia*(1-i/nseg)))*gr); p = p+d*pa+np.array([np.sin(fa+i*1.7), 0, np.cos(fa*1.3+i*1.4)])*onda*pa*2; p_ = p; p = fuera(p, margen*(1-.5*i/nseg)+.01); fin_ = i > 1 and posa(p_, p)
        if fin_: break
        cam.append(p); d = nor(cam[-1]-cam[-2])
    cam = list(reparte(cam, nseg))
    k = np.linspace(0, 1, nseg+1); rad = ancho*(np.interp(k, [0, .25, .7, 1], [.75, 1., .62, 0]) if nom != 'lana' else np.interp(k, [0, .25, .5, .75, 1], [.75, 1., .92, .60, 0])); V, T_, Q_, l = tubo(cam, rad, lados, apl, ref=ref if ref is not None else n0, gir=Z.uniform(0, 1.5)); a0 = Z.uniform(0, .72); uv = uvc(nom, a0+Q_[..., 0]*.26, Q_[..., 1]) if nom != 'lana' else uvc(nom, Z.uniform(0, .5)+Q_[..., 0]*.5, Z.uniform(0, .5)+Q_[..., 1]*.48); cc = (tono*Z.uniform(.78, 1.12))*(.55+.45*sm(0, .35, l)); mete(nom, V, T_, uv, pes(l, V), np.repeat(cc[:, None], 3, 1)); return np.array(cam), rad
OM_ = D['OM'].astype(float)   # marcos de las orejas: el pelo no se les pone delante
def libra(p):
    q_ = cara(np.array(p, float)[None])[0]
    for o_ in OM_:
        l = (q_-o_[:, 0])@o_[:, 1:]
        if -.02 < l[0] < .40 and -.26 < l[1] < .42 and l[2] > -.07: q_ = q_+o_[:, 3]*(-.09-l[2])
    return E+FR@q_
def cinta(cam, an, pes, cel, nor0, tono=1., tw=0., comba=.20, doble=True):
    """tira de hebras: va por un camino, con la cara hacia fuera; en medio se comba para que coja luz como un mechón y no como un cartón"""
    cam = np.array(cam); n = len(cam); tg = nor(np.gradient(cam, axis=0)); V, NN = [], []; k = np.linspace(0, 1, n); m = 3 if doble else 2
    for i in range(n):
        no = nor(cam[i]-nor0); no = nor(no-tg[i]*(no@tg[i])); la = np.cross(tg[i], no); a = tw*(.4+.6*k[i]); la, no = la*np.cos(a)+no*np.sin(a), no*np.cos(a)-la*np.sin(a); w = an*((.72+.38*np.sin(np.pi*min(1, k[i]*1.15))**.8)*(1-.42*k[i]**2) if cel[0] == 'h' else (.78+.40*np.sin(np.pi*min(1, k[i]*1.1)))*(1-.22*k[i]**2))
        for u in ((-.5, 0, .5) if doble else (-.5, .5)): V.append(cam[i]+la*w*u+no*(w*comba*(1-abs(2*u)) if doble else 0)); NN.append(nor(no+la*u*1.5))
    T_, Q_ = [], []
    for i in range(n-1):
        for j in range(m-1): a, b, c_, d = i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j; u0, u1 = j/(m-1), (j+1)/(m-1); T_ += [(a, d, b), (b, d, c_)]; Q_ += [((u0, k[i]), (u0, k[i+1]), (u1, k[i])), ((u1, k[i]), (u0, k[i+1]), (u1, k[i+1]))]
    Q_ = np.array(Q_); Q_[..., 0] = Q_[..., 0] if Z.uniform() < .5 else 1-Q_[..., 0]; V = np.array(V); l = np.repeat(k, m); cc = Z.uniform(0, 1); cc = tono*((.58+.58*cc)*(.34+.66*sm(0, .5, l)) if cel[0] == 'h' else (.88+.24*cc)*(.60+.48*sm(.0, .7, l))); mete(cel[:5], V, T_, uvc(cel, Q_[..., 0], Q_[..., 1]), pes(l, V), np.repeat(cc[:, None], 3, 1)); JN.setdefault(cel[:5], []).append(np.array(NN))
JN = {}
def mata(p0, n0, largo, ancho, pes, nseg=5, gr=.55, lados=4, apl=.55, onda=.05, margen=.05, tono=1., guia=None, cintas=3, gordo=.5, eje=None, largo_v=.25):
    """una mata: a veces un mechón gordo apelmazado de sal, y encima tiras de hebras sueltas. Devuelve el camino del centro"""
    n0 = nor(np.array(n0, float)); eje = de(0, -.02, -.32) if eje is None else eje; r = None
    if Z.uniform() < gordo: r = mechon(p0, n0, largo*.86, ancho*.50, pes, 4, gr, 3, .7, onda*.8, margen*.7, tono=tono*.8, guia=guia)
    for c_ in range(cintas):
        d = nor(n0+Z.normal(0, .16, 3)); la = nor(np.cross(n0, DN+[.01, 0, .02])); p = np.array(p0, float)-n0*.03+la*ancho*Z.uniform(-1.1, 1.1); L_ = largo*Z.uniform(1-largo_v, 1+largo_v); cam = [p]; fa = Z.uniform(0, 6.3, 3); on = onda*Z.uniform(.5, 1.5)
        for i in range(nseg):
            d = nor(d*(1-gr)+(DN if guia is None else nor(DN+guia*(1-i/nseg)))*gr); p = p+d*L_/nseg+np.array([np.sin(fa[0]+i*.95), 0, np.cos(fa[1]+i*.85)])*on*L_/nseg*2; p_ = p; p = libra(fuera(p, margen*(.75+.5*c_/max(1, cintas-1))*(1-.4*i/nseg)+.012))
            if i > 1 and posa(p_, p): break
            cam.append(p); d = nor(cam[-1]-cam[-2])
        cam = reparte(cam, nseg); cam[1:-1] = (cam[:-2]+2*cam[1:-1]+cam[2:])/4; cinta(cam, ancho*Z.uniform(1.7, 2.5), pes, f'hebra{Z.integers(0, 4)}', eje, tono, Z.normal(0, .38))
        if r is None: r = (np.array(cam), np.full(len(cam), ancho*.4))
    return r
# --- el tocón de olivo ---
o0 = de(0, YO, z0-.075); dt = nor(FR@np.array([.62, .36, 1.])); LT = .52; cam = [o0-dt*.05, o0+dt*.12, o0+dt*.25, o0+dt*.38, o0+dt*.49, o0+dt*LT]; V, T_, Q_, l = tubo(cam, [.088, .106, .098, .107, .098, .088], 10, ref=ey, tapa=True)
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
CAM = []; EB = de(0, -.40, -.42)
for i, x in enumerate(np.linspace(-.30, .30, 13)):
    for fi, (dy, la) in enumerate(((0, 1.), (-.075, .8), (-.12, .72))):
        if fi and i % 2 == fi-1: continue
        a = abs(x)/.30; x_ = x+Z.uniform(-.012, .012); y = -.49-.02*Z.uniform()+.24*a**2.6+dy*(1-.4*a); p, nn = piel(de(x_*(1-.12*fi), y, .8), -ez) if a < .8 else piel(de(np.sign(x)*.9, y, -.16-.22*(a-.8)*3-.05*fi), -ex*np.sign(x))
        if p is None: continue
        lado = 'c' if abs(x) < .16 else 'L' if x > 0 else 'R'; CAM.append((*mata(p, nor(nn+[0, -.5, 0]), (1.12-.55*a)*la*Z.uniform(.8, 1.18), .088*Z.uniform(.8, 1.2)*(1 if a < .8 else .62), pb(lado), 5, .42, onda=.10, tono=1.05, cintas=3, gordo=.55, eje=EB), lado))
for s in (1, -1):   # bigote
    for k in range(2): p, nn = piel(de(s*(.060+.055*k), -.280-.012*k, .8), -ez); CAM.append((*mata(p, nor(nn*.12+FR@np.array([s*1.5, .10, -.25])), .50-.08*k, .025, lambda l, V, s=s: pesa(('cab', 1-.75*sm(.35, .9, l)), ('barL' if s > 0 else 'barR', .75*sm(.35, .9, l))), 5, .20, margen=.030, onda=.03, guia=FR@np.array([s*1.1, .1, -.8]), cintas=2, gordo=.34, eje=EB), 'b'))   # hacia los lados: la boca queda a la vista
# --- melena: del cogote y las sienes; por delante deja la cara libre y las orejas fuera ---
def pm(p):
    x = cara(p)[0]; n = 'melL' if x > .12 else 'melR' if x < -.12 else 'melA'
    return lambda l, V: pesa(('cab', 1-.9*sm(.10, .55, l)), (n, .9*sm(.10, .55, l)))
for i in range(40):
    a = i*2.399963; r_ = np.sqrt((i+.5)/40); x, zz = r_*np.cos(a)*.31, -.40+r_*np.sin(a)*.40
    p, nn = piel(de(x, .9, zz-.02), -ey)
    if p is None or cara(p)[2] > z0-.17: continue
    q_ = cara(p); at = FR@np.array([np.sign(x)*.40*(abs(x) > .06), 0, -1.15]); mata(p, nor(nn*.45+at), Z.uniform(.52, .86)*(1.05 if q_[2] < -.35 else .9), .098*Z.uniform(.8, 1.2), pm(p), 5, .30, onda=.09, margen=.050, tono=.95, guia=at*1.1, cintas=3, gordo=.35)
for s in (1, -1):
    for k in range(4): p, nn = piel(de(s*.9, .36-.03*k, -.20-.12*k), -ex*s); mata(p, nor(nn*.45+FR@np.array([0, .25, -1.0])), Z.uniform(.55, .82), .085, pm(p), 5, .30, margen=.045, guia=FR@np.array([s*.15, 0, -1.1]), cintas=3, gordo=.3)     # por encima de la oreja y hacia atrás
    for k in range(4):
        p, nn = piel(de(s*.9, .16-.09*k, -.60+.01*k), -ex*s)
        if p is not None and abs(cara(p)[0]) < .41: mata(p, nor(nn*.5+FR@np.array([0, 0, -.9])), Z.uniform(.38, .58), .095, pm(p), 5, .4, margen=.06, cintas=3, gordo=.3)               # por detrás
# por delante bajan unos pocos, a los lados de la frente, y las patillas tapan la sien hasta la barba
for x, yy, zz, la, s in ((.235, .9, .0, .60, 1), (.29, .9, -.07, .50, 1), (-.20, .9, .0, .58, -1), (-.27, .9, -.05, .62, -1)): p, nn = piel(de(x, yy, zz), -ey); mata(p, nor(nn*.25+FR@np.array([s*.55, -.25, .25])), la, .050, pm(p), 5, .46, margen=.025, onda=.08, tono=1.05, guia=FR@np.array([s*.42, 0, .10]), cintas=2, gordo=.2)
for s in (1, -1):
    for y, z_, la in ((.20, -.13, .46), (.10, -.17, .40), (.0, -.12, .44), (-.10, -.16, .46), (-.20, -.12, .42), (-.27, -.19, .44)):
        p, nn = piel(de(s*.9, y+Z.uniform(-.02, .02), z_), -ex*s)
        if p is not None: mata(p, nor(nn*.30+FR@np.array([0, -.75, -.10])), la*Z.uniform(.9, 1.15), .048, pm(p), 4, .5, margen=.022, onda=.07, tono=1.0, cintas=2, gordo=.15)
# --- conchas y algas prendidas en la barba ---
def fan(p, n, r, w):
    a = nor(np.cross(n, [.3, 1, .2])); b = np.cross(n, a); k = np.arange(7)*2*np.pi/7; V = np.concatenate([p+r*(np.cos(k)[:, None]*a+np.sin(k)[:, None]*b*1.15), [p+n*r*.75+b*r*.25]]); T_ = [(i, (i+1) % 7, 7) for i in range(7)]; Q_ = [((.5+.48*np.cos(k[i]), .5+.48*np.sin(k[i])), (.5+.48*np.cos(k[(i+1) % 7]), .5+.48*np.sin(k[(i+1) % 7])), (.5, .62)) for i in range(7)]; Q_ = np.array(Q_); mete('concha', V, T_, uvc('concha', Q_[..., 0], Q_[..., 1]), np.tile(w, (8, 1)))
bb = [z_ for z_ in CAM if z_[2] in 'cLR']; wdeb = lambda lado, t_: pb(lado)(np.array([t_]), None)[0]
for i in Z.permutation(len(bb))[:22]: cam, rad, lado = bb[i]; k = Z.integers(2, 5); n_ = nor((cam[k]-de(0, -.45, -.35))*[1, .1, 1]+[0, .15, .1]); fan(cam[k]+n_*(rad[k]*.75+.040), n_, Z.uniform(.030, .050), wdeb(lado, k/(len(cam)-1)))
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
    for i in range(NA): a = th[i]; V.append(cc_*[1, 0, 1]+[0, yc-hem[i]*k/(NY-1), 0]+sg(a)*(R0[k, i]+.115+.035*np.sin(k*2.1+i*1.9)+.03*k/(NY-1))); t_.append(k/(NY-1))
V = np.array(V); t_ = np.array(t_); T_, Q_ = [], []
for k in range(NY-1):
    for i in range(NA): j = (i+1) % NA; a, b, c_, d = k*NA+i, k*NA+j, (k+1)*NA+j, (k+1)*NA+i; u0, u1 = (i % 8)/8, (i % 8+1)/8; v0, v1 = k/(NY-1)*.8, (k+1)/(NY-1)*.8; T_ += [(a, d, b), (b, d, c_)]; Q_ += [((u0, v0), (u0, v1), (u1, v0)), ((u1, v0), (u0, v1), (u1, v1))]
def pv(V, t):
    a = np.arctan2(V[:, 0]-cc_[0], V[:, 2]-cc_[2]); L_ = []; w = sm(.02, .75, t)*.92
    ks = {n: np.maximum(0, np.cos((a-b)))**6 for n, b in VEL.items()}; s = sum(ks.values()); L_ = [(n, w*x/s) for n, x in ks.items()]; return pesa(('cad', 1-w), *L_)
# el orden de los tres puntos mira hacia fuera
T_ = np.array(T_); Q_ = np.array(Q_); nn_ = np.cross(V[T_[0, 1]]-V[T_[0, 0]], V[T_[0, 2]]-V[T_[0, 0]]); T_, Q_ = (T_, Q_) if nn_@(V[T_[0, 0]]-cc_) > 0 else (T_[:, ::-1], Q_[:, ::-1]); mete('lana', V, T_, uvc('lana', Q_[..., 0], Q_[..., 1]), pv(V, t_), np.repeat((.75+.35*t_)[:, None], 3, 1))
bajo = lambda t0: (lambda l, V: pv(V, np.clip(t0+l*.5, 0, 1)))
for i in range(24):   # mechones gordos de lana apelmazada: dan bulto debajo de las guedejas
    fi = i % 3; a = (i//3+fi/3+Z.uniform(-.25, .25))*2*np.pi/8; k = (.14, .40, .66)[fi]+Z.uniform(-.05, .05); j = int(a/(2*np.pi)*NA) % NA; la = Z.uniform(.40, .56); cam = []
    for m_ in range(4): t0 = k+la*m_/3/hem[j]*.9; cam.append(cc_*[1, 0, 1]+[0, yc-hem[j]*k+.04-la*m_/3, 0]+sg(a+.05*np.sin(m_*2+i))*(np.interp(min(t0, 1), np.linspace(0, 1, NY), R0[:, j])+(.115, .165, .175, .150)[m_]))
    V, Tt, Qt, l = tubo(np.array(cam), np.array([.050, .085, .070, .016])*Z.uniform(.85, 1.2), 4, ref=sg(a)); mete('lana', V, Tt, uvc('lana', Qt[..., 0], Qt[..., 1]), bajo(k*.8)(l, V), np.repeat((Z.uniform(.95, 1.25)*(.70+.55*l))[:, None], 3, 1))
for i in range(76):   # guedejas en cuatro hileras que se montan, de lana suelta por abajo
    fi = i % 4; n_ = 19; a = (i//4+fi*.5+Z.uniform(-.2, .2))*2*np.pi/n_; k = (.16, .42, .68, .94)[fi]+Z.uniform(-.05, .05); j = int(a/(2*np.pi)*NA) % NA; la = Z.uniform(.36, .52)*(1.15 if fi == 3 else 1); cam = []
    for m_ in range(4): t0 = k+la*m_/3/hem[j]*.9; r_ = np.interp(min(t0, 1), np.linspace(0, 1, NY), R0[:, j])+.150+.03*k+.035*np.sin(np.pi*m_/3)+.014*(i % 3); cam.append(cc_*[1, 0, 1]+[0, yc-hem[j]*k+.08-la*m_/3, 0]+sg(a+.03*np.sin(m_*2+i))*r_)
    cinta(cam, .36*Z.uniform(.8, 1.25), bajo(k*.8), f'fleco{Z.integers(0, 3)}', cc_*[1, 0, 1]+[0, yc-hem[j]*k-.1, 0], .92+.05*fi, Z.normal(0, .05), .30)
C_ = [cc_*[1, 0, 1]+[0, yc+.015*np.sin(a*3), 0]+sg(a)*(np.interp(a, np.r_[th, 2*np.pi], np.r_[R0[0], R0[0][:1]])+.155) for a in np.linspace(0, 2*np.pi, 25)]; V, Tt, Qt, l = tubo(C_, np.full(25, .040), 5, ref=np.array([0, 1., 0])); mete('alga', V, Tt, uvc('alga', Qt[..., 0]*.2+.78, (Qt[..., 1]*8) % 1.0001 if False else Qt[..., 1]), pesa(('cad', np.ones(len(V)))), np.tile([1.9, 1.5, 1.1], (len(V), 1)))
# el carnero: la piel conserva la cabeza y los cuernos, colgada de la cadera izquierda
aC = np.radians(50); cR = cc_*[1, 0, 1]+[0, yc-.20, 0]+sg(aC)*(np.interp(aC, th, R0[1])+.33); F_ = np.stack([np.cross([0, 1, 0], sg(aC)), [0, 1., 0], sg(aC)], 1)@gx(24); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1); V = np.array([x.co for x in bm.verts])[:, [0, 2, 1]]; T_ = np.array([(f_.verts[0].index, f_.verts[a].index, f_.verts[a+1].index) for f_ in bm.faces for a in range(1, len(f_.verts)-1)]); bm.free()
y = V[:, 1]; an_ = np.interp(y, [-1, -.75, -.3, .15, .5, 1], [.62, .46, .50, .98, 1., .8]); V = V*[.150, .36, .15]*np.stack([an_, np.ones_like(y), an_*(1+.25*np.exp(-((y+.15)/.4)**2))], 1); V[:, 1] -= .08; uvr = np.stack([.5+V[:, 0]/.35, .5-V[:, 1]/.80], -1)[T_]
os_ = np.maximum.reduce([np.exp(-((V[:, 0]-s*.105)/.050)**2-((V[:, 1]-.02)/.065)**2) for s in (1, -1)]+[np.exp(-((V[:, 0]-s*.03)/.03)**2-((V[:, 1]+.37)/.055)**2) for s in (1, -1)])*(V[:, 2] > 0); V[:, 2] -= .035*os_; V = cR+V@F_.T; nn_ = np.cross(V[T_[5, 1]]-V[T_[5, 0]], V[T_[5, 2]]-V[T_[5, 0]]); T_, uvr = (T_, uvr) if nn_@(V[T_[5, 0]]-cR) > 0 else (T_[:, ::-1], uvr[:, ::-1]); wr = np.tile(pesa(('velL', np.array([.55])), ('cad', np.array([.45])))[0], (len(V), 1)); mete('hueso', V, T_, uvc('hueso', uvr[..., 0], uvr[..., 1]), wr, np.repeat((1-.93*np.clip(os_*1.3, 0, 1))[:, None], 3, 1))   # calavera pelada: hueso claro y cuencas negras
for s in (1, -1):
    t = np.linspace(0, 1, 15); g_ = np.radians(155-305*t); rr = .205-.055*t; C_ = np.stack([s*(.275+.05*t+np.cos(g_)*rr), .07+np.sin(g_)*rr*1.08-.03*t, -.04+.05*np.sin(np.pi*t)+.17*t**1.8], 1); V, Tt, Qt, l = tubo(cR+C_@F_.T, .080*(1-t)**.75+.003, 6, ref=F_[:, 2]); V = V+nor(V-np.repeat(cR+C_@F_.T, 6, 0))*(.006*np.sin(l*62)*(1-l))[:, None]; mete('cuerno', V, Tt, uvc('cuerno', Qt[..., 0], Qt[..., 1]), wr[:1].repeat(len(V), 0))
for nom, L_ in JU.items():
    k = 0; T_ = []
    for x in L_: T_.append(x[1]+k); k += len(x[0])
    p_ = np.concatenate([x[0] for x in L_]); T_ = np.concatenate(T_); PZ.append(dict(nom=nom, p=p_, t=T_, uv=np.concatenate([x[2] for x in L_]), w=np.concatenate([x[3] for x in L_]), n=normales(p_, T_) if nom not in JN else np.concatenate(JN[nom]), c=np.concatenate([x[4] for x in L_]), ce=nom))
