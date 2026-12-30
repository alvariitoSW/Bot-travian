# 5.º paso: pinta el dibujo del viejo (1024×1024), color y relieve. Todo son cuentas sobre la figura fina: nada bajado ni generado con IA.
# Uso: $TALLER/blender/bin/python textura.py <carpeta cruda>     → datos/viejo_c.webp y datos/viejo_n.webp
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(AQUI, '../ciclope')]
from util import *
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.spatial import cKDTree
SAL = sys.argv[1]; DAT = os.path.join(AQUI, '../../datos'); CEL = json.load(open(AQUI+'/celdas.json')); M = 1024; D = np.load(SAL+'/senta.npz', allow_pickle=True); Q = np.load(SAL+'/piezas.npz', allow_pickle=True); HU = list(Q['HU']); PZ = {z['nom']+str(i): z for i, z in enumerate(Q['PZ'])}; B = [z for z in Q['PZ'] if z['nom'] == 'cuerpo'][0]; E0 = Q['E0']; orden = list(D['orden']); J0 = D['J0']; c0 = lambda k: J0[orden.index(k)]; col = lambda *c: np.array(c, float); Z = np.random.default_rng(3)
C = np.full((M, M, 3), .3); NX = np.zeros((M, M, 2))
# --- sitio (de verdad y en reposo) y normal de cada punto del dibujo ---
p, p0, t, uv = B['p'], B['r'], B['t'], B['uv']*M; hv, h0, hf = D['v'].astype(float), D['v0'].astype(float), D['f']; hT = np.concatenate([hf[:, [0, 1, 2]], hf[:, [0, 2, 3]]]); hn = normales(hv, hT); hn0 = normales(h0, hT); G = np.zeros((M, M, 21)); ok = np.zeros((M, M), bool)
e1, e2 = p[t[:, 1]]-p[t[:, 0]], p[t[:, 2]]-p[t[:, 0]]; d1, d2 = uv[:, 1]-uv[:, 0], uv[:, 2]-uv[:, 0]; de_ = d1[:, 0]*d2[:, 1]-d1[:, 1]*d2[:, 0]; de_ = np.where(np.abs(de_) < 1e-9, 1e-9, de_)[:, None]; TU, TV = (e1*d2[:, 1:]-e2*d1[:, 1:])/de_, (e2*d1[:, :1]-e1*d2[:, :1])/de_
fam = lambda *n: B['w'][:, [HU.index(k) for k in n]].sum(1); W3 = np.stack([fam('cab', 'man', *[n+s for s in 'LR' for n in ('ojo', 'pas', 'pai', 'cej', 'com')]), fam(*[k+s for s in 'LR' for k in ('mano', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')]), fam('pieL', 'pieR'), fam('antL', 'antR', 'ant2L', 'ant2R')], 1); den_ = B['lab'] == 2
for i in range(len(t)):
    q = uv[i]; x0, y0 = np.maximum(np.floor(q.min(0)-2), 0).astype(int); x1, y1 = np.minimum(np.ceil(q.max(0)+2), M-1).astype(int); X, Y = np.meshgrid(np.arange(x0, x1+1), np.arange(y0, y1+1)); px, py = X+.5-q[0, 0], Y+.5-q[0, 1]; a1 = (px*d2[i, 1]-py*d2[i, 0])/de_[i, 0]; a2 = (py*d1[i, 0]-px*d1[i, 1])/de_[i, 0]; a0 = 1-a1-a2; den = (a0 > -1e-4)&(a1 > -1e-4)&(a2 > -1e-4); mm = np.minimum(np.minimum(a0, a1), a2) > -.6
    m = den|(mm&~ok[y0:y1+1, x0:x1+1]&(G[y0:y1+1, x0:x1+1, 20] == 0)); a = np.clip(np.stack([a0, a1, a2], -1)[m], 0, 1); a /= a.sum(1, keepdims=True); s = G[y0:y1+1, x0:x1+1]; s[m] = np.concatenate([a@p[t[i]], a@B['n'][t[i]], np.tile(TU[i], (len(a), 1)), np.tile(TV[i], (len(a), 1)), a@W3[t[i]], np.full((len(a), 1), den_[i]), a@p0[t[i]], np.ones((len(a), 1))], 1); ok[y0:y1+1, x0:x1+1] |= den
hay = G[..., 20] > 0; A = G[hay]; P, N, Tu, Tv, wc, wm, wp, wa, bo, P0 = A[:, :3], nor(A[:, 3:6]), A[:, 6:9], A[:, 9:12], A[:, 12], A[:, 13], A[:, 14], A[:, 15], A[:, 16], A[:, 17:20]; print('ocupa', round(float(ok.mean()), 2))
def relieve(N, Nf, Tu, Tv):   # la normal fina en el marco que usa three.js
    Tp, Bp = Tu-N*(Tu*N).sum(1, keepdims=True), Tv-N*(Tv*N).sum(1, keepdims=True); q1, q0 = np.cross(N, Tp), np.cross(Bp, N); sg = np.sign((np.cross(Tp, Bp)*N).sum(1, keepdims=True)); q0, q1 = q0*sg, q1*sg; esc = 1/np.maximum(np.maximum(np.linalg.norm(q0, axis=1), np.linalg.norm(q1, axis=1)), 1e-12)[:, None]; q0, q1 = q0*esc, q1*esc
    c_ = np.maximum((Nf*N).sum(1), .25); a11, a12, a22 = (q0*q0).sum(1), (q0*q1).sum(1), (q1*q1).sum(1); b1, b2 = (Nf*q0).sum(1), (Nf*q1).sum(1); dd = np.maximum(a11*a22-a12**2, 1e-6); return np.stack([(b1*a22-b2*a12)/dd/c_, (b2*a11-b1*a12)/dd/c_], -1)
d, i = cKDTree(h0).query(P0, 5); k = 1/(d+.0006)**2*np.maximum(np.einsum('ijk,ik->ij', hn[i], N), .02); Nf = nor((hn[i]*k[..., None]).sum(1)); N0 = nor((hn0[i]*k[..., None]).sum(1)); PF = P0+N0*(((h0[i]-P0[:, None])*N0[:, None]).sum(-1)*k).sum(1)[:, None]/k.sum(1)[:, None]; mpp = np.sqrt(np.linalg.norm(np.cross(Tu, Tv), axis=1)); nx = relieve(N, Nf, Tu, Tv)
q = (P0-E0)*1000; ax = np.abs(q[:, 0]); cab = wc > .4; fre = cab*sm(-.1, .3, N0[:, 2]); g2 = lambda x, y, a, b: np.exp(-((ax-x)/a)**2-((q[:, 1]-y)/b)**2)*fre
# hondura y saliente: cuánto queda por debajo de lo que tiene alrededor (a dos tamaños)
hs = h0[::2]; hT_ = cKDTree(hs)
def curva(r, n): d_, i_ = hT_.query(PF, n, distance_upper_bound=r); o_ = np.isfinite(d_); i_ = np.where(o_, i_, 0); return (((hs[i_]-PF[:, None])*N0[:, None]).sum(-1)*o_).sum(1)/np.maximum(o_.sum(1), 1)*1000
c1, c2 = curva(.0045, 24)*np.clip(wc*1.2+wm+.5*(wa+wp), 0, 1), curva(.014, 90)   # de cerca, solo en cara y manos: en el cuerpo la malla es más gorda
# --- piel: morena, curtida, con manchas de sol, venas y sal ---
an, fi, pin, me_ = fb(P0, 5, 3, 3), fb(P0, 38, 4, 3), fb(P0, 420, 5, 2), fb(P0, 95, 6, 3); BAS, OSC, ROJ, CLA, CEN = col(.375, .255, .182), col(.165, .096, .066), col(.43, .25, .185), col(.57, .435, .335), col(.50, .415, .335)
c = mez(BAS, BAS*.84, sm(.42, .66, an)); c = mez(c, ROJ, np.clip(.75*g2(0, -40, 17, 14)+.60*g2(38, -30, 15, 15)+.35*g2(0, 22, 50, 14)+.5*(cab&(ax > 66)), 0, .8)); c = c*(.86+.28*fi)[:, None]*(.93+.14*me_)[:, None]
ext_ = np.clip(wm+wp, 0, 1); arr = sm(.1, .9, N0[:, 1]); c = mez(c, BAS*.80, .5*cab*sm(30, 90, q[:, 1])*(.5+.5*sm(.3, .6, an)))   # la calva, más quemada
man = sm(.60, .68, fb(P0*[1, 1.2, 1], 105, 31, 2))*np.clip(.9*cab*sm(5, 50, q[:, 1]+ax*.35)+.9*(wm > .5)+.6*wa+.35, 0, 1); c = mez(c, OSC*1.5, .34*man); man2 = sm(.66, .72, fb(P0, 130, 41, 2)); c = mez(c, OSC*1.5, .28*man2)
c = mez(c, OSC*.72, np.clip(.95*sm(.06, .55, c1)*(1-.45*ext_)+.50*sm(.9, 3.4, c2)*(1-.8*ext_), 0, .95)); c = mez(c, CLA, np.clip(.42*sm(-.05, -.40, c1)*(1-.5*ext_)+.26*sm(-.8, -2.6, c2)*(1-.7*ext_), 0, .55))
seca = np.clip(.8*sm(.25, .8, fb(P0, 11, 8, 3))*(wp+.5*wa+.35*(wc < .3)), 0, 1); c = mez(c, CEN, .34*seca)
pal = np.zeros(len(P))   # palmas y plantas, claras
for s in 'LR': d_ = np.cross(c0('finger2-1.'+s)-c0('wrist.'+s), c0('finger5-1.'+s)-c0('wrist.'+s)); d_ = nor(d_*np.sign(d_[1])); pal = np.maximum(pal, (wm > .4)*((P0[:, 0] > 0) == (s == 'L'))*sm(.15, .6, -(N0@d_)))
pal = np.maximum(pal, (wp > .4)*sm(.3, .8, -N0[:, 1])); c = mez(c, col(.60, .43, .33)*(.8+.4*fi)[:, None], .8*pal); c = mez(c, OSC, .6*pal*sm(.05, .4, c1))
# boca, párpados, pestañas
la = np.exp(-((q[:, 1]+71)/6.6)**4)*sm(29, 23, ax)*fre; c = mez(c, col(.33, .165, .135)*(.8+.4*fi)[:, None], .62*la); raj = np.exp(-((q[:, 0]*1.0+1.2*np.sin(q[:, 1]))*np.pi/4.6 % np.pi-np.pi/2)**2/.05)*la; c = mez(c, OSC, .35*raj)
for s in (1, -1):
    ex_, ey_ = q[:, 0]*s-28.7, q[:, 1]+.3; r = np.hypot(ex_/15.5, ey_/8.5); c = mez(c, col(.23, .115, .08), .50*fre*sm(1.9, .95, r)); c = mez(c, col(.36, .185, .14), .34*fre*sm(1.02, .74, r)*(q[:, 2] > -24)); c = mez(c, OSC*.7, .55*np.exp(-((ey_+11)/3.5)**2-(ex_/14)**2)*fre)
c = mez(c, col(.075, .022, .018), np.clip(bo*1.2, 0, 1)*(ax < 30)*(q[:, 1] < -45)); c = mez(c, col(.30, .11, .085), np.clip(bo, 0, 1)*(q[:, 1] > -45))
nar = np.exp(-(((ax-9)/5.2)**2+((q[:, 1]+49.5)/3.6)**2))*(N0[:, 1] < .1)*cab; c = mez(c, col(.07, .03, .022), .85*sm(.3, .7, nar))
# canas al rape: la cabeza y tres días de barba
hz = np.zeros(len(P)); pelo = fb(P0*[1, .6, 1], 1450, 51, 1); ent = q[:, 1]-(58-.0*ax)+np.where(ax > 32, (ax-32)*1.5, 0)*-1.*(q[:, 2] > -40)+np.maximum(0, -q[:, 2]-40)*.75
cra = cab*sm(0, 16, ent+7*(fb(P0, 60, 15, 2)-.5)*2)*(1-sm(56, 63, ax)*(q[:, 1] < -5))*(q[:, 2] < 10)*sm(-62, -40, q[:, 1]+np.maximum(0, -q[:, 2]-90)*.2); coro = 1-.55*np.exp(-((q[:, 2]+75)/45)**2-(q[:, 0]/45)**2)*sm(60, 100, q[:, 1]); cra = cra*coro
bar = fre*np.clip(sm(-50, -60, q[:, 1])*(ax < 27)*(1-la)*.75+sm(-56, -84, q[:, 1]+np.maximum(0, ax-40)*.55)*1.+.8*sm(50, 60, ax)*sm(0, -20, q[:, 1])*(ax < 68), 0, 1)*sm(-150, -118, q[:, 1]); barb = np.clip(np.maximum(cra*.95, bar*.85), 0, 1); ceb = np.exp(-((ax-26)/15)**4-((q[:, 1]-(15.5+5*np.sin((ax-10)/31*2.3)-(ax-10)/31*4.5))/4.6)**2)*fre; barb = np.maximum(barb, .8*ceb); punto = sm(.42, .72, pelo); c = mez(c, col(.70, .675, .63), np.clip(barb*(.26+.42*punto), 0, 1)); hz += .00016*barb*punto
# venas de brazos y manos, azuladas; uñas
v_ = np.abs(fb(P0*[1, .55, 1], 17, 21, 3)-.5)*2; c = mez(c, col(.27, .21, .19), .30*np.exp(-(v_/.05)**2)*np.clip(wa+wm, 0, 1)*(1-pal))
for s in 'LR':
    do0 = np.cross(c0('finger2-1.'+s)-c0('wrist.'+s), c0('finger5-1.'+s)-c0('wrist.'+s)); do0 = nor(do0*np.sign(do0[1])); JF0 = {}
    for k_ in ('finger1-3', 'finger2-3', 'finger3-3', 'finger4-3', 'finger5-3', 'toe1-2', 'toe2-3', 'toe3-3', 'toe4-3', 'toe5-3'):
        if f'{k_}.{s}' not in orden: continue
        a_ = c0(f'{k_}.{s}'); pi = k_[0] == 't'; pr = c0(f'{k_[:-1]}{int(k_[-1])-1}.{s}'); ej = nor(a_-pr); r = P0-a_; u = r@ej; cer = (np.linalg.norm(r, axis=1) < .035)*((wp if pi else wm) > .4); u1 = np.percentile(u[cer], 99.5) if cer.sum() > 20 else .02
        do = np.array([0, 1., .25]) if pi else do0; do = nor(np.cross(np.array([1. if s == 'L' else -1, 0, 0])*0+np.cross(do0, ej), ej))*-1 if k_[6:7] == '1' and not pi else do
        if not pi and k_[6] == '1': la_ = c0('finger2-1.'+s)-c0('finger1-1.'+s); do = nor(np.cross(ej, np.cross(do0-nor(la_)*.6, ej)))
        do = nor(do-ej*(do@ej)); lt = np.cross(ej, do); w = r@lt; h = r@do; an_ = .0068 if k_[-3] == '1' or k_ == 'finger1-3' else .0056; L0, L1 = u1-.0135, u1-.0012; m = cer*sm(L0-.001, L0+.001, u)*(1-sm(L1, L1+.0012, u))*(1-sm(.80, 1., np.abs(w)/an_))*sm(.15, .45, N0@do); bo_ = cer*np.clip(np.exp(-((u-L0)/.0011)**2)+np.exp(-((np.abs(w)/an_-1)/.16)**2)*(u > L0)*(u < L1), 0, 1)*sm(.05, .4, N0@do); c = mez(c, col(.60, .45, .35)*(.80+.34*fb(np.stack([w*900, u*60, h*0], -1), 1, 2))[:, None], .85*m); c = mez(c, OSC*.8, .75*bo_); hz += .00035*m
# relieve menudo: poros, pellejo cruzado, piel de lagarto donde más sol ha dado
l1 = np.abs(np.sin((P0@nor(np.array([1, .8, .5]))*900+3*fb(P0, 90, 2, 2)*3))); l2 = np.abs(np.sin((P0@nor(np.array([-.8, 1, .4]))*820+3*fb(P0, 90, 12, 2)*3))); hz += -.00007*(np.exp(-(l1/.3)**2)+np.exp(-(l2/.3)**2))*(1-.6*cab)*(1-.5*pal)+.00022*(pin-.5)+.00026*(me_-.5); hz += -.00016*sm(.62, .74, fb(P0, 520, 61, 1))*np.clip(g2(0, -34, 16, 22)*1.2+g2(38, -34, 20, 18), 0, 1)
C[hay] = np.clip(c, 0, 1); HH = np.zeros((M, M)); HH[hay] = hz; mp = np.ones((M, M)); mp[hay] = mpp; idx = distance_transform_edt(~hay, return_distances=False, return_indices=True); HH = HH[idx[0], idx[1]]; mp = mp[idx[0], idx[1]]; NX[hay] = nx; gx_, gy_ = np.gradient(HH, axis=1)/mp, np.gradient(HH, axis=0)/mp; NX[hay] -= np.clip(np.stack([gx_, gy_], -1)[hay], -1.1, 1.1); NX[hay] = np.clip(NX[hay], -2.2, 2.2); C = np.where(hay[..., None], C, C[idx[0], idx[1]]); NX = np.where(hay[..., None], NX, NX[idx[0], idx[1]])
# --- las telas, los ojos y las canas: cada una en su casilla ---
def celda(k): x, y, w, h = CEL[k]; yy, xx = np.mgrid[0:h, 0:w].astype(float); return (slice(y, y+h), slice(x, x+w)), xx, yy, np.clip((xx-1)/(w-3), 0, 1), np.clip((yy-1)/(h-3), 0, 1)
def pon(s, c, h, f=1., nb=None): C[s] = np.clip(c, 0, 1); NX[s] = np.clip((0 if nb is None else nb)-np.clip(np.stack([np.gradient(h, axis=1), np.gradient(h, axis=0)], -1)*f, -1.4, 1.4), -2.2, 2.2)
# manta de lana cruda: sarga gorda, dos listas azul verdosas gastadas, un remiendo cosido
s, X, Y, u, v = celda('manta'); z = [z for z in Q['PZ'] if z['nom'] == 'manta'][0]; fina = np.load(SAL+'/manta_fina.npy'); from scipy.interpolate import RegularGridInterpolator as RGI
nu, nv = 46, 20; u0 = float(np.load(SAL+'/manta_u0.npy')); gu, gv = np.linspace(u0, 1, nu), np.linspace(0, .9, nv); pt_ = np.stack([np.minimum(v, .9).ravel(), np.maximum(u, u0).ravel()], -1); fp = [np.gradient(fina, 1/299, axis=1), np.gradient(fina, 1/139, axis=0)]; fN = nor(np.cross(fp[1], fp[0])); it = lambda a, g: RGI(g, a)(pt_); Nf_ = nor(it(fN, (np.linspace(0, 1, 140), np.linspace(0, 1, 300)))); Nl = nor(it(z['n'].reshape(nv, nu, 3), (gv, gu))); Nf_ = Nf_*np.sign((Nf_*Nl).sum()); Mg = z['p'].reshape(nv, nu, 3); Tu_, Tv_ = it(np.gradient(Mg, gu, axis=1), (gv, gu)), it(np.gradient(Mg, gv, axis=0), (gv, gu)); nb = relieve(Nl, Nf_, Tu_/557, Tv_/269).reshape(*u.shape, 2)*.72
hil = .5+.5*np.sin((X*1.0+Y*1.0)*np.pi/2.6+1.6*fb(np.stack([X, Y], -1)/14, 1, 3, 2)); gor = fb(np.stack([X/2.2, Y/1.6], -1), 1, 7, 2); LAN = col(.475, .395, .295); c = mez(LAN*.70, LAN*1.10, .24*hil+.76*gor); c = c*(.80+.42*fb(np.stack([X, Y], -1)/46, 1, 9, 3))[..., None]
gas = sm(.30, .56, fb(np.stack([X/9, Y/5], -1), 1, 19, 3)); lis = lambda a, b: sm(a-.006, a+.006, v+.004*np.sin(X/17))*(1-sm(b-.006, b+.006, v+.004*np.sin(X/17))); c = mez(c, col(.135, .245, .245)*(.7+.6*gor)[..., None], .88*gas*np.clip(lis(.70, .775)+lis(.80, .822)+lis(.90, .915), 0, 1)); c = mez(c, col(.50, .30, .13)*(.7+.6*gor)[..., None], .7*gas*lis(.783, .794))
rem = (np.abs(X-250-Y*.06) < 25)&(np.abs(Y-108) < 21); rb = np.maximum(np.abs(X-250-Y*.06)/25, np.abs(Y-108)/21); c = np.where(rem[..., None], (col(.33, .235, .165)*(.75+.5*gor[..., None])), c); pun = (np.abs(rb-1.0) < .13)&((X+Y) % 8 < 4); c = np.where(pun[..., None], col(.66, .58, .44), c)
suc = sm(.55, 1., v)*sm(.35, .65, fb(np.stack([X, Y], -1)/30, 1, 29, 3)); c = mez(c, col(.24, .19, .14), .55*suc); c = mez(c, col(.70, .65, .56), .30*sm(.56, .72, fb(np.stack([X, Y], -1)/24, 1, 33, 3))*(1-suc)); pon(s, c, .28*hil+.9*gor+1.4*rem+.8*pun, .55, nb)
s, X, Y, u, v = celda('orillo'); tr_ = np.abs(np.sin(X*np.pi/6+Y*.10)); gor = fb(np.stack([X/3, Y/3], -1), 1, 2, 2); pon(s, mez(col(.23, .185, .135), col(.54, .45, .335), tr_*.6+gor*.4), 1.8*tr_+gor, .5)
# taparrabos: lino viejo, del color de la arena mojada
s, X, Y, u, v = celda('tela'); hi = .5*np.sin(X*np.pi/1.5)*.5+.5*np.sin(Y*np.pi/1.5)*.5; plg = np.abs(np.sin(X*np.pi/17+1.5*fb(np.stack([X/30, Y/50], -1), 1, 3, 2)*3+v*1.2)); gr = fb(np.stack([X, Y], -1)/22, 1, 5, 3); c = mez(col(.47, .40, .305), col(.64, .57, .455), .5*plg+.5*gr); c = mez(c, col(.30, .22, .155), .55*sm(.5, .7, fb(np.stack([X, Y], -1)/34, 1, 8, 3))); c = c*(1+.06*hi)[..., None]; pon(s, c, 2.6*plg+.4*hi+1.*gr, .55)
# ojo: blanco amarillo con venillas, cerco gris de viejo, iris castaño
s, X, Y, u, v = celda('ojo'); dx, dy = u-.5, .5-v; r = np.hypot(dx, dy)*2*82; a = np.arctan2(dy, dx); c = np.tile(col(.53, .45, .35), (*r.shape, 1)); ven = np.abs(fb(np.stack([np.cos(a)*7, np.sin(a)*7, r*.05], -1), 1, 4, 3)-.5)*2; c = mez(c, col(.52, .20, .14), np.clip(.42*np.exp(-(ven/.07)**2)*sm(28, 56, r)+.40*sm(44, 72, r), 0, 1)); fib = rv(np.stack([np.cos(a)*15, np.sin(a)*15, r*.10], -1)); ir = mez(col(.115, .060, .032), col(.30, .165, .075), fib*sm(8, 17, r)); c = mez(ir, c, sm(22, 25.5, r)); c = mez(c, col(.40, .42, .42), .62*np.exp(-((r-22.2)/2.3)**2)); c = mez(col(.012, .010, .010), c, sm(8., 9.6, r)); pon(s, c, r*0)
s, X, Y, u, v = celda('pelo'); on = rv(np.stack([X/1.9, Y/60], -1), 3); c = mez(col(.33, .30, .265), col(.72, .69, .635), .2+.8*on); c = c*(.62+.38*sm(0, .3, v))[..., None]; pon(s, c, 1.6*on, .7)
n3 = nor(np.concatenate([NX, np.ones((M, M, 1))], -1)); Image.fromarray((np.clip(C, 0, 1)*255+.5).astype('u1')).save(DAT+'/viejo_c.webp', quality=90, method=6); Image.fromarray(((n3*.5+.5)*255+.5).astype('u1')).save(DAT+'/viejo_n.webp', quality=83, method=6)
print('KB', [os.path.getsize(DAT+f'/viejo_{k}.webp')//1024 for k in 'cn']); Image.fromarray(np.concatenate([(np.clip(C, 0, 1)*255), (n3*.5+.5)*255], 1).astype('u1')).save(SAL+'/tex.png')
