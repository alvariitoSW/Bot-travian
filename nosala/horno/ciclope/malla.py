# Entre baja.py y mueve.py: una sola malla con esquinas repetidas solo donde el dibujo corta, cuatro huesos por punto y sombra propia guardada en el color.
import bpy, sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from util import *
from mathutils.bvhtree import BVHTree
SAL = sys.argv[1]; Q = np.load(SAL+'/piezas.npz', allow_pickle=True); PZ = list(Q['PZ']); O = {k: [] for k in ('p', 'n', 'u', 'c', 'q', 'w')}; I = []; k0 = 0
RUG = dict(cuerpo=.86, palo=.9, diente=.45, pelo=.8, concha=.5, alga=.55, lana=.95, cuerno=.6, hueso=.7); VI = dict(pelo=1., alga=1., lana=.6)
pt = np.concatenate([z['p'] for z in PZ]); tt = []; k = 0
for z in PZ: tt.append(z['t']+k); k += len(z['p'])
arb = BVHTree.FromPolygons(pt.tolist(), np.concatenate(tt).tolist()); Z = np.random.default_rng(5); n_ = 40; i = np.arange(n_)+.5; ph = i*2.399963; cz = 1-i/n_; r = np.sqrt(1-cz**2); RA = np.stack([r*np.cos(ph), r*np.sin(ph), cz], 1)
def sombra(p, n):
    o = np.zeros(len(p))
    for a, (x, m) in enumerate(zip(p, n)):
        t = nor(np.cross(m, [.31, .9, .2])); b = np.cross(m, t); d = RA@np.stack([t, b, m]); s = 0
        for v in d: h = arb.ray_cast((x+m*.02).tolist(), v.tolist(), .9); s += 1-(h[3]/.9)**.6 if h[0] else 0
        o[a] = 1-s/n_
    return o
for z in PZ:
    p, t, uv = z['p'], z['t'], z['uv']; ll = np.concatenate([t.reshape(-1, 1), np.round(uv.reshape(-1, 2)*8192)], 1).astype(int); _, pri, inv = np.unique(ll, axis=0, return_index=True, return_inverse=True); vi = t.reshape(-1)[pri]; inv = inv.reshape(-1, 3); ao = sombra(p, z['n']); ao = np.clip(ao, 0, 1)**1.15; so = np.stack([ao**.92, ao, ao**1.06], 1); so = (.16+.84*so) if z['nom'] == 'cuerpo' else .46+.54*so
    O['p'].append(p[vi]); O['n'].append(z['n'][vi]); O['u'].append(uv.reshape(-1, 2)[pri]); O['c'].append((z['c']*so)[vi]); O['w'].append(z['w'][vi]); m = len(vi); O['q'].append(np.stack([np.zeros(m), np.full(m, RUG[z['nom']]), np.full(m, float(z['nom'] == 'cuerpo')), np.full(m, VI.get(z['nom'], 0.))], 1)); I.append(inv+k0); k0 += m
O = {k: np.concatenate(v) for k, v in O.items()}; I = np.concatenate(I); w = O.pop('w'); o = np.argsort(-w, 1)[:, :4]; x = np.take_along_axis(w, o, 1); x /= x.sum(1, keepdims=True); e = np.floor(x*255).astype(int); e[:, 0] += 255-e.sum(1)
nm = dict(p='p', n='n', u='u', c='c', q='q')
for k in nm: O[k].astype('f4').tofile(f'{SAL}/m.{k}')
o.astype('u1').tofile(SAL+'/m.si'); e.astype('u1').tofile(SAL+'/m.sw'); I.astype('u4').tofile(SAL+'/m.i'); np.savez(SAL+'/malla.npz', p=O['p'], si=o, sw=e/255., i=I)
rd = lambda a: [round(float(v), 4) for v in a]; json.dump(dict(huesos=Q['HU'].tolist(), padre=Q['PAD'].tolist(), junta=[rd(v) for v in Q['J']], j=dict(tocon=rd(Q['S_toc'][0]), hacia=rd(Q['S_toc'][1]), que='aQ: x metal, y aspereza, z 1 si es piel, w 1 si cuelga (pelo, algas, lana)')), open(SAL+'/malla.json', 'w')); print('malla', len(w), 'puntos', len(I), 'triángulos')
