# Volúmenes del felino: cada músculo es una superficie de secciones elípticas que se funde con las vecinas. Valen también para repartir la piel entre huesos.
import numpy as np
from scipy.interpolate import PchipInterpolator as Pc
from huesos import *
nor = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
P_ = []   # (función, hueso)
def cur(t, r):
    r = np.atleast_1d(np.asarray(r, float)); return r[0] if len(r) == 1 else Pc(np.linspace(0, 1, len(r)), r)(t)
def seg(hu, a, b, rl, rf, lado=(1, 0, 0), re=None):
    """tramo de a hacia b; rl = radios hacia el lado, rf = radios de delante atrás, a lo largo del tramo"""
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b-a); w = (b-a)/L; l = np.array(lado, float); l = nor(l-w*(l@w)); f = np.cross(w, l)
    def d(p):
        q = p-a; s = q@w; t = np.clip(s/L, 0, 1); e = s-t*L; R, F = cur(t, rl), cur(t, rf); E = np.minimum(R, F) if re is None else re; u, v = q@l, q@f
        k0 = np.sqrt((u/R)**2+(v/F)**2+(e/E)**2)+1e-6; k1 = np.sqrt((u/R**2)**2+(v/F**2)**2+(e/E**2)**2)+1e-6; return k0*(k0-1)/k1
    P_.append((d, hu))
def eli(hu, c, r):
    c, r = np.array(c, float), np.array(r, float)
    def d(p): q = p-c; k0 = np.sqrt(((q/r)**2).sum(-1))+1e-6; k1 = np.sqrt(((q/r**2)**2).sum(-1))+1e-6; return k0*(k0-1)/k1
    P_.append((d, hu))
# --- tronco: pecho hondo y estrecho, vientre recogido, lomo tenso ---
TZ = np.array([-1.14, -1.04, -.92, -.80, -.66, -.52, -.38, -.22, -.05, .12, .28, .42, .54, .64, .72])
TT = np.array([1.075, 1.095, 1.115, 1.128, 1.132, 1.128, 1.118, 1.103, 1.098, 1.108, 1.135, 1.150, 1.150, 1.135, 1.10])
TB = np.array([.98, .89,   .835, .825, .822, .812, .775, .712, .64, .585, .555, .57, .60, .67, .76])
TW = np.array([.060, .105,   .136, .148, .138, .126, .138, .168, .198, .212, .212, .198, .180, .155, .105])
TC = np.array([1.03, 1.00, .985, .98, .985, .97, .945, .905, .87, .85, .84, .84, .86, .88, .92])
fT, fB, fW, fC = (Pc(TZ, x) for x in (TT, TB, TW, TC))
su = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
costilla = lambda y, z: np.cos((z-.35*(y-.9))*2*np.pi/.085)*su(-.40, -.16, z)*su(.30, .14, z)*su(.62, .74, y)*su(1.04, .92, y)   # el costillar levanta la piel
def tronco(p):
    z = np.clip(p[..., 2], TZ[0], TZ[-1]); e = p[..., 2]-z; c, w = fC(z), fW(z); y = p[..., 1]-c; hh = np.where(y > 0, fT(z)-c, c-fB(z)); x = np.abs(p[..., 0]); E = np.minimum(w, hh)*.8
    k0 = (np.abs(x/w)**2.25+np.abs(y/hh)**2.1+np.abs(e/E)**2.2)**(1/2.18)+1e-6; k1 = np.sqrt((x/w**2)**2+(y/hh**2)**2+(e/E**2)**2)+1e-6; return k0*(k0-1)/k1-.0062*costilla(p[..., 1], p[..., 2])
# --- cuello ---
seg('cuello', (0, .955, .50), (0, 1.325, .985), [.150, .130, .112, .102], [.215, .180, .145, .120], re=.085)
seg('cuello', (0, .83, .60), (0, 1.17, .98), [.085, .07, .06], [.10, .085, .07])         # garganta
seg('cuello', (0, 1.17, .96), (0, 1.225, 1.055), [.062, .062], [.075, .060])                  # bajo la barba
# --- delantera ---
E, HO, CO, MU, NU = (H[n+'_L'] for n in ('escapula', 'humero', 'radio', 'mano', 'dedos'))
seg('escapula', E+[-.012, -.075, .0], HO+[.006, .03, -.02], [.034, .054, .055], [.085, .094, .070])
seg('escapula', E+[.004, -.085, -.17], E+[-.006, -.075, .13], [.020, .034, .020], [.020, .058, .020])  # borde de la escápula: el bulto que asoma
seg('escapula', (.118, 1.06, .37), HO+[.008, .03, .025], [.042, .058, .054], [.055, .075, .062])      # supraespinoso
eli('humero', HO+[.010, .0, .012], (.073, .086, .084))
seg('humero', (.130, .99, .17), CO+[.004, .045, -.012], [.046, .080, .071, .045], [.090, .120, .092, .052])  # tríceps
seg('humero', HO, CO, [.062, .060, .054], [.074, .072, .062])
seg('torax2', (.03, .70, .60), HO+[-.03, -.07, -.03], [.06, .055, .05], [.085, .075, .055])           # pectoral
seg('radio', CO+[0, .012, -.030], CO+[-.002, -.10, .012], [.030, .040], [.030, .046])                  # olécranon
seg('radio', CO+[.002, -.005, .006], MU, [.061, .069, .058, .046, .043], [.070, .076, .062, .048, .045])
eli('mano', MU+[0, -.004, .002], (.038, .034, .036)); eli('mano', MU+[.0, -.012, -.040], (.020, .022, .018))
seg('mano', MU+[0, -.02, .004], NU+[0, .008, 0], [.045, .054, .064], [.043, .040, .036])
def zarpa(hu, N, esc):
    eli(hu, N+[0, -.022, .035*esc], (.056*esc, .026, .058*esc))
    for x, z in ((-.052, -.012), (-.018, .012), (.018, .012), (.052, -.012)):
        a = N+[x*esc*.8, .004, .012]; m = N+[x*esc*1.0, .014, .062*esc+z]; b = N+[x*esc*1.05, -.024, .112*esc+z]
        seg(hu, a, m, [.024*esc, .0235*esc], [.024, .026]); seg(hu, m, b, [.0235*esc, .021*esc], [.027, .023])
zarpa('dedos', NU, 1.26); seg('mano', NU+[-.050, .055, -.012], NU+[-.060, .030, .022], [.015, .013], [.018, .014])  # espolón
# --- trasera ---
F, R, C, N = (H[n+'_L'] for n in ('femur', 'tibia', 'pie', 'garra'))
seg('pelvis', (.070, 1.075, -.66), (.085, 1.02, -1.02), [.055, .070, .055], [.055, .085, .070])         # glúteo
eli('pelvis', (.092, 1.105, -.655), (.026, .026, .05))                                                  # cresta del ilion
seg('femur', F+[0, .03, .02], R+[-.004, .02, .0], [.076, .099, .092, .068], [.155, .162, .132, .082])
seg('femur', (.098, .98, -1.00), R+[.0, -.07, -.075], [.056, .074, .062, .038], [.090, .100, .086, .054]) # isquiotibiales
eli('femur', R+[0, .005, .012], (.050, .058, .054))
seg('femur', (.095, .90, -.60), R+[-.012, .03, .02], [.034, .034, .036], [.120, .095, .060])             # pliegue de la ijada
seg('tibia', R+[0, -.02, -.005], C+[0, .02, .01], [.060, .066, .049, .036, .034], [.076, .080, .060, .042, .040])
seg('tibia', R+[-.002, -.07, -.075], C+[0, .035, -.030], [.040, .038, .024, .016], [.044, .042, .024, .018]) # gemelo y tendón
eli('pie', C+[0, -.002, .0], (.030, .036, .036)); eli('pie', C+[0, .028, -.032], (.019, .022, .022))
seg('pie', C+[0, -.01, .002], N+[0, .008, 0], [.036, .040, .050, .056], [.042, .037, .035, .034])
zarpa('garra', N, 1.12)
seg('cola', (0, 1.04, -1.04), (0, 1.04, -1.27), [.080, .062, .056], [.075, .062, .056])
K = .0125
def campo(p, k=K, partes=False):
    p = np.array(p, float); p[..., 0] = np.abs(p[..., 0]); D = [tronco(p)]+[f(p) for f, _ in P_]; D = np.stack(D); m = D.min(0); k = k*(.36+.64*np.clip((p[..., 1]-.05)/.12, 0, 1)); r = m-k*np.log(np.exp(-np.minimum((D-m)/k, 40)).sum(0)); return (r, D) if partes else r
def grad(p, e=.002):
    g = np.stack([campo(p+d)-campo(p-d) for d in np.eye(3)*e], -1)/(2*e); g[..., 0] *= np.where(np.abs(p[..., 0]) < 1e-6, 0, 1); return g
def pega(p, n=4, nivel=0):
    p = np.array(p, float)
    for _ in range(n): g = grad(p); p = p-g*((campo(p)-nivel)/np.maximum((g*g).sum(-1), .05))[..., None]
    return p
def red(lo, hi, h, f=campo):
    """superficie del nivel 0 en cuadriláteros (redes de superficie)"""
    n = np.ceil((np.array(hi)-lo)/h).astype(int)+1; X = [lo[i]+np.arange(n[i])*h for i in range(3)]; v = np.empty(n)
    for i in range(0, n[0], 8): v[i:i+8] = f(np.stack(np.meshgrid(X[0][i:i+8], X[1], X[2], indexing='ij'), -1))
    s = v < 0; m = n-1; suma = np.zeros((*m, 3)); cu = np.zeros(m); qs = []
    for ax in range(3):
        sl = [slice(None)]*3; s2 = list(sl); sl[ax] = slice(0, -1); s2[ax] = slice(1, None); a, b = v[tuple(sl)], v[tuple(s2)]; cr = (a < 0) != (b < 0); I = np.argwhere(cr); t = a[cr]/(a[cr]-b[cr]); pt = I.astype(float); pt[:, ax] += t; o1, o2 = (ax+1) % 3, (ax+2) % 3; ce = []
        for d1, d2 in ((0, 0), (1, 0), (1, 1), (0, 1)): J = I.copy(); J[:, o1] -= d1; J[:, o2] -= d2; ce.append(J)
        ok = np.all([(J >= 0).all(1)&(J < m).all(1) for J in ce], 0)
        for J in ce: J, q = J[ok], pt[ok]; np.add.at(suma, tuple(J.T), q); np.add.at(cu, tuple(J.T), 1)
        Q = np.stack([np.ravel_multi_index(J[ok].T, m) for J in ce], 1); neg = a[cr][ok] < 0; Q[~neg] = Q[~neg][:, ::-1]; qs.append(Q)
    Q = np.concatenate(qs); u, inv = np.unique(Q, return_inverse=True); return suma.reshape(-1, 3)[u]/cu.ravel()[u][:, None]*h+lo, inv.reshape(-1, 4)
