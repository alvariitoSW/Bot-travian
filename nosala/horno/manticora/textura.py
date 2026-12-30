# Pinta la mantícora (1024×1024): color y relieve. Todo son cuentas sobre la forma (ruido, rayas, mechones); nada bajado ni generado.   python textura.py <carpeta cruda>
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
AQUI = os.path.dirname(os.path.abspath(__file__)); DAT = os.path.join(AQUI, '../../datos'); D = sys.argv[1]; CEL = json.load(open(AQUI+'/celdas.json')); M = 1024; Z = np.load(D+'/pinta.npz')
C = np.full((M, M, 3), .3); A = np.zeros((M, M))
from manto import *; from formas import campo
def celda(k): x, y, w, h = CEL[k]; yy, xx = np.mgrid[0:h, 0:w].astype(float); return (slice(y, y+h), slice(x, x+w)), xx, yy, xx/w, yy/h
def raster(k, uv, at):
    x, y, w, h = CEL[k]; q = uv*M-[x, y]; o = np.zeros((h, w, at.shape[-1])); ok = np.zeros((h, w), bool)
    for t, a in zip(q, at):
        x0, y0 = np.maximum(np.floor(t.min(0)-1), 0).astype(int); x1, y1 = np.minimum(np.ceil(t.max(0)+1), [w-1, h-1]).astype(int)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1+1)+.5, np.arange(y0, y1+1)+.5); d = (t[1, 1]-t[2, 1])*(t[0, 0]-t[2, 0])+(t[2, 0]-t[1, 0])*(t[0, 1]-t[2, 1])
        if abs(d) < 1e-9: continue
        a0 = ((t[1, 1]-t[2, 1])*(gx-t[2, 0])+(t[2, 0]-t[1, 0])*(gy-t[2, 1]))/d; a1 = ((t[2, 1]-t[0, 1])*(gx-t[2, 0])+(t[0, 0]-t[2, 0])*(gy-t[2, 1]))/d; a2 = 1-a0-a1; m = (a0 > -.02)&(a1 > -.02)&(a2 > -.02); o[y0:y1+1, x0:x1+1][m] = (np.stack([a0, a1, a2], -1)@a)[m]; ok[y0:y1+1, x0:x1+1][m] = True
    i = distance_transform_edt(~ok, return_distances=False, return_indices=True); return o[i[0], i[1]]
# ---------- pelaje (manto.py): rojo cinabrio, rayas de tigre apenas visibles, vientre claro, patas oscuras; los surcos entre músculos salen de la propia forma ----------
def surcos(P):
    q = P.reshape(-1, 3); o = np.zeros(len(q))
    for i in range(0, len(q), 40000): D = np.sort(np.maximum(campo(q[i:i+40000], partes=True)[1], -.012), 0)[:2]; o[i:i+40000] = np.exp(-np.abs(D[1]-D[0])/.0042)*(D[1] > -.0085)
    return gaussian_filter(o.reshape(P.shape[:-1]), 1.6)
s, X, Y, u, v = celda('cuerpo'); at = raster('cuerpo', Z['c_uv'], np.concatenate([Z['c_p'], Z['c_n']], -1)); P = at[..., :3]; C[s], A[s] = pelaje(P, nor(at[..., 3:]), np.clip(surcos(P), 0, 1)*sm(.12, .25, P[..., 1])*sm(1.0, .9, P[..., 1]*.58+P[..., 2]*.81))
s, X, Y, u, v = celda('manto'); a = fb(np.stack([X*.16, Y*.006], -1), 1, 1, 3); b = rv(np.stack([X*.75, Y*.022], -1), 2); C[s] = (.18+1.0*sm(.25, .75, a*.6+b*.4))[..., None]*col(1.05, 1., .95); A[s] = a*13+b*4
# ---------- cara: una persona serena ----------
s, X, Y, u, v = celda('cara'); at = raster('cara', Z['h_uv'], np.concatenate([Z['h_p'], Z['h_n'], Z['h_q'], *(Z['h_'+k][..., None] for k in ('lab', 'ore', 'sca', 'fun'))], -1)); P, N, Q = at[..., :3], nor(at[..., 3:6]), at[..., 6:9]; L, O, SC, FU = (gaussian_filter(at[..., 9+i], 1.) for i in range(4)); O = np.maximum(O, sm(.134, .142, np.abs(P[..., 0]))*(P[..., 2] > .995))
a, b, c = fb(Q, 40, 1), fb(Q, 130, 2), rv(Q*520, 3); PIEL = col(.715, .635, .565); o = mez(np.broadcast_to(PIEL, P.shape), col(.60, .47, .40), sm(.42, .72, a)*.42); o = mez(o, col(.80, .735, .67), sm(.5, .8, b)*.3); h = b*1.1+c*.5
x, y, z = np.abs(Q[..., 0]), Q[..., 1], Q[..., 2]; oy, ox, oz = 1.5458, .0289, .1172; co = col(.0293, 1.4821, .1258)
d = np.sqrt(((x-ox)/.022)**2+((y-oy-.002)/.0165)**2); o = mez(o, col(.30, .225, .215), sm(1.6, .45, d+.35*(a-.5))*sm(.05, .10, z)*.58)            # cuencas
o = mez(o, col(.16, .085, .08), sm(.0032, .0010, np.abs(np.sqrt(((x-ox)/.0165)**2+((y-oy)/.0092)**2)-1)*.0125)*sm(.08, .1, z)*.5)                                     # borde del párpado
ce = y-(oy+.0205+.0045*np.sin(np.clip((x-.012)/.034, 0, 1)*2.6)); cj = sm(.0036, .0010, np.abs(ce))*sm(.009, .016, x)*sm(.052, .040, x)*sm(.05, .08, z)*(.45+.6*rv(np.stack([X*.9+Y*.7, Y*.25], -1), 5)); o = mez(o, col(.17, .10, .085), np.clip(cj, 0, 1)*.80); h += cj*1.3
o = mez(o, col(.80, .42, .34), (sm(.014, .005, np.hypot(x, (y-1.512)))*.14)*sm(.06, .1, z))                                                                                                 # rubor
for sx in (1,): e = np.sqrt(((x-.047)/.016)**2+((y-1.487)/.028)**2); o = o*(1-.30*sm(1.2, .2, e)*sm(.03, .08, z))[..., None]                           # mejilla hundida
gl = rv(np.stack([X*.8, Y*.10], -1), 8); o = mez(o, col(.47, .325, .29), np.clip(L, 0, 1)*.66); o = o*(1-.22*L*sm(.6, .75, gl))[..., None]; h -= L*sm(.6, .75, gl)*1.4
# el corte: un pliegue que sigue la boca hasta cerca de la oreja
t = np.clip((co[2]-z)/(co[2]-.008), 0, 1); s_ = y-(co[1]+.016*t); fu = (z > .0)*(x > .022)*sm(1.06, .96, (co[2]-z)/(co[2]-.008)); o = mez(o, col(.50, .27, .23), sm(.0065, .0015, np.abs(s_))*fu*.30*(1-L)); o = mez(o, col(.17, .035, .035), sm(.0014, .0005, np.abs(s_))*fu*.62); o = mez(o, col(.24, .06, .055), sm(.0020, .0006, np.abs(s_+.0004))*sm(.034, .029, x)*sm(.1, .12, z)*.8); h -= sm(.0022, .0006, np.abs(s_))*fu*1.8
o = mez(o, col(.52, .36, .30), O*.35*sm(.35, .6, a)+O*.2); mu = sm(.50, .72, fb(Q*[1, .5, 1], 34, 14))*sm(.055, .09, np.abs(x-.0)+.9*np.maximum(0, 1.50-y)+.5*np.maximum(0, y-1.585)); o = mez(o, col(.36, .25, .20), mu*.50); o = o*(1-.16*sm(.55, .8, fb(Q*[1, .35, 1], 30, 9)))[..., None]; o = o*(.94+.10*c)[..., None]
# pelo pintado bajo la melena, con el borde deshilachado; y pelusa roja que sube del cuello por la mandíbula y la sien
pe, hp = pelaje(P, N); hb = .6*rv(P*[330, 330, 38], 4)+.4*rv(P*[150, 150, 24], 9)-.5; hn = naci(P); cu = np.clip(sm(-.028, .0, hn+.036*hb)*(1-O*sm(.98, 1.0, P[..., 2])), 0, 1); hv = .6*rv(P*[260, 60, 260], 6)+.4*rv(P*[520, 110, 520], 7)-.5
vel = np.maximum.reduce([FU*1.3, sm(1.345, 1.255, P[..., 1]+.75*np.maximum(0, P[..., 2]-1.165))*.92, sm(1.150, 1.085, P[..., 2])*(1-O)*.95, sm(1.075, 1.03, P[..., 2])*O*.9, sm(-.05, -.01, hn)*.45]); vel = sm(.30, .82, vel+.62*hv); rj = mez(np.broadcast_to(col(.40, .205, .150), o.shape), col(.19, .10, .078), sm(.4, .9, FU))*(.55+.9*(hv+.5))[..., None]; o = mez(o, rj, vel*.93); o = mez(o, MEL*(.65+.8*rv(P*[300, 300, 30], 5))[..., None], cu); C[s] = o; A[s] = h*(1-vel)+(hv*5+2)*vel
# ---------- ojo: azul claro ----------
s, X, Y, u, v = celda('ojo'); r = np.hypot(u-.5, v-.5); an = np.arctan2(v-.5, u-.5); o = mez(np.broadcast_to(col(.86, .84, .80), (*r.shape, 3)), col(.52, .30, .27), sm(.20, .42, r)*.85); iris = mez(np.broadcast_to(col(.50, .74, .86), o.shape), col(.80, .92, .95), sm(.35, .8, rv(np.stack([an*9, r*9], -1), 1))); o = mez(o, iris, sm(.150, .138, r)); o = mez(o, col(.10, .19, .27), sm(.022, .004, np.abs(r-.142))*.85); o = mez(o, col(.01, .01, .015), sm(.056, .044, r)); C[s] = o
# ---------- pelo, cola, púas y boca ----------
s, X, Y, u, v = celda('pelo'); a = fb(np.stack([X*.30, Y*.010], -1), 1, 1, 3); b = rv(np.stack([X*.9, Y*.03], -1), 2); C[s] = (.32+.85*sm(.28, .72, a*.55+b*.45))[..., None]*col(1.08, 1., .95); A[s] = a*8+b*3
s, X, Y, u, v = celda('cola'); a = fb(np.stack([X, Y], -1), .045, 3); b = rv(np.stack([X*.5, Y*.06], -1), 4); q = np.abs(np.sin(u*np.pi*5)); o = mez(np.broadcast_to(col(.36, .062, .040), a.shape+(3,)), col(.12, .028, .026), sm(.30, .72, a)); o = mez(o, col(.62, .17, .075), sm(.90, 1., q)*sm(.15, .4, v)*.55); o = mez(o, col(.055, .020, .020), np.clip(sm(.80, .97, v)+sm(.16, .04, v), 0, 1)*.9); o = mez(o, col(.60, .30, .16), sm(.955, .985, v)*.5); po = sm(.62, .70, rv(np.stack([X, Y], -1)*.16, 6)); o = o*(.80+.35*b)[..., None]*(1-.35*po)[..., None]; C[s] = o; A[s] = sm(.8, 1., q)*7-po*3+a*4+sm(.78, .92, v)*6
s, X, Y, u, v = celda('aguijon'); a = fb(np.stack([X*.1, Y*.03], -1), 1, 5); o = mez(np.broadcast_to(col(.30, .070, .035), a.shape+(3,)), col(.030, .018, .020), sm(.10, .55, v+.2*(a-.5))); o = mez(o, col(.55, .22, .08), sm(.12, .0, v)*.5); C[s] = o*(.8+.4*a)[..., None]; A[s] = a*4
s, X, Y, u, v = celda('garra'); a = fb(np.stack([X*.2, Y*.03], -1), 1, 5); an_ = sm(.10, .20, np.abs(((v*2.6+.15) % 1)-.5)); pu = mez(np.broadcast_to(col(.80, .72, .58), a.shape+(3,)), col(.09, .05, .045), np.clip(an_*sm(.12, .2, v)+sm(.86, .95, v), 0, 1)); un = mez(np.broadcast_to(col(.10, .07, .06), a.shape+(3,)), col(.55, .44, .34), sm(.2, .95, v)*.7); C[s] = np.where((u < .5)[..., None], pu, un)*(.8+.4*a)[..., None]; A[s] = a*3
s, X, Y, u, v = celda('boca'); a = fb(np.stack([X*.09, Y*.05], -1), 1, 5); o = mez(np.broadcast_to(col(.50, .155, .145), a.shape+(3,)), col(.20, .035, .04), sm(.12, .5, v)); o = mez(o, col(.035, .008, .012), sm(.45, .95, v)); o = o*(.65+.7*a)[..., None]; C[s] = o; A[s] = a*8+np.sin(v*60)*sm(.4, .6, v)*2
s, X, Y, u, v = celda('diente'); a = rv(np.stack([X*.4, Y*.06], -1), 5); C[s] = mez(np.broadcast_to(col(.88, .82, .68), a.shape+(3,)), col(.40, .22, .13), sm(.55, 1., v))*(.86+.25*a)[..., None]
s, X, Y, u, v = celda('lengua'); a = fb(np.stack([X, Y], -1), .16, 5); C[s] = mez(np.broadcast_to(col(.46, .15, .15), a.shape+(3,)), col(.15, .03, .04), np.clip(sm(.12, .0, np.abs(u-.5))*.5+sm(.45, 0., v), 0, 1))*(.7+.6*a)[..., None]; A[s] = a*7
# relieve: pendiente de la altura, sin cruzar de una celda a otra (rojo = derecha, verde = abajo; imagen sin volcar, flipY=false)
N = np.zeros((M, M, 3)); N[..., 2] = 1
for k, (x, y, w, h) in CEL.items(): h_ = gaussian_filter(A[y:y+h, x:x+w], .55, mode='nearest'); gy, gx = np.gradient(h_); f = .42; N[y:y+h, x:x+w] = np.stack([-gx*f, -gy*f, np.ones_like(gx)], -1)
N = nor(N); im = lambda a: Image.fromarray(np.round(np.clip(a, 0, 1)*255).astype(np.uint8)); im(C).save(DAT+'/manticora_c.webp', quality=84, method=6); im(N*.5+.5).save(DAT+'/manticora_n.webp', quality=80, method=6); im(C).save(D+'/color.png')
print('color', os.path.getsize(DAT+'/manticora_c.webp')//1024, 'KB · relieve', os.path.getsize(DAT+'/manticora_n.webp')//1024, 'KB')
