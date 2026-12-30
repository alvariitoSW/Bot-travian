# Le pone alas al cuervo: python3 vuela.py <carpeta datos de origen (cuervo.json/.bin de pasa.mjs)> <carpeta de salida>
# El cuervo de Fur Loop trae las alas pegadas al cuerpo. Aquí se añaden dos alas abiertas, pluma a pluma, con sus huesos, y cuatro movimientos:
# despega, aletea, planea y posa. Posado, las alas nuevas encogen a cero dentro del cuerpo. También saca cuervo_lejos: la silueta, con las mismas alas en 150 triángulos.
# Todo dibujado y calculado aquí (propio); el cuerpo sigue siendo de Fur Loop y Quaternius, CC0.
import json, sys, numpy as np
DE, A = sys.argv[1:3]; PI = np.pi; rad = np.radians
J0 = json.load(open(DE+'/cuervo.json')); B0 = open(DE+'/cuervo.bin', 'rb').read(); g = J0['g']['cuervo']; H = list(J0['huesos']); PAD = list(J0['padres']); JU = [list(map(float, j)) for j in J0['junta']]; nh0 = len(H)
lee = lambda t, o, n: np.frombuffer(B0, t, n, o).copy(); n = g['n']
P = lee('<u2', g['p'], n*4).reshape(-1, 4)[:, :3]*np.array(g['e'])+np.array(g['mi']); N = lee('i1', g['nn'], n*4).reshape(-1, 4)[:, :3]/127.; U = lee('<u2', g['u'], n*2).reshape(-1, 2)*g['us']+g['u0']; Q = lee('u1', g['q'], n*4).reshape(-1, 4); SI = lee('u1', g['si'], n*4).reshape(-1, 4); SW = lee('u1', g['sw'], n*4).reshape(-1, 4); I = lee('<u2', g['i'], g['t']*3).reshape(-1, 3).astype(int); C = np.full((n, 4), 255, 'u1')
# ---- el esqueleto del ala izquierda, abierta: x hacia fuera, z hacia delante ----
S_, E_, W_, T_ = [np.array(v) for v in ((.046, .232, .052), (.150, .236, -.004), (.285, .238, .052), (.372, .236, .034))]
PLU = []   # (raíz, ángulo desde atrás hacia fuera, largo, ancho, tramo: 1 húmero, 2 antebrazo, 3 mano, orden 0..1)
for i in range(3): PLU.append((S_+(E_-S_)*(.35+.25*i)+[0, 0, -.012], -12+3*i, .150+.006*i, .046, 1, i/2))
for i in range(8): t = (i+.3)/8; PLU.append((E_+(W_-E_)*t+[0, 0, -.010], -4+12*t, .172+.010*np.sin(PI*t), .040, 2, t))
LP = [.205, .225, .245, .262, .275, .280, .272, .245, .200, .150]
for i in range(10): t = i/9; PLU.append((W_+(T_-W_)*(.04+.96*t)+[0, 0, -.006*(1-t)], 12+66*t**1.12, LP[i], .040-.010*t, 3, t))
LADOS = ('L', 'R'); nom = lambda k, l: f'{k}_{l}'
for l in LADOS:
    m = np.array([1 if l == 'L' else -1, 1, 1])
    for k, p, pa in (('ala1', S_, 'raiz'), ('ala2', E_, 'ala1_'+l), ('ala3', W_, 'ala2_'+l)): H.append(nom(k, l)); PAD.append(pa); JU.append((p*m).round(4).tolist())
    for i, f in enumerate(PLU): H.append(f'pluma{i}_{l}'); PAD.append(f'ala{f[4]}_{l}'); JU.append((f[0]*m).round(4).tolist())
TIM = [(np.array([.011*(i-3), .150+.003*(3-abs(i-3)), -.165]), 5.2*(i-3), .225-.014*abs(i-3)) for i in range(7)]   # la cola: siete plumas en cuña
for i, (r, an, L) in enumerate(TIM): H.append(f'timon{i}'); PAD.append('cola1'); JU.append(r.round(4).tolist())
IX = {h: i for i, h in enumerate(H)}; nh = len(H)
# ---- la malla de las alas ----
k_ = np.argmin(np.abs(P-[.055, .24, -.05]).sum(1)); uv0 = U[k_]; V = dict(P=[], N=[], U=[], C=[], SI=[], SW=[], I=[]); base = n; OSC = .2; PASO = .006   # la piel, casi quieta: un trozo pequeño de plumón oscuro, pero con pendiente, que el relieve la necesita
def punto(p, nn, w, col):
    V['P'].append(p); V['N'].append(nn); V['U'].append(uv0+np.array([p[0], p[2]])*PASO); V['C'].append([int(col*OSC)]*3+[255]); w = sorted(w, key=lambda x: -x[1])[:4]; w += [(0, 0)]*(4-len(w)); V['SI'].append([a for a, _ in w]); s = sum(b for _, b in w); q = [int(round(b/s*255)) for _, b in w]; q[0] += 255-sum(q); V['SW'].append(q); return base+len(V['P'])-1
def tri(a, b, c, inv): V['I'].append((a, c, b) if inv else (a, b, c))
def ala(l):
    sg = 1 if l == 'L' else -1; m = np.array([sg, 1, 1]); inv = sg < 0
    for i, (r, an, L, w, tr, o) in enumerate(PLU):   # cada pluma: cañón algo alto, punta redonda, y un pelo más baja que la de dentro
        d = np.array([np.sin(rad(an)), 0, -np.cos(rad(an))]); q = np.array([d[2], 0, -d[0]])*-1; h = IX[f'pluma{i}_{l}']; fil = []
        for t, a in ((0, .55), (.35, .92), (.72, 1.), (.92, .74), (1., .18)):
            c = r+d*L*t+[0, .004*np.sin(PI*t)-.0011*(i % 2)-.012*t*t, 0]; y = 1-.5*a*0; fil.append([punto((c+q*w*.5*a*s+[0, -.0035*abs(s), 0])*m, np.array([-s*.25, .97, 0])*m, [(h, 1)], int(255*(.80+.12*(i % 3)/2+.08*(s == 0)))) for s in (-1, 0, 1)])
        for a, b in zip(fil, fil[1:]):
            for k in (0, 1): tri(a[k], b[k], a[k+1], inv); tri(a[k+1], b[k], b[k+1], inv)
    cam = [S_+[-.02, 0, 0], S_, S_+(E_-S_)*.55, E_, E_+(W_-E_)*.5, W_, W_+(T_-W_)*.55, T_+[.012, 0, 0]]; cu = [.100, .100, .098, .100, .092, .074, .052, .012]; gr = [.020, .019, .016, .014, .012, .010, .008, .003]; ws = [[(1, 1)], [(1, 1)], [(1, 1)], [(1, .5), (2, .5)], [(2, 1)], [(2, .5), (3, .5)], [(3, 1)], [(3, 1)]]; fil = []
    for c, e, h, w in zip(cam, cu, gr, ws):   # el brazo con sus coberteras: un perfil de ala, grueso delante y fino detrás
        fil.append([punto((c+[0, h*y, .020*min(1, e/.05)+(-e-.020*min(1, e/.05))*x])*m, np.array([0, ny, nz])*m, [(IX[f'ala{b}_{l}'], v) for b, v in w], 225) for x, y, ny, nz in ((0, 0, 0, 1), (.12, .75, .8, .6), (.42, .72, 1, -.1), (1, .10, 1, -.2), (.42, -.35, -1, 0), (.12, -.45, -.8, .6))])
    for a, b in zip(fil, fil[1:]):
        for k in range(6): k2 = (k+1) % 6; tri(a[k], a[k2], b[k], inv); tri(b[k], a[k2], b[k2], inv)
for l in LADOS: ala(l)
for i, (r, an, L) in enumerate(TIM):
    fil = []
    for t_, a in ((0, .5), (.4, .9), (.85, 1.), (1., .45)):
        ca, sa = np.cos(rad(an)), np.sin(rad(an)); fil.append([punto(r+np.array([sa*L*t_, -.19*L*t_-.0012*abs(i-3), -ca*L*t_])+np.array([ca, 0, sa])*.021*a*s, np.array([-s*.2, .97, -.18]), [(IX[f'timon{i}'], 1)], int(255*(.82+.1*(i % 2)+.08*(s == 0)))) for s in (-1, 0, 1)])
    for a, b in zip(fil, fil[1:]):
        for k in (0, 1): tri(a[k], b[k], a[k+1], False); tri(a[k+1], b[k], b[k+1], False)
# ---- cuentas de matrices: del reposo a la postura, 4×4 ----
def RX(a): c, s = np.cos(rad(a)), np.sin(rad(a)); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def RY(a): c, s = np.cos(rad(a)), np.sin(rad(a)); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def RZ(a): c, s = np.cos(rad(a)), np.sin(rad(a)); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def en(j, R, a=None): M = np.eye(4); M[:3, :3] = R; j = np.array(j); M[:3, 3] = (j if a is None else np.array(a))-R@j; return M
sm = lambda a, b, x: (lambda u: u*u*(3-2*u))(np.clip((x-a)/(b-a), 0, 1)); mez = lambda a, b, t: a+(b-a)*t; ES = np.diag([-1., 1, 1, 1])
CI = (14, 80, .034, -.035, .02)   # plegada, pegada al costado: caída hacia la cola, canto hacia abajo, y lo que se separa del cuerpo
PLEG = dict(b1=74, b2=-66, b3=96)   # plegada: el codo atrás, la muñeca delante y la mano otra vez atrás
def pon_ala(M, MR, l, el=0, tw=0, s=1., e2=0, e3=0, abre=0, ptw=0, ta=1., atras=0, pega=1.):
    """el = sube o baja; tw = inclina el borde de delante; s = 1 abierta, 0 plegada; e2, e3 = doblan antebrazo y mano hacia arriba; abre = separa las primarias; ptw = las gira sobre su cañón; ta = tamaño"""
    f = 1-s; b1, b2, b3 = PLEG['b1']*sm(0, 1, f)+atras, PLEG['b2']*sm(0, 1, f)+atras, PLEG['b3']*sm(0, 1, f)*(.35+.65*f)+atras
    h_ = sm(.45, 1, f)*pega; F = en(S_, RX(-CI[0]*h_)@RZ(el-CI[1]*h_)@RX(tw)@(np.eye(3)*ta), S_+np.array([CI[2], CI[3], CI[4]])*h_); D = np.eye(4) if l == 'L' else ES; cu = {}
    p = lambda G, x: (G@np.append(x, 1))[:3]; g1 = F@en(S_, RY(b1)); e_ = p(np.linalg.inv(F)@g1, E_); g2 = F@en(e_, RZ(e2))@en(E_, RY(b2), e_); w_ = p(np.linalg.inv(F)@g2, W_); g3 = F@en(e_, RZ(e2))@en(p(np.linalg.inv(F@en(e_, RZ(e2)))@g2, W_), RZ(e3)@RX(-ptw*.4))@en(W_, RY(b3), p(np.linalg.inv(F@en(e_, RZ(e2)))@g2, W_)); cu = {1: (g1, b1), 2: (g2, b2), 3: (g3, b3)}
    for k, j_ in ((1, S_), (2, E_), (3, W_)): M[IX[f'ala{k}_{l}']] = MR@D@cu[k][0]@en(j_, np.eye(3)*(1-.75*h_))@D   # plegada, el brazo se mete bajo las coberteras del cuerpo y quedan las plumas
    for i, (r, an, L, w, tr, o) in enumerate(PLU):   # la pluma va con su tramo, pero apunta adonde toca: hacia atrás cuando el ala se cierra, en abanico cuando se abre
        G, b = cu[tr]; quiere = mez(an+(abre*(o-.35) if tr == 3 else 0), mez(-4, 5, o)-6, sm(.05, .95, f))+atras; d = np.array([np.sin(rad(an)), 0, -np.cos(rad(an))]); K = np.array([[0, -d[2], d[1]], [d[2], 0, -d[0]], [-d[1], d[0], 0]]); th = rad(ptw*(.3+.7*o) if tr == 3 else 0); X = np.eye(3)+np.sin(th)*K+(1-np.cos(th))*K@K
        M[IX[f'pluma{i}_{l}']] = MR@D@G@en(r, RY(-(quiere-an)+b*-1+0)@X if False else RY(-b)@RY(-(quiere-an))@X)@D
def postura(y=0, z=0, cab=0, cuello=0, cola=0, abanico=1., patas=(0, 0, 0), alas={}, rol=0, x=0, fino=1.):
    """cab = cabeceo del cuerpo (+ hacia arriba); patas = fémur, tibia, garra"""
    M = np.tile(np.eye(4), (nh, 1, 1)); R0 = np.eye(4); R0[:3, 3] = [x, y, z]; R = R0@en((0, .20, 0), RZ(rol)@RX(-cab)); M[IX['raiz_']] = R; M[IX['raiz']] = R@en((0, .20, 0), np.diag([1-.17*fino, 1-.15*fino, 1+.05*fino])); a = R   # en vuelo el cuerpo se afina: las alas ya no van plegadas encima
    for k in ('cuello1', 'cuello2', 'cabeza'): a = a@en(JU[IX[k]], RX(cuello/3)); M[IX[k]] = a
    G = R@en(JU[IX['cola1']], RX(-cola)); M[IX['cola1']] = G@en(JU[IX['cola1']], np.diag([mez(1, .8, sm(1, 1.5, abanico)), 1, 1]))
    for i, (r_, an, L) in enumerate(TIM): M[IX[f'timon{i}']] = G@en(r_, RY(-an*(1-1.0*1)-(-an)*0-((abanico-1)*an*2.1 if abanico > 1 else 0)+(an if abanico <= 1 else an*(1-sm(1, 1.3, abanico))))@(np.eye(3)*float(np.clip(sm(1., 1.12, abanico), .02, 1))))
    for l in LADOS:
        a = R
        for k, v in zip(('femur', 'tibia', 'garra'), patas): a = a@en(JU[IX[f'{k}_{l}']], RX(v)); M[IX[f'{k}_{l}']] = a@en(JU[IX[f'femur_{l}']], np.eye(3)*(1-.38*fino)) if k == 'femur' else a
        w = dict(alas); w.update(w.pop(l, {})); w.pop('R' if l == 'L' else 'L', None); pon_ala(M, R, l, **w)
    return M
RECOGE = (84, 14, 40)
def golpe(u, am=1., alto=8):   # una batida, u de 0 a 1: arriba en 0; baja abierta y con fuerza en poco más de la mitad, sube con la muñeca doblada y las primarias giradas
    b = .54; f = np.where(u < b, .5*u/b, .5+.5*(u-b)/(1-b)); el = alto+39*am*np.cos(2*PI*f); sub = np.sin(PI*np.clip((u-b)/(1-b), 0, 1)); baj = np.sin(PI*np.clip(u/b, 0, 1))
    return dict(el=float(el), tw=float(13*baj-12*sub), s=float(1-.46*sub**1.1), e2=float(7*baj-9*sub+4), e3=float(13*baj-27*sub*am+3), abre=float(9*baj-8*sub), ptw=float(-10*baj+30*sub), atras=float(-9*baj+5*sub)), float(baj), float(sub)
CL = {}
def cuece(nombre, T, fps, f, **k): F = int(round(T*fps)); CL[nombre] = (np.array([postura(**f(i/fps)) for i in range(F)]), fps, k)
GOL = (1., .86, 1.10, .93)
def aletea(t, T=.30):
    k = int(t/T+1e-6) % 4; u = (t/T) % 1; am = mez(GOL[k], GOL[(k+1) % 4], sm(.4, 1, u)); al, b, s = golpe(u, am); w = 2*PI*t/(4*T); return dict(y=.027*am*np.sin(2*PI*(u-.12)), z=.012*np.sin(2*PI*(u-.3)), cab=2.5+4.2*am*np.sin(2*PI*(u+.1))+1.2*np.sin(w), cuello=9-5.0*am*np.sin(2*PI*(u+.1)), cola=-2+5*np.sin(2*PI*(u-.15)), abanico=1.25+.12*np.sin(w+1), patas=RECOGE, rol=2.4*np.sin(w+.6), alas=dict(L=dict(al, el=al['el']+1.8*np.sin(w)), R=dict(al, el=al['el']-1.8*np.sin(w))))
cuece('aletea', 1.20, 60, aletea, bucle=True, aire=1)
def planea(t, T=4.):
    o = lambda n_, f=0: np.sin(2*PI*(n_*t/T+f)); w = lambda q: dict(el=9+3.4*o(1)+q*4.2*o(2, .2)+1.6*o(3, .4), e2=3, e3=7+2.*o(2, .1), tw=1.5+q*3.0*o(2, .3), s=1, abre=13+2*o(1, .3), ptw=-5, atras=-5+2*o(1, .6)); return dict(y=.02*o(1), cab=2+1.2*o(1, .2), cuello=8+5*o(1, .5), cola=-3+3*o(2, .15), abanico=1.75+.15*o(1, .4), patas=RECOGE, rol=4.*o(2, .25), alas=dict(L=w(1), R=w(-1)))
cuece('planea', 4., 15, planea, bucle=True, aire=1)
SUBE, VA = .85, 1.85
def despega(t0):
    t = max(0., t0-.09)   # se agacha con las alas subiendo, salta, y tres batidas muy hondas
    ag = np.sin(PI*np.clip(t0/.31, 0, 1))**.9; sa = sm(.15, .26, t); u = max(0., t-.17); y = -.080*ag+(1.05*u-.10*u*u if u else 0)*SUBE/.9; z = -.012*ag+VA*(u/.89)**1.25; f = sm(.02, .19, t)
    if t < .19: al = dict(el=mez(0, 58, f), s=mez(0, 1, sm(.02, .16, t)), e2=8*f, e3=-14*np.sin(PI*f)+5*f, tw=-8*f, abre=8*f, ptw=0)
    else:
        TT = (.19, .47, .76, 1.06); k = min(2, sum(t >= x for x in TT[1:])); al, b, s = golpe(min(.9999, (t-TT[k])/(TT[k+1]-TT[k])), (1.25, 1.15, 1.03)[k], (12, 10, 8)[k])
        e = np.exp(-(t-.19)/.03); al = {q: v*(1-e)+dict(el=58, s=1, e2=8, e3=5, tw=-8, abre=8, ptw=0, atras=0)[q]*e for q, v in al.items()}
    ex = sm(.14, .24, t)*(1-sm(.40, .70, t)); r = sm(.40, .74, t); return dict(y=y, z=z, cab=-10*ag+36*sm(.12, .30, t)-30*sm(.45, 1.06, t), cuello=10*ag-14*sm(.12, .3, t)*0+mez(0, 6, sm(.3, 1, t))+22*sm(.12, .30, t)*(1-sm(.45, 1.06, t)), cola=-14*sa*(1-sm(.5, 1.06, t))-2, abanico=1+1.2*sa-1.0*sm(.4, 1.06, t), patas=tuple(mez(a, b_, r) for a, b_ in zip((30*ag+34*ex, -56*ag-4*ex, 26*ag+58*ex), RECOGE)), alas=al, fino=sm(.15, .5, t))
cuece('despega', 1.15, 60, despega, bucle=False, aire=1)
ENTRA = (0, .62, -1.75)
def posa(t):   # llega planeando, se encabrita, frena con tres batidas cortas, echa las patas, toca en 0,80 y pliega
    v = np.clip(t/.80, 0, 1); k = (1-v)**1.7; y = ENTRA[1]*(1-v)**1.35+.05*np.sin(PI*v)*(1-v)-.085*np.sin(PI*np.clip((t-.77)/.34, 0, 1))**.8; z = ENTRA[2]*k; pi_ = sm(.05, .50, t)*(1-sm(.66, .92, t)); pl = sm(.84, 1.18, t)
    if t < .22: al = dict(el=mez(9, 44, sm(0, .22, t)), tw=mez(1, -16, sm(0, .22, t)), s=1, e2=3, e3=7, abre=13, ptw=-5, atras=-5)
    else:
        TT = (.22, .42, .61, .80); j = sum(t >= x for x in TT[1:]); al, b, s = golpe(min(.9999, (t-TT[min(j, 2)])/(TT[min(j, 2)+1]-TT[min(j, 2)])), .72, 24); al['tw'] -= 14; al['atras'] -= 8
        e = np.exp(-(t-.22)/.03); al = {q: x*(1-e)+dict(el=44, tw=-16, s=1, e2=3, e3=7, abre=13, ptw=-5, atras=-5)[q]*e for q, x in al.items()}
        if t > .80: a1 = dict(golpe(0., .72, 24)[0]); al = {q: mez(x, dict(el=0, s=0).get(q, 0), sm(.80, 1.14, t) if q != 's' else sm(.82, 1.18, t)) for q, x in a1.items()}
    r = sm(.18, .52, t); fl = np.sin(PI*np.clip((t-.79)/.26, 0, 1)); q = 1-sm(.62, .86, t); return dict(y=y, z=z, cab=2+44*pi_-2*sm(.8, 1., t)-7*fl, cuello=8*(1-r)+30*pi_+7*fl, cola=-3+-22*pi_*-1*-1, abanico=1.75-.75*sm(.90, 1.24, t)+.5*pi_, patas=tuple(mez(mez(a, b_, r), c_, 1-q) for a, b_, c_ in zip(RECOGE, (-34+44, 6, -30), (22*fl, -40*fl, 18*fl))), alas=al, fino=1-sm(.85, 1.2, t))
cuece('posa', 1.30, 60, posa, bucle=False, aire=1)
# los pies no resbalan ni se hunden: mientras apoyan, el cuerpo entero se corre para que las garras se queden donde están posadas
sk = [q for q in range(n) if SI[q, 0] in [H.index(f'garra_{l}') for l in LADOS]]
def garras(M): return np.einsum('fqwij,qw,qj->fqi', M[:, SI[sk]], SW[sk]/255., np.append(P[sk], np.ones((len(sk), 1)), 1))
z0 = P[sk][:, 2].mean(); y0 = P[sk][:, 1].min()
for k, pe in (('despega', lambda t: 1-sm(.26, .34, t)), ('posa', lambda t: sm(.55, .80, t))):
    M = CL[k][0]; Y = garras(M); t = np.arange(len(M))/60; w = pe(t); M[:, :, 1, 3] += (w*(y0-Y[:, :, 1].min(1)))[:, None]; M[:, :, 2, 3] += (w*(z0-Y[:, :, 2].mean(1)))[:, None]; Y = garras(M); print(k, 'garras, cm', [f'{100*y:.1f}' for y in Y[::5, :, 1].min(1)], 'z', [f'{100*y:.1f}' for y in Y[::5, :, 2].mean(1)])
# el camino sale del movimiento y va aparte (via: alto y avance por cuadro), para que quien lo use mueva al animal y los fundidos no den tirones
for k in ('despega', 'posa'):
    M = CL[k][0]; c = np.einsum('fij,j->fi', M[:, IX['raiz_']], [0, .2, 0, 1])[:, :3]-[0, .2, 0]; M[:, :, :3, 3] -= c[:, None]; CL[k][2]['via'] = [round(float(x), 4) for x in c[:, 1:].ravel()]
# ---- guardar ----
r7 = lambda x: float('%.7g' % x); K = {k: (np.array(v) if k != 'I' else np.array(v, int)) for k, v in V.items()}
P2 = np.vstack([P, K['P']]); N2 = np.vstack([N, K['N']]); N2 /= np.linalg.norm(N2, axis=1)[:, None]+1e-9; U2 = np.vstack([U, K['U']]); C2 = np.vstack([C, K['C']]).astype('u1'); SI2 = np.vstack([SI, K['SI']]).astype('u1'); SW2 = np.vstack([SW, K['SW']]).astype('u1'); Q2 = np.vstack([Q, np.tile(Q[k_], (len(K['P']), 1))]).astype('u1'); I2 = np.vstack([I, K['I']])
def guarda(nombre, P, N, U, C, Q, SI, SW, I, H, PAD, JU, clips, extra=''):
    B = bytearray(); n = len(P)
    def mete(a): o = len(B); B.extend(a.tobytes()); B.extend(b'\0'*(-len(B) % 4)); return o
    mi, ma = P.min(0), P.max(0); e = (ma-mi)/65535; u0 = float(U.min()); us = max(1e-9, float(U.max())-u0)/65535; p4 = np.zeros((n, 4), '<u2'); p4[:, :3] = np.round((P-mi)/e); n4 = np.zeros((n, 4), 'i1'); n4[:, :3] = np.round(N*127)
    G = dict(n=n, t=len(I), mi=[r7(x) for x in mi], e=[r7(x) for x in e], p=mete(p4), nn=mete(n4), u=mete(np.round((U-u0)/us).astype('<u2')), u0=r7(u0), us=r7(us), c=mete(C), cm=1, q=mete(Q), si=mete(SI), sw=mete(SW), i=mete(I.astype('<u2'))); a = {}
    for k, (M, fps, x) in clips.items(): a[k] = dict(n=len(M), fps=r7(fps), v=x.get('v', 0), bucle=x['bucle'], k=mete(M[:, :, :3, :].reshape(len(M), -1).astype('<f2')), **{q: v for q, v in x.items() if q not in ('v', 'bucle')})
    json.dump(dict(huesos=H, padres=PAD, junta=JU, origen=J0['origen']+extra, g={nombre: G}, a=a), open(f'{A}/{nombre}.json', 'w'), separators=(',', ':')); open(f'{A}/{nombre}.bin', 'wb').write(B); print(nombre, n, 'puntos', len(I), 'triángulos', len(H), 'huesos', len(B)//1024, 'KB', {k: len(v[0]) for k, v in clips.items()})
VI = {}; PLE = np.tile(np.eye(4), (nh, 1, 1)); ALAS = [i for i, h in enumerate(H) if h.startswith(('ala', 'pluma'))]
for l in LADOS: pon_ala(PLE, np.eye(4), l, s=0, el=0)
for k, a in J0['a'].items():   # los movimientos de antes, a la mitad de cuadros, con las mismas alas plegadas sobre el costado
    M = np.frombuffer(B0, '<f2', a['n']*nh0*12, a['k']).reshape(a['n'], nh0, 3, 4).astype(float); M = M[::2] if a['n'] % 2 == 0 and k != 'anda' else M; R = np.zeros((len(M), nh, 4, 4)); R[:, :, 3, 3] = 1; R[:, :nh0, :3] = M; r = R[:, H.index('raiz')]
    for h in ALAS: R[:, h] = r@PLE[h]
    for i, (r_, an, L) in enumerate(TIM): R[:, IX[f'timon{i}'], :3, 3] = np.einsum('fij,j->fi', R[:, H.index('cola1')], np.append(r_, 1))[:, :3]
    VI[k] = (R, a['fps']*len(M)/a['n'], dict(v=a['v'], bucle=True))
guarda('cuervo', P2, N2, U2, C2, Q2, SI2, SW2, I2, H, PAD, JU, {**VI, **CL}, ' + alas propias')
# ---- la silueta: cuerpo de cinco anillos, y cada ala en cuatro tramos con dedos ----
V = dict(P=[], N=[], U=[], C=[], SI=[], SW=[], I=[]); base = 0; uv0 = np.array([.5, .5]); PASO = .5; OSC = 1; L_ = ['raiz_', 'raiz', 'cabeza', 'cola1']+[f'{a}_{l}' for l in LADOS for a in ('ala1', 'ala2', 'ala3', 'pluma12', 'pluma15', 'pluma17', 'pluma20')]; VX = {h: i for i, h in enumerate(L_)}; IX_ = IX; fil = []
for z, y, r, h in ((.255, .335, .004, 'cabeza'), (.17, .335, .030, 'cabeza'), (.09, .265, .058, 'raiz'), (-.03, .20, .062, 'raiz'), (-.15, .155, .030, 'raiz')): fil.append([punto(np.array([r*np.cos(a), y+r*np.sin(a), z]), np.array([np.cos(a), np.sin(a), 0]), [(VX[h], 1)], 255) for a in np.arange(5)/5*2*PI+PI/2])
for a, b in zip(fil, fil[1:]):
    for k in range(5): k2 = (k+1) % 5; tri(a[k], a[k2], b[k], False); tri(b[k], a[k2], b[k2], False)
c = [punto(np.array(p), np.array([0, 1., 0]), [(VX['cola1'], 1)], 255) for p in ((-.022, .16, -.14), (.022, .16, -.14), (-.045, .118, -.34), (.045, .118, -.34), (0, .115, -.355))]; tri(c[0], c[2], c[1], 0); tri(c[1], c[2], c[3], 0); tri(c[2], c[4], c[3], 0)
for l in LADOS:
    m = np.array([1 if l == 'L' else -1, 1, 1]); inv = l == 'R'; po = lambda p, h: punto(np.array(p)*m, np.array([0, 1., 0]), [(VX[f'{h}_{l}'], 1)], 255); u = [PLU[0][0]+np.array([-.03, 0, -.15]), PLU[3][0]+np.array([0, 0, -.165]), PLU[10][0]+np.array([.02, 0, -.17])]
    a = [po(S_+[-.02, 0, .02], 'ala1'), po(E_+[0, 0, .02], 'ala1'), po(W_+[0, 0, .016], 'ala2'), po(T_+[.012, 0, .008], 'ala3')]; d = [po(u[0], 'ala1'), po(u[1], 'ala2'), po(u[2], 'ala2')]
    for i in range(2): tri(a[i], d[i], a[i+1], inv); tri(a[i+1], d[i], d[i+1], inv)
    for i in (12, 15, 17, 20):
        r, an, L, w, tr, o = PLU[i]; dr = np.array([np.sin(rad(an)), 0, -np.cos(rad(an))]); q = np.array([-dr[2], 0, dr[0]]); k = f'pluma{i}'; b_ = [po(r-q*w*1.0, k), po(r+q*w*1.0, k), po(r+dr*L*.75-q*w*1.0, k), po(r+dr*L*.75+q*w*.8, k), po(r+dr*L, k)]; tri(b_[0], b_[2], b_[1], inv); tri(b_[1], b_[2], b_[3], inv); tri(b_[2], b_[4], b_[3], inv)
    tri(a[2], d[2], a[3], inv)
K = {k: np.array(v) for k, v in V.items()}; sel = [IX[h] for h in L_]; PL = [p if p in VX else ('raiz' if p else None) for p in (PAD[i] for i in sel)]
guarda('cuervo_lejos', K['P'].astype(float), K['N'].astype(float), K['U'].astype(float), K['C'].astype('u1'), np.tile(np.array([0, 215, 0, 0], 'u1'), (len(K['P']), 1)), K['SI'].astype('u1'), K['SW'].astype('u1'), K['I'].astype(int), L_, PL, [JU[i] for i in sel], {k: (CL[k][0][:, sel], CL[k][1], CL[k][2]) for k in ('aletea', 'planea')}, ' + silueta propia')
from PIL import Image
im = Image.open(A+'/cuervo_c.webp').convert('RGB'); u = [int(v*s) % s for v, s in zip(U[k_], im.size)]; Image.new('RGB', (4, 4), im.getpixel(tuple(u))).save(A+'/cuervo_lejos_c.webp', lossless=True); Image.new('RGB', (4, 4), (128, 128, 255)).save(A+'/cuervo_lejos_n.webp', lossless=True)
