# Nosala — el viejo remero. 1.º paso: persona de MPFB (datos CC0), setenta años, flaca y fibrosa; se afina la malla y se esculpe en reposo (arrugas, párpados, tendones, venas).
# Uso: $TALLER/blender/bin/python cuerpo.py <carpeta cruda> [ver]      Ejes: x = izquierda del cuerpo, y arriba, z adelante, metros. Deja fina.npz.
import bpy, sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQUI, os.path.join(AQUI, '../ciclope')]
from util import *
SAL = sys.argv[1]; os.makedirs(SAL, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
TD = LS.get_mpfb_data('targets')
FORMAS = {'head/head-fat-decr': .55, 'head/head-oval': .35, 'head/head-age-incr': .55, 'forehead/forehead-temple-decr': .7, 'forehead/forehead-trans-backward': .35, 'cheek/l-cheek-bones-incr': .9, 'cheek/l-cheek-volume-decr': 1., 'eyes/l-eye-bag-incr': .55, 'eyes/l-eye-bag-out': .3, 'eyes/l-eye-corner2-down': .5, 'eyes/l-eye-eyefold-down': .8, 'eyes/l-eye-height2-incr': .12, 'eyes/l-eye-push1-in': .45,
 'eyebrows/eyebrows-trans-forward': .5, 'nose/nose-hump-incr': .55, 'nose/nose-scale-vert-incr': .35, 'nose/nose-point-down': .5, 'nose/nose-width2-incr': .4, 'nose/nose-width3-incr': .45, 'nose/nose-flaring-incr': .35, 'mouth/mouth-angles-down': .08, 'mouth/mouth-upperlip-volume-decr': .45, 'mouth/mouth-lowerlip-volume-decr': .15, 'mouth/mouth-laugh-lines-in': .55, 'mouth/mouth-scale-horiz-incr': .35, 'mouth/mouth-trans-backward': .25,
 'chin/chin-prominent-incr': .35, 'chin/chin-bones-incr': .15, 'chin/chin-width-decr': .5, 'ears/l-ear-scale-incr': .75, 'ears/l-ear-lobe-incr': .9, 'ears/l-ear-wing-incr': .35, 'hands/l-hand-scale-incr': .55, 'hands/l-hand-fingers-diameter-incr': .8, 'neck/neck-double-decr': .6, 'neck/neck-scale-horiz-decr': .35, 'torso/torso-muscle-pectoral-decr': .35, 'stomach/stomach-tone-incr': .3}
d = TS.get_default_macro_info_dict(); d.update(gender=1., age=.90, muscle=.62, weight=.17, height=.45, proportions=.5, race=dict(african=.42, caucasian=.40, asian=.18)); o = HS.create_human(macro_detail_dict=d); bpy.context.view_layer.objects.active = o
for r, p in FORMAS.items():
    for r_ in ([r] if '/l-' not in r else [r, r.replace('/l-', '/r-')]):
        f = os.path.join(TD, r_+'.target.gz'); assert os.path.exists(f), f; TS.load_target(o, f, weight=p)
TS.bake_targets(o); rig = HS.add_builtin_rig(o, 'default'); m = o.data; n = len(m.vertices); jue = lambda v: np.array([v[0], v[2], -v[1]])
P = np.empty(n*3); m.vertices.foreach_get('co', P); P = P.reshape(-1, 3)[:, [0, 2, 1]]*[1, 1, -1]
B = {b.name: dict(c=jue(b.head_local), f=jue(b.tail_local), pa=b.parent.name if b.parent else None) for b in rig.data.bones}; nb = {g.index: g.name for g in o.vertex_groups}; orden = list(B); ib = {b: i for i, b in enumerate(orden)}; W = np.zeros((n, len(orden))); G = {}
for v in m.vertices:
    for x in v.groups:
        k = nb[x.group]
        if k in ib: W[v.index, ib[k]] = x.weight
        elif x.weight > .5: G.setdefault(k, np.zeros(n, bool))[v.index] = True
W /= np.maximum(W.sum(1, keepdims=True), 1e-9); cu = G['body']; F = [list(f.vertices) for f in m.polygons if cu[f.vertices[0]]]; OJ = {s: [list(f.vertices) for f in m.polygons if G[f'helper-{s}-eye'][f.vertices[0]]] for s in 'lr'}
y0 = P[cu, 1].min(); K = 1.69/(P[cu, 1].max()-y0); P = (P-[0, y0, 0])*K
for b in B.values(): b['c'] = (b['c']-[0, y0, 0])*K; b['f'] = (b['f']-[0, y0, 0])*K
# --- se afina: dos veces en la cara y las manos, dos en todo (la malla de MPFB es de cuadros y se deja) ---
us = np.unique(np.concatenate([np.array(f) for f in F])); re = np.full(n, -1); re[us] = np.arange(len(us)); me = bpy.data.meshes.new('b'); me.from_pydata(P[us].tolist(), [], [[int(re[i]) for i in f] for f in F]); ob = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
usa = [i for i in range(len(orden)) if W[us, i].max() > 1e-4]
for i in usa: g = ob.vertex_groups.new(name=orden[i]); [g.add([int(j)], float(W[us[j], i]), 'REPLACE') for j in np.where(W[us, i] > 1e-4)[0]]
mo = ob.modifiers.new('s', 'SUBSURF'); mo.levels = mo.render_levels = 2; mo.uv_smooth = 'NONE'; bpy.ops.object.modifier_apply(modifier='s'); me = ob.data
v = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); f = np.empty(len(me.polygons)*4, int); me.polygons.foreach_get('vertices', f); f = f.reshape(-1, 4); Wv = np.zeros((len(v), len(orden))); no = {g.index: ib[g.name] for g in ob.vertex_groups}
for x in me.vertices:
    for g in x.groups: Wv[x.index, no[g.group]] = g.weight
Wv /= np.maximum(Wv.sum(1, keepdims=True), 1e-9); print('fina', len(v), 'puntos')
oj = {}
for s in 'lr': u = np.unique(np.concatenate([np.array(x) for x in OJ[s]])); oj[s] = P[u]; print('ojo', s, len(u), P[u].mean(0).round(4), (np.ptp(P[u], 0)/2).round(4))
exec(open(AQUI+'/arruga.py').read())
np.savez_compressed(SAL+'/base.npz', v=v, f=f, W=Wv.astype('f4'), orden=orden, padre=[B[k]['pa'] or '' for k in orden], c=np.array([B[k]['c'] for k in orden]), t=np.array([B[k]['f'] for k in orden]), ojL=oj['l'], ojR=oj['r'])
if 'ver' in sys.argv:
    T0 = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); e = B['eye.L']['c']*[0, 1, 1]; ver(SAL+'/v0.png', [(v, T0, None)], [((0, .85, 9), (0, .85, 0), 1.8), (tuple(e+[0, 0, 3]), tuple(e+[0, -.03, 0]), .30), (tuple(e+[2, .2, 2.4]), tuple(e+[0, -.03, 0]), .30), (tuple(B['wrist.L']['c']+[1., 2, .9]), tuple(B['finger3-1.L']['c']), .24)], (520, 640), m=8)
