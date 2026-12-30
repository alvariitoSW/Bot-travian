# Quién es cada uno: su cuerpo, su postura y lo que lleva encima. Se ejecuta dentro de personas.py.
CARA_SECA = {'cheek/l-cheek-volume-decr': 1, 'cheek/l-cheek-inner-decr': .7, 'cheek/l-cheek-bones-incr': .8, 'eyes/l-eye-push1-in': .7, 'eyes/l-eye-push2-in': .5, 'eyes/l-eye-bag-incr': .5, 'head/head-fat-decr': .8, 'forehead/forehead-temple-decr': .7, 'neck/measure-neck-circ-decr': .45}
SECO = {'legs/measure-thigh-circ-decr': .6, 'legs/measure-calf-circ-decr': .5, 'arms/l-upperarm-fat-decr': .6, 'arms/l-lowerarm-fat-decr': .5, 'legs/l-upperleg-fat-decr': .7, 'legs/l-lowerleg-fat-decr': .4, 'stomach/stomach-tone-incr': .5, 'torso/measure-waist-circ-decr': .5, 'hands/l-hand-fingers-diameter-decr': .5}
GARRA = (-12, 58, 46); AGARRA = (38, 62, 40)
raza = lambda c, a: dict(asian=1-c-a, caucasian=c, african=a)
def cabellera(O, n, frente=False, alto=.0, y0=0.):
    """raíces repartidas por el cuero cabelludo, con la dirección en que nace cada mechón"""
    C = O.C; ix = np.array(C['gr']['scalp']); ix = ix[C['es'][ix]]; P, N = C['P'], C['N']; c = P[ix].mean(0); r = [ix[np.argmax(P[ix, 1])]]
    d = np.linalg.norm(P[ix]-P[r[0]], axis=1)
    while len(r) < n: k = np.argmax(d); r.append(ix[k]); d = np.minimum(d, np.linalg.norm(P[ix]-P[ix[k]], axis=1))
    r = np.array(r); return P[r], N[r], c
def casco(O, h, tono, tri, cel='pelo'):
    """el pelo pegado al cráneo, del que salen los mechones"""
    C = O.C; m = -np.ones(len(C['P'])); m[C['gr']['scalp']] = 1; c = C['P'][C['gr']['scalp']].mean(0); O.capa('pelo_casco', m, h, cel, tono, lambda p0, p: np.stack([.5+np.arctan2(p[:, 0]-c[0], -(p[:, 2]-c[2]))/np.pi*.5, (C['P'][C['gr']['scalp']][:, 1].max()-p[:, 1])/.5], 1), tri, arruga=.006)
def mira_fuera(p, c, n):
    """hacia dónde nace cada mechón: hacia fuera y abajo; los de la coronilla se reparten por los lados"""
    d = (p-c)*[1, 0, 1]; l = np.linalg.norm(d, axis=1); a = np.arange(len(p))*2.4; k = (l < .035)[:, None]; d = np.where(k, np.stack([np.sin(a), a*0, -np.abs(np.cos(a))*.8-.2], 1), d/np.maximum(l, 1e-6)[:, None]); return nor(d+[0, -.12, 0]+n*.15)

def grupos(W): return [W[:, [i for i, n in enumerate(HUE) if f(n)]].sum(1) for f in (re_brazo, lambda n: 'leg' in n, lambda n: n in ('neck02', 'neck03', 'head'))]
def tubo(P, k=4., y0=.9, e=3.): return np.stack([(P[:, 0]+P[:, 2])*k % 1, (P[:, 1]-y0)*e], 1)*.6+.15
def liga(O, nom, hue, en, an, tono, tri, h=.007, cel='trapo', brillo=0.):
    """venda atada: un anillo de trapo alrededor de un brazo o una pierna"""
    C = O.C; m = C['W36'][:, [HUE.index(x) for x in hue]]; m = m.sum(1)-.55; a = C['P']-en[0]; d = nor(en[1]-en[0]); t = a@d+.012*ruido(C['P'], 30); m = np.minimum(m, an/2-np.abs(t-en[2])); q = np.zeros((len(m), 4)); q[:, 3] = brillo; O.capa(nom, m, h, cel, tono, lambda p0, p: tubo(p), tri, arruga=.005, q=q)

def vigia():
    # paje de unos veinte años, consumido; la pierna izquierda se rompió y soldó torcida
    C = cuerpo(dict(gender=1., age=.5, muscle=.34, weight=.04, proportions=.5, height=.6, race=raza(.75, .1)), {**CARA_SECA, **SECO, 'nose/nose-hump-incr': .35, 'head/head-oval': .4}, 1.80)
    posa(C, {'spine03': 3, 'spine02': 7, 'spine01': 13, 'neck01': 20, 'neck02': 18, 'neck03': 11, 'head': 5, 'clavicle.L': 10, 'clavicle.R': 10, 'shoulder01.L': 10, 'shoulder01.R': 10}, {'.L': GARRA, '.R': AGARRA}); X = C['X']; r, f = X['lowerleg01.L'], X['foot.L']
    bulto(C, r+(f-r)*.30, [.10, .17, .10], [.046, 0, .020]); bulto(C, r+[-.02, .0, .03], [.075, .075, .085], [-.024, 0, .018]); bulto(C, r+(f-r)*.64, [.08, .13, .08], [-.020, 0, -.010])
    O = Obra(C, 'vigia'); P, W = C['P'], C['W36']; br, pi, cab = grupos(W); O.ojos('ojo_velado'); O.garras(.017, (.46, .42, .34)); lino = np.array([1., .97, .92]); ny = X['neck01'][1]; ci = X['upperleg01.L'][1]
    # túnica corta: cogida en el hombro izquierdo, el derecho al aire
    bo = P[:, 1]-(ny-.135)-(P[:, 0]+.02)*1.05-.022*ruido(P, 18); m = np.minimum.reduce([(.5-br)*.12, (.3-cab)*.2, P[:, 1]-ci-.03, ny+.02-P[:, 1], -bo, .30-1.3*np.maximum(0, ruido(P*[1, .7, 1], 13, 8))]); O.capa('ropa', m, .012, 'trapo', lino*.95, lambda p0, p: np.stack([1-np.abs(np.arctan2(p[:, 0], p[:, 2]-X['spine03'][2])/np.pi), (ny+.03-p[:, 1])*1.5], 1), 640, arruga=lambda p: .003+.013*sm(ci+.12, ci+.22, p[:, 1]))
    O.falda('falda', ci+.09, .60, 'trapo', lino, 760, jir=.12, vuelo=.045, h=.012, dientes=11, xo=-.03, celd='trapo'); O.falda('falda_cinto', ci+.108, ci+.066, 'cuero', (.55, .46, .36), 150, jir=.0, vuelo=.0, h=.021, dientes=6, fil=2)
    # jirón de clámide sobre el hombro izquierdo y la espalda
    la = lambda a: .23-.06*sm(62, 85, np.degrees(a))+.42*sm(98, 142, np.degrees(a)); Q, w = O.manto('capa', np.linspace(30, 236, 22), la, 'rojo', (1., 1., 1.), 760, h=.030, fil=9, arr=.012, dientes=.10, rep=1., suelto=.9, cuello=.02, celd='rojo')
    liga(O, 'ropa_rodilla', ('upperleg02.L', 'lowerleg01.L', 'lowerleg02.L'), (r, f, .055), .15, (.85, .80, .72), 170, h=.009); e = r+(f-r)*.16+[.062, 0, .02]; d1 = O.pesos(np.array([e]*4)); L = [O.mechon(np.array([e+np.array([.012, -.03, .004])*k+[0, 0, s*.010*k] for k in range(4)]), np.array([[1, 0, .2]]*4), .026, 'trapo', .3, .2, (.85, .8, .72), .8, d1, punta=.5, gr=.3) for s in (-1, 1)]; O.junta('nudo', L)
    liga(O, 'ropa_brazo', ('lowerarm01.R', 'lowerarm02.R'), (X['lowerarm01.R'], X['wrist.R'], .15), .11, (.85, .8, .72), 110)
    # pelo hasta la mandíbula, apelmazado de arena
    are = np.array([.40, .36, .31]); casco(O, .012, are*.8, 190); Pc, Nc, c = cabellera(O, 46); fr = (Pc[:, 2] > c[2]+.045); L = O.pelo(Pc[~fr], mira_fuera(Pc, c, Nc)[~fr], (.13, .22), .040, are, pasos=4, h=.012, caida=.36, onda=.35, suelta=.6, cola=.3); L += O.pelo(Pc[fr], np.array([[np.sign(x or 1)*1.1, 0, .2] for x in Pc[fr][:, 0]]), (.11, .19), .034, are, pasos=4, h=.012, caida=.38, onda=.35, suelta=.6, cola=.2); b = P[(~C['es'] == 0)&(np.abs(P[:, 1]-c[1]-.050) < .012)&(P[:, 2] > c[2]+.03)&(np.abs(P[:, 0]) < .065)]; b = b[np.argsort(b[:, 0])][np.linspace(2, len(b)-3, 9).astype(int)]; L += O.pelo(b, np.array([[x*9, .1, 1.] for x in b[:, 0]]), (.07, .125), .030, are, pasos=3, h=.009, caida=.5, onda=.3, suelta=.5, cola=.1); O.junta('pelo', L)
    O.piel((.80, .70, .62), lambda p0, p, W: np.clip(.8+.4*ruido(p0, 6), 0, 1), 2500); O.guarda()

def alto():
    C = cuerpo(dict(gender=1., age=.5, muscle=.42, weight=.03, proportions=.55, height=.78, race=raza(.75, .1)), {**CARA_SECA, **SECO, 'arms/measure-upperarm-length-incr': .55, 'arms/measure-lowerarm-length-incr': .65, 'hands/l-hand-fingers-length-incr': .8, 'hands/l-hand-scale-incr': .2, 'head/head-rectangular': .3, 'torso/torso-scale-depth-decr': .3, 'chin/chin-height-incr': .3}, 1.94)
    posa(C, {'spine03': 3, 'spine02': 6, 'spine01': 12, 'neck01': 20, 'neck02': 20, 'neck03': 12, 'head': 5, 'clavicle.L': 8, 'clavicle.R': 8, 'shoulder01.L': 8, 'shoulder01.R': 8}, GARRA); X = C['X']
    # la piedra: sien y pómulo izquierdos hundidos
    oj = C['P'][C['gr']['helper-l-eye']].mean(0); bulto(C, oj+[.036, .034, -.030], [.040, .046, .050], [-.017, 0, -.006]); bulto(C, oj+[.022, -.034, -.004], [.036, .032, .036], [-.007, 0, -.012])
    O = Obra(C, 'alto'); P = C['P']; W = C['W36']; br, pi, cab = grupos(W); O.ojos('ojo'); O.garras(.032, (.42, .37, .29)); neg = np.array([.20, .18, .165]); rojo = np.array([1., 1., 1.]); lino = np.array([.92, .88, .82]); ny = X['neck01'][1]; ci = X['upperleg01.L'][1]
    # túnica hecha tiras: solo quedan jirones alrededor de la cintura y un tirante
    a = np.array([.115, ny-.05, 0]); b = np.array([-.15, ci+.10, 0]); dr = nor(b-a); ne = np.array([-dr[1], dr[0], 0]); r = P-a; di = r@ne; lo = r@dr; th = np.arctan2(P[:, 0], P[:, 2]-X['spine03'][2]); alt_ = ci+.23+.10*np.abs(np.sin(th*2.5+.6))+.03*ruido(P, 25); m = np.minimum.reduce([(.4-br)*.12, P[:, 1]-ci-.02, alt_-P[:, 1]]); O.capa('ropa', m, .009, 'trapo', lino*.9, lambda p0, p: np.stack([1-np.abs(np.arctan2(p[:, 0], p[:, 2]-X['spine03'][2])/np.pi), (ny+.03-p[:, 1])*1.35], 1), 420, arruga=lambda p: .002+.011*sm(ci+.12, ci+.2, p[:, 1]))
    # el jirón rojo: del hombro izquierdo a la cadera derecha, y lo que queda de la capa colgando detrás
    an = .066+.020*ruido(np.stack([lo, lo*0, r[:, 2]], 1), 16); m = np.minimum.reduce([(.45-br)*.12, (.4-cab)*.2, (.5-pi)*.2, lo+.10, .62-lo, an-np.abs(di)]); O.capa('faja', m, .020, 'rojo', rojo, lambda p0, p: np.stack([.5+(p-a)@ne*3.2, .08+((p-a)@dr+.1)*1.15], 1), 420, arruga=.009)
    xs = np.linspace(.175, .005, 8); Q, N = [], []
    for i, x in enumerate(xs): p = np.array([x, ny+.02-.25*max(0, x-.06), X['neck01'][2]-.045]); p, _ = O.fuera(p, .026); G, n = O.guia(p, [0, .1, -1], [.62, .70, .56, .74, .60, .50, .57, .40][i], .026, 9, .5); Q.append(G); N.append(n)
    Q, N = np.array(Q), np.array(N); t = np.broadcast_to(np.linspace(0, 1, 10), Q.shape[:2]); Q = Q+N*(np.sin(np.arange(8)*2.1)[:, None]*.012*t+.012*t)[..., None]; w = O.pesos(Q.reshape(-1, 3), ('upperarm', 'lowerarm', 'wrist', 'upperleg', 'head')).reshape(8, 10, 36)
    for _ in range(4): w[1:-1, 1:-1] = (w[1:-1, 1:-1]*2+w[:-2, 1:-1]+w[2:, 1:-1]+w[1:-1, :-2]+w[1:-1, 2:])/6
    w /= w.sum(-1, keepdims=True); q = np.zeros((80, 4)); q[:, 2] = (t**1.3).ravel(); O.lamina('capa_roja', Q, N, .005, 'rojo', 'rojo', (rojo*(1.05-.2*t[..., None])).reshape(-1, 3), rojo*.6, w.reshape(-1, 36), 260, np.stack(np.meshgrid(np.linspace(.02, .98, 8), np.linspace(0, 1, 10), indexing='ij'), -1), q)
    O.falda('falda', ci+.08, .655, 'trapo', lino, 800, jir=.17, vuelo=.030, h=.012, xo=.03, dientes=13, celd='trapo', col=46); O.falda('falda_cinto', ci+.10, ci+.058, 'cuero', (.5, .40, .30), 150, jir=.0, vuelo=.0, h=.021, dientes=6, fil=2)
    liga(O, 'ropa_brazo', ('lowerarm01.L', 'lowerarm02.L'), (X['lowerarm01.L'], X['wrist.L'], .20), .10, (.8, .74, .66), 110)
    # pelo ralo: pocos mechones largos y finos, con el cráneo a la vista
    Pc, Nc, c = cabellera(O, 38); fr = (Pc[:, 2] > c[2]+.045); L = O.pelo(Pc[~fr], mira_fuera(Pc, c, Nc)[~fr], (.26, .46), .022, neg, pasos=6, h=.007, caida=.32, onda=.3, suelta=1., cola=.8); L += O.pelo(Pc[fr], np.array([[np.sign(x or 1)*1.3, 0, -.25] for x in Pc[fr][:, 0]]), (.24, .40), .018, neg, pasos=6, h=.006, caida=.34, onda=.3, suelta=1., cola=.8); O.junta('pelo', L)
    O.piel((.80, .70, .62), lambda p0, p, W: np.clip(.85+.35*ruido(p0, 6), 0, 1), 2900); O.guarda()

def rastrera():
    # la nereida: mojada, melena con algas, tapada del cuello a los muslos con red vieja, piel de pez y algas
    C = cuerpo(dict(gender=0., age=.5, muscle=.52, weight=.12, proportions=.6, height=.35, cupsize=.2, firmness=.6, race=raza(.8, .1)), {**CARA_SECA, 'cheek/l-cheek-volume-decr': .7, 'arms/l-upperarm-fat-decr': .4, 'legs/l-upperleg-fat-decr': .5, 'stomach/stomach-tone-incr': .5, 'hands/l-hand-fingers-length-incr': .7, 'head/head-triangular': .3}, 1.62)
    posa(C, {'spine03': 4, 'spine02': 8, 'spine01': 14, 'neck01': 22, 'neck02': 20, 'neck03': 12, 'head': 6, 'clavicle.L': 10, 'clavicle.R': 10, 'shoulder01.L': 10, 'shoulder01.R': 10}, GARRA); O = Obra(C, 'rastrera'); X = C['X']; P = C['P']; W = C['W36']; O.ojos('ojo'); O.garras(.026, (.40, .42, .36)); neg = np.array([.125, .125, .115]); alga = np.array([.20, .25, .13])
    br, pi, cab = grupos(W); hi = X['upperleg01.L'][1]; ny = X['neck01'][1]; moj = np.zeros((len(P), 4)); moj[:, 3] = .55; m = np.minimum.reduce([(.5-br)*.12, (.3-cab)*.2, P[:, 1]-hi+.02, ny+.03+.012*ruido(P, 30)-P[:, 1]])
    O.capa('ropa', m, .011, 'red', (.95, .95, .92), lambda p0, p: np.stack([1-np.abs(np.arctan2(p[:, 0], p[:, 2]-X['spine03'][2])/np.pi), .02+(ny+.03-p[:, 1])*1.45], 1), 760, arruga=.007, q=moj)
    O.falda('falda', hi+.10, .47, 'red', (.9, .9, .86), 640, jir=.10, vuelo=.030, h=.011, dientes=11); O.falda('falda_pez', hi+.11, hi-.09, 'escamas', (.85, .9, .9), 420, jir=.10, vuelo=.020, h=.019, dientes=5, fil=5, xo=-.07); O.pz[-1]['q'][:, 3] = .85
    # piel de pez grande sobre la espalda y el hombro derecho, con su cola
    la = lambda a: .15+.26*sm(50, 150, np.abs(np.degrees((a+np.pi) % (2*np.pi)-np.pi))); Q, w = O.manto('capa', np.linspace(118, 312, 21), la, 'escamas', (.92, .96, .96), 560, h=.020, fil=8, arr=.008, dientes=.06, rep=2., caida=.42, suelto=.5, cuello=.02, brillo=.85)
    i = 7; b = Q[i, -2]; G = np.array([[[b[0]+s*(.022+.062*t**1.6), b[1]-.15*t*(1-.25*(abs(s) < .5)*t), b[2]-.012-.015*np.sin(t*3)] for t in np.linspace(0, 1, 5)] for s in np.linspace(-1, 1, 7)]); ab = np.stack(np.meshgrid(np.linspace(0, 1, 7), np.linspace(0, 1, 5), indexing='ij'), -1); q = np.zeros((35, 4)); q[:, 2] = np.tile(np.linspace(.2, .9, 5), 7); q[:, 3] = .7; O.lamina('cola', G, np.broadcast_to([0, 0, -1.], G.shape), .005, 'aleta', 'aleta', (.8, .85, .85), (.5, .55, .55), np.repeat(w[i, -2][None], 35, 0), 130, ab, q)
    # algas: cintas largas que cuelgan de los hombros y de la cadera
    L = []; z = O.z
    for a in np.radians([25, -20, 70, -62, 120, 200]): d = np.array([np.sin(a), 0, np.cos(a)]); p = O.fuera(np.array([X['neck01'][0], ny-.02, X['neck01'][2]])+d*.085, .024)[0]; G, N = O.guia(p, d+[0, .1, 0], z.uniform(.26, .46), .026, 5, .4, .3, z.uniform(0, 6)); L.append(O.mechon(G, N, z.uniform(.022, .038), 'cuero', z.uniform(0, .7), .3, alga*z.uniform(.7, 1.4), .8, O.pesos(G, ('lowerarm', 'wrist', 'upperleg', 'head')), punta=.3, gr=.22, torce=z.uniform(-.8, .8)))
    for a in np.radians([12, 60, 110, 165, 245, 320]): d = np.array([np.sin(a), 0, np.cos(a)]); k = np.argmin(np.linalg.norm(O.pz[3]['p']-np.array([d[0]*.16, hi+.02, d[2]*.13+C['ju'][15][2]]), axis=1)+9*(O.pz[3]['nom'] != 'falda')); p = O.pz[3]['p'][k]+d*.022; l = z.uniform(.20, .32); G = np.array([p+d*.022*t+np.array([.012*np.sin(t*6+a*3), -l*t, 0]) for t in np.linspace(0, 1, 5)]); L.append(O.mechon(G, np.repeat(d[None], 5, 0), z.uniform(.022, .036), 'cuero', z.uniform(0, .7), .3, alga*z.uniform(.7, 1.4), .9, O.pesos(G, ('upperarm', 'lowerarm', 'wrist')), punta=.3, gr=.22, torce=z.uniform(-.8, .8)))
    O.junta('algas', L); O.pz[-1]['q'][:, 3] = .7
    # melena larga y lacia; la de delante se pega a la cara y deja un hueco para un ojo
    casco(O, .008, neg*1.1, 170); Pc, Nc, c = cabellera(O, 48); fr = (Pc[:, 2] > c[2]+.035); L = O.pelo(Pc[~fr], mira_fuera(Pc, c, Nc)[~fr], (.36, .56), .031, neg, pasos=5, h=.008, caida=.42, onda=.10, suelta=.8, cola=.7); nl = len(L); alt_ = c[1]+.055
    for x, l, an in ((-.066, .36, .026), (-.050, .40, .026), (-.036, .34, .022), (-.022, .40, .022), (-.009, .30, .018), (.006, .37, .020), (.047, .42, .024), (.060, .36, .026), (.072, .40, .026)):
        i = np.argmin(np.linalg.norm(P-np.array([x*.8, alt_, c[2]+.075]), axis=1)+(~C['es'])*9); L += O.pelo(P[i:i+1], np.array([[x*4, .1, 1.]]), (l, l*1.05), an, neg, pasos=5, h=.010, caida=.5, onda=.08, suelta=.7, cola=.35)
    for i in (2, 9, 17, 25, nl+1, nl+7): L[i] = (*L[i][:4], np.broadcast_to(alga*1.1, L[i][4].shape).copy(), *L[i][5:])   # algas enredadas en el pelo
    O.junta('pelo', L); O.pz[-1]['q'][:, 3] = .6
    O.piel((.85, .9, .88), lambda p0, p, W: np.clip(.7+.4*ruido(p0, 6), 0, 1), 2400, 'cuerpo_n', .55); O.guarda()

def objetos():
    """lanza de 2,4 m (eje en Y, origen donde se agarra) y canto de 12 cm"""
    z = np.random.default_rng(7); y = np.array([-1.0, -.985, -.5, 0, .5, 1.0, 1.24, 1.34, 1.40]); r = np.array([.010, .017, .0185, .018, .0175, .0165, .0155, .009, .001]); k = 7; P, U, Cc = [], [], []
    for i, (a, b) in enumerate(zip(y, r)):
        o = np.array([.006*np.sin(a*3), 0, .005*np.cos(a*4)]) if abs(a) > .01 else np.zeros(3)
        for j in range(k+1): f = 2*np.pi*j/k; P.append([o[0]+b*np.cos(f)*(1+.08*np.sin(j*3+i)), a, o[2]+b*np.sin(f)]); U.append([j/k, (a+1)/2.4]); q = sm(.95, 1.2, a); Cc.append(np.array([.95, .9, .82])*(1-q)+np.array([.10, .085, .075])*q)
    I = [(i*(k+1)+j, (i+1)*(k+1)+j, i*(k+1)+j+1) for i in range(len(y)-1) for j in range(k)]+[(i*(k+1)+j+1, (i+1)*(k+1)+j, (i+1)*(k+1)+j+1) for i in range(len(y)-1) for j in range(k)]; P = np.array(P); I = np.array(I); n = normales(P, I); n[::k+1] = n[k::k+1] = nor(n[::k+1]+n[k::k+1]); U = np.array(U); esc('lanza', P, I, n, uv('madera', U[:, 0], U[:, 1]), np.array(Cc))
    import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); P = np.array([v.co for v in bm.verts]); I = np.array([[v.index for v in f.verts] for f in bm.faces]); P = P*(1+.22*ruido(P, 1.3, 4))[:, None]*[.06, .036, .046]; n = normales(P, I); f = np.arctan2(n[:, 2], n[:, 0]); esc('piedra', P, I, n, uv('piedra', .5+P[:, 0]*7, .5+P[:, 2]*7), np.ones((len(P), 3))*(.9+.15*ruido(P, 40)[:, None]))
def esc(k, P, I, n, u, c):
    if np.cross(P[I[0, 1]]-P[I[0, 0]], P[I[0, 2]]-P[I[0, 0]])@n[I[0, 0]] < 0: I = I[:, ::-1]
    for e, a in dict(p=P.astype('f4'), n=n.astype('f4'), u=u.astype('f4'), c=c.astype('f4'), q=np.zeros((len(P), 4), 'f4'), i=I.astype('u4')).items(): a.tofile(f'{SAL}/{k}.{e}')
objetos()
for n in SOLO: globals()[n]()
