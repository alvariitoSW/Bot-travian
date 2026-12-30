# Pinta el dibujo compartido por los tres (1024×1024): color y relieve. Todo son cuentas (ruido, grietas, tramas): nada bajado ni generado.
# Uso: python textura.py <carpeta cruda de personas.py>
import sys, os, json
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.spatial import cKDTree
AQUI = os.path.dirname(os.path.abspath(__file__)); DAT = os.path.join(AQUI, '../../datos'); D = sys.argv[1]; CEL = json.load(open(AQUI+'/celdas.json')); M = 1024
C = np.full((M, M, 3), .5); H = np.zeros((M, M))   # color (como se ve en pantalla) y altura (en puntos)
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); col = lambda *c: np.array(c, float)
mez = lambda a, b, k: a*(1-k[..., None])+b*k[..., None]
def rv(p, s=0):  # ruido suave, 0 a 1
    p = np.asarray(p, float)+s*13.7; i = np.floor(p).astype(np.int64); t = p-i; t = t*t*(3-2*t); r = 0; n = p.shape[-1]; m = np.array([127.1, 311.7, 74.7])[:n]
    for k in range(2**n): d = np.array([k >> j & 1 for j in range(n)]); h = np.sin((i+d)@m)*43758.5453; r = r+(h-np.floor(h))*np.prod(np.where(d, t, 1-t), -1)
    return r
def fb(p, f, s=0, o=4): return sum(rv(p*f*2**k, s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def grieta(p, f, s=0):  # barro seco: distancia al borde entre placas (0 = en la grieta)
    z = np.random.default_rng(s); q = p.reshape(-1, p.shape[-1])*f; q = q+np.stack([rv(q*2, s+k) for k in range(q.shape[1])], -1)*.5; a, b = np.floor(q.min(0))-1, np.ceil(q.max(0))+1; n = int(np.prod(b-a)); pt = z.uniform(a, b, (min(n, 400000), q.shape[1])); d = cKDTree(pt).query(q, 2)[0]; return (d[:, 1]-d[:, 0]).reshape(p.shape[:-1])
def escama(x, y, t):  # escamas que se montan como tejas, en puntos: altura y número de cada una
    best = np.zeros_like(x); idd = np.zeros_like(x); bor = np.ones_like(x); r = np.floor(y/(t*.62))
    for k in (1, 0, -1, -2):
        f = r+k; ox = (f % 2)*.5; c = np.floor(x/t-ox)+.5; cx, cy = (c+ox)*t, f*t*.62; dx, dy = (x-cx)/(t*.56), (y-cy)/(t*1.02); d = np.sqrt(dx*dx+dy*dy); m = (d < 1)&(dy > -.15); best = np.where(m, np.clip(.35+.65*dy, 0, 1), best); idd = np.where(m, np.sin(c*12.98+f*78.2)*.5+.5, idd); bor = np.where(m, 1-d, bor)
    return best, idd, bor
def celda(k): x, y, w, h = CEL[k]; yy, xx = np.mgrid[0:h, 0:w].astype(float); return (slice(y, y+h), slice(x, x+w)), xx, yy, xx/w, yy/h
def raster(k, uv, at):
    """lleva a la celda k los valores at (n×3×c) de cada esquina; rellena lo de fuera con lo más cercano"""
    x, y, w, h = CEL[k]; q = uv*M-[x, y]; o = np.zeros((h, w, at.shape[-1])); ok = np.zeros((h, w), bool)
    for t, a in zip(q, at):
        x0, y0 = np.maximum(np.floor(t.min(0)-1), 0).astype(int); x1, y1 = np.minimum(np.ceil(t.max(0)+1), [w-1, h-1]).astype(int)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1+1)+.5, np.arange(y0, y1+1)+.5); d = (t[1, 1]-t[2, 1])*(t[0, 0]-t[2, 0])+(t[2, 0]-t[1, 0])*(t[0, 1]-t[2, 1])
        if abs(d) < 1e-9: continue
        a0 = ((t[1, 1]-t[2, 1])*(gx-t[2, 0])+(t[2, 0]-t[1, 0])*(gy-t[2, 1]))/d; a1 = ((t[2, 1]-t[0, 1])*(gx-t[2, 0])+(t[0, 0]-t[2, 0])*(gy-t[2, 1]))/d; a2 = 1-a0-a1; m = (a0 > -.02)&(a1 > -.02)&(a2 > -.02); v = np.stack([a0, a1, a2], -1)@a; o[y0:y1+1, x0:x1+1][m] = v[m]; ok[y0:y1+1, x0:x1+1][m] = True
    i = distance_transform_edt(~ok, return_distances=False, return_indices=True); return o[i[0], i[1]]
POLVO, CARNE = col(.82, .80, .765), col(.47, .36, .29)

# --- piel del cuerpo: la de los dos hombres y la de la nereida ---
def cuerpo(k, z, mujer):
    s, X, Y, u, v = celda(k); g = 1 if mujer else 0; at = raster(k, z['uv'], np.concatenate([np.abs(z['p'][..., :1]), z['p'][..., 1:], z['n'], z['h'][..., None]], -1)); P, N, B = at[..., :3], at[..., 3:6], np.round(at[..., 6]); J = z['ju']; ny, hi = J[4][1], J[15][1]; e = ny-hi
    a = fb(P, 11, 1); b = fb(P, 40, 2); base = mez(POLVO, CARNE, np.clip(.10+.50*sm(.48, .76, a), 0, 1)); base = mez(base, col(.86, .83, .77), sm(.55, .75, b)*.5)
    if mujer: base = mez(mez(col(.74, .75, .70), col(.55, .57, .53), sm(.44, .76, a)), col(.84, .84, .79), sm(.55, .75, b)*.5)
    h = (b-.5)*.9
    # costillas y espinazo: el hueso empuja la piel
    f = (P[..., 1]-hi)/e; la = np.arctan2(P[..., 0], P[..., 2]-J[3][2]-.01); fa = (P[..., 1]+.055*np.cos(la)*-1.)/.034; tor = sm(.33, .45, f)*(1-sm(.80, .92, f))*sm(.40, .85, la)*(1-sm(2.5, 2.9, la))*(1-sm(.62, .74, f)*sm(1.7, 1.2, la))*(P[..., 0] < .17); co = np.cos(2*np.pi*fa); base = base*(1-.13*tor*sm(.2, -.9, co)*(.7 if mujer else 1))[..., None]; h += 1.7*tor*co
    ver = sm(2.85, 3.05, la)*sm(.05, .1, f)*(1-sm(1., 1.1, f)); vc = np.cos(2*np.pi*P[..., 1]/.033); h += 2.*ver*vc; base = base*(1-.12*ver*sm(.2, -.9, vc))[..., None]
    # venas finas y mugre en los pliegues
    ve = np.abs(fb(P*[1, .45, 1], 24, 9, 3)-.5); ve = sm(.020, .004, ve)*sm(.45, .6, fb(P, 5, 12)); base = mez(base, col(.36, .38, .38) if mujer else col(.40, .36, .33), ve*.38); h += ve*1.
    gr = grieta(P, 58, 5+g); m = sm(.48, .66, fb(P, 5, 21))*(.25 if mujer else .8); base = base*(1-.24*m*sm(.10, .02, gr))[..., None]; h -= 1.6*m*sm(.12, .02, gr)
    base = base*(1-.34*sm(.52, .76, fb(P*[1, .3, 1], 8, 31)))[..., None]
    if mujer:  # escamas en hombros, antebrazos y pantorrillas
        hu = json.load(open(DAT+'/indice.json'))['huesos']; en = lambda *n: np.isin(B, [i for i, x in enumerate(hu) if x.startswith(n)]).astype(float); zo = gaussian_filter(en('shoulder', 'clavicle', 'upperarm01')*.9+en('lowerarm')*1.0+en('lowerleg')*(.75+.35*sm(0, -.03, P[..., 2]-J[16][2])), 7); k_ = sm(.52, .66, zo*.62+.55*(fb(P, 15, 41)-.5)+.12); al, idd, bo = escama(X, Y, 8.); ce = mez(col(.52, .56, .52), col(.79, .81, .75), idd*.5+al*.5); ce = ce*(1-.42*sm(.16, .0, bo))[..., None]; base = mez(base, ce, k_*.85); h = h*(1-k_)+k_*al*3.4
        ar = sm(.50, .66, fb(P, 20, 51))*np.clip(en('foot')+en('wrist')*.7+.35, 0, 1); base = mez(base, col(.76, .70, .58), ar*.65)
    gn = np.random.default_rng(3+g).random(X.shape); base = base*(1-.10*(gn > .9)+.08*(gn < .08))[..., None]; C[s] = base; H[s] = h
A = {k: np.load(f'{D}/pinta_{k}.npz') for k in ('vigia', 'alto', 'rastrera')}
cuerpo('cuerpo_h', A['alto'], False); cuerpo('cuerpo_n', A['rastrera'], True)

# --- caras: máscara de polvo claro, cuencas hondas y labios secos ---
def cara(k):
    z = A[k]; s, X, Y, u, v = celda('cara_'+k); mu = k == 'rastrera'; at = raster('cara_'+k, z['cuv'], np.concatenate([z['cp'], z['cn'], z['labios'][..., None]*1.], -1)); P, N, L = at[..., :3], at[..., 3:6], gaussian_filter(at[..., 6], 1.2); sd = dict(vigia=1, alto=2, rastrera=3)[k]; oj = z['ojos'][np.argsort(-z['ojos'][:, 0])]; bo = z['boca']
    pol, som, car = (col(.80, .80, .75), col(.17, .19, .19), col(.55, .56, .53)) if mu else (col(.87, .855, .82), col(.16, .125, .11), col(.54, .45, .39)); a = fb(P, 26, sd); b = fb(P, 80, sd+3); base = mez(pol, car, sm(.50, .74, a)*.62); base = mez(base, pol*1.07, sm(.5, .75, b)*.45); h = (b-.5)*1.8
    fr = sm(-.1, .25, N[..., 2])
    for i, o in enumerate(oj):  # cuencas
        d = P-o; r = np.sqrt((d[..., 0]/.0245)**2+((d[..., 1]+.002)/np.where(d[..., 1] > 0, .0185, .0215))**2); k_ = sm(1.35, .45, r+.35*(a-.5))*fr; base = mez(base, som, k_*.93)
        ce = d-[0, .0245+.006*(1-np.abs(d[..., 0:1].squeeze(-1))/.03).clip(0, 1).mean()*0, 0]; cj = sm(.0055, .002, np.abs(ce[..., 1]+.004*(np.abs(d[..., 0])/.024)**2))*sm(.029, .020, np.abs(d[..., 0]))*(.45+.55*rv(np.stack([X*.9+Y*.5, Y*.3], -1), 5)); base = mez(base, col(.27, .22, .18), cj*(.30 if mu else .55)*fr); h += cj*1.2
    # hueco de la mejilla, debajo de la nariz y del labio
    for sx in (1, -1): d = P-[oj[0][0]*1.28*sx, bo[1]+.017, bo[2]-.035]; r = np.sqrt((d[..., 0]/.020)**2+(d[..., 1]/.036)**2+(d[..., 2]/.05)**2); base = base*(1-.36*sm(1.2, .2, r))[..., None]
    lp = np.clip(L, 0, 1); gl = rv(np.stack([X*.75, Y*.08], -1), 8); base = mez(base, col(.36, .36, .38) if mu else col(.40, .31, .27), lp*.72); base = base*(1-.35*lp*sm(.62, .75, gl))[..., None]; h -= lp*sm(.6, .75, gl)*1.5
    d = np.abs(P[..., 1]-bo[1]); base = mez(base, col(.09, .07, .065), sm(.0030, .0008, d)*sm(.026, .018, np.abs(P[..., 0]))*fr*.9)
    # polvo cuarteado
    gr = grieta(P, 105, sd); m = sm(.40, .55, fb(P, 17, sd+9))*(.30 if mu else 1)*(1-lp); base = base*(1-.30*m*sm(.12, .02, gr))[..., None]; h -= 2.0*m*sm(.14, .02, gr)
    # churretes que bajan de la raíz del pelo
    ch = sm(.60, .76, rv(np.stack([X*.16, Y*.012], -1), sd+4)*.75+.25*a)*sm(.0, .10, z['y1']-P[..., 1])*.5; base = base*(1-ch*.55)[..., None]
    pe = sm(.055, .025, z['y1']-P[..., 1]-.55*np.maximum(0, -N[..., 2])*.14); base = mez(base, col(.40, .36, .30), pe*(.35 if k == 'alto' else .7))
    if k == 'vigia':  # pelusa en el bigote y la barbilla, y una costra en la ceja
        d = P-bo; pl = sm(.05, .02, np.abs(d[..., 0]))*sm(.022, .010, np.abs(d[..., 1]-.004))*(1-lp)+sm(.055, .035, np.abs(d[..., 0]))*sm(-.02, -.035, d[..., 1])*sm(-.062, -.05, d[..., 1]); base = base*(1-.22*np.clip(pl, 0, 1)*(rv(np.stack([X, Y], -1)*.9, 3)))[..., None]; en = P-[-.034, oj[0][1]+.052, oj[0][2]+.01]; r = np.sqrt((en**2).sum(-1)/.022**2); sg = sm(1.1, .5, r+.9*(b-.5)); go = sm(.0035, .001, np.abs(P[..., 0]+.040+.004*np.sin(P[..., 1]*90)))*sm(.055, .0, -en[..., 1])*(en[..., 1] < .01)*fr; sg = np.maximum(sg, go*.8); base = mez(base, col(.13, .05, .04), sg*.9)
    if k == 'alto':  # sien y pómulo golpeados: sangre seca casi negra que bajó por la cara y el cuello
        en = P-[oj[0][0]+.036, oj[0][1]+.030, oj[0][2]-.030]; r = np.sqrt((en[..., 0]/.030)**2+(en[..., 1]/.036)**2+(en[..., 2]/.045)**2); sg = sm(1.25, .55, r+1.1*(fb(P, 55, 77)-.5)); cz = z['cen'][2]; ho = (np.arctan2(P[..., 0], P[..., 2]-cz)-np.arctan2(oj[0][0]+.024, oj[0][2]-cz))*.085; ba = np.clip(-en[..., 1], 0, 1)
        for x0, w_, l_ in ((-.018, .0042, .10), (-.004, .0060, .16), (.010, .0048, .13), (.021, .0070, .19), (-.028, .0026, .05)): sg = np.maximum(sg, sm(w_, w_*.45, np.abs(ho-x0+.0025*np.sin(P[..., 1]*60+x0*300))+.004*(b-.5))*(en[..., 1] < 0)*sm(l_, l_*.8, ba+.03*(a-.5))*(P[..., 0] > .01))
        base = mez(base, col(.085, .032, .028), sg*.94); h += sg*1.5+sg*(b-.5)*3; mo = sm(1.9, 1., np.sqrt(((P-[oj[0][0]+.02, oj[0][1]-.03, oj[0][2]])**2).sum(-1))/.022)*(1-sg); base = mez(base, col(.34, .27, .29), mo*.42)
    if mu:  # unas pocas escamas en sienes, cuello y mandíbula
        al, idd, bo_ = escama(X, Y, 8.); zo = sm(.045, .075, np.abs(P[..., 0]))*.55+sm(bo[1]-.05, bo[1]-.10, P[..., 1])*.6; k_ = sm(.55, .7, zo+.6*(fb(P, 24, 61)-.5)); ce = mez(col(.40, .48, .47), col(.68, .75, .71), idd*.6+al*.4)*(1-.5*sm(.16, 0, bo_))[..., None]; base = mez(base, ce, k_*.85); h = h*(1-k_)+k_*al*3
    gn = np.random.default_rng(sd).random(X.shape); base = base*(1-.12*(gn > .92)+.06*(gn < .08))[..., None]; C[s] = base; H[s] = h
for k in A: cara(k)

# --- ojos: blanco sucio, iris pequeño ---
for k, iris, pup, ir in (('ojo', col(.34, .33, .28), col(.02, .02, .02), .135), ('ojo_velado', col(.60, .63, .62), col(.20, .21, .21), .15)):
    s, X, Y, u, v = celda(k); q = np.stack([X, Y], -1); r = np.hypot(u-.5, v-.5); a = np.arctan2(v-.5, u-.5); b = mez(col(.92, .89, .83), col(.62, .42, .36), sm(.24, .5, r)*.8); b = mez(b, col(.55, .2, .16), sm(.04, .01, np.abs(rv(np.stack([a*3, r*6], -1)*2., 3)-.5))*sm(.16, .4, r)*.6); b = mez(b, iris*(.7+.6*rv(np.stack([a*8, r*4], -1), 1))[..., None], sm(ir+.012, ir-.012, r)); b = mez(b, iris*.35, sm(.03, .006, np.abs(r-ir))*.8); b = mez(b, pup, sm(.062, .044, r)); C[s] = b

# --- pelo: hebras a lo largo, con arena ---
s, X, Y, u, v = celda('pelo'); a = fb(np.stack([X*.42, Y*.018], -1), 1, 1, 3); b = rv(np.stack([X*1.1, Y*.05], -1), 2); g = rv(np.stack([X, Y], -1)*.5, 3); c = .24+.62*sm(.25, .75, a*.65+b*.35); C[s] = mez(c[..., None]*col(1., .98, .95), col(.74, .70, .62), sm(.66, .82, g)*.55*sm(.35, .6, a)); H[s] = a*7+b*2.5

# --- lino claro, roto y sucio ---
def tela(k, base, man, pol, km, kp, sd, f=1.):
    s, X, Y, u, v = celda(k); q = np.stack([X, Y], -1); w = np.sin(X*np.pi/2.1)*np.sin(Y*np.pi/2.1); hi = rv(np.stack([X*.9, Y*.07], -1), sd)*.5+rv(np.stack([X*.07, Y*.9], -1), sd+1)*.5; pl = fb(np.stack([X*.055, Y*.010], -1), 1, sd+2, 3); a = fb(q, .02, sd+3, 5); b = fb(q, .06, sd+4)
    c = np.broadcast_to(base, (*X.shape, 3))*(.80+.30*hi+.07*w)[..., None]; c = mez(c, man, km*np.clip(sm(.50, .66, a)*.8+.55*sm(.62, 1.05, v+.35*(b-.5)), 0, 1)); c = mez(c, pol, kp*sm(.48, .68, b)); c = c*(.70+.55*pl)[..., None]
    ro = sm(.75, .80, fb(q*[1, .5], .05, sd+7, 3)); c = c*(1-.75*ro)[..., None]; C[s] = c; H[s] = pl*20*f+w*.55+hi*1.6-ro*4
tela('trapo', col(.78, .74, .65), col(.40, .31, .22), col(.82, .77, .67), .72, .45, 11)
tela('rojo', col(.335, .092, .085), col(.13, .05, .045), col(.56, .45, .37), .75, .34, 23)

# --- red vieja sobre tela mojada, con algas ---
s, X, Y, u, v = celda('red'); q = np.stack([X, Y], -1); a = fb(q, .03, 5); b = fb(np.stack([X*.10, Y*.025], -1), 1, 6); on = 3*(np.stack([rv(q*.045, 7), rv(q*.045, 8)], -1)-.5)*2; x, y = X+on[..., 0], Y+on[..., 1]; T = 25.6; d1 = np.abs((((x+y*.8)/T) % 1)-.5)*T*.78; d2 = np.abs((((x-y*.8)/T) % 1)-.5)*T*.78; d = np.minimum(d1, d2); nu = np.hypot(d1, d2)
base = mez(col(.40, .39, .33), col(.20, .20, .17), sm(.35, .7, a)); base = mez(base, col(.25, .29, .13), sm(.52, .66, b)*.8); base = mez(base, col(.66, .61, .50), sm(.60, .75, fb(q, .07, 9))*.35); base = base*(1-.50*sm(5.5, 1.5, d))[..., None]; cu = np.maximum(sm(2.3, 1.3, d), sm(4.4, 3., nu)); tr = .78+.3*np.sin((x+y)*1.5); base = mez(base, col(.70, .63, .50)*tr[..., None], cu); C[s] = base; H[s] = b*9+cu*5+cu*tr

# --- piel de pez grande: escamas de tres centímetros ---
s, X, Y, u, v = celda('escamas'); q = np.stack([X, Y], -1); al, idd, bo = escama(X+3*rv(q*.03, 1), Y+3*rv(q*.03, 2), 21.); a = fb(q, .025, 3); c = mez(col(.38, .44, .45), col(.70, .73, .70), np.clip(al*.7+idd*.35, 0, 1)); c = mez(c, col(.56, .50, .38), sm(.45, .7, a)*.5); c = c*(1-.62*sm(.14, .0, bo))[..., None]*(.86+.22*rv(np.stack([X*.8, Y*.12], -1), 4))[..., None]; fa = (idd > .93)|(a > .70); c = np.where(fa[..., None], c*.55, c); C[s] = c; H[s] = al*8*(1-fa*.7)
s, X, Y, u, v = celda('aleta'); an = (u-.5)*(1.15-.3*v); ra = np.abs(((an*19+.4*rv(np.stack([X, Y], -1)*.04, 2)) % 1)-.5)*2; a = fb(np.stack([X, Y], -1), .04, 3); c = mez(col(.36, .37, .33), col(.68, .66, .57), sm(.35, .9, ra)); c = c*(.7+.5*a)[..., None]*(1.05-.45*v)[..., None]; C[s] = c; H[s] = ra*6
# --- cuero, alga y uña comparten celda (el color lo pone cada pieza) ---
s, X, Y, u, v = celda('cuero'); q = np.stack([X, Y], -1); a = fb(np.stack([X*.05, Y*.02], -1), 1, 3); gr = grieta(q, .11, 4); C[s] = (.60*(.62+.62*a)*(1-.35*sm(.12, .02, gr)))[..., None]*col(1.05, 1., .93); H[s] = a*8-sm(.14, .02, gr)*2
s, X, Y, u, v = celda('madera'); a = fb(np.stack([X*.35, Y*.012], -1), 1, 5); C[s] = mez(col(.30, .22, .15), col(.60, .48, .34), sm(.25, .75, a)); H[s] = a*7
s, X, Y, u, v = celda('piedra'); q = np.stack([X, Y], -1); a = fb(q, .06, 6, 5); C[s] = mez(col(.36, .34, .31), col(.62, .60, .55), sm(.3, .7, a)); H[s] = a*8

# relieve: la pendiente de la altura, sin cruzar de una celda a otra. Rojo = derecha, verde = abajo: hacia donde crecen u y v con la imagen sin volcar (flipY=false)
N = np.zeros((M, M, 3)); N[..., 2] = 1
for k, (x, y, w, h) in CEL.items(): h_ = gaussian_filter(H[y:y+h, x:x+w], .6, mode='nearest'); gy, gx = np.gradient(h_); f = .5 if k.startswith('cara') else .40; N[y:y+h, x:x+w] = np.stack([-gx*f, -gy*f, np.ones_like(gx)], -1)
N /= np.linalg.norm(N, axis=-1, keepdims=True); im = lambda a: Image.fromarray(np.round(np.clip(a, 0, 1)*255).astype(np.uint8)); im(C).save(DAT+'/ace_c.webp', quality=76, method=6); im(N*.5+.5).save(DAT+'/ace_n.webp', quality=74, method=6)
if len(sys.argv) > 2: im(C).save(sys.argv[2])
print('color', os.path.getsize(DAT+'/ace_c.webp')//1024, 'KB · relieve', os.path.getsize(DAT+'/ace_n.webp')//1024, 'KB')
