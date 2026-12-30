# Mueve la mantícora con curvas propias: tiempos de gran felino (paso de cuatro tiempos en secuencia lateral, galope rotatorio), pies clavados por cinemática inversa.
#   python anima.py <carpeta cruda de malla.py>  → clip_*.f4 y clips.json, que recoge empaca.mjs
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
from scipy.spatial.transform import Rotation as Ro
from scipy.ndimage import gaussian_filter1d as suav
D = sys.argv[1]; ME = json.load(open(D+'/meta.json')); N = ME['huesos']; IX = {n: i for i, n in enumerate(N)}; H = {n: np.array(c) for n, c in zip(N, ME['junta'])}; PI = np.pi; I3 = np.eye(3)
nor = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x, float)-a)/(b-a), 0, 1))
def ej(k, g):  # giro en grados alrededor de x, y o z, cuadro a cuadro
    g = np.radians(np.asarray(g, float)); c, s, o, u = np.cos(g), np.sin(g), 0*g, 0*g+1
    return np.moveaxis(np.array({'x': [[u, o, o], [o, c, -s], [o, s, c]], 'y': [[c, o, s], [o, u, o], [-s, o, c]], 'z': [[c, -s, o], [s, c, o], [o, o, u]]}[k]), -1, 0)
ap = lambda R, v: np.einsum('fij,fj->fi', R, np.broadcast_to(v, (len(R), 3)))
PIES = {'DI': ('L', 1), 'DD': ('R', 1), 'TI': ('L', 0), 'TD': ('R', 0)}   # delantera/trasera, izquierda/derecha
BASE = dict(cad=0, cruz=0, z=0, x=0, lado=0, gui=0, arco=0, curva=0, cue=0, cue_y=0, cue_r=0, cab=0, cab_y=0, cab_r=0, qui=0, par=0, ojo_y=0, ojo_p=0, a0=38, a1=205, ag=0, est=1, rueda=0, forma=.85, cy=0, cr=0, eriza=0, puas=1, avanza=0, cuerpo=0, resp=0)
for p in PIES: BASE |= {p+'z': 0, p+'x': 0, p+'y': 0, p+'m': 0, p+'d': 0, p+'g': 0}   # pie: sitio, giro del metacarpo (+ = talón arriba), dedos, rumbo
FALLO = {}
def dos(S, W, l1, l2, polo):  # dos tramos: codo o rodilla
    v = W-S; d = np.linalg.norm(v, axis=1); m = (l1+l2)*.997; ex = np.maximum(d-m, 0); d2 = np.clip(d, abs(l1-l2)*1.05, m); a = nor(v); b = nor(polo-a*(polo*a).sum(1, keepdims=True)); c = np.clip((l1*l1+d2*d2-l2*l2)/(2*l1*d2), -1, 1); s = np.sqrt(1-c*c); return S+a*(c*l1)[:, None]+b*(s*l1)[:, None], S+a*d2[:, None], ex, -np.cross(a, b)
def marco(u, n): u = nor(u); n = nor(n-u*(n*u).sum(-1, keepdims=True)); return np.stack([u, n, np.cross(u, n)], -1)
def cuece(nom, T, fps, pose, bucle=False, v=0., golpe=None, pisa=None):
    F = int(round(T*fps)); t = np.arange(F)/fps if bucle else np.linspace(0, T, F); c = {k: np.broadcast_to(np.asarray(x, float), (F,)).copy() for k, x in {**BASE, **pose(t)}.items()}; R, X = {}, {}; R['raiz'] = np.broadcast_to(I3, (F, 3, 3)); X['raiz'] = np.zeros((F, 3))
    # tronco: la cadera y la cruz se piden por su altura; el lomo se dobla repartido
    esp = ['pelvis', 'lumbar1', 'lumbar2', 'torax1', 'torax2']; pe = [0, .28, .34, .26, .12]; yp, yt = 1.02+c['cad'], 1.02+c['cruz']; p0 = np.zeros(F); L = 1.10
    for _ in range(6):
        ang = p0-.5*c['arco']; g = c['gui']-.5*c['curva']; x = np.zeros((F, 3)); xs, rs = [x], []
        for i, h in enumerate(esp):
            ang = ang+pe[i]*c['arco']; g = g+pe[i]*c['curva']; r = ej('y', g)@ej('z', c['lado'])@ej('x', ang); rs.append(r)
            if i: xs.append(xs[-1]+ap(rs[i-1], H[h]-H[esp[i-1]]))
        dy = xs[-1][:, 1]-xs[0][:, 1]; dz = np.maximum(np.hypot(xs[-1][:, 2], xs[-1][:, 0]), .3); p0 = p0-np.degrees(np.arctan2(yt-yp, L)-np.arctan2(dy, dz))*np.cos(np.radians(c['lado']))**2   # (tumbada, el cabeceo ya no sube ni baja a nadie)
    me = (xs[0]+xs[-1])/2; des = np.stack([c['x'], (yp+yt)/2, c['z']+(H['pelvis'][2]+H['torax2'][2])/2], 1)-me
    for h, r, x in zip(esp, rs, xs): R[h] = r; X[h] = x+des
    # cuello y cabeza: miran a donde se les dice, se mueva lo que se mueva el cuerpo
    pr = p0+.5*c['arco']; k = .25*pr
    R['cuello1'] = ej('z', c['cue_r'])@ej('y', c['gui']+.5*c['curva']+.35*c['cue_y'])@ej('x', .62*c['cue']+.55*k+.38*pr*.6); R['cuello2'] = ej('z', c['cue_r'])@ej('y', c['gui']+.5*c['curva']+.8*c['cue_y'])@ej('x', c['cue']+.3*k); R['cabeza'] = ej('z', c['cab_r'])@ej('y', c['cab_y'])@ej('x', c['cab'])
    hijo = lambda h, pa: X[pa]+ap(R[pa], H[h]-H[pa])
    for h, pa in (('cuello1', 'torax2'), ('cuello2', 'cuello1'), ('cabeza', 'cuello2')): X[h] = hijo(h, pa)
    R['quijada'] = R['cabeza']@ej('x', c['qui']); R['parpados'] = R['cabeza']@ej('x', c['par']); R['ojo_L'] = R['ojo_R'] = R['cabeza']@ej('y', c['ojo_y'])@ej('x', c['ojo_p'])
    for h in ('quijada', 'parpados', 'ojo_L', 'ojo_R'): X[h] = hijo(h, 'cabeza')
    X['quijada'] = X['quijada']+ap(R['cabeza'], [0, -.010, .040])*(np.clip(c['qui'], 0, 60)/55)[:, None]   # al abrirse, la quijada resbala hacia delante
    # patas
    exc = {}
    for p, (s, d) in PIES.items():
        k = 1 if s == 'L' else -1; A, B, C_, M, G = [h+'_'+s if h != 'pelvis' else h for h in (('escapula', 'humero', 'radio', 'mano', 'dedos') if d else ('pelvis', 'femur', 'tibia', 'pie', 'garra'))]; w = c['cuerpo'][:, None]; tr = 'torax2' if d else 'pelvis'
        of = np.stack([c[p+'x']*k, c[p+'y'], c[p+'z']], 1); mundo = H[G]+of; propio = X[tr]+ap(R[tr], H[G]-H[tr])+ap(R[tr], of*0)+np.einsum('fij,fj->fi', R[tr], of); obj = mundo*(1-w)+propio*w
        Rf = ej('y', c['gui']*0+c[p+'g']*k)@ej('x', c[p+'m']); Rd = ej('y', c[p+'g']*k)@ej('x', c[p+'d'])
        if c['rueda'].max() > 0: Q = ej('z', c['lado']*c['rueda']); Rf, Rd = Q@Rf, Q@Rd
        ba = np.min([ap(Rd, np.array(q))[:, 1] for q in ((0, -.052, 0), (0, -.050, .165 if d else .145), (0, -.02, .19 if d else .17))]+[ap(Rf, np.array([0, .01, -.05]))[:, 1]-.0], 0); obj[:, 1] += np.maximum(0, .003-ba-obj[:, 1])*(1-np.clip(c['rueda']*3, 0, 1))   # ni dedos ni uñas atraviesan el suelo
        mu = obj-ap(Rf, H[G]-H[M]); l1, l2 = np.linalg.norm(H[C_]-H[B]), np.linalg.norm(H[M]-H[C_])
        if d:  # la escápula resbala sobre las costillas: gira con el paso y asoma al agacharse
            zr = np.einsum('fji,fj->fi', R[tr], mu-X[tr])-(H[M]-H[tr]); a = np.clip(-zr[:, 2]*34, -24, 26); sh = lambda up: X[tr]+ap(R[tr], H[A]-H[tr]+np.stack([0*up, up, -.25*np.clip(-zr[:, 2], -.5, .5)*.12], 1)); di = np.linalg.norm(mu-(sh(np.zeros(F))+ap(R[tr]@ej('x', a), H[B]-H[A])), axis=1); up = np.clip((np.linalg.norm(H[M]-H[B])-di)*.36, -.035, .085 if v < 5 else .02); R[A] = R[tr]@ej('x', a)@ej('z', -k*up*60); X[A] = sh(up)
        X[B] = hijo(B, A); polo = ap(R[tr], np.array([k*.16, -.05, -1.] if d else [k*.30, .15, 1.])); E, W_, ex, n = dos(X[B], mu, l1, l2, polo); exc[p] = ex; n0 = np.cross(H[C_]-H[B], H[M]-H[C_]);
        X[C_], X[M] = E, W_; R[B] = marco(E-X[B], n)@marco(H[C_]-H[B], n0).T; R[C_] = marco(W_-E, n)@marco(H[M]-H[C_], n0).T; R[M] = Rf; X[G] = W_+ap(Rf, H[G]-H[M]); R[G] = Rd
    FALLO[nom] = {p: round(float(e.max())*100, 1) for p, e in exc.items()}
    # cola: ángulo de cada anillo (0 = hacia atrás, 90 = arriba, 180 = adelante sobre el lomo)
    nc = 11; pa = 'pelvis'
    for i in range(nc+1):
        h = f'cola{i+1}' if i < nc else 'aguijon'; s = i/nc; al = c['a0']+(c['a1']-c['a0'])*s**c['forma']+(c['ag'] if i == nc else c['ag']*.35*(i == nc-1)); q = sm(-.1, .55, s); R[h] = ej('y', c['gui']*(1-s*.5)+c['cy']*s)@ej('z', c['cr']*q)@ej('x', al); 
        if 'onda' in c: f = c['onda']; R[h] = R[h]@ej('y', c['onda']*np.interp(s, [0, 1], [0, 1])*np.sin(2*PI*(t/T*c['nond']-s*.55)))
        X[h] = hijo(h, pa)
        if i < nc:
            d = ap(R[h], H[f'cola{i+2}' if i < nc-1 else 'aguijon']-H[h]); ll = np.linalg.norm(d, axis=1)*c['est']; y1 = np.maximum(X[h][:, 1]+d[:, 1]*c['est'], .072)-X[h][:, 1]; y1 = np.clip(y1, -ll*.98, ll*.98); hz = d*[1, 0, 1]; hz = nor(hz)*np.sqrt(ll**2-y1**2)[:, None]; d2 = nor(hz+np.stack([0*y1, y1, 0*y1], 1)); d1 = nor(d); d2 = np.where((X[h][:, 1]+d[:, 1]*c['est'] < .072)[:, None], d2, d1); w_ = np.cross(d1, d2); co = (d1*d2).sum(1); K_ = np.zeros((F, 3, 3)); K_[:, 0, 1], K_[:, 0, 2], K_[:, 1, 0], K_[:, 1, 2], K_[:, 2, 0], K_[:, 2, 1] = -w_[:, 2], w_[:, 1], w_[:, 2], -w_[:, 0], -w_[:, 1], w_[:, 0]
            R[h] = (I3+K_+K_@K_/(1+co)[:, None, None])@R[h]@(np.stack([1/np.sqrt(c['est']), 1/np.sqrt(c['est']), c['est']], 1)[:, :, None]*I3)
        pa = h
    e = c['eriza']; g = c['puas']; R['puas'] = R['aguijon']@(np.stack([(1+.75*e)*g, (1+.75*e)*g, (1-.30*e)*g], 1)[:, :, None]*I3); X['puas'] = hijo('puas', 'aguijon')
    # melena: sigue al cuello, cuelga a medias y llega tarde. La punta, más tarde que la raíz. Con la carrera se echa atrás; al caer flota y al frenar en el suelo, golpea
    vz = np.gradient(c['avanza'])*fps+v; dt = 1/fps/6; per = lambda q, m: np.concatenate([q[-m:], q, q[:m]]) if bucle else np.concatenate([np.repeat(q[:1], m, 0), q, np.repeat(q[-1:], m, 0)])
    for h, pa, l, k_, c_, li, at in (('melena_L', 'cuello2', .30, 95, 8.5, 26, 1), ('melena_R', 'cuello2', .30, 95, 8.5, 26, 1), ('melena_P', 'cuello2', .30, 95, 9, 9, .3), ('melena_C', 'cuello2', .40, 120, 10, 7, .5), ('melena2_L', 'melena_L', .26, 60, 5.5, 34, 1), ('melena2_R', 'melena_R', .26, 60, 5.5, 34, 1), ('melena2_P', 'melena_P', .26, 60, 6, 15, .5)):
        X[h] = hijo(h, pa); y = np.degrees(np.arctan2(R[pa][:, 0, 2], R[pa][:, 2, 2])); Y = ej('y', y); rv_ = Ro.from_matrix(R[pa]@Y.transpose(0, 2, 1)).as_rotvec(); m = np.linalg.norm(rv_, axis=1); g = np.zeros(F) if h[6] == '2' or h == 'melena_C' else np.minimum(.42*m, np.radians(24)); ta = rv_*((m-g)/np.maximum(m, 1e-6))[:, None]
        q = per(X[h]+np.stack([0*t, 0*t, c['avanza']], 1), 6); ac = np.clip(np.gradient(np.gradient(q, axis=0), axis=0)[6:-6]*fps*fps, *((-26, 26) if bucle else (-13, 13))); a = ta[0, [0, 2]].copy(); w = np.zeros(2); o = np.zeros((F, 2))
        for vu in range(4 if bucle else 1):
            for f in range(F):
                f1 = (f+1) % F if bucle else min(f+1, F-1)
                for j in range(6): u = j/6; tg = ta[f, [0, 2]]*(1-u)+ta[f1, [0, 2]]*u; ay = np.clip(1+ac[f, 1]/9.8*.75, .15, 3); w = w+(-k_*ay*(a-tg)-c_*w+at*np.array([ac[f, 2]/l*.55+4.2*np.clip(vz[f], -3, 10)*(l/.3)-3.2*min(ac[f, 1], 0)*.35, -ac[f, 0]/l*.8]))*dt; a = a+w*dt
                o[f] = a
        BAL.setdefault(nom, {})[h[6:]] = [int(x) for x in np.degrees([(o-ta[:, [0, 2]])[:, 0].min(), (o-ta[:, [0, 2]])[:, 0].max()])] if h[-1] in 'LP' else 0
        li = np.radians(li); d = np.roll(o, 1, 0) if bucle else np.r_[o[:1], o[:-1]]; d = li*np.tanh((d-ta[:, [0, 2]])/li); fin = ta.copy(); fin[:, 0] += d[:, 0]; fin[:, 2] += d[:, 1]; am = np.radians(1.1 if h[6] == '2' else .8)*(bucle and v < 5); nc_ = max(1, round(T/2)); fin[:, 0] += am*np.sin(2*PI*(t/T*nc_+len(h)*.21+(h[-1] == 'R')*.3)); fin[:, 2] += am*1.6*np.sin(2*PI*(t/T*nc_-.2*(h[6] == '2')+(h[-1] == 'P')*.4)); R[h] = Ro.from_rotvec(fin).as_matrix()@Y
    M_ = np.zeros((F, len(N), 3, 4))
    for h, i in IX.items(): M_[:, i, :, :3] = R[h]; M_[:, i, :, 3] = X[h]-ap(R[h], H[h])
    M_.astype('f4').tofile(f'{D}/clip_{nom}.f4'); r = dict(n=F, fps=fps, v=v, bucle=bucle)
    if pisa is None:  # del aire al suelo
        pisa = {}
        for p in PIES: s = (c[p+'y'] < .012)&(c['cuerpo'] < .3); pisa[p] = [int(i) for i in np.where(s[1:] & ~s[:-1])[0]+1]
    ap_ = {}
    for p in PIES: e = np.r_[False, (c[p+'y'] < .013)&(np.arange(F) >= 0), False]; k = np.where(e[1:] != e[:-1])[0]; ap_[p] = [[int(a), int(b)-1] for a, b in zip(k[::2], k[1::2])]
    r['apoyo'] = ap_; r['pisa'] = pisa; r['golpe'] = None if golpe is None else int(round(golpe*fps))
    if np.abs(c['avanza']).max() > 0: r['avanza'] = [round(float(x), 3) for x in c['avanza']]
    CL[nom] = r; return X, R
CL = {}; BAL = {}
def mide_aguijon(X, R, pu):  # por cuadro: cuánto pasa la punta de la nariz, a qué altura, y lo más cerca que está la cola (con el aguijón) del centro de la cabeza
    na = X['cabeza']+ap(R['cabeza'], np.array([0, .03, .22])); ce = X['cabeza']+ap(R['cabeza'], np.array([0, .08, 0.])); js = [X[f'cola{i}'] for i in range(1, 12)]+[X['aguijon'], X['aguijon']+ap(R['aguijon'], np.array([0, .01, -.40])), pu]; c = np.stack([a*(1-u)+b*u for a, b in zip(js[:-1], js[1:]) for u in (0, .33, .67)]+[pu]); di = np.linalg.norm(c-ce, axis=2).min(0)
    print('aguijón [cuadro, delante de la nariz, altura, holgura a la cabeza]:', [(i, round(float(pu[i, 2]-na[i, 2])*1.09, 2), round(float(pu[i, 1])*1.09, 2), round(float(di[i])*1.09, 2)) for i in range(8, 34, 2)]+[(17, round(float(pu[17, 2]-na[17, 2])*1.09, 2), round(float(pu[17, 1])*1.09, 2), round(float(di[17])*1.09, 2))]); print('base de la cola', X['cola1'][17].round(3), 'cabeza', ce[17].round(3), 'nariz', na[17].round(3), 'punta local', (np.array(ME['punta'])-H['aguijon']).round(3))
def cl(t, T, **k):  # claves: canal = [(segundo, valor), ...]
    o = {}
    for n, p in k.items(): p = sorted(p); a = np.array(p, float); o[n] = Pc(a[:, 0], a[:, 1])(np.clip(t, a[0, 0], a[-1, 0])) if len(p) > 1 else np.full(len(t), a[0, 1])
    return o
def pata(p, fi, duty, A, vT, alto, cen=0., talon=38, dobla=78, posa=-10, x=0., m1=.7, sigilo=False):
    """una pata en marcha. fi: fase (0 = apoya). En el suelo retrocede a la velocidad del cuerpo: no resbala. En el aire sube enseguida, con la muñeca doblada. sigilo: se queda un momento en alto antes de posar"""
    fi = fi % 1; s = np.clip(fi/duty, 0, 1); u = np.clip((fi-duty)/(1-duty), 0, 1); en = fi < duty; m = -vT*(1-duty)*m1; w = 1-(1-u)**1.75 if sigilo else u; h0, h1, h2, h3 = 2*w**3-3*w**2+1, w**3-2*w**2+w, -2*w**3+3*w**2, w**3-w**2
    z = np.where(en, A-2*A*s, -A*h0+m*h1+A*h2+(m if not sigilo else 0)*h3); y = Pc(*np.array([(0, 0), (.13, .60), (.34, 1), (.60, .92), (.80, .60), (.90, .42), (1, 0)] if sigilo else [(0, 0), (.13, .58), (.34, 1), (.58, .84), (.82, .32), (1, 0)]).T)(u)*alto
    tl = talon*sm(.60, 1., s)+posa*sm(.30, 0, s); g = np.where(en, tl, Pc([0, .30, .62, 1], [talon, dobla, dobla*.42, posa])(u)); de = np.where(en, 0, Pc([0, .12, .30, .62, .85, 1], [16, 30, dobla*.52, 6, -12, 0])(u))
    return {p+'z': z+cen, p+'y': y+np.where(en, .018*sm(.80, 1, s), .018*(1-sm(0, .4, u))), p+'m': g, p+'d': np.where(en, 16*sm(.80, 1, s), de), p+'x': np.full_like(fi, x)}
def une(*d): o = {}; [o.update(x) for x in d]; return o
W = lambda t, T, k=1, f=0.: np.sin(2*PI*(k*t/T-f))
def toca(T, fps, **f): n = int(round(T*fps)); return {p: [int(round(x*n)) % n] for p, x in f.items()}
# ---------- quieta: respira, la cola se mece, la cara te mira ----------
QUI = dict(cad=-.030, cruz=-.065, cue=36, cab=4, a0=42, a1=214, DIz=.06, DDz=-.06, TIz=-.07, TDz=.06, DIx=.085, DDx=.090, TIx=.045, TDx=.045, arco=3)
def quieta(t, T=4.):
    k = cl(t, T, cab_r=[(0, 0), (1.3, 0), (1.75, 11), (2.9, 12), (3.4, 0), (4, 0)], par=[(0, 0), (.80, 0), (.87, 34), (.97, 34), (1.08, 0), (4, 0)])
    return {**QUI, **k, 'cruz': QUI['cruz']+.007*W(t, T, 2), 'cad': QUI['cad']+.003*W(t, T, 2, .1), 'arco': 3+1.2*W(t, T, 2, .05), 'x': .012*W(t, T), 'cab_y': 3*W(t, T, 1, .2), 'cue_y': 2*W(t, T, 1, .15), 'cab': 4+1.0*W(t, T, 2, .15), 'a0': 42+4*W(t, T, 1, .05), 'a1': 214+13*W(t, T, 1, .18), 'cr': 27+9*W(t, T, 1, .30), 'cy': 9*W(t, T, 1, .4), 'ag': 9*W(t, T, 2, .3), 'eriza': .10+.10*W(t, T, 2)}
cuece('quieta', 4., 30, quieta, True, pisa={p: [] for p in PIES})
# ---------- anda ----------
def anda(t, T=1.1, v=1.15):
    d = .64; A = v*d*T/2; f = t/T; o = {}
    for p, q, ce in (('TI', 0, .02), ('DI', .25, .03), ('TD', .5, .02), ('DD', .75, .03)): o |= pata(p, f-q, d, A, v*T, .150 if p[0] == 'D' else .125, ce, x=-.025)
    return {**o, 'cad': -.035+.012*W(t, T, 2, .02), 'cruz': -.035+.013*W(t, T, 2, .27), 'lado': 2.2*W(t, T, 1, .05), 'gui': 1.5*W(t, T, 1, .20), 'curva': 5.5*W(t, T, 1, .02), 'x': .014*W(t, T, 1, -.1), 'arco': 3+1.5*W(t, T, 2, .1), 'cue': 15+2.4*W(t, T, 2, .32), 'cab': 4+1.2*W(t, T, 2, .40), 'cab_y': 1.2*W(t, T), 'a0': 36+3*W(t, T, 2, .1), 'a1': 200+7*W(t, T, 2, .3), 'cr': 8+9*W(t, T, 1, .25), 'cy': 8*W(t, T, 1, .45), 'ag': 5*W(t, T, 2, .5)}
cuece('anda', 1.1, 30, anda, True, 1.15, pisa=toca(1.1, 30, TI=0, DI=.25, TD=.5, DD=.75))
# ---------- acecha: pegada al suelo, los omóplatos suben, la cabeza clavada ----------
def acecha(t, T=2., v=.45):
    d = .72; A = v*d*T/2; f = t/T; o = {}
    for p, q, ce in (('TI', 0, .10), ('DI', .25, .10), ('TD', .5, .10), ('DD', .75, .10)): o |= pata(p, f-q, d, A, v*T, .150 if p[0] == 'D' else .110, ce, talon=30, dobla=66, posa=-6, x=-.01, m1=.35, sigilo=True)
    return {**o, 'cad': -.235+.008*W(t, T, 2, .05), 'cruz': -.330+.008*W(t, T, 2, .3), 'lado': 2.6*W(t, T, 1, .05), 'gui': 2.0*W(t, T, 1, .2), 'curva': 7*W(t, T, 1, .02), 'x': .012*W(t, T, 1, -.1), 'arco': 5, 'cue': 43, 'cue_y': -3.5*W(t, T, 1, .12), 'cab': 2, 'ojo_p': 0, 'a0': 24+3*W(t, T, 1, .1), 'a1': 196+8*W(t, T, 1, .3), 'forma': 1.05, 'cr': 7*W(t, T, 1, .3), 'cy': 7*W(t, T, 1, .5), 'ag': 10*W(t, T, 2, .3), 'eriza': .15}
cuece('acecha', 2., 30, acecha, True, .45, pisa=toca(2., 30, TI=0, DI=.25, TD=.5, DD=.75))
# ---------- corre: galope rotatorio, dos vuelos (estirada y recogida) ----------
def corre(t, T=.55, v=9.):
    d = .19; A = v*d*T/2; f = t/T; o = {}
    for p, q, ce in (('TD', 0, .13), ('TI', .10, .06), ('DI', .43, .04), ('DD', .55, .02)): o |= pata(p, f-q, d, A, v*T, .30 if p[0] == 'D' else .24, ce, talon=52, dobla=112 if p[0] == 'D' else 95, posa=-16, x=-.05, m1=.27)
    cs = lambda k, q: np.cos(2*PI*(k*f-q))
    return {**o, 'cad': -.075+.035*cs(2, .72)+.055*cs(1, .74), 'cruz': -.095+.035*cs(2, .72)+.065*cs(1, .26), 'arco': 8+36*cs(1, .95), 'z': .04*cs(1, .4), 'lado': 3*cs(1, .1), 'gui': 2.5*cs(1, .3), 'cue': 24+9*cs(1, .62), 'cab': 1+5*cs(1, .70), 'cab_r': 1.5*cs(1, .2), 'qui': 9+4*cs(1, .5), 'a0': 22+17*cs(1, .20), 'a1': 128+22*cs(1, .42), 'forma': .9, 'cr': 6*cs(1, .3), 'cy': 5*cs(1, .5), 'ag': 14*cs(1, .6)}
cuece('corre', .55, 40, corre, True, 9., pisa=toca(.55, 40, TD=0, TI=.10, DI=.43, DD=.55))
q0 = lambda k: float(quieta(np.zeros(1)).get(k, [BASE[k]])[0]) if np.ndim(quieta(np.zeros(1)).get(k, BASE[k])) else float(quieta(np.zeros(1)).get(k, BASE[k]))
def acto(nom, T, golpe, **k):
    """gesto suelto: sale de «quieta» y vuelve a ella; las claves dan solo lo que cambia"""
    def pose(t):
        o = {}
        for n in BASE:
            b = q0(n)
            if n in k: a = [(x, b if y is None else y) for x, y in k[n]]; a = ([] if a[0][0] == 0 else [(0, b)])+a; o |= cl(t, T, **{n: a+([] if a[-1][0] >= T-1e-6 else [(T, a[-1][1])])})
            else: o[n] = b
        return o
    X, R = cuece(nom, T, 30, pose, False, 0., golpe); pu = X['aguijon']+ap(R['aguijon'], np.array(ME['punta'])-H['aguijon'])
    if nom == 'aguijon': mide_aguijon(X, R, pu)
    return X, R
_ = None
# ---------- zarpazo ----------
acto('zarpazo', 1.15, .40, z=[(.22, -.10), (.40, .20), (.60, .16), (1.15, _)], x=[(.22, .07), (.42, .03), (1.15, _)], cad=[(.22, -.13), (.42, -.06), (1.15, _)], cruz=[(.20, .05), (.30, .06), (.44, -.12), (.62, -.08), (1.15, _)], gui=[(.22, -10), (.42, 13), (.62, 7), (1.15, 0)], curva=[(.22, -16), (.44, 18), (1.15, 0)], lado=[(.24, 7), (.44, -7), (1.15, 0)], arco=[(.24, 14), (.42, -5), (1.15, _)],
     cue=[(.22, 8), (.40, 30), (1.15, _)], cue_y=[(.22, 8), (.42, -8), (1.15, _)], cab=[(.22, -6), (.42, 8), (1.15, _)], cab_r=[(.22, -8), (.42, 10), (1.15, _)], qui=[(.18, 6), (.36, 44), (.52, 36), (.75, 0), (1.15, 0)],
     DDy=[(.03, 0), (.14, .38), (.24, .72), (.33, .80), (.40, .56), (.47, .30), (.60, 0), (.76, 0), (.86, .115), (.96, .085), (1.06, 0), (1.15, 0)], DDz=[(.02, _), (.14, .06), (.24, -.02), (.33, .42), (.40, .74), (.47, .66), (.60, .36), (.76, .36), (.90, .14), (1.03, _), (1.15, _)], DDx=[(.02, _), (.24, .20), (.33, .14), (.40, -.16), (.47, -.36), (.60, -.20), (.76, -.20), (1.0, _), (1.15, _)], DDm=[(.03, 0), (.14, 60), (.24, 20), (.33, -38), (.40, -20), (.47, 30), (.60, 0), (.76, 0), (.86, 52), (.96, 22), (1.06, 0), (1.15, 0)], DDd=[(.03, 0), (.14, 55), (.24, 0), (.33, -52), (.40, -30), (.47, 20), (.60, 0), (.76, 0), (.86, 34), (.96, 6), (1.06, 0), (1.15, 0)], DDg=[(.24, 12), (.40, -34), (.60, -10), (1.15, 0)],
     a0=[(.22, 58), (.44, 30), (1.15, _)], a1=[(.24, 232), (.46, 178), (1.15, _)], cr=[(.24, 16), (.50, -20), (1.15, _)], cy=[(.3, -10), (.55, 14), (1.15, _)])
AG = (142, 199, .45, -27)   # curva de la cola en el golpe: buscada para que la punta pase 0,9 m la nariz, a la altura del pecho de un hombre, sin rozar la cabeza
# ---------- aguijón: agacha la cara, sube la grupa y la cola pasa por encima ----------
acto('aguijon', 1.2, .56, z=[(.30, -.14), (.56, .25), (.70, .24), (1.2, _)], cad=[(.30, -.12), (.54, .035), (.72, .03), (1.2, _)], cruz=[(.30, -.30), (.52, -.44), (.74, -.43), (1.2, _)], arco=[(.30, 16), (.55, 6), (1.2, _)], cue=[(.30, 44), (.50, 62), (.74, 60), (1.2, _)], cab=[(.30, 0), (.50, 12), (.74, 10), (1.2, _)], cue_y=[(.30, 0), (.50, 10), (.74, 10), (1.2, _)], cab_r=[(.30, 0), (.50, 10), (.74, 10), (1.2, _)], qui=[(.30, 0), (.50, 24), (.70, 16), (1.0, 0)],
     a0=[(.30, 66), (.42, 80), (.56, AG[0]), (.70, AG[0]-3), (.95, 66), (1.2, _)], a1=[(.30, 168), (.42, 160), (.56, AG[1]), (.70, AG[1]+3), (.95, 214), (1.2, _)], forma=[(.30, 1.2), (.42, 1.1), (.56, AG[2]), (.70, AG[2]), (.95, .8), (1.2, _)], ag=[(.30, 40), (.44, 46), (.56, AG[3]), (.70, AG[3]+8), (.95, 20), (1.2, _)], est=[(.42, 1), (.56, 1.16), (.66, 1.14), (.90, 1), (1.2, 1)], cr=[(.4, 0), (.7, 0), (1.2, _)], cy=[(.4, 0), (.7, 0), (1.2, _)], eriza=[(.35, .4), (.56, .1), (1.2, _)])
# ---------- dispara: latigazo que suelta las púas; vuelven a nacer ----------
acto('dispara', 1.6, .86, z=[(.50, .06), (.84, -.10), (1.05, -.04), (1.6, _)], cad=[(.55, -.12), (.86, .02), (1.6, _)], cruz=[(.55, .02), (.86, -.12), (1.6, _)], gui=[(.55, -4), (.9, 3), (1.6, 0)], arco=[(.55, -6), (.86, 14), (1.6, _)], cue=[(.55, 10), (.86, 32), (1.6, _)], cab=[(.55, 4), (.86, 2), (1.6, _)], qui=[(.5, 0), (.84, 16), (1.2, 0)],
     a0=[(.30, 40), (.62, 12), (.74, 22), (.86, 78), (1.0, 70), (1.25, 44), (1.6, _)], a1=[(.30, 150), (.62, 84), (.74, 88), (.86, 196), (.94, 238), (1.08, 212), (1.25, 220), (1.6, _)], forma=[(.62, 1.1), (.80, 1.5), (.90, .8), (1.6, _)], ag=[(.62, -30), (.80, -38), (.90, 30), (1.02, -14), (1.2, 8), (1.6, _)], cr=[(.4, 10), (.74, 0), (1.0, 0), (1.6, _)], eriza=[(.15, .2), (.60, 1.), (.84, 1.1), (.90, .2), (1.6, _)], puas=[(0, 1), (.845, 1), (.88, .02), (1.12, .02), (1.52, 1), (1.6, 1)])
# ---------- llama: levanta la cara y abre la boca del todo ----------
def llama(t, T=2.5):
    k = cl(t, T, cruz=[(0, QUI['cruz']), (.45, -.06), (.95, .055), (1.95, .05), (2.5, QUI['cruz'])], cad=[(0, QUI['cad']), (.95, -.11), (1.95, -.10), (2.5, QUI['cad'])], arco=[(0, 3), (.5, 8), (.95, -7), (1.95, -6), (2.5, 3)], cue=[(0, 36), (.45, 44), (.95, -4), (1.95, -3), (2.5, 36)], cab=[(0, q0('cab')), (.45, 12), (.95, -31), (1.95, -28), (2.5, q0('cab'))], qui=[(0, 0), (.42, 0), (.70, 26), (1.0, 58), (1.90, 55), (2.25, 6), (2.5, 0)], par=[(0, 0), (.5, 8), (1.0, -7), (1.9, -7), (2.5, 0)], ojo_p=[(0, 0), (1, 14), (1.9, 14), (2.5, 0)], a0=[(0, q0('a0')), (.5, 30), (1.0, 60), (1.9, 60), (2.5, q0('a0'))], a1=[(0, q0('a1')), (.5, 226), (1.0, 176), (1.9, 180), (2.5, q0('a1'))], cr=[(0, q0('cr')), (1., 0), (1.9, 0), (2.5, q0('cr'))], eriza=[(0, .1), (.9, 1.), (1.9, 1.), (2.5, .1)], z=[(0, 0), (.95, -.05), (2, -.05), (2.5, 0)])
    te = sm(.85, 1.05, t)*sm(2.05, 1.8, t); k['qui'] = k['qui']+te*2.2*np.sin(2*PI*9*t); k['cab'] = k['cab']+te*.8*np.sin(2*PI*7.3*t+1); k['cab_r'] = te*4*np.sin(2*PI*.9*(t-1)); k['cab_y'] = te*7*np.sin(2*PI*.6*(t-1)); k['cy'] = q0('cy')*(1-te)+te*7*np.sin(2*PI*6*t); k['eriza'] = k['eriza']+te*.12*np.sin(2*PI*11*t); return {**{n: q0(n) for n in BASE}, **k}
cuece('llama', 2.5, 30, llama, False, 0., 1.0)
# ---------- salta sobre la presa ----------
av = [(0, 0), (.36, 0), (.46, .42), (.86, 3.25), (1.0, 3.50), (1.3, 3.55)]
AV = Pc(*np.array(av).T)
def salta(t, T=1.3):
    a = AV(t); Q = {n: q0(n) for n in BASE}
    k = cl(t, T, cad=[(0, _0 := QUI['cad']), (.28, -.30), (.38, -.20), (.48, .10), (.64, .36), (.80, .24), (.92, -.10), (1.06, -.16), (1.3, _0)], cruz=[(0, _1 := QUI['cruz']), (.26, -.36), (.36, -.08), (.48, .42), (.64, .50), (.80, .16), (.92, -.26), (1.06, -.24), (1.3, _1)], arco=[(0, 3), (.28, 20), (.46, -20), (.62, -16), (.82, 20), (.98, 24), (1.3, 3)], z=[(0, 0), (.28, -.16), (.42, .02), (1.3, 0)], cue=[(0, 36), (.28, 46), (.46, 16), (.66, 24), (.86, 36), (1.0, 38), (1.3, 36)], cab=[(0, q0('cab')), (.28, 0), (.46, -8), (.70, 12), (.90, 8), (1.3, q0('cab'))], qui=[(0, 0), (.34, 0), (.60, 46), (.84, 58), (.94, 22), (1.15, 0), (1.3, 0)], a0=[(0, q0('a0')), (.28, 26), (.48, 4), (.70, 30), (.90, 62), (1.3, q0('a0'))], a1=[(0, q0('a1')), (.28, 186), (.50, 70), (.72, 120), (.94, 226), (1.12, 196), (1.3, q0('a1'))], cr=[(0, q0('cr')), (.4, 0), (.9, 0), (1.3, q0('cr'))])
    # delanteras: despegan, se tienden con las uñas fuera y agarran; traseras: empujan y llegan detrás. Sitio en el suelo menos lo avanzado
    for p, de, x in (('DI', 0., .02), ('DD', .02, .02)):
        z0 = q0(p+'z'); zf = 3.55+z0; r = cl(t, T, a=[(0, 0), (.28+de, 0), (.38+de, .22), (.52, .70), (.66, .88), (.78, .62), (.88+de, 0), (1.3, 0)], b=[(0, z0), (.325+de, z0), (.41+de, .62), (.52, 1.55), (.66, 2.78), (.76, 3.42), (.84+de, zf), (1.3, zf)], m=[(0, 0), (.28+de, 0), (.38+de, 66), (.54, -20), (.70, -46), (.80, -36), (.88+de, 0), (1.3, 0)], d=[(0, 0), (.28+de, 0), (.38+de, 60), (.54, -26), (.70, -58), (.80, -44), (.88+de, 0), (1.3, 0)]); k |= {p+'y': r['a'], p+'z': r['b']-a, p+'m': r['m'], p+'d': r['d'], p+'x': q0(p+'x')+.05*sm(.4, .6, t)*sm(.88, .74, t)}
    for p, de in (('TI', 0.), ('TD', .02)):
        z0 = q0(p+'z'); zf = 3.55+z0; r = cl(t, T, a=[(0, 0), (.46+de, 0), (.58+de, .34), (.72, .52), (.86, .22), (.95+de, 0), (1.3, 0)], b=[(0, z0), (.49+de, z0), (.59+de, .42), (.72, 1.50), (.84, 2.95), (.92+de, zf), (1.3, zf)], m=[(0, 0), (.30, 0), (.46+de, 58), (.60+de, 74), (.76, 40), (.95+de, -4), (1.05, 0), (1.3, 0)], d=[(0, 0), (.40, 0), (.47+de, 24), (.58+de, 70), (.76, 20), (.92, -10), (.96+de, 0), (1.3, 0)]); k |= {p+'y': r['a'], p+'z': r['b']-a, p+'m': r['m'], p+'d': r['d']}
    return {**Q, **k, 'avanza': a}
cuece('salta', 1.3, 30, salta, False, 0., .84)
# ---------- herida ----------
acto('herida', .9, None, x=[(.10, -.11), (.30, -.13), (.9, _)], z=[(.12, -.13), (.32, -.12), (.9, _)], cad=[(.12, -.10), (.30, -.17), (.9, _)], cruz=[(.12, -.12), (.28, -.22), (.9, _)], arco=[(.14, 24), (.4, 18), (.9, _)], gui=[(.12, 9), (.34, 7), (.9, 0)], curva=[(.12, 24), (.36, 16), (.9, 0)], lado=[(.12, 9), (.36, 5), (.9, 0)], cue=[(.09, -6), (.28, 44), (.9, _)], cue_y=[(.10, -20), (.36, -10), (.9, _)], cab=[(.09, -26), (.26, 20), (.9, _)], cab_y=[(.10, -36), (.36, -18), (.9, _)], cab_r=[(.10, 24), (.36, 10), (.9, _)], qui=[(.10, 40), (.30, 26), (.6, 0)], par=[(.08, 32), (.40, 28), (.6, 0)],
     DIy=[(.05, 0), (.18, .20), (.34, .16), (.48, 0), (.9, 0)], DIz=[(.05, _), (.2, .06), (.48, -.02), (.62, -.02), (.9, _)], DIm=[(.05, 0), (.2, 70), (.36, 50), (.48, 0), (.9, 0)], DId=[(.05, 0), (.2, 60), (.36, 40), (.48, 0), (.9, 0)], a0=[(.12, 70), (.36, 20), (.9, _)], a1=[(.14, 160), (.38, 240), (.9, _)], cr=[(.16, -26), (.42, 22), (.9, _)], ag=[(.16, -40), (.4, 40), (.9, _)], eriza=[(.12, .9), (.5, .6), (.9, _)])
# ---------- cae: las manos aguantan clavadas hasta que cede el codo, rueda de costado, rebota, y al final todo se posa: mejilla, hombro, cadera, patas y cola ----------
lee = lambda k, T_, n: np.concatenate([np.fromfile(f"{D}/{z['f']}.{k}", T_).reshape(-1, n) for z in ME['piezas']]); PV, SI, SW = np.c_[lee('p', 'f4', 3), np.ones(len(lee('p', 'f4', 3)))], lee('si', 'u1', 4), lee('sw', 'u1', 4)/255.; NP = np.concatenate([[z['nom']]*(os.path.getsize(f"{D}/{z['f']}.p")//12) for z in ME['piezas']]); DO = SI[np.arange(len(SI)), SW.argmax(1)]
def piel(M, m): return np.stack([np.einsum('nk,nkj,nj->n', SW[m], f[SI[m]][:, :, 1], PV[m]) for f in M.astype(float)])   # altura de cada punto, cuadro a cuadro
CO = {}
def cae(t, T=2.2):
    Q = {n: q0(n) for n in BASE}
    k = cl(t, T, cruz=[(0, QUI['cruz']), (.16, .04), (.52, -.44), (.74, -.60), (1.10, -.80), (2.2, -.80)], cad=[(0, QUI['cad']), (.30, -.06), (.70, -.24), (1.12, -.80), (2.2, -.80)], lado=[(0, 0), (.45, 4), (.74, 18), (1.12, 86), (1.24, 81), (1.42, 88), (2.2, 87)], cue_r=[(0, 0), (.55, 8), (.80, 26), (1.16, 82), (2.2, 86)], cab_r=[(0, 0), (.25, -8), (.62, 12), (.95, 50), (1.22, 92), (1.36, 80), (1.55, 86), (2.2, 88)], arco=[(0, 3), (.2, -8), (.6, 18), (1.15, 10), (1.6, 16), (2.2, 18)], curva=[(0, 0), (.7, 12), (1.2, -4), (2.2, -2)], gui=[(0, 0), (1.2, 9), (2.2, 9)], z=[(0, 0), (.5, .10), (1.1, .08), (2.2, .08)], x=[(0, 0), (.6, -.05), (1.12, -.36), (2.2, -.38)], cue=[(0, 36), (.16, -10), (.52, 40), (1.1, 26), (1.5, 22), (2.2, 24)], cab=[(0, 4), (.15, -28), (.55, 24), (1.1, 6), (1.5, 12), (2.2, 14)], cab_y=[(0, 0), (.7, 6), (1.2, 0), (2.2, 0)], cue_y=[(0, 0), (1.1, -4), (2.2, -8)], qui=[(0, 0), (.15, 46), (.55, 16), (1.14, 34), (1.35, 14), (1.75, 22), (2.2, 17)], par=[(0, 0), (.3, 12), (1.4, 16), (2.2, 21)],
           a0=[(0, q0('a0')), (.3, 70), (.8, 46), (1.25, 0), (1.5, -26), (2.2, -30)], a1=[(0, q0('a1')), (.3, 170), (.8, 176), (1.15, 128), (1.42, 34), (1.60, 10), (1.72, 22), (1.86, 16), (2.2, 17)], forma=[(0, .85), (1.2, 1.4), (1.6, .8), (2.2, .8)], cr=[(0, q0('cr')), (.9, 30), (1.3, 50), (1.62, 88), (2.2, 90)], cy=[(0, q0('cy')), (.9, 10), (1.55, 50), (1.75, 60), (2.2, 62)], ag=[(0, 0), (1.3, 40), (1.7, 8), (2.2, 6)], eriza=[(0, .1), (.3, 1), (1.3, .6), (1.7, -.55), (2.2, -.75)], rueda=[(0, 0), (.70, 0), (1.10, 1), (2.2, 1)])
    # sitio de cada pata en el mundo. DD y TD son las de abajo; DI y TI quedan arriba, se levantan con la rueda y caen después
    H_ = {p: H[('dedos_' if p[0] == 'D' else 'garra_')+PIES[p][0]] for p in PIES}
    for p, t0, t1, xf, zf, sube, tc in (('DD', .66, 1.10, .22, .62, .11, None), ('TD', .74, 1.10, .22, -.60, .10, None), ('DI', .78, 1.46, .23, .42, .40, 1.40), ('TI', .84, 1.52, .25, -.92, .46, 1.46)):
        s = PIES[p]; l = 1 if s[0] == 'L' else -1; x0, z0 = q0(p+'x'), q0(p+'z'); x1 = (xf-H_[p][0])*l; z1 = zf-H_[p][2]; y1 = .0
        k |= cl(t, T, **{p+'x': [(0, x0), (t0, x0), (t1, x1), (2.2, x1)], p+'z': [(0, z0), (t0, z0), (t1, z1), (2.2, z1)], p+'y': [(0, 0), (t0, 0), ((t0+t1)/2, sube), (t1, y1), (2.2, y1)] if tc is None else [(0, 0), (t0, 0), (1.06, sube), (1.18, sube*.92), (tc, y1), (tc+.09, .035), (tc+.17, y1), (2.2, y1)], p+'m': [(0, 0), (.30, 0), (.58, -46 if p[0] == 'D' else 6), (1.12, 34 if p[0] == 'D' else 30), (1.6, 42), (2.2, 44)], p+'d': [(0, 0), (.66, 0), (1.12, 46), (1.6, 60), (2.2, 62)]})
    for n, d in CO.items(): k[n] = np.asarray(k.get(n, np.full(len(t), Q[n])))+d
    return {**Q, **k}
en = lambda *b: np.where(np.isin(DO, [IX[h] for h in b])&~np.isin(NP, ['pelo', 'manto', 'fleco', 'oreja', 'pelusa', 'puas']))[0]; LR = lambda *b: [h+'_'+s for h in b for s in 'LR']
ZO = dict(cruz=en('torax1', 'torax2', 'cuello1', *LR('escapula', 'humero')), cad=en('pelvis', 'lumbar1', 'lumbar2', *LR('femur')), cab=en('cabeza'), **{p+'y': en(*[h+'_'+s for h in (('mano', 'dedos') if d else ('pie', 'garra'))]) for p, (s, d) in PIES.items()})
tt = np.linspace(0, 2.2, 66); bote = .035*np.sin(PI*np.clip((tt-1.14)/.20, 0, 1))+.008*np.sin(PI*np.clip((tt-1.36)/.14, 0, 1))-.014-.026*sm(1.2, 1.6, tt)-.005*np.sin(PI*np.clip((tt-1.75)/.4, 0, 1)); pega_ = sm(1.0, 1.13, tt)
for vu in range(7):
    X, R = cuece('cae', 2.2, 30, cae, False, 0., 1.13); M_ = np.fromfile(f'{D}/clip_cae.f4', 'f4').reshape(66, len(N), 3, 4); h_ = {n: piel(M_, m).min(1) for n, m in ZO.items()}
    for n in ('cruz', 'cad'): e = np.maximum(-.004-h_[n], 0)*(1-pega_)+(bote-np.minimum(h_['cruz'], h_['cad']))*pega_; CO[n] = suav(CO.get(n, 0)+e*.9, .7)
    e = np.maximum(.0-h_['cab'], 0)*(1-pega_)+(suav(np.where(tt < 1.2, .05*sm(1.2, 1.0, tt)+0, .022*np.sin(PI*np.clip((tt-1.22)/.2, 0, 1))), .5)-.022*sm(1.2, 1.5, tt)-h_['cab'])*pega_; CO['cue_y'] = suav(CO.get('cue_y', 0)+np.degrees(np.clip(e*1.3, -.2, .2)), .7)
    for p in PIES: po = sm(1.10, 1.14, tt) if p[1] == 'D' else sm(1.36, 1.46, tt); ob_ = np.zeros(66) if p[1] == 'D' else .03*np.sin(PI*np.clip((tt-1.46)/.16, 0, 1)); e = np.maximum(.002-h_[p+'y'], 0)*(1-po)+(ob_-.004-h_[p+'y'])*po; CO[p+'y'] = suav(CO.get(p+'y', 0)+e*(tt > .66), .5)
print('caída, alturas mínimas al final (cm):', {n: round(float(h[-1])*100, 1) for n, h in h_.items()}, '· lo más hundido:', {n: round(float(h.min())*100, 1) for n, h in h_.items()})
json.dump(CL, open(D+'/clips.json', 'w')); print('balanceo de la melena (grados, atrás/adelante):', BAL); print('estirón que falta (cm):', {k: v for k, v in FALLO.items() if max(v.values()) > .3}); print({k: c['n'] for k, c in CL.items()}, sum(c['n'] for c in CL.values()))
