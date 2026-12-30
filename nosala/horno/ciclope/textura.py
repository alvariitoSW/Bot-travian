# 3.º paso: pinta el dibujo del Ciego (1024×1024), color y relieve. Todo son cuentas (la figura fina, ruido, grietas): nada bajado ni generado con IA.
# Uso: $TALLER/blender/bin/python textura.py <carpeta cruda>     → datos/ciclope_c.webp y datos/ciclope_n.webp
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from util import *
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.spatial import cKDTree
SAL = sys.argv[1]; DAT = os.path.join(AQUI, '../../datos'); CEL = json.load(open(AQUI+'/celdas.json')); M = 1024; D = np.load(SAL+'/alta.npz', allow_pickle=True); Q = np.load(SAL+'/piezas.npz', allow_pickle=True); E, FR, z0, YO = Q['E'], Q['FR'], float(Q['z0']), float(Q['YO']); HU = list(Q['HU']); B = Q['PZ'][0]; col = lambda *c: np.array(c, float); H_ = lambda k: D['H_'+k].astype(float); F_ = lambda k: D['F_'+k].astype(float)
C = np.full((M, M, 3), .4); NX = np.zeros((M, M, 2)); R_ = np.zeros((M, M))
# --- cuerpo: sitio y normal de cada punto del dibujo ---
p, t, uv = B['p'], B['t'], B['uv']*M; hv = D['v'].astype(float); hf = D['f']; hn = normales(hv, np.concatenate([hf[:, [0, 1, 2]], hf[:, [0, 2, 3]]])); G = np.zeros((M, M, 18)); ok = np.zeros((M, M), bool)
e1, e2 = p[t[:, 1]]-p[t[:, 0]], p[t[:, 2]]-p[t[:, 0]]; d1, d2 = uv[:, 1]-uv[:, 0], uv[:, 2]-uv[:, 0]; de_ = d1[:, 0]*d2[:, 1]-d1[:, 1]*d2[:, 0]; de_ = np.where(np.abs(de_) < 1e-9, 1e-9, de_)[:, None]; TU, TV = (e1*d2[:, 1:]-e2*d1[:, 1:])/de_, (e2*d1[:, :1]-e1*d2[:, :1])/de_   # metros por punto del dibujo
fam = lambda *n: B['w'][:, [HU.index(k) for k in n]].sum(1)
W3 = np.stack([fam('cab', 'man', 'oreL', 'oreR'), fam(*[k+s for s in 'LR' for k in ('mano', 'pu1', 'pu2', 'in1', 'in2', 'me1', 'me2', 'an1', 'an2')]), fam('pieL', 'pieR', 'dedL', 'dedR'), fam('antL', 'antR', 'ant2L', 'ant2R')], 1); boca = (Q['lab'] == 2)
for i in range(len(t)):
    q = uv[i]; x0, y0 = np.maximum(np.floor(q.min(0)-2), 0).astype(int); x1, y1 = np.minimum(np.ceil(q.max(0)+2), M-1).astype(int); X, Y = np.meshgrid(np.arange(x0, x1+1), np.arange(y0, y1+1)); px, py = X+.5-q[0, 0], Y+.5-q[0, 1]; a1 = (px*d2[i, 1]-py*d2[i, 0])/de_[i, 0]; a2 = (py*d1[i, 0]-px*d1[i, 1])/de_[i, 0]; a0 = 1-a1-a2; den = (a0 > -1e-4)&(a1 > -1e-4)&(a2 > -1e-4); mm = np.minimum(np.minimum(a0, a1), a2) > -.6
    m = den|(mm&~ok[y0:y1+1, x0:x1+1]&(G[y0:y1+1, x0:x1+1, 17] == 0)); a = np.stack([a0, a1, a2], -1)[m]; a = np.clip(a, 0, 1); a /= a.sum(1, keepdims=True); s = G[y0:y1+1, x0:x1+1]; s[m] = np.concatenate([a@p[t[i]], a@B['n'][t[i]], np.tile(TU[i], (len(a), 1)), np.tile(TV[i], (len(a), 1)), a@W3[t[i]], np.full((len(a), 1), boca[i]), np.ones((len(a), 1))], 1); ok[y0:y1+1, x0:x1+1] |= den
hay = G[..., 17] > 0; A = G[hay]; P, N, Tu, Tv, wc, wm, wp, wa, bo = A[:, :3], nor(A[:, 3:6]), A[:, 6:9], A[:, 9:12], A[:, 12], A[:, 13], A[:, 14], A[:, 15], A[:, 16]; print('ocupa', round(float(ok.mean()), 2))
d, i = cKDTree(hv).query(P, 6); k = 1/(d+.002)**2*np.maximum(np.einsum('ijk,ik->ij', hn[i], N), .02); Nf = nor((hn[i]*k[..., None]).sum(1))
# el marco que usa three.js: T y B perpendiculares a la normal de la malla
Tp, Bp = Tu-N*(Tu*N).sum(1, keepdims=True), Tv-N*(Tv*N).sum(1, keepdims=True); es_ = np.maximum(np.linalg.norm(Tp, axis=1), np.linalg.norm(Bp, axis=1))[:, None]; mpp = np.sqrt(np.linalg.norm(np.cross(Tu, Tv), axis=1)); q1, q0 = np.cross(N, Tp), np.cross(Bp, N); sg = np.sign((np.cross(Tp, Bp)*N).sum(1, keepdims=True)); q0, q1 = q0*sg, q1*sg   # recíprocos: así los aplica el sombreador
esc = 1/np.maximum(np.maximum(np.linalg.norm(q0, axis=1), np.linalg.norm(q1, axis=1)), 1e-9)[:, None]; q0, q1 = q0*esc, q1*esc
c_ = (Nf*N).sum(1); a11, a12, a22 = (q0*q0).sum(1), (q0*q1).sum(1), (q1*q1).sum(1); b1, b2 = (Nf*q0).sum(1), (Nf*q1).sum(1); dd = np.maximum(a11*a22-a12**2, 1e-6); nx, ny = (b1*a22-b2*a12)/dd, (b2*a11-b1*a12)/dd; c_ = np.maximum(c_, .25)
# --- piel: gris ocre, agrietada como el barro seco de los acantilados ---
q = (P-E)@FR
def placas(P, f, s): z = np.random.default_rng(s); w_ = P*f+np.stack([rv(P*f*1.6, s+k) for k in range(3)], -1)*.55; a, b = np.floor(w_.min(0))-1, np.ceil(w_.max(0))+1; k = np.stack(np.meshgrid(*[np.arange(x, y) for x, y in zip(a, b)], indexing='ij'), -1).reshape(-1, 3); pt = k+z.uniform(.08, .92, k.shape); d, i = cKDTree(pt).query(w_, 2); return d[:, 1]-d[:, 0], z.uniform(size=len(pt))[i[:, 0]]
g1, i1 = placas(P, 3.8, 7); g2, i2 = placas(P, 10., 8); gc, ic = placas(P, 15., 9); g3, i3 = placas(P, 8.5, 17); g4, i4 = placas(P, 21., 18); an = fb(P, 1.3, 3, 3); fi = fb(P, 9, 4, 4); pin = fb(P, 34, 5, 2)
arr = N@nor(np.array([0, .75, -.45])); seco = np.clip(sm(.36, .56, an+.22*sm(-.2, .8, arr))*(1-.75*wm)*(1-.8*wp), 0, 1); seco = np.where(wc > .5, .55*sm(.30, .48, q[:, 1]+.10*(fb(q, 7, 44)-.5)), seco)
ex_ = np.clip(wm+wp, 0, 1); se2 = ex_*(.55+.45*sm(.3, .6, fb(P, 2.6, 45, 2)))   # manos y pies: las mismas grietas del barro, más finas
hz = np.zeros(len(P)); g1_ = (1-sm(.01, .10, g1))*(.25+.75*sm(.34, .58, fb(P, 2.3, 41, 2))); g2_ = 1-sm(.02, .17, g2); hz -= .012*g1_*seco+.0045*g2_*seco*(.4+.6*i1); hz += .006*sm(.0, .55, g1)*seco*(i1-.3)+.0035*(fi-.5)+.0012*(pin-.5)
g3_ = 1-sm(.015, .11, g3); g4_ = 1-sm(.02, .20, g4); hz += (-.0085*g3_-.0030*g4_*(.3+.7*i3)+.0045*sm(0, .5, g3)*(i3-.3))*se2; hz -= np.where(wc > .5, .0022*(1-sm(.02, .2, gc)), 0)
OCR, GRI, CLA, OSC = col(.59, .50, .385), col(.50, .475, .42), col(.75, .70, .60), col(.30, .255, .205)
c = mez(OCR, GRI, sm(.40, .62, an)); c = mez(c, OSC, .55*sm(.52, .72, fb(P, 2.6, 11, 4))); c = c*(.90+.2*i1*seco)[:, None]*(.92+.16*fi)[:, None]
c = mez(c, CLA, .55*seco*sm(.10, .5, g1)*sm(.3, .6, fi)); c = mez(c, OSC*.55, .55*g1_*seco); c = mez(c, OSC*.7, .30*g2_*seco)
c = mez(c, CLA, .50*se2*sm(.08, .45, g3)*sm(.25, .55, fi)); c = c*(1+(.28*(i3-.5)*se2))[:, None]; c = mez(c, OSC*.5, .72*g3_*se2); c = mez(c, OSC*.7, .34*g4_*se2)
cav = np.clip((c_-(Nf*N).sum(1)), 0, 1); hay_h = cKDTree(hv[::3]); d_, i_ = hay_h.query(P, 24); cur = ((hv[::3][i_]-P[:, None])*N[:, None]).sum(-1).mean(1); cur = np.where((wc > .5)&(np.abs(q[:, 0]) > .22), cur*.3, cur); c = mez(c, OSC*.7, .75*sm(.0015, .009, cur)); c = mez(c, CLA, .35*sm(-.002, -.010, cur))   # sombra en los pliegues, sal en lo que sobresale
# barro seco pegado a placas sueltas: mucho en dedos y plantas, y se va perdiendo por el antebrazo y la espinilla sin raya que lo corte
sue = np.clip(1-P[:, 1]/1.15, 0, 1)*(1-wm); tip = np.zeros(len(P))
for s in 'LR':
    a_, b_ = H_('wrist.'+s), F_('finger3-3.'+s); e_ = b_-a_; tip = np.maximum(tip, np.where((P[:, 0] > 0) == (s == 'L'), np.clip((P-a_)@e_/(e_@e_), -.6, 1.1), -.6)*(wm+wa > .5))
pl_ = np.where(ex_ > .5, i3, i2); bar = sm(.50, .62, np.maximum(np.where(wm+wa > .5, tip*.75+.12, 0), sue*.95)+.75*(pl_-.5)+.35*(fb(P, 4, 13)-.5)); c = mez(c, col(.285, .235, .185)*(.85+.3*fi)[:, None], .62*bar); hz += .003*bar
for s in 'LR':   # uñas
    for k_n, k in enumerate(('finger1-3', 'finger2-3', 'finger3-3', 'finger4-3', 'finger5-3', 'toe1-2', 'toe2-3', 'toe3-3', 'toe4-3', 'toe5-3')):
        pi = k[0] == 't'; a_, b_ = H_(f'{k}.{s}'), F_(f'{k}.{s}'); ej = nor(b_-a_); L = np.linalg.norm(b_-a_)
        if pi: do = np.array([0, 1., 0])
        else: x_, y_ = H_('finger2-1.'+s)-H_('wrist.'+s), H_('finger5-1.'+s)-H_('wrist.'+s); do = nor(np.cross(x_, y_))*(1 if s == 'L' else -1); do = do if do@np.array([1 if s == 'L' else -1, .5, .3]) > 0 else -do; do = nor(np.cross(ej, np.cross(do, ej))) if k[6] != '1' else nor(np.cross(ej, np.cross(do+np.array([0, 0, .8]), ej)))
        do = nor(do-ej*(do@ej)); la = np.cross(ej, do); r = P-a_; u = r@ej/L; w = r@la; h = r@do; an_ = .40*L if not pi else .42*L; m = sm(.30, .40, u)*(1-sm(1.25, 1.4, u))*(1-sm(.75, 1., np.abs(w)/an_))*sm(.25, .5, N@do)*(np.abs(h) < L); ro_ = 1.05+.30*(fb(np.stack([w*30, w*0+k_n, h*0], -1), 1, 60, 2)-.5)*2; m = m*(1-sm(ro_, ro_+.10, u)); bo_ = m*(1-sm(.0, .5, m))+m*sm(.62, .8, np.abs(w)/an_); c = mez(c, col(.50, .43, .32)*(.62+.6*fb(np.stack([w*160, u*3, h*0], -1), 1, 2)[:, None]), m); c = mez(c, col(.10, .08, .06), np.clip(bo_*1.1, 0, .9)); hz += .009*m   # uñas partidas
# --- cara: quemadura, párpados pegados, lágrima ---
fr = sm(z0-.46, z0-.26, q[:, 2])*sm(.0, .3, N@FR[:, 2])*(wc > .4); r0 = np.hypot(q[:, 0]*.90, (q[:, 1]-YO)*1.06); r = r0*(1+.30*(fb(q, 9, 21)-.5)); a = np.arctan2(q[:, 1]-YO, q[:, 0]); lla = .5+.5*np.sin(a*11+3*fb(np.stack([np.cos(a), np.sin(a), r0*4], -1), 1.6, 3)+r0*9)
# de fuera adentro: cerco de ceniza y piel muerta casi blanca (se ve con luna, de lejos), carne viva, costra y negro
cen = fr*sm(.165, .205, r)*(1-sm(.285, .40, r+.10*(fb(q, 5, 23)-.5))); c = mez(c, col(.86, .81, .74), .90*cen); c = mez(c, col(.50, .36, .30), .60*cen*(1-lla)*sm(.34, .20, r)); c = mez(c, col(.45, .38, .32), .5*cen*(1-sm(.03, .16, gc)))
c = mez(c, col(.43, .165, .12), fr*.88*sm(.12, .15, r)*(1-sm(.175, .225, r))); c = mez(c, col(.24, .075, .055), fr*.8*(1-sm(.14, .19, r))*(.4+.6*(1-lla))); c = mez(c, col(.030, .022, .020), fr*(1-sm(.10, .155, r))); ti = sm(.60, .78, fb(q*[1, .55, 1], 15, 22))*sm(.20, .24, r)*(1-sm(.30, .42, r)); c = mez(c, col(.12, .095, .08), fr*.55*ti)   # tizne
# lágrimas secas: una ancha de sal por su mejilla derecha, con el surco oscuro en medio, y otra corta por la izquierda
for ca, an0, fu in ((np.array([[-.060, YO-.15], [-.088, YO-.20], [-.118, -.13], [-.148, -.20], [-.162, -.27], [-.180, -.35], [-.190, -.43], [-.182, -.53]]), .054, 1.), (np.array([[.105, YO-.13], [.150, YO-.19], [.176, -.12], [.186, -.19], [.190, -.25]]), .032, .8)):
    fino = np.concatenate([ca[i]+(ca[i+1]-ca[i])*np.linspace(0, 1, 30)[:, None] for i in range(len(ca)-1)]); dl, il = cKDTree(fino).query(q[:, :2]+np.stack([.016*(fb(q, 14, 30)-.5), 0*q[:, 0]], 1)); tl = il/len(fino); an_ = an0*(1-.40*tl); m = fr*(1-sm(.86, 1., tl)); sal_ = m*(1-sm(.75, 1.05, dl/an_+.35*(fb(q, 30, 31)-.5))); den = m*(1-sm(.16, .30, dl/an_)); c = mez(c, col(.93, .90, .83), fu*.92*sal_); c = mez(c, col(.22, .13, .10), fu*.85*den); hz += .005*sal_-.008*den
c2 = col(.36, .22, .18); lab_ = np.exp(-((q[:, 1]+.375)/.075)**2-(q[:, 0]/.17)**2)*fr; c = mez(c, c2, .6*lab_); c = mez(c, col(.42, .33, .26), .5*np.exp(-((r-.0)/.5)**2)*(1-fr)*(wc > .5)*(np.abs(q[:, 0]) > .36)); c = mez(c, col(.11, .045, .04), np.clip(bo, 0, 1))
C[hay] = np.clip(c, 0, 1); HH = np.zeros((M, M)); HH[hay] = hz; mp = np.ones((M, M)); mp[hay] = mpp; idx = distance_transform_edt(~hay, return_distances=False, return_indices=True); HH = HH[idx[0], idx[1]]; NX[hay] = np.stack([nx/c_, ny/c_], -1)
gx_, gy_ = np.gradient(gaussian_filter(HH, .6), axis=1)/mp, np.gradient(gaussian_filter(HH, .6), axis=0)/mp; NX[hay] -= np.clip(np.stack([gx_, gy_], -1)[hay]*1.25, -1.4, 1.4); C = np.where(hay[..., None], C, C[idx[0], idx[1]]); NX = np.where(hay[..., None], NX, NX[idx[0], idx[1]])
# --- las telas y pelos de abajo ---
def celda(k): x, y, w, h = CEL[k]; yy, xx = np.mgrid[0:h, 0:w].astype(float); return (slice(y, y+h), slice(x, x+w)), xx, yy, xx/w, yy/h
def pon(s, c, h, f=1.): C[s] = np.clip(c, 0, 1); h = gaussian_filter(h, .5); NX[s] = -np.clip(np.stack([np.gradient(h, axis=1), np.gradient(h, axis=0)], -1)*f, -1.6, 1.6)
s, X, Y, u, v = celda('pelo'); on = X+5*np.sin(Y/31+2*rv(np.stack([X/60, Y/90], -1)))+3*np.sin(Y/13); h1 = rv(np.stack([on/7, Y/95], -1)); h2 = rv(np.stack([on/2.6, Y/60], -1), 3); h = 3.4*h1+1.6*h2; sal = sm(.45, .75, fb(np.stack([on/26, Y/60], -1), 1, 5, 3))*(.35+.65*sm(.25, .95, v)); c = mez(col(.175, .148, .122), col(.42, .365, .30), h1*.6+h2*.4); c = mez(c, col(.76, .72, .64), .85*sal*sm(.35, .7, h2+.3*h1)); c = c*(.45+.55*sm(0, .16, v))[..., None]; pon(s, c, h, .75)
# vellón: cientos de guedejas en coma, unas sobre otras, dibujadas a trazos (cada una se enrosca a su aire)
s, X, Y, u, v = celda('lana'); from PIL import ImageDraw; z_ = np.random.default_rng(12); k4 = 3; H4, W4 = X.shape[0]*k4, X.shape[1]*k4; iL, iH = Image.new('F', (W4, H4), .18), Image.new('F', (W4, H4), 0.); dL, dH = ImageDraw.Draw(iL), ImageDraw.Draw(iH)
for n_ in range(2600):
    x_, y_ = z_.uniform(-10, W4+10), z_.uniform(-20, H4+10); an_ = np.pi/2+z_.normal(0, .55); gi_ = z_.choice([-1, 1])*z_.uniform(.10, .34); la_ = int(z_.integers(9, 17)); gr_ = z_.uniform(5, 9.5); to_ = z_.uniform(.42, 1.)*(.55+.45*min(1, n_/1500)); P_ = []
    for q_ in range(la_): P_.append((x_, y_)); an_ += gi_*(.35+1.5*q_/la_); x_ += np.cos(an_)*4.2; y_ += np.sin(an_)*4.2
    for q_ in range(la_-1):
        w_ = gr_*(1-.65*q_/la_)
        for f_, d_, wd in ((.42, 1.4, 1.), (1., -.4, .62), (1.25, -1.3, .22)): x0, y0 = P_[q_]; x1, y1 = P_[q_+1]; dL.line([(x0+d_, y0+d_), (x1+d_, y1+d_)], fill=float(to_*f_), width=max(1, int(w_*wd))); dH.line([(x0+d_, y0+d_), (x1+d_, y1+d_)], fill=float(n_/2600*2.2+(0, 2.2, 3.)[(.42, 1., 1.25).index(f_)]), width=max(1, int(w_*wd)))
re_ = lambda im: np.array(im.resize((X.shape[1], X.shape[0]), Image.BOX), float); lz, h = re_(iL), re_(iH); c = mez(col(.20, .165, .125), col(.86, .81, .70), np.clip(lz, 0, 1)**.85); c = mez(c, col(.42, .32, .215), .50*sm(.48, .7, fb(np.stack([X, Y], -1), 1/50, 7))); c = mez(c, col(.24, .185, .13), .40*sm(.80, 1., v)); pon(s, c, h, .42)
s, X, Y, u, v = celda('palo'); on = X+3*np.sin(Y/20); l1 = np.abs(rv(np.stack([on/9, Y/45], -1), 2)-.5)*2; l2 = np.abs(np.sin(Y/11+2.2*rv(np.stack([X/8, Y/20], -1), 6)))*1.; ve_ = rv(np.stack([on/2.6, Y/40], -1), 9); h = 3.5*sm(0, .25, l1)+2.*sm(0, .3, l2)*(1-sm(.4, .6, v))+1.2*ve_; car = mez(col(.018, .015, .014), col(.10, .088, .08), sm(.1, .6, l1)*sm(.1, .5, l2)); mad = mez(col(.20, .155, .115), col(.47, .40, .31), sm(.05, .5, l1)*(.45+.55*ve_)); c = mez(car, mad, sm(.36, .62, v+.22*(fb(np.stack([X/9, Y/16], -1), 1, 8)-.5))); cla_ = mez(col(.62, .50, .34), col(.93, .84, .66), .25+.75*rv(np.stack([X/2.2, Y/60], -1), 3)); c = mez(c, cla_, sm(.86, .915, v+.07*(ve_-.5))); pon(s, c, h, .7)   # quemado por dentro, corteza vieja y la rotura clara en la punta
s, X, Y, u, v = celda('cuerno'); h = 3.2*np.abs(np.sin(Y/5.2+.6*np.sin(u*6.28)))**.7+1.2*fb(np.stack([X/3, Y/30], -1), 1, 3); c = mez(col(.34, .285, .215), col(.60, .52, .40), sm(.1, 3.6, h)); c = mez(c, col(.12, .10, .08), .7*sm(.72, 1., v)); pon(s, c, h, .7)
s, X, Y, u, v = celda('concha'); a = np.arctan2(v-.62, u-.5); r = np.hypot(u-.5, v-.55); h = 2.2*np.abs(np.sin(a*9))+1.5*np.sin(r*60); c = mez(col(.86, .82, .74), col(.60, .47, .38), .6*(.5+.5*np.sin(r*46))); c = mez(c, col(.35, .33, .28), .5*sm(.40, .52, r)); pon(s, c, h, .5)
s, X, Y, u, v = celda('diente'); h = 1.6*fb(np.stack([X/4, Y/26], -1), 1, 2); c = mez(col(.66, .56, .36), col(.40, .29, .16), sm(.5, .05, v)); c = mez(c, col(.20, .13, .08), .8*sm(.55, .8, fb(np.stack([X/9, Y/22], -1), 1, 4))); pon(s, c, h, .5)
s, X, Y, u, v = celda('hueso'); h = 1.5*fb(np.stack([X/7, Y/9], -1), 1, 24)+1.4*np.exp(-(np.abs(u-.5+.03*np.sin(Y/3.))/.02)**2)*-1; c = mez(col(.60, .52, .40), col(.88, .83, .71), sm(.3, .65, fb(np.stack([X/10, Y/10], -1), 1, 25))); c = mez(c, col(.22, .17, .12), .6*np.exp(-(np.abs(u-.5+.03*np.sin(Y/3.))/.022)**2)); pon(s, c, h, .5)
s, X, Y, u, v = celda('alga'); so = u > .77; h = 2.*np.abs(np.sin(X/4+.6*np.sin(Y/14)))+1.5*fb(np.stack([X, Y], -1), 1/9, 2); c = mez(col(.075, .095, .045), col(.19, .20, .085), fb(np.stack([X/8, Y/40], -1), 1, 6)); tr_ = np.sin(Y/2.4+X/3.0); h = np.where(so, 2.6*np.abs(tr_), h); c = np.where(so[..., None], mez(col(.12, .095, .07), col(.35, .28, .20), np.abs(tr_)), c); pon(s, c, h, .7)
n3 = nor(np.concatenate([NX, np.ones((M, M, 1))], -1)); os.makedirs(DAT, exist_ok=True); Image.fromarray((np.clip(C, 0, 1)*255+.5).astype('u1')).save(DAT+'/ciclope_c.webp', quality=95, method=6); Image.fromarray(((n3*.5+.5)*255+.5).astype('u1')).save(DAT+'/ciclope_n.webp', quality=95, method=6)
print('KB', [os.path.getsize(DAT+f'/ciclope_{k}.webp')//1024 for k in 'cn']); Image.fromarray(np.concatenate([(np.clip(C, 0, 1)*255), (n3*.5+.5)*255], 1).astype('u1')).save(SAL+'/tex.png')
